import { MAX_UPLOAD } from "@/lib/admin/upload-limit";

const MAX_SIDE = 2000;

/**
 * At most 2000 px and 4 MB. Drawing on a canvas drops every tag of the original, the GPS position included.
 * A browser that cannot write WebP (Safari) gets JPEG instead.
 */
export async function shrinkImage(file: File): Promise<Blob | null> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d")!;
  const draw = () => context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const encode = (type: string, quality: number) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, quality));

  try {
    draw();
    let type = "image/webp";
    for (const quality of [0.85, 0.7, 0.5]) {
      let blob = await encode(type, quality);
      if (blob && blob.type !== type) {
        type = "image/jpeg";
        // JPEG has no transparency: put white behind instead of black.
        context.fillStyle = "#fff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        draw();
        blob = await encode(type, quality);
      }
      if (blob && blob.size <= MAX_UPLOAD) return blob;
    }
    return null;
  } finally {
    bitmap.close();
  }
}
