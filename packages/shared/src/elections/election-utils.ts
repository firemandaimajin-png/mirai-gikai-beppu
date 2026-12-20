import {
  DEFAULT_ISSUE_FIELDS,
  ELECTION_RESULTS,
  type ElectionIssueField,
  type ElectionPressSource,
  type ElectionResult,
  type ElectionSocialLink,
  SOCIAL_LINK_TYPES,
  SOURCE_CATEGORIES,
  SOURCE_CATEGORY_LABELS,
  type SocialLinkType,
  type SourceCategory,
} from "./election-constants";

const WEEKDAYS_JA = ["日", "月", "火", "水", "木", "金", "土"] as const;

export function getTodayJstDateString(now: Date = new Date()): string {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

export function getCandidateTermByNoticeDate(
  noticeDate: string | null | undefined,
  todayJst: string = getTodayJstDateString()
): "立候補予定者" | "立候補者" {
  const trimmed = noticeDate?.trim();
  if (!trimmed) return "立候補予定者";
  return todayJst < trimmed ? "立候補予定者" : "立候補者";
}

export function normalizeElectionResult(value: unknown): ElectionResult {
  if (
    typeof value === "string" &&
    (ELECTION_RESULTS as readonly string[]).includes(value)
  ) {
    return value as ElectionResult;
  }
  return "none";
}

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

export function hasAnyElectionResult(
  candidates: readonly { election_result?: string | null }[]
): boolean {
  return candidates.some(
    (candidate) => normalizeElectionResult(candidate.election_result) !== "none"
  );
}

export function normalizeVoteCount(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  const num =
    typeof value === "number"
      ? value
      : typeof value === "string"
        ? Number(value.trim())
        : Number.NaN;
  if (!Number.isFinite(num) || num < 0) return null;
  return Math.floor(num);
}

export function formatVoteCountJa(
  voteCount: number | null | undefined
): string | null {
  const normalized = normalizeVoteCount(voteCount);
  if (normalized === null) return null;
  return `${normalized.toLocaleString("ja-JP")}票`;
}

export function sortCandidatesByKana<
  T extends { kana?: string | null; name: string },
>(candidates: readonly T[]): T[] {
  return [...candidates].sort((a, b) => {
    const ka = (a.kana ?? "").trim() || a.name;
    const kb = (b.kana ?? "").trim() || b.name;
    const cmp = ka.localeCompare(kb, "ja");
    if (cmp !== 0) return cmp;
    return a.name.localeCompare(b.name, "ja");
  });
}

export function extractDistricts(
  candidates: readonly { district?: string | null }[]
): string[] {
  const set = new Set<string>();
  for (const candidate of candidates) {
    const d = candidate.district?.trim();
    if (d) set.add(d);
  }
  return Array.from(set);
}

export function filterCandidatesByDistrict<
  T extends { district?: string | null },
>(candidates: readonly T[], district: string | null | undefined): T[] {
  const target = district?.trim();
  if (!target) return [...candidates];
  return candidates.filter((c) => c.district?.trim() === target);
}

export function normalizeHttpUrl(
  url: string | null | undefined
): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (
      (parsed.protocol !== "http:" && parsed.protocol !== "https:") ||
      parsed.username ||
      parsed.password
    ) {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

export function normalizeSocialLinks(value: unknown): ElectionSocialLink[] {
  if (!Array.isArray(value)) return [];
  const result: ElectionSocialLink[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    const type = raw.type;
    const url = normalizeHttpUrl(
      typeof raw.url === "string" ? raw.url : undefined
    );
    if (
      typeof type !== "string" ||
      !(SOCIAL_LINK_TYPES as readonly string[]).includes(type) ||
      !url
    ) {
      continue;
    }
    const label =
      typeof raw.label === "string" && raw.label.trim()
        ? raw.label.trim()
        : undefined;
    result.push({
      type: type as SocialLinkType,
      url,
      ...(label ? { label } : {}),
    });
  }
  return result;
}

export function normalizePressSources(value: unknown): ElectionPressSource[] {
  if (!Array.isArray(value)) return [];
  const result: ElectionPressSource[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    const title = typeof raw.title === "string" ? raw.title.trim() : "";
    const url = normalizeHttpUrl(
      typeof raw.url === "string" ? raw.url : undefined
    );
    if (!title || !url) continue;
    const date =
      typeof raw.date === "string" && raw.date.trim()
        ? raw.date.trim()
        : undefined;
    result.push({ title, url, ...(date ? { date } : {}) });
  }
  return result;
}

export function normalizeIssueFields(value: unknown): ElectionIssueField[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: ElectionIssueField[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const raw = item as Record<string, unknown>;
    const key = typeof raw.key === "string" ? raw.key.trim() : "";
    const label = typeof raw.label === "string" ? raw.label.trim() : "";
    if (!key || !label || seen.has(key)) continue;
    seen.add(key);
    result.push({ key, label });
  }
  return result;
}

export function resolveEffectiveIssueFields(
  issueFields: unknown
): ElectionIssueField[] {
  const normalized = normalizeIssueFields(issueFields);
  return normalized.length > 0 ? normalized : [...DEFAULT_ISSUE_FIELDS];
}

export function normalizeRecordTextMap(value: unknown): Record<string, string> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const result: Record<string, string> = {};
  for (const [key, val] of Object.entries(value)) {
    const trimmedKey = key.trim();
    if (!trimmedKey || typeof val !== "string") continue;
    const trimmedVal = val.trim();
    if (trimmedVal) result[trimmedKey] = trimmedVal;
  }
  return result;
}

export function getPressSourceDisplayLabel(category: unknown): string {
  if (
    typeof category === "string" &&
    (SOURCE_CATEGORIES as readonly string[]).includes(category)
  ) {
    return SOURCE_CATEGORY_LABELS[category as SourceCategory];
  }
  return SOURCE_CATEGORY_LABELS.press;
}

export function formatDateWithWeekdayJa(
  dateStr: string | null | undefined
): string | null {
  const trimmed = dateStr?.trim();
  if (!trimmed) return null;
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  const weekday = WEEKDAYS_JA[date.getUTCDay()];
  return `${year}年${month}月${day}日（${weekday}）`;
}

export function shouldShowElectionOnTop(
  setting:
    | { is_published?: boolean | null; show_on_top?: boolean | null }
    | null
    | undefined
): boolean {
  return Boolean(setting?.is_published && setting?.show_on_top);
}
