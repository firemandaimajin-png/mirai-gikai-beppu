import "server-only";

import { randomUUID } from "node:crypto";
import { createAdminClient } from "@mirai-gikai/supabase";
import {
  homepageImageLimit,
  validateHomepageImage,
} from "@/features/homepage/shared/utils/image-file";

type ProfileImageDirectory = "mayor-profiles" | "politician-profiles";

export async function storeProfileImage(
  input: FormData,
  directory: ProfileImageDirectory
) {
  const file = input.get("image");
  if (!(file instanceof File) || file.size > homepageImageLimit) {
    throw new Error("5MB以下の画像ファイルを選んでください");
  }
  const bytes = new Uint8Array(await file.arrayBuffer());
  const extension = validateHomepageImage(bytes, file.type);
  const storage = createAdminClient().storage.from("homepage-images");
  const path = `${directory}/${randomUUID()}.${extension}`;
  const { error } = await storage.upload(path, bytes, {
    contentType: file.type,
    upsert: false,
  });
  if (error) {
    throw new Error(`画像をアップロードできません: ${error.message}`);
  }
  return storage.getPublicUrl(path).data.publicUrl;
}
