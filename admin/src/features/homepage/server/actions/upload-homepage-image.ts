"use server";

import { randomUUID } from "node:crypto";
import { createAdminClient } from "@mirai-gikai/supabase";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import {
  imageFileAccept,
  imageFileLimit,
  validateImageFile,
} from "@/features/content-management/shared/utils/image-file";

const HOMEPAGE_IMAGES_BUCKET = "homepage-images";

export async function uploadHomepageImage(input: FormData) {
  await requireAdmin();
  try {
    const file = input.get("image");
    if (!(file instanceof File) || file.size > imageFileLimit)
      throw new Error("5MB以下の画像ファイルを選んでください");
    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = validateImageFile(bytes, file.type);
    const adminClient = createAdminClient();
    const storage = adminClient.storage.from(HOMEPAGE_IMAGES_BUCKET);
    const path = `${randomUUID()}.${extension}`;
    const uploadOptions = {
      contentType: file.type,
      upsert: false,
    };
    let { error } = await storage.upload(path, bytes, uploadOptions);
    if (error?.message.toLowerCase().includes("bucket not found")) {
      const { error: createBucketError } =
        await adminClient.storage.createBucket(HOMEPAGE_IMAGES_BUCKET, {
          public: true,
          fileSizeLimit: imageFileLimit,
          allowedMimeTypes: imageFileAccept.split(","),
        });
      if (createBucketError) {
        throw new Error(
          `画像保存用バケットを作成できません: ${createBucketError.message}`
        );
      }
      ({ error } = await storage.upload(path, bytes, uploadOptions));
    }
    if (error)
      throw new Error(`画像をアップロードできません: ${error.message}`);
    return { url: storage.getPublicUrl(path).data.publicUrl };
  } catch (error) {
    console.error("Upload homepage image error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "画像をアップロードできませんでした",
    };
  }
}
