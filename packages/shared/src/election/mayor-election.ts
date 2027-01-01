export const DEFAULT_ELECTION_SLUG = "beppu-city-mayor-2027" as const;

export const SHOW_ELECTION_DISTRICT = false;

export const CANDIDATE_STATUSES = ["現職", "新人", "元職"] as const;
export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number];

export const ELECTION_SOURCE_CATEGORIES = [
  "press",
  "gazette",
  "hybrid",
] as const;
export type ElectionSourceCategory =
  (typeof ELECTION_SOURCE_CATEGORIES)[number];

export const ELECTION_SOURCE_CATEGORY_OPTIONS: ReadonlyArray<{
  value: ElectionSourceCategory;
  label: string;
}> = [
  { value: "press", label: "報道・会見ベース" },
  { value: "gazette", label: "選挙公報ベース" },
  { value: "hybrid", label: "併用（公報優先）" },
];

export const ELECTION_SOCIAL_TYPES = [
  "公式サイト",
  "X",
  "Instagram",
  "YouTube",
  "Facebook",
  "LINE公式",
  "TikTok",
  "note",
  "選挙ドットコム",
] as const;
export type ElectionSocialType = (typeof ELECTION_SOCIAL_TYPES)[number];

export interface ElectionSocialLink {
  type: ElectionSocialType;
  url: string;
  label?: string;
}

export interface ElectionPressSource {
  title: string;
  url: string;
  date?: string;
}

export const ELECTION_CONTACT_STATUSES = [
  "未依頼",
  "依頼中",
  "回答済",
  "回答辞退",
] as const;
export type ElectionContactStatus = (typeof ELECTION_CONTACT_STATUSES)[number];

export const ELECTION_RESULTS = [
  "none",
  "projected",
  "elected",
  "uncontested",
] as const;
export type ElectionResult = (typeof ELECTION_RESULTS)[number];

export const ELECTION_RESULT_OPTIONS: readonly {
  value: ElectionResult;
  label: string;
}[] = [
  { value: "none", label: "設定なし（開票前・結果非表示）" },
  { value: "projected", label: "当確" },
  { value: "elected", label: "当選" },
  { value: "uncontested", label: "無投票当選" },
] as const;

export interface ElectionIssueField {
  key: string;
  label: string;
}

export const ELECTION_ISSUE_FIELDS: readonly ElectionIssueField[] = [
  { key: "childcare_education", label: "子育て・教育" },
  { key: "economy_industry", label: "経済・産業" },
  { key: "transport_machizukuri", label: "交通・まちづくり" },
  { key: "admin_dx", label: "行財政・DX" },
] as const;

export type ElectionIssueKey = string;
export type ElectionIssueAnswers = Record<string, string>;

export const ELECTION_DIRECT_QUESTION_FIELDS = [
  { key: "vision", label: "市政運営の基本方針・ビジョン" },
  { key: "priority_policy", label: "最優先で取り組みたい施策" },
  { key: "citizen_message", label: "有権者・市民へのメッセージ" },
] as const;

export type ElectionDirectQuestionKey =
  (typeof ELECTION_DIRECT_QUESTION_FIELDS)[number]["key"];
export type ElectionDirectAnswers = Record<ElectionDirectQuestionKey, string>;

export interface ElectionSettingsRecord {
  id: string;
  slug: string;
  title: string;
  isPublished: boolean;
  showOnTop: boolean;
  noticeDate: string;
  earlyVotingStart: string;
  earlyVotingEnd: string;
  votingDate: string;
  policyNote: string;
  issueFields: ElectionIssueField[];
  updatedAt: string;
}

export interface ElectionCandidateRecord {
  id: string;
  electionId: string | null;
  electionSlug: string;
  district: string | null;
  name: string;
  kana: string;
  age: number | null;
  status: CandidateStatus;
  partySupport: string;
  profileSummary: string;
  policyTags: string[];
  avatarUrl: string | null;
  socialLinks: ElectionSocialLink[];
  sourceCategory: ElectionSourceCategory;
  gazetteUrl: string | null;
  gazettePublishedAt: string | null;
  pressSummary: string;
  pressSources: ElectionPressSource[];
  isAiSummarized: boolean;
  issueAnswers: ElectionIssueAnswers;
  contactStatus: ElectionContactStatus;
  directHeadline: string;
  directAnswers: ElectionDirectAnswers;
  answeredAt: string | null;
  officialUrl: string | null;
  snsUrl: string | null;
  sourceNote: string;
  electionResult: ElectionResult;
  voteCount: number | null;
  isPublished: boolean;
  updatedAt: string;
}

export function createEmptyIssueAnswers(
  fields: readonly ElectionIssueField[] = ELECTION_ISSUE_FIELDS
): ElectionIssueAnswers {
  const answers: ElectionIssueAnswers = {};
  for (const field of fields) {
    answers[field.key] = "";
  }
  return answers;
}

export function createEmptyDirectAnswers(): ElectionDirectAnswers {
  return {
    vision: "",
    priority_policy: "",
    citizen_message: "",
  };
}

/**
 * 選挙設定の争点テーマ配列を正規化する（未設定・空の場合はデフォルト4分野を返す）。
 */
export function normalizeIssueFields(value: unknown): ElectionIssueField[] {
  if (!Array.isArray(value)) {
    return ELECTION_ISSUE_FIELDS.map((f) => ({ ...f }));
  }
  const seen = new Set<string>();
  const result: ElectionIssueField[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const key = typeof rec.key === "string" ? rec.key.trim() : "";
    const label = typeof rec.label === "string" ? rec.label.trim() : "";
    if (!key || !label || seen.has(key)) continue;
    seen.add(key);
    result.push({ key, label });
  }
  return result.length > 0
    ? result
    : ELECTION_ISSUE_FIELDS.map((f) => ({ ...f }));
}

/**
 * 情報源区分を安全な値に正規化する。
 */
export function normalizeSourceCategory(
  value: unknown
): ElectionSourceCategory {
  if (value === "gazette" || value === "hybrid" || value === "press") {
    return value;
  }
  return "press";
}

/**
 * 情報源区分と AI 整理フラグに応じた公開用ラベルを返す。
 */
export function getElectionSourceSummaryLabel(
  sourceCategory: ElectionSourceCategory,
  isAiSummarized: boolean
): string {
  if (sourceCategory === "gazette") {
    return isAiSummarized
      ? "選挙公報（公式）をもとにAIで整理"
      : "選挙公報（公式）ベースの情報";
  }
  if (sourceCategory === "hybrid") {
    return isAiSummarized
      ? "選挙公報・報道をもとにAIで整理"
      : "選挙公報・報道ベースの情報";
  }
  return isAiSummarized
    ? "報道・会見をもとにAIで整理"
    : "報道・会見ベースの情報";
}

/**
 * DBの jsonb 値から争点回答を安全に正規化する（動的キーも保持する）。
 */
export function normalizeIssueAnswers(
  value: unknown,
  fields: readonly ElectionIssueField[] = ELECTION_ISSUE_FIELDS
): ElectionIssueAnswers {
  const base = createEmptyIssueAnswers(fields);
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return base;
  }
  const record = value as Record<string, unknown>;
  for (const [key, raw] of Object.entries(record)) {
    if (typeof raw === "string") {
      base[key] = raw.trim();
    }
  }
  return base;
}

/**
 * DBの jsonb 値から本人回答を安全に正規化する。
 */
export function normalizeDirectAnswers(value: unknown): ElectionDirectAnswers {
  const base = createEmptyDirectAnswers();
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return base;
  }
  const record = value as Record<string, unknown>;
  for (const field of ELECTION_DIRECT_QUESTION_FIELDS) {
    const raw = record[field.key];
    base[field.key] = typeof raw === "string" ? raw.trim() : "";
  }
  return base;
}

/**
 * SNS リンク配列を安全に正規化する。
 */
export function normalizeSocialLinks(value: unknown): ElectionSocialLink[] {
  if (!Array.isArray(value)) return [];
  const validTypes = new Set<string>(ELECTION_SOCIAL_TYPES);
  const result: ElectionSocialLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const rawType = typeof rec.type === "string" ? rec.type.trim() : "";
    const url = sanitizeHttpUrl(typeof rec.url === "string" ? rec.url : null);
    if (!url || !validTypes.has(rawType)) continue;
    const label =
      typeof rec.label === "string" && rec.label.trim() !== ""
        ? rec.label.trim()
        : undefined;
    result.push({
      type: rawType as ElectionSocialType,
      url,
      ...(label ? { label } : {}),
    });
  }
  return result;
}

/**
 * 旧 officialUrl / snsUrl との後方互換を保ちながら socialLinks を統合する。
 */
export function mergeCandidateSocialLinks(
  socialLinks: readonly ElectionSocialLink[],
  officialUrl?: string | null,
  snsUrl?: string | null
): ElectionSocialLink[] {
  if (socialLinks.length > 0) return [...socialLinks];
  const merged: ElectionSocialLink[] = [];
  const safeOfficial = sanitizeHttpUrl(officialUrl);
  if (safeOfficial) {
    merged.push({ type: "公式サイト", url: safeOfficial });
  }
  const safeSns = sanitizeHttpUrl(snsUrl);
  if (safeSns) {
    merged.push({ type: "X", url: safeSns });
  }
  return merged;
}

/**
 * 出典リンク配列を安全に正規化する。
 */
export function normalizePressSources(value: unknown): ElectionPressSource[] {
  if (!Array.isArray(value)) return [];
  const result: ElectionPressSource[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object" || Array.isArray(item)) continue;
    const rec = item as Record<string, unknown>;
    const title = typeof rec.title === "string" ? rec.title.trim() : "";
    const url = sanitizeHttpUrl(typeof rec.url === "string" ? rec.url : null);
    if (!title || !url) continue;
    const date =
      typeof rec.date === "string" && rec.date.trim() !== ""
        ? rec.date.trim()
        : undefined;
    result.push({
      title,
      url,
      ...(date ? { date } : {}),
    });
  }
  return result;
}

/**
 * 主な主張タグを改行・読点・カンマ区切りまたは配列から正規化する。
 */
export function normalizePolicyTags(
  input: string | readonly string[] | null | undefined
): string[] {
  if (!input) return [];
  const rawItems =
    typeof input === "string" ? input.split(/[\n,、，]+/g) : input;
  const seen = new Set<string>();
  const result: string[] = [];
  for (const item of rawItems) {
    if (typeof item !== "string") continue;
    const trimmed = item.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    result.push(trimmed);
  }
  return result;
}

/**
 * 外部リンクとして安全な http / https URL のみを許可する。
 */
export function sanitizeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/**
 * 立候補予定者をふりがな五十音順で安定ソートする。
 */
export function sortCandidatesByKana<
  T extends { kana: string; name: string },
>(candidates: readonly T[]): T[] {
  return [...candidates].sort((a, b) => {
    const kanaOrder = a.kana.localeCompare(b.kana, "ja");
    if (kanaOrder !== 0) return kanaOrder;
    return a.name.localeCompare(b.name, "ja");
  });
}

const WEEKDAYS_JA = ["日", "月", "火", "水", "木", "金", "土"] as const;

/**
 * YYYY-MM-DD 形式の日付を「2027年4月18日（日）」形式に整形する。
 */
export function formatElectionDateJa(dateText: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText.trim());
  if (!match) return dateText;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, month - 1, day));
  if (
    utcDate.getUTCFullYear() !== year ||
    utcDate.getUTCMonth() !== month - 1 ||
    utcDate.getUTCDate() !== day
  ) {
    return dateText;
  }
  const weekday = WEEKDAYS_JA[utcDate.getUTCDay()];
  return `${year}年${month}月${day}日（${weekday}）`;
}

/**
 * 特設ページ自体が公開状態かどうか。
 */
export function isElectionPubliclyVisible(
  settings: Pick<ElectionSettingsRecord, "isPublished"> | null | undefined
): boolean {
  return Boolean(settings?.isPublished);
}

/**
 * トップページ導線を表示してよいか（特設ページ公開 AND トップ表示ON の両方が必要）。
 */
export function shouldShowElectionTopBanner(
  settings:
    | Pick<ElectionSettingsRecord, "isPublished" | "showOnTop">
    | null
    | undefined
): boolean {
  return Boolean(settings?.isPublished && settings?.showOnTop);
}

/**
 * 選挙結果区分を安全に正規化する。
 */
export function normalizeElectionResult(value: unknown): ElectionResult {
  if (
    value === "projected" ||
    value === "elected" ||
    value === "uncontested" ||
    value === "none"
  ) {
    return value;
  }
  return "none";
}

/**
 * 公開画面に表示する当選・当確バッジ文言を返す（未確定時は null）。
 */
export function getElectionResultBadgeLabel(
  result: ElectionResult
): string | null {
  switch (result) {
    case "projected":
      return "当確";
    case "elected":
      return "当選";
    case "uncontested":
      return "無投票当選";
    default:
      return null;
  }
}

/**
 * 得票数を「123,456票」形式に整形する（未設定時は null）。
 */
export function formatVoteCountJa(
  voteCount: number | null | undefined
): string | null {
  if (
    typeof voteCount !== "number" ||
    !Number.isFinite(voteCount) ||
    voteCount < 0
  ) {
    return null;
  }
  return `${Math.trunc(voteCount).toLocaleString("ja-JP")}票`;
}

/**
 * いずれかの候補者に当選・当確結果が設定されているか判定する。
 */
export function hasAnyElectionResult(
  candidates: readonly Pick<ElectionCandidateRecord, "electionResult">[]
): boolean {
  return candidates.some((c) => c.electionResult !== "none");
}

/**
 * JST（Asia/Tokyo）の YYYY-MM-DD 文字列を返す。
 */
export function getTodayJstDateString(now: Date = new Date()): string {
  const jstMs = now.getTime() + 9 * 60 * 60 * 1000;
  return new Date(jstMs).toISOString().slice(0, 10);
}

/**
 * 告示日（noticeDate）を基準に「立候補予定者」または「立候補者」を返す。
 */
export function getCandidateTermByNoticeDate(
  noticeDate: string,
  todayJst: string = getTodayJstDateString()
): "立候補者" | "立候補予定者" {
  const normalized = noticeDate.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return "立候補予定者";
  }
  return todayJst >= normalized ? "立候補者" : "立候補予定者";
}
