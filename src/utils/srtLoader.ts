const srtCache = new Map<string, string>();
const inflightRequests = new Map<string, Promise<string>>();

const ATTEMPT_TIMEOUT_MS = 4500;
const MAX_RETRIES = 4;
const RETRY_DELAY_MS = 150;

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function getCachedSrtText(url: string): string | null {
  return srtCache.has(url) ? srtCache.get(url)! : null;
}

async function fetchWithTimeout(url: string, timeoutMs: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {signal: controller.signal});
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Muat file .srt dengan cache in-memory, deduplikasi request paralel,
 * timeout per percobaan (4,5s), dan retry otomatis agar tidak pernah
 * menggantung `delayRender()` pada render multi-tab Remotion di Windows.
 */
export function fetchSrtText(url: string): Promise<string> {
  const cached = srtCache.get(url);
  if (cached !== undefined) {
    return Promise.resolve(cached);
  }

  const inflight = inflightRequests.get(url);
  if (inflight) {
    return inflight;
  }

  const promise = (async () => {
    let lastError: unknown;
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt += 1) {
      try {
        const text = await fetchWithTimeout(url, ATTEMPT_TIMEOUT_MS);
        srtCache.set(url, text);
        return text;
      } catch (err) {
        lastError = err;
        if (attempt < MAX_RETRIES) {
          await sleep(RETRY_DELAY_MS * attempt);
        }
      }
    }
    throw lastError instanceof Error
      ? lastError
      : new Error(`Gagal memuat SRT setelah ${MAX_RETRIES} percobaan: ${url}`);
  })().finally(() => {
    inflightRequests.delete(url);
  });

  inflightRequests.set(url, promise);
  return promise;
}
