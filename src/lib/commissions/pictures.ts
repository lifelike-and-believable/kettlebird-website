// Makes a client's reference picture small enough to email: a JPEG at most 1600 pixels on its longer
// side, and under LIMITS.pictureBytes. Runs in the browser. Spec: docs/specs/commission-request-form.md (AC-7).
import { LIMITS } from './request';

const LONGEST = 1600;

/** Returns undefined when the browser can't read the file as a picture. */
export async function smallPicture(file: File): Promise<Blob | undefined> {
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (!image.naturalWidth || !image.naturalHeight) return undefined;
    for (let longest = LONGEST, quality = 0.85; longest >= 400; longest *= 0.75, quality = Math.max(0.6, quality - 0.1)) {
      const scale = Math.min(1, longest / Math.max(image.naturalWidth, image.naturalHeight));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext('2d');
      if (!context) return undefined;
      // JPEG has no transparency: a see-through sketch goes on white, not black.
      context.fillStyle = '#fff';
      context.fillRect(0, 0, canvas.width, canvas.height);
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, 'image/jpeg', quality));
      if (blob && blob.size <= LIMITS.pictureBytes) return blob;
    }
    return undefined;
  } catch {
    return undefined;
  } finally {
    URL.revokeObjectURL(url);
  }
}
