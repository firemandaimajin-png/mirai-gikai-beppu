import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import { siteConfig } from "@/config/site.config";
import type { MayorProfileInput } from "../../shared/utils/mayor-profile";

const profileColumns =
  "id,name,name_kana,birth_date,image_url,official_url,homepage,blog_url,sns_links,start_date,term_number,policy_motto,policy_heading,policy_pillars,bio";
const legacyProfileColumns =
  "id,name,name_kana,birth_date,image_url,official_url,start_date,term_number,bio";

function isMissingColumnError(error: { code?: string; message?: string }) {
  return (
    error.code === "42703" ||
    error.code === "PGRST204" ||
    /does not exist|schema cache/i.test(error.message ?? "")
  );
}

export async function listMayorsForAdmin() {
  const { data, error } = await createAdminClient()
    .from("mayor_profile")
    .select("id,name,is_current")
    .order("id");
  if (error)
    throw new Error(
      `${siteConfig.mayorLabel}一覧を取得できません: ${error.message}`
    );
  return data;
}

export async function findMayorForAdmin(id: number) {
  const supabase = createAdminClient();
  const { data, error } = await supabase
    .from("mayor_profile")
    .select(profileColumns)
    .eq("id", id)
    .single();
  if (error && isMissingColumnError(error)) {
    const fallback = await supabase
      .from("mayor_profile")
      .select(legacyProfileColumns)
      .eq("id", id)
      .single();
    if (fallback.error)
      throw new Error(
        `${siteConfig.mayorLabel}プロフィールを取得できません: ${fallback.error.message}`
      );
    return {
      ...fallback.data,
      homepage: null,
      blog_url: null,
      sns_links: null,
      policy_motto: null,
      policy_heading: null,
      policy_pillars: null,
    };
  }
  if (error)
    throw new Error(
      `${siteConfig.mayorLabel}プロフィールを取得できません: ${error.message}`
    );
  return data;
}

export async function saveMayorProfile(input: MayorProfileInput) {
  const supabase = createAdminClient();
  if (
    !input.id &&
    (input.content.start_date !== null || input.content.term_number !== null)
  ) {
    throw new Error(
      "新規登録後に「交代と任期履歴」で就任日・期数を登録してください"
    );
  }
  const result = input.id
    ? await supabase
        .from("mayor_profile")
        .update(input.content)
        .eq("id", input.id)
        .select(profileColumns)
        .maybeSingle()
    : await supabase
        .from("mayor_profile")
        .insert({ ...input.content, is_current: false })
        .select(profileColumns)
        .single();
  if (result.error) {
    throw new Error(
      `${siteConfig.mayorLabel}プロフィールの保存に失敗しました: ${result.error.message}`
    );
  }
  if (!result.data) {
    throw new Error(
      `${siteConfig.mayorLabel}情報が見つかりません。再読み込みして確認してください。`
    );
  }
  return result.data;
}
