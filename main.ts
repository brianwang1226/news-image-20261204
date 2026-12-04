// main.ts — news-image-20261204 entry program (Node 22, stdlib only).
//
// Copies the pre-rendered front-page image (entry.png, in this repo) to
// the output directory as /output/entry.png. No network, no randomness:
// two runs write byte-identical files.
import { copyFileSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const source = join(here, "entry.png");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const target = join(outDir, "entry.png");

const bytes = readFileSync(source);

// Gate: whole PNG, at most 1 MiB, 1024 x 1024.
if (bytes.length > 1048576) {
  throw new Error(`entry.png is ${bytes.length} bytes, over the 1 MiB cap`);
}
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
for (let i = 0; i < PNG_MAGIC.length; i++) {
  if (bytes[i] !== PNG_MAGIC[i]) throw new Error("entry.png is not a PNG");
}
const width = bytes.readUInt32BE(16);
const height = bytes.readUInt32BE(20);
if (width !== 1024 || height !== 1024) {
  throw new Error(`entry.png is ${width}x${height}, expected 1024x1024`);
}

mkdirSync(outDir, { recursive: true });
copyFileSync(source, target);
// Confirm the copy is byte-identical to the source before reporting success.
const written = readFileSync(target);
if (!written.equals(bytes)) {
  throw new Error("copied entry.png does not match the source bytes");
}
console.log(`wrote ${target} (${bytes.length} bytes, ${width}x${height})`);
