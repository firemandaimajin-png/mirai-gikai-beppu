import {
  CANDIDATE_STATUSES,
  CONTACT_STATUSES,
  ELECTION_RESULTS,
  SOCIAL_LINK_TYPES,
  SOURCE_CATEGORIES,
} from "@mirai-gikai/shared/elections/election-constants";
import { z } from "zod";
import { httpUrl } from "@/features/content-management/shared/utils/content-input";

const optionalDate = z
  .string()
  .trim()
  .refine(
    (value) => !value || /^\d{4}-\d{2}-\d{2}$/.test(value),
    "YYYY-MM-DD形式で入力してください"
  )
  .transform((value) => value || null);

const optionalUrl = httpUrl.transform((value) => value || null);

export const issueFieldInput = z.object({
  key: z
    .string()
    .trim()
    .min(1, "争点キーを入力してください")
    .max(100)
    .regex(
      /^[a-z0-9_]+$/,
      "争点キーは半角英小文字・数字・アンダースコアのみで入力してください"
    ),
  label: z.string().trim().min(1, "争点名を入力してください").max(100),
});

export const electionSettingsInput = z.object({
  slug: z
    .string()
    .trim()
    .min(1, "URLスラッグを入力してください")
    .max(100)
    .regex(
      /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
      "URLスラッグは半角英小文字・数字・ハイフンで入力してください"
    ),
  title: z.string().trim().min(1, "選挙タイトルを入力してください").max(200),
  is_published: z.boolean().default(false),
  show_on_top: z.boolean().default(false),
  notice_date: optionalDate,
  early_voting_start: optionalDate,
  early_voting_end: optionalDate,
  voting_date: optionalDate,
  policy_note: z.string().max(20000).default(""),
  issue_fields: z.array(issueFieldInput).max(20).default([]),
});

export const socialLinkInput = z.object({
  type: z.enum(SOCIAL_LINK_TYPES),
  url: httpUrl.refine((v) => Boolean(v), "URLを入力してください"),
  label: z
    .string()
    .trim()
    .max(100)
    .optional()
    .transform((v) => v || undefined),
});

export const pressSourceInput = z.object({
  title: z.string().trim().min(1, "出典タイトルを入力してください").max(200),
  url: httpUrl.refine((v) => Boolean(v), "出典URLを入力してください"),
  date: z
    .string()
    .trim()
    .max(30)
    .optional()
    .transform((v) => v || undefined),
});

export const electionCandidateInput = z.object({
  election_id: z.uuid("選挙IDが不正です"),
  election_slug: z.string().trim().min(1).max(100),
  district: z
    .string()
    .trim()
    .max(100)
    .nullable()
    .optional()
    .transform((v) => v || null),
  name: z.string().trim().min(1, "氏名を入力してください").max(100),
  kana: z.string().trim().max(200).default(""),
  age: z.union([
    z.literal("").transform(() => null),
    z.null(),
    z.coerce.number().int().min(18).max(120),
  ]),
  status: z.enum(CANDIDATE_STATUSES).default("新人"),
  party_support: z.string().trim().max(200).default(""),
  profile_summary: z.string().max(10000).default(""),
  policy_tags: z.array(z.string().trim().min(1).max(50)).max(20).default([]),
  avatar_url: optionalUrl.optional().default(null),
  social_links: z.array(socialLinkInput).max(20).default([]),
  source_category: z.enum(SOURCE_CATEGORIES).default("press"),
  gazette_url: optionalUrl.optional().default(null),
  gazette_published_at: optionalDate.optional().default(null),
  press_summary: z.string().max(10000).default(""),
  press_sources: z.array(pressSourceInput).max(30).default([]),
  is_ai_summarized: z.boolean().default(false),
  issue_answers: z.record(z.string(), z.string().max(5000)).default({}),
  contact_status: z.enum(CONTACT_STATUSES).default("未依頼"),
  direct_headline: z.string().trim().max(500).default(""),
  direct_answers: z.record(z.string(), z.string().max(10000)).default({}),
  answered_at: optionalDate.optional().default(null),
  official_url: optionalUrl.optional().default(null),
  sns_url: optionalUrl.optional().default(null),
  source_note: z
    .string()
    .trim()
    .max(1000)
    .nullable()
    .optional()
    .transform((v) => v || null),
  election_result: z.enum(ELECTION_RESULTS).default("none"),
  vote_count: z.union([
    z.literal("").transform(() => null),
    z.null(),
    z.coerce
      .number()
      .int()
      .min(0, "得票数は0以上の整数を入力してください")
      .max(100_000_000),
  ]),
  is_published: z.boolean().default(false),
});

export const summarizeDraftRequestInput = z.object({
  candidateName: z.string().trim().min(1).max(100),
  sourceCategory: z.enum(SOURCE_CATEGORIES).default("press"),
  sourceText: z
    .string()
    .trim()
    .min(1, "元テキストを入力してください")
    .max(50000),
  issueFields: z.array(issueFieldInput).max(20).default([]),
});
