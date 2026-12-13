"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { storeProfileImage } from "../utils/store-profile-image";

export async function uploadPoliticianImage(input: FormData) {
  await requireAdmin();
  try {
    return { url: await storeProfileImage(input, "politician-profiles") };
  } catch (error) {
    console.error("Upload politician image error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "議員写真をアップロードできませんでした",
    };
  }
}
