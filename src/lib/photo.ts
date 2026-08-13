const MAX_BYTES = 25 * 1024 * 1024;
const MAX_EDGE = 2200;

export class PhotoError extends Error {}

function isHeic(file: File) {
  const n = file.name.toLowerCase();
  return /image\/hei[cf]/.test(file.type) || /\.(heic|heif)$/.test(n);
}

function readAsImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new PhotoError("That photo couldn't be opened. Try a JPG or PNG."));
    };
    img.src = url;
  });
}

/** Downscale very large photos so canvas work stays instant on phones. */
function shrink(img: HTMLImageElement): HTMLImageElement | HTMLCanvasElement {
  const max = Math.max(img.naturalWidth, img.naturalHeight);
  if (max <= MAX_EDGE) return img;
  const s = MAX_EDGE / max;
  const c = document.createElement("canvas");
  c.width = Math.round(img.naturalWidth * s);
  c.height = Math.round(img.naturalHeight * s);
  const ctx = c.getContext("2d");
  if (!ctx) return img;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(img, 0, 0, c.width, c.height);
  return c;
}

export type LoadedPhoto = { source: HTMLImageElement | HTMLCanvasElement; previewUrl: string };

export async function loadPhoto(file: File): Promise<LoadedPhoto> {
  if (!file) throw new PhotoError("No photo selected yet.");
  if (file.size > MAX_BYTES)
    throw new PhotoError("That photo is a bit too large. Try one under 25 MB.");

  let blob: Blob = file;

  if (isHeic(file)) {
    try {
      const { heicTo } = await import("heic-to");
      blob = await heicTo({ blob: file, type: "image/jpeg", quality: 0.92 });
    } catch {
      // Some HEIC files (or Safari-native ones) decode fine directly.
      try {
        const direct = await readAsImage(file);
        return { source: shrink(direct), previewUrl: URL.createObjectURL(file) };
      } catch {
        throw new PhotoError(
          "We couldn't read that iPhone photo. Save or export it as JPG and try again.",
        );
      }
    }
  }

  if (!/^image\//.test(blob.type) && !isHeic(file)) {
    throw new PhotoError("That file isn't an image. Try a JPG or PNG.");
  }

  const img = await readAsImage(blob);
  if (!img.naturalWidth || !img.naturalHeight)
    throw new PhotoError("That photo looks corrupt. Try another one.");
  return { source: shrink(img), previewUrl: URL.createObjectURL(blob) };
}