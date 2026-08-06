export const MAX_IMAGE_BYTES = 600_000;

const LADDER = [
  { dim: 1024, quality: 0.85 },
  { dim: 1024, quality: 0.7 },
  { dim: 768, quality: 0.7 },
  { dim: 640, quality: 0.6 },
  { dim: 512, quality: 0.5 }
];

export class ImageTooLargeError extends Error {}
export class ImageDecodeError extends Error {}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new ImageDecodeError('unreadable file'));
    reader.readAsDataURL(file);
  });
}

export function loadImage(src) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new ImageDecodeError('not a decodable image'));
    img.src = src;
  });
}

export function dataUrlBytes(dataUrl) {
  const comma = dataUrl.indexOf(',');
  if (comma === -1) return 0;
  const body = dataUrl.length - comma - 1;
  const padding = dataUrl.endsWith('==') ? 2 : dataUrl.endsWith('=') ? 1 : 0;
  return Math.floor((body * 3) / 4) - padding;
}

function encode(img, dim, quality) {
  const scale = Math.min(1, dim / Math.max(img.width, img.height));
  const w = Math.max(1, Math.round(img.width * scale));
  const h = Math.max(1, Math.round(img.height * scale));

  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(img, 0, 0, w, h);

  // webp keeps alpha (drawings often have it) at a fraction of png's size;
  // browsers that can't encode it fall back to png automatically
  return canvas.toDataURL('image/webp', quality);
}

/** @throws {ImageDecodeError|ImageTooLargeError} */
export async function prepareWheelImage(file) {
  if (!file || !file.type.startsWith('image/')) throw new ImageDecodeError('not an image');

  const img = await loadImage(await readAsDataUrl(file));

  let smallest = null;
  for (const { dim, quality } of LADDER) {
    const encoded = encode(img, dim, quality);
    if (dataUrlBytes(encoded) <= MAX_IMAGE_BYTES) return encoded;
    smallest = encoded;
  }

  throw new ImageTooLargeError(`still ${dataUrlBytes(smallest)} bytes at the smallest step`);
}
