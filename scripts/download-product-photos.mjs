/**
 * One-time vendor operation: self-host verified high-resolution product photos.
 * Fetches from approved source URLs, checks size/content type and writes the
 * product photo index only after a complete successful download.
 *
 * Run using Bun: bun run photos:download
 * The original brochure thumbnails remain as runtime fallbacks.
 * Review photography rights with HAHA / image rights holders before publishing.
 */
import { readFile, writeFile, mkdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const sourcesPath = path.join(root, 'src/data/productPhotoSources.json');
const indexPath = path.join(root, 'src/data/productPhotoIndex.json');
const outputDir = path.join(root, 'public/models/hires');
const sources = JSON.parse(await readFile(sourcesPath, 'utf8'));
const index = JSON.parse(await readFile(indexPath, 'utf8'));
const MAX_SIZE = 12 * 1024 * 1024;
function detectFormat(bytes) {
  if (bytes.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) return 'png';
  if (bytes.length > 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') return 'webp';
  // Wix and other CDNs can return AVIF even from image URLs ending in .png.
  if (bytes.length > 16 && bytes.toString('ascii', 4, 12).startsWith('ftypavi')) return 'avif';
  return null;
}
await mkdir(outputDir, { recursive: true });
let successful = 0;
for (const [slug, source] of Object.entries(sources)) {
  if (index[slug]?.preserveLocal) {
    console.log(`Keeping approved local front-facing photo for ${slug}`);
    continue;
  }
  let tempPath;
  try {
    const response = await fetch(source.url, { signal: AbortSignal.timeout(25000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const length = Number(response.headers.get('content-length') ?? 0);
    if (length > MAX_SIZE) throw new Error('File exceeds 12 MB');
    const bytes = Buffer.from(await response.arrayBuffer());
    if (bytes.length > MAX_SIZE || bytes.length < 1000) throw new Error('Unexpected image size');
    const actualFormat = detectFormat(bytes);
    if (!actualFormat) throw new Error('Unrecognized image content; refusing to save');
    const targetName = `${slug}.${actualFormat}`;
    const targetPath = path.join(outputDir, targetName);
    tempPath = `${targetPath}.partial`;
    await writeFile(tempPath, bytes);
    await rename(tempPath, targetPath);
    index[slug].url = `/models/hires/${targetName}`;
    successful += 1;
    console.log(`Downloaded ${slug} (${Math.ceil(bytes.length / 1024)} KiB)`);
  } catch (error) {
    if (tempPath) await rm(tempPath, { force: true });
    console.warn(`Keeping previous photo for ${slug}: ${error.message}`);
  }
}
await writeFile(indexPath, JSON.stringify(index, null, 2) + '\n');
console.log(`Vendored ${successful}/${Object.keys(sources).length} photos; remaining images still use their remote URLs.`);
if (!successful) process.exitCode = 1;
