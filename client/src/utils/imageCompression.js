import imageCompression from "browser-image-compression";

export async function compressImage(file) {
  const options = {
    maxSizeMB: 1,
    maxWidthOrHeight: 1920,
    useWebWorker: true,
    initialQuality: 0.8,
  };

  try {
    const compressedFile = await imageCompression(file, options);

    return new File(
      [compressedFile],
      normalizeFileName(file.name, compressedFile.type),
      { type: compressedFile.type }
    );
  } catch (error) {
    throw new Error("画像の圧縮に失敗しました");
  }
}

function normalizeFileName(originalName, mimeType) {
  const baseName = originalName.replace(/\.[^/.]+$/, "");
  const ext = mimeTypeToExt(mimeType);
  return `${baseName}.${ext}`;
}

function mimeTypeToExt(mimeType) {
  switch (mimeType) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    default:
      return "jpg";
  }
}
