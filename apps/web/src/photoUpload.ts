import { uploadPhoto } from './api';

const MAX_SIDE = 1200;

/**
 * Phone photos are often 4000 pixels wide and several MB. This shrinks one to at most 1200 pixels on its longer side
 * and saves it as WebP (JPG where the browser cannot write WebP), which is plenty for the shop and loads quickly.
 */
export async function preparePhoto(file: Blob): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Please choose a JPG, PNG or WebP photo.');
  let bitmap: ImageBitmap;
  try { bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }); }
  catch (error) { throw new Error('We could not open that photo. Please try a different one.', { cause: error }); }
  try {
    const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(bitmap.width * scale));
    canvas.height = Math.max(1, Math.round(bitmap.height * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('This browser cannot prepare photos. Please try another browser.');
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const toBlob = (type: string) => new Promise<Blob | null>(resolve => canvas.toBlob(resolve, type, 0.84));
    const webp = await toBlob('image/webp');
    if (webp && webp.type === 'image/webp') return webp;
    const jpeg = await toBlob('image/jpeg');
    if (jpeg) return jpeg;
    throw new Error('We could not prepare that photo. Please try a different one.');
  } finally { bitmap.close(); }
}

/** Shrinks the chosen photo, uploads it and returns the address to save on the product. */
export async function uploadProductPhoto(file: Blob): Promise<string> {
  return uploadPhoto(await preparePhoto(file));
}
