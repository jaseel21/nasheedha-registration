export interface CompressedImageResult {
  file: File;
  previewUrl: string;
  originalSizeBytes: number;
  compressedSizeBytes: number;
  width: number;
  height: number;
}

/**
 * Compresses an uploaded image in the browser before sending it over the network.
 * Resizes to fit within 1280x1280 and encodes as WebP (or JPEG fallback).
 */
export async function compressImageClientSide(
  inputFile: File,
  maxDimension = 1280,
  quality = 0.8
): Promise<CompressedImageResult> {
  const originalSizeBytes = inputFile.size;

  // Read image into an HTMLImageElement via Object URL
  const sourceUrl = URL.createObjectURL(inputFile);

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      image.onload = () => resolve(image);
      image.onerror = () =>
        reject(new Error("Could not decode image. Please try JPG or PNG."));
      image.src = sourceUrl;
    });

    let targetWidth = img.naturalWidth || img.width;
    let targetHeight = img.naturalHeight || img.height;

    if (targetWidth > maxDimension || targetHeight > maxDimension) {
      if (targetWidth >= targetHeight) {
        targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
        targetWidth = maxDimension;
      } else {
        targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
        targetHeight = maxDimension;
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      throw new Error("Canvas 2D context is unavailable.");
    }

    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    const tryEncode = (mime: string, q: number) =>
      new Promise<Blob | null>((resolve) =>
        canvas.toBlob((blob) => resolve(blob), mime, q)
      );

    let blob = await tryEncode("image/webp", quality);
    let outputMime = "image/webp";
    let ext = "webp";

    if (!blob || blob.type !== "image/webp") {
      blob = await tryEncode("image/jpeg", quality);
      outputMime = "image/jpeg";
      ext = "jpg";
    }

    if (!blob) {
      throw new Error("Failed to compress image.");
    }

    // If compressed blob is unexpectedly larger than a tiny original, keep original
    const finalBlob =
      blob.size < originalSizeBytes ? blob : inputFile;
    const baseName = inputFile.name.replace(/\.[^.]+$/, "") || "payment";
    const compressedFile = new File(
      [finalBlob],
      `${baseName}.${finalBlob === inputFile ? "png" : ext}`,
      {
        type: finalBlob === inputFile ? inputFile.type : outputMime,
        lastModified: Date.now(),
      }
    );

    const previewUrl = URL.createObjectURL(compressedFile);

    return {
      file: compressedFile,
      previewUrl,
      originalSizeBytes,
      compressedSizeBytes: compressedFile.size,
      width: targetWidth,
      height: targetHeight,
    };
  } finally {
    URL.revokeObjectURL(sourceUrl);
  }
}
