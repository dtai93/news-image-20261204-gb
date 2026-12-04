import { copyFileSync, mkdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const sourcePath = join(dirname(fileURLToPath(import.meta.url)), 'entry.png');
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const destinationPath = join(resolve(outputDir), 'entry.png');
const image = readFileSync(sourcePath);
const pngSignature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

if (image.length < 24 || !image.subarray(0, 8).equals(pngSignature) || image.toString('ascii', 12, 16) !== 'IHDR') {
  console.error('entry.png has an invalid PNG header');
  process.exit(1);
}

const width = image.readUInt32BE(16);
const height = image.readUInt32BE(20);
console.log(`entry.png: ${image.length} bytes, ${width}x${height}`);

if (image.length > 1_048_576 || width > 1024 || height > 1024) {
  console.error('entry.png exceeds the allowed size or dimensions');
  process.exit(1);
}

mkdirSync(dirname(destinationPath), { recursive: true });
copyFileSync(sourcePath, destinationPath);
if (statSync(destinationPath).size !== image.length) {
  console.error('Copied entry.png size does not match the source');
  process.exit(1);
}
console.log(`copied entry.png (${image.length} bytes, ${width}x${height}) -> ${destinationPath}`);
