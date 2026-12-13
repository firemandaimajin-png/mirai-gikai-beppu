import "server-only";
import { createAdminClient } from "@mirai-gikai/supabase";
import type {
  OfficeChangeInput,
  OfficePerson,
} from "../../shared/utils/office-change";
import { getOfficeTermPersonFilter } from "../../shared/utils/office-change";

export async function loadOfficeHistory() {
  const db = createAdminClient();
  const [politicians, mayors, terms] = await Promise.all([
    db
      .from("politicians")
      .select("id,name,is_current")
      .neq("name", "欠番")
      .order("name"),
    db
      .from("mayor_profile")
      .select("id,name,is_current,start_date,term_number")
      .order("id"),
    db
      .from("office_terms")
      .select("*")
      .order("started_on", { ascending: false, nullsFirst: false })
      .order("id", { ascending: false }),
  ]);
  if (politicians.error || mayors.error || terms.error) {
    throw new Error(
      `任期履歴を取得できません: ${politicians.error?.message ?? mayors.error?.message ?? terms.error?.message}。必要なDB更新が適用されているか確認してください。`
    );
  }
  const people: OfficePerson[] = [
    ...mayors.data.map((person) => ({
      id: String(person.id),
      name: person.name ?? "氏名未設定",
      role: "mayor" as const,
      isCurrent: person.is_current === true,
      startDate: person.start_date,
      termNumber: person.term_number,
    })),
    ...politicians.data.map((person) => ({
      id: person.id,
      name: person.name,
      role: "councillor" as const,
      isCurrent: person.is_current,
    })),
  ];
  return { people, terms: terms.data };
}

export async function changeOffice(input: OfficeChangeInput) {
  const { data, error } = await createAdminClient().rpc("change_office_term", {
    p_role: input.role,
    p_person_id: input.personId,
    p_action: input.action,
    p_expected_term: input.expectedTerm,
    p_started_on: input.startedOn,
    p_ended_on: input.endedOn,
    p_successor_id: input.successorId,
    p_seat_number: input.seatNumber,
    p_term_number: input.termNumber,
    p_source_url: input.sourceUrl,
  });
  if (error) throw new Error(`任期の変更に失敗しました: ${error.message}`);
  return data;
}

async function reopenLatestEndedTerm(
  db: ReturnType<typeof createAdminClient>,
  role: "mayor" | "councillor",
  personId: string
) {
  const personFilter = getOfficeTermPersonFilter(role, personId);
  const { data: openTerms, error: openError } = await db
    .from("office_terms")
    .select("id")
    .eq("role", role)
    .match(personFilter)
    .is("ended_on", null)
    .limit(1);
  if (openError) {
    throw new Error(`任期履歴の確認に失敗しました: ${openError.message}`);
  }
  if (openTerms.length > 0) return;

  const { data: latestEnded, error: endedError } = await db
    .from("office_terms")
    .select("id")
    .eq("role", role)
    .match(personFilter)
    .not("ended_on", "is", null)
    .order("ended_on", { ascending: false })
    .order("id", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (endedError) {
    throw new Error(`終了済み任期の取得に失敗しました: ${endedError.message}`);
  }
  if (!latestEnded) return;

  const { error: reopenError } = await db
    .from("office_terms")
    .update({ ended_on: null })
    .eq("id", latestEnded.id);
  if (reopenError) {
    throw new Error(`任期の再開に失敗しました: ${reopenError.message}`);
  }
}

export async function restoreIncumbentRecord(input: {
  role: "mayor" | "councillor";
  id: string;
}) {
  const db = createAdminClient();
  if (input.role === "mayor") {
    const mayorId = Number(input.id);
    if (!Number.isSafeInteger(mayorId) || mayorId <= 0) {
      throw new Error("首長IDが不正です");
    }
    const { error: demoteError } = await db
      .from("mayor_profile")
      .update({ is_current: false })
      .neq("id", mayorId)
      .eq("is_current", true);
    if (demoteError) {
      throw new Error(
        `他の首長の現職解除に失敗しました: ${demoteError.message}`
      );
    }
    const { data: updatedMayor, error: restoreError } = await db
      .from("mayor_profile")
      .update({ is_current: true })
      .eq("id", mayorId)
      .select("id")
      .single();
    if (restoreError || !updatedMayor) {
      throw new Error(
        `首長を現職に戻せませんでした: ${restoreError?.message ?? "対象が見つかりません"}`
      );
    }
    await reopenLatestEndedTerm(db, "mayor", String(mayorId));
    return String(updatedMayor.id);
  }

  const { data: updatedCouncillor, error: restoreError } = await db
    .from("politicians")
    .update({ is_current: true })
    .eq("id", input.id)
    .neq("name", "欠番")
    .select("id")
    .single();
  if (restoreError || !updatedCouncillor) {
    throw new Error(
      `議員を現職に戻せませんでした: ${restoreError?.message ?? "対象が見つかりません"}`
    );
  }
  await reopenLatestEndedTerm(db, "councillor", updatedCouncillor.id);
  return updatedCouncillor.id;
}
