const LONGEST = 2000;

/**
 * Redraws a picture at a sensible size. Redrawing also drops everything hidden inside the
 * file, such as where it was taken and on which phone.
 */
export async function shrink(file: File): Promise<{ blob: Blob; width: number; height: number }> {
  const picture = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const scale = Math.min(1, LONGEST / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(picture.width * scale);
  canvas.height = Math.round(picture.height * scale);
  canvas.getContext('2d')!.drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const draw = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.85));
  let blob = await draw('image/webp');
  // Some browsers cannot write WebP and silently answer with PNG.
  if (blob?.type !== 'image/webp') blob = await draw('image/jpeg');
  if (!blob) throw new Error('This browser could not read the picture.');
  return { blob, width: canvas.width, height: canvas.height };
}
