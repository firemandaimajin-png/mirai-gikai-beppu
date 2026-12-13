"use server";

import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { storeProfileImage } from "../utils/store-profile-image";

export async function uploadMayorImage(input: FormData) {
  await requireAdmin();
  try {
    return { url: await storeProfileImage(input, "mayor-profiles") };
  } catch (error) {
    console.error("Upload mayor image error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "顔写真をアップロードできませんでした",
    };
  }
}
