"""
Remove solid neon green chroma-key background (#00FF00) from Mas Budi sprite PNGs
and normalize them onto a uniform transparent canvas (bottom-aligned, centered).

Usage:
  python scripts/chroma-cutout.py --input raw.png --output out.png [--size 900]
  python scripts/chroma-cutout.py --batch neutral=a.png explain=b.png --out-dir public/characters/main-host/sprites
"""

import argparse
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image


def remove_green_screen(img: Image.Image) -> Image.Image:
    """
    Removes chroma-key green background cleanly via:
    1) Sampling background median RGB from image border corners/edges
    2) Border-seeded flood fill for strong green pixels + enclosed arm gaps
    3) Soft edge feathering + gentle green despill on semi-transparent boundary pixels
    """
    rgba = np.array(img.convert("RGBA"), dtype=np.float32)
    h, w, _ = rgba.shape
    r = rgba[:, :, 0]
    g = rgba[:, :, 1]
    b = rgba[:, :, 2]

    # Sample border pixels to estimate exact green background color
    border_strip = np.concatenate(
        [
            rgba[0, :, :3],
            rgba[h - 1, :, :3],
            rgba[:, 0, :3],
            rgba[:, w - 1, :3],
        ],
        axis=0,
    )
    bg_r, bg_g, bg_b = np.median(border_strip, axis=0)

    # Green dominance & distance to sampled background
    max_rb = np.maximum(r, b)
    green_excess = g - max_rb
    dist_to_bg = np.sqrt((r - bg_r) ** 2 + (g - bg_g) ** 2 + (b - bg_b) ** 2)

    # Candidate background mask: clearly green-dominant or close to border green
    is_green_strong = (green_excess > 45.0) & (g > 110.0)
    is_green_bg_close = (dist_to_bg < 105.0) & (green_excess > 25.0)
    is_candidate_bg = is_green_strong | is_green_bg_close

    # Flood fill from all borders to mark outer background
    bg_mask = np.zeros((h, w), dtype=bool)
    q: deque[tuple[int, int]] = deque()
    for x in range(w):
        if is_candidate_bg[0, x]:
            bg_mask[0, x] = True
            q.append((0, x))
        if is_candidate_bg[h - 1, x]:
            bg_mask[h - 1, x] = True
            q.append((h - 1, x))
    for y in range(h):
        if is_candidate_bg[y, 0]:
            bg_mask[y, 0] = True
            q.append((y, 0))
        if is_candidate_bg[y, w - 1]:
            bg_mask[y, w - 1] = True
            q.append((y, w - 1))

    while q:
        cy, cx = q.popleft()
        for ny, nx in ((cy - 1, cx), (cy + 1, cx), (cy, cx - 1), (cy, cx + 1)):
            if 0 <= ny < h and 0 <= nx < w and not bg_mask[ny, nx] and is_candidate_bg[ny, nx]:
                bg_mask[ny, nx] = True
                q.append((ny, nx))

    # Also catch isolated enclosed pockets of very pure neon green (e.g. between arm and torso)
    # Skin/hair/clothes never have green_excess > 85 and g > 170
    pure_neon_green = (green_excess > 75.0) & (g > 155.0) & (dist_to_bg < 130.0)
    bg_mask = bg_mask | pure_neon_green

    # Compute alpha with soft ramp near background edges (within green_excess range)
    alpha = np.where(bg_mask, 0.0, 255.0).astype(np.float32)

    # Soften 1-2px green halo fringe adjacent to bg_mask
    # Dilate bg_mask by 2px using pure numpy slices
    def dilate(mask: np.ndarray) -> np.ndarray:
        out = mask.copy()
        out[1:, :] |= mask[:-1, :]
        out[:-1, :] |= mask[1:, :]
        out[:, 1:] |= mask[:, :-1]
        out[:, :-1] |= mask[:, 1:]
        return out

    edge_band = dilate(dilate(bg_mask)) & (~bg_mask)
    # On edge band, scale alpha down if still green-tinted
    fringe_strength = np.clip((green_excess - 12.0) / 55.0, 0.0, 1.0)
    alpha = np.where(edge_band, alpha * (1.0 - 0.85 * fringe_strength), alpha)

    # Despill green bounce near edges (and any mild green tint on non-green-costume character)
    despill_band = dilate(edge_band) & (~bg_mask)
    despill_mask = despill_band | (edge_band & (green_excess > 5.0))
    clamped_g = np.minimum(g, max_rb + 6.0)
    r_out = r.copy()
    g_out = np.where(despill_mask, clamped_g, g)
    b_out = b.copy()

    # Very slight luminance neutralizer where green excess was strong on outline pixels
    neutral_edge = edge_band & (green_excess > 18.0) & (alpha > 0)
    avg_rb = 0.5 * (r_out + b_out)
    g_out = np.where(neutral_edge, np.minimum(g_out, avg_rb + 2.0), g_out)

    # Remove tiny alpha specks
    alpha = np.where(alpha < 18.0, 0.0, alpha)

    out = np.stack(
        [
            np.clip(r_out, 0, 255).astype(np.uint8),
            np.clip(g_out, 0, 255).astype(np.uint8),
            np.clip(b_out, 0, 255).astype(np.uint8),
            np.clip(alpha, 0, 255).astype(np.uint8),
        ],
        axis=-1,
    )
    return Image.fromarray(out, mode="RGBA")


def normalize_canvas(img: Image.Image, canvas_size: int = 900, target_height_ratio: float = 0.94) -> Image.Image:
    """
    Trims transparent padding around subject and places it horizontally centered,
    bottom-aligned on a uniform square transparent canvas so shoulder/waist height
    stays consistent across pose swaps.
    """
    alpha = np.array(img.split()[3])
    ys, xs = np.where(alpha > 20)
    if len(xs) == 0 or len(ys) == 0:
        raise ValueError("Gambar hasil cutout kosong (tidak ada piksel karakter tersisa).")

    x0, x1 = int(xs.min()), int(xs.max()) + 1
    y0, y1 = int(ys.min()), int(ys.max()) + 1
    cropped = img.crop((x0, y0, x1, y1))

    cw, ch = cropped.size
    max_h = int(canvas_size * target_height_ratio)
    max_w = int(canvas_size * 0.94)
    scale = min(max_h / ch, max_w / cw)
    new_w = max(1, int(round(cw * scale)))
    new_h = max(1, int(round(ch * scale)))

    resized = cropped.resize((new_w, new_h), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (canvas_size, canvas_size), (0, 0, 0, 0))
    paste_x = (canvas_size - new_w) // 2
    paste_y = canvas_size - new_h
    canvas.paste(resized, (paste_x, paste_y), resized)
    return canvas


def process_one(src_path: Path, dst_path: Path, canvas_size: int, height_ratio: float) -> None:
    if not src_path.exists():
        raise FileNotFoundError(f"File sumber tidak ditemukan: {src_path}")
    img = Image.open(src_path)
    cut = remove_green_screen(img)
    norm = normalize_canvas(cut, canvas_size=canvas_size, target_height_ratio=height_ratio)
    dst_path.parent.mkdir(parents=True, exist_ok=True)
    norm.save(dst_path, "PNG", optimize=True)
    arr = np.array(norm.split()[3])
    opaque_pct = 100.0 * float((arr > 20).sum()) / float(arr.size)
    print(f"OK {dst_path.name}: {norm.size[0]}x{norm.size[1]}, opaque={opaque_pct:.1f}%")


def main() -> None:
    parser = argparse.ArgumentParser(description="Chroma-key cutout untuk sprite Mas Budi")
    parser.add_argument("--input", default=None, help="Single input image path")
    parser.add_argument("--output", default=None, help="Single output PNG path")
    parser.add_argument("--batch", nargs="*", default=None, help="Pairs of name=srcPath")
    parser.add_argument("--out-dir", default=None, help="Output directory for --batch")
    parser.add_argument("--size", type=int, default=900, help="Square canvas size (default 900)")
    parser.add_argument("--height-ratio", type=float, default=0.92, help="Subject height ratio")
    args = parser.parse_args()

    if args.batch:
        if not args.out_dir:
            raise SystemExit("--out-dir wajib diisi saat menggunakan --batch")
        out_dir = Path(args.out_dir)
        for item in args.batch:
            if "=" not in item:
                raise SystemExit(f"Format batch harus name=path, dapat: {item}")
            name, src = item.split("=", 1)
            # Pointing pose rises slightly higher above head; keep consistent body scale via default ratio
            ratio = args.height_ratio
            if name == "pointing":
                ratio = min(0.97, args.height_ratio + 0.04)
            process_one(Path(src), out_dir / f"{name}.png", args.size, ratio)
    elif args.input and args.output:
        process_one(Path(args.input), Path(args.output), args.size, args.height_ratio)
    else:
        raise SystemExit("Gunakan --input & --output atau --batch & --out-dir")


if __name__ == "__main__":
    main()
