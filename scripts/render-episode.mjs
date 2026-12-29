import {execFileSync} from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const [, , episodeFolder] = process.argv;

if (!episodeFolder) {
  console.error('Cara pakai: npm run render -- 001_contoh-pembuka');
  process.exit(1);
}

const outputDir = path.join(process.cwd(), 'results', episodeFolder, 'output');
fs.mkdirSync(outputDir, {recursive: true});

const outputFile = path.join(outputDir, `${episodeFolder}_1920x1080_30fps.mp4`);

console.log(`Merender ${episodeFolder} ke ${outputFile} ...`);

execFileSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['remotion', 'render', 'src/index.ts', 'StoryVideo', outputFile],
  {stdio: 'inherit'},
);
