export const homepageImageLimit = 5 * 1024 * 1024;

export function validateHomepageImage(
  bytes: Uint8Array,
  mimeType: string
): "jpg" | "png" | "webp" {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return "jpg";
  if (
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47
  ) {
    return "png";
  }
  if (
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "webp";
  }
  if (mimeType.startsWith("image/")) {
    throw new Error("対応していない画像形式です");
  }
  throw new Error("画像ファイルを選択してください");
}
