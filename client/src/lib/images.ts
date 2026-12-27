export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/gif", "image/webp"];
export const MAX_IMAGES = 5;
const MEGABYTE = 1024 * 1024;

/** GIFs are sent as they are, so they must fit; other pictures are made smaller first. */
export function isAllowedImage(file: File): boolean {
  if (!IMAGE_TYPES.includes(file.type)) return false;
  return file.size <= (file.type === "image/gif" ? 5 : 25) * MEGABYTE;
}

/**
 * Redraws a picture before it leaves the browser. That removes the place and time that phones
 * store inside photos, and makes it smaller. GIFs would lose their animation, so they are kept.
 */
export async function prepareImage(file: File, maxSide = 2000): Promise<Blob> {
  if (file.type === "image/gif") return file;
  const unreadable = () => new Error(`"${file.name}" could not be read as a picture.`);
  const bitmap = await createImageBitmap(file).catch(() => {
    throw unreadable();
  });
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(bitmap.width * scale));
  canvas.height = Math.max(1, Math.round(bitmap.height * scale));
  const context = canvas.getContext("2d");
  if (!context) throw unreadable();
  context.fillStyle = "#fff"; // JPEG has no transparency
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(unreadable())), "image/jpeg", 0.85)
  );
}

export async function toDataUrl(image: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error("The picture could not be read."));
    reader.readAsDataURL(image);
  });
}
