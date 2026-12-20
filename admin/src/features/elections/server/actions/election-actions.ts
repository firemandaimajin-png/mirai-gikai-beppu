"use server";

import { randomUUID } from "node:crypto";
import { createAdminClient } from "@mirai-gikai/supabase";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/features/auth/server/lib/auth-server";
import { recordId } from "@/features/content-management/shared/utils/content-input";
import {
  imageFileLimit,
  validateImageFile,
} from "@/features/content-management/shared/utils/image-file";
import {
  electionCandidateInput,
  electionSettingsInput,
} from "../../shared/utils/election-input";
import {
  createElectionCandidate,
  createElectionSetting,
  deleteElectionCandidate,
  toggleElectionCandidatePublished,
  updateElectionCandidate,
  updateElectionSetting,
} from "../repositories/election-repository";

function revalidateElectionPaths(slug?: string) {
  revalidatePath("/elections");
  revalidatePath("/");
  if (slug) {
    revalidatePath(`/elections/${slug}`, "layout");
  }
}

export async function createElectionSettingAction(input: unknown) {
  await requireAdmin();
  const parsed = electionSettingsInput.parse(input);
  const created = await createElectionSetting(parsed);
  revalidateElectionPaths(created.slug);
  return created;
}

export async function saveElectionSettingAction(id: string, input: unknown) {
  await requireAdmin();
  const parsedId = recordId.parse(id);
  const parsed = electionSettingsInput.parse(input);
  const updated = await updateElectionSetting(parsedId, parsed);
  revalidateElectionPaths(updated.slug);
  return updated;
}

export async function saveElectionCandidateAction(
  id: string | null,
  input: unknown
) {
  await requireAdmin();
  const parsed = electionCandidateInput.parse(input);
  const saved =
    id === null
      ? await createElectionCandidate(parsed)
      : await updateElectionCandidate(recordId.parse(id), parsed);
  revalidateElectionPaths(saved.election_slug);
  return saved;
}

export async function deleteElectionCandidateAction(
  id: string,
  electionSlug?: string
) {
  await requireAdmin();
  await deleteElectionCandidate(recordId.parse(id));
  revalidateElectionPaths(electionSlug);
}

export async function toggleElectionCandidatePublishedAction(
  id: string,
  isPublished: boolean
) {
  await requireAdmin();
  const updated = await toggleElectionCandidatePublished(
    recordId.parse(id),
    Boolean(isPublished)
  );
  revalidateElectionPaths(updated.election_slug);
  return updated;
}

export async function uploadCandidateAvatarAction(input: FormData) {
  await requireAdmin();
  try {
    const file = input.get("image");
    if (!(file instanceof File) || file.size > imageFileLimit) {
      throw new Error("5MB以下の画像ファイルを選んでください");
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = validateImageFile(bytes, file.type);
    const storage = createAdminClient().storage.from("election-avatars");
    const path = `${randomUUID()}.${extension}`;
    const { error } = await storage.upload(path, bytes, {
      contentType: file.type,
      upsert: false,
    });
    if (error?.message.toLowerCase().includes("bucket not found")) {
      throw new Error(
        "似顔絵の保存先がありません。Supabaseに選挙特設ページ用マイグレーションを適用してください"
      );
    }
    if (error) {
      throw new Error(`画像をアップロードできません: ${error.message}`);
    }
    return { url: storage.getPublicUrl(path).data.publicUrl };
  } catch (error) {
    console.error("Upload candidate avatar error:", error);
    return {
      error:
        error instanceof Error
          ? error.message
          : "画像をアップロードできませんでした",
    };
  }
}
