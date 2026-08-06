export const MAX_AUDIO_BYTES = 500_000;

export class AudioTooLargeError extends Error {}
export class AudioDecodeError extends Error {}

function readAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new AudioDecodeError('unreadable file'));
    reader.readAsDataURL(file);
  });
}

export function dataUrlBytes(dataUrl) {
  const comma = dataUrl.indexOf(',');
  if (comma === -1) return 0;
  const body = dataUrl.length - comma - 1;
  const padding = dataUrl.endsWith('==') ? 2 : dataUrl.endsWith('=') ? 1 : 0;
  return Math.floor((body * 3) / 4) - padding;
}

/** @throws {AudioDecodeError|AudioTooLargeError} */
export async function prepareWheelAudio(file) {
  if (!file || !file.type.startsWith('audio/')) throw new AudioDecodeError('not an audio file');

  const dataUrl = await readAsDataUrl(file);
  if (dataUrlBytes(dataUrl) > MAX_AUDIO_BYTES) {
    throw new AudioTooLargeError(`${dataUrlBytes(dataUrl)} bytes, over the ${MAX_AUDIO_BYTES} budget`);
  }
  return dataUrl;
}
