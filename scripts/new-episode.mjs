import fs from 'node:fs';
import path from 'node:path';

const [, , rawNumber, rawSlug] = process.argv;

if (!rawNumber || !rawSlug) {
  console.error('Cara pakai: npm run new-episode -- 002 judul-episode');
  process.exit(1);
}

const number = String(rawNumber).padStart(3, '0');
const slug = rawSlug
  .toLowerCase()
  .replace(/[^a-z0-9-]+/g, '-')
  .replace(/^-+|-+$/g, '');

const today = new Date().toISOString().slice(0, 10);
const episodeDirName = `${number}_${today}_${slug}`;

const rootDir = process.cwd();
const templateDir = path.join(rootDir, 'results', '_template');
const targetDir = path.join(rootDir, 'results', episodeDirName);
const publicImagesDir = path.join(rootDir, 'public', 'episodes', episodeDirName, 'images');

if (fs.existsSync(targetDir)) {
  console.error(`Folder episode sudah ada: ${targetDir}`);
  process.exit(1);
}

fs.cpSync(templateDir, targetDir, {recursive: true});
fs.mkdirSync(publicImagesDir, {recursive: true});

console.log(`Episode baru berhasil dibuat!`);
console.log(`- Folder hasil : results/${episodeDirName}/`);
console.log(`- Folder aset  : public/episodes/${episodeDirName}/images/`);
