import {
  CANDIDATE_STATUSES,
  DEFAULT_ELECTION_SLUG,
  ELECTION_CONTACT_STATUSES,
  ELECTION_ISSUE_FIELDS,
  ELECTION_RESULTS,
  ELECTION_SOCIAL_TYPES,
  ELECTION_SOURCE_CATEGORIES,
  type ElectionCandidateRecord,
  type ElectionIssueField,
  type ElectionPressSource,
  type ElectionResult,
  type ElectionSettingsRecord,
  type ElectionSocialLink,
  type ElectionSourceCategory,
  mergeCandidateSocialLinks,
  normalizeDirectAnswers,
  normalizeIssueAnswers,
  normalizeIssueFields,
  normalizePolicyTags,
  sanitizeHttpUrl,
} from "@mirai-gikai/shared/election/mayor-election";
import { z } from "zod";

const dateStringSchema = z
  .string()
  .trim()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "日付は YYYY-MM-DD 形式で入力してください");

const optionalDateStringSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || /^\d{4}-\d{2}-\d{2}$/.test(val),
    "日付は YYYY-MM-DD 形式で入力してください"
  )
  .transform((val) => (val === "" ? null : val));

const optionalHttpUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => val === "" || sanitizeHttpUrl(val) !== null,
    "URLは http:// または https:// で始まる有効な形式で入力してください"
  )
  .transform((val) => sanitizeHttpUrl(val));

const requiredHttpUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) => sanitizeHttpUrl(val) !== null,
    "URLは http:// または https:// で始まる有効な形式で入力してください"
  )
  .transform((val) => sanitizeHttpUrl(val) as string);

export const socialLinkItemSchema = z.object({
  type: z.enum(ELECTION_SOCIAL_TYPES),
  url: requiredHttpUrlSchema,
  label: z
    .string()
    .trim()
    .max(60)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const pressSourceItemSchema = z.object({
  title: z.string().trim().min(1, "出典タイトルを入力してください").max(160),
  url: requiredHttpUrlSchema,
  date: z
    .string()
    .trim()
    .max(40)
    .optional()
    .transform((val) => (val && val.length > 0 ? val : undefined)),
});

export const issueFieldItemSchema = z.object({
  key: z
    .string()
    .trim()
    .min(1, "争点キーを入力してください")
    .max(60)
    .regex(/^[a-z0-9_]+$/, "争点キーは半角英小文字・数字・_ のみ使用できます"),
  label: z.string().trim().min(1, "争点名を入力してください").max(80),
});

export const electionSettingsPayloadSchema = z
  .object({
    slug: z.string().trim().min(1).default(DEFAULT_ELECTION_SLUG),
    title: z.string().trim().min(1, "タイトルを入力してください").max(120),
    isPublished: z.boolean(),
    showOnTop: z.boolean(),
    noticeDate: dateStringSchema,
    earlyVotingStart: dateStringSchema,
    earlyVotingEnd: dateStringSchema,
    votingDate: dateStringSchema,
    policyNote: z.string().trim().max(4000),
    issueFields: z
      .array(issueFieldItemSchema)
      .default([])
      .transform((items) => normalizeIssueFields(items)),
  })
  .refine(
    (data) =>
      data.noticeDate <= data.earlyVotingStart &&
      data.earlyVotingStart <= data.earlyVotingEnd &&
      data.earlyVotingEnd < data.votingDate,
    {
      message:
        "日程は「告示日 <= 期日前投票開始 <= 期日前投票終了 < 投開票日」の順にしてください",
    }
  );

export type ElectionSettingsPayload = z.infer<
  typeof electionSettingsPayloadSchema
>;

export const electionCandidatePayloadSchema = z.object({
  id: z.string().uuid().optional(),
  electionId: z.string().uuid().nullable().optional(),
  electionSlug: z.string().trim().min(1).default(DEFAULT_ELECTION_SLUG),
  district: z
    .string()
    .trim()
    .max(80)
    .nullable()
    .optional()
    .transform((val) => (val && val.length > 0 ? val : null)),
  name: z.string().trim().min(1, "氏名を入力してください").max(80),
  kana: z.string().trim().min(1, "ふりがなを入力してください").max(120),
  age: z
    .union([z.number().int().min(0).max(120), z.null()])
    .optional()
    .transform((val) => (val === undefined ? null : val)),
  status: z.enum(CANDIDATE_STATUSES),
  partySupport: z.string().trim().max(120).default("未発表"),
  profileSummary: z.string().trim().max(1000).default(""),
  policyTags: z
    .union([z.string(), z.array(z.string())])
    .transform((val) => normalizePolicyTags(val)),
  avatarUrl: optionalHttpUrlSchema.nullable().default(null),
  socialLinks: z.array(socialLinkItemSchema).default([]),
  sourceCategory: z.enum(ELECTION_SOURCE_CATEGORIES).default("press"),
  gazetteUrl: optionalHttpUrlSchema.nullable().default(null),
  gazettePublishedAt: optionalDateStringSchema.nullable().default(null),
  pressSummary: z.string().trim().max(3000).default(""),
  pressSources: z.array(pressSourceItemSchema).default([]),
  isAiSummarized: z.boolean().default(false),
  issueAnswers: z.unknown().transform((val) => normalizeIssueAnswers(val)),
  contactStatus: z.enum(ELECTION_CONTACT_STATUSES).default("未依頼"),
  directHeadline: z.string().trim().max(300).default(""),
  directAnswers: z.unknown().transform((val) => normalizeDirectAnswers(val)),
  answeredAt: optionalDateStringSchema.nullable().default(null),
  officialUrl: optionalHttpUrlSchema.nullable().default(null),
  snsUrl: optionalHttpUrlSchema.nullable().default(null),
  sourceNote: z.string().trim().max(300).default(""),
  electionResult: z.enum(ELECTION_RESULTS).default("none"),
  voteCount: z
    .union([z.number().int().min(0), z.null()])
    .optional()
    .transform((val) => (val === undefined ? null : val)),
  isPublished: z.boolean().default(false),
});

export type ElectionCandidatePayload = z.infer<
  typeof electionCandidatePayloadSchema
>;

export interface SocialLinkFormItem extends ElectionSocialLink {
  _uid: string;
}

export interface PressSourceFormItem extends ElectionPressSource {
  _uid: string;
}

export interface CandidateFormState {
  id: string | undefined;
  electionId: string | null;
  electionSlug: string;
  district: string;
  name: string;
  kana: string;
  age: string;
  status: ElectionCandidateRecord["status"];
  partySupport: string;
  profileSummary: string;
  policyTagsText: string;
  avatarUrl: string;
  socialLinks: SocialLinkFormItem[];
  sourceCategory: ElectionSourceCategory;
  gazetteUrl: string;
  gazettePublishedAt: string;
  pressSummary: string;
  pressSources: PressSourceFormItem[];
  isAiSummarized: boolean;
  issueAnswers: ElectionCandidateRecord["issueAnswers"];
  contactStatus: ElectionCandidateRecord["contactStatus"];
  directHeadline: string;
  directAnswers: ElectionCandidateRecord["directAnswers"];
  answeredAt: string;
  sourceNote: string;
  electionResult: ElectionResult;
  voteCount: string;
  isPublished: boolean;
}

export function createDefaultCandidateFormState(
  electionSlug: string = DEFAULT_ELECTION_SLUG,
  electionId: string | null = null
): CandidateFormState {
  return {
    id: undefined,
    electionId,
    electionSlug,
    district: "",
    name: "",
    kana: "",
    age: "",
    status: "新人",
    partySupport: "無所属・推薦未発表",
    profileSummary: "",
    policyTagsText: "",
    avatarUrl: "",
    socialLinks: [],
    sourceCategory: "press",
    gazetteUrl: "",
    gazettePublishedAt: "",
    pressSummary: "",
    pressSources: [],
    isAiSummarized: false,
    issueAnswers: normalizeIssueAnswers(null),
    contactStatus: "未依頼",
    directHeadline: "",
    directAnswers: normalizeDirectAnswers(null),
    answeredAt: "",
    sourceNote: "",
    electionResult: "none",
    voteCount: "",
    isPublished: false,
  };
}

export function candidateToFormState(
  candidate: ElectionCandidateRecord
): CandidateFormState {
  return {
    id: candidate.id,
    electionId: candidate.electionId,
    electionSlug: candidate.electionSlug,
    district: candidate.district ?? "",
    name: candidate.name,
    kana: candidate.kana,
    age: candidate.age !== null ? String(candidate.age) : "",
    status: candidate.status,
    partySupport: candidate.partySupport,
    profileSummary: candidate.profileSummary,
    policyTagsText: candidate.policyTags.join("、"),
    avatarUrl: candidate.avatarUrl ?? "",
    socialLinks: mergeCandidateSocialLinks(
      candidate.socialLinks,
      candidate.officialUrl,
      candidate.snsUrl
    ).map((link, index) => ({
      ...link,
      _uid: `${candidate.id}-social-${index}`,
    })),
    sourceCategory: candidate.sourceCategory,
    gazetteUrl: candidate.gazetteUrl ?? "",
    gazettePublishedAt: candidate.gazettePublishedAt ?? "",
    pressSummary: candidate.pressSummary,
    pressSources: candidate.pressSources.map((s, index) => ({
      ...s,
      _uid: `${candidate.id}-source-${index}`,
    })),
    isAiSummarized: candidate.isAiSummarized,
    issueAnswers: { ...candidate.issueAnswers },
    contactStatus: candidate.contactStatus,
    directHeadline: candidate.directHeadline,
    directAnswers: { ...candidate.directAnswers },
    answeredAt: candidate.answeredAt ?? "",
    sourceNote: candidate.sourceNote,
    electionResult: candidate.electionResult,
    voteCount: candidate.voteCount !== null ? String(candidate.voteCount) : "",
    isPublished: candidate.isPublished,
  };
}

export interface IssueFieldFormItem extends ElectionIssueField {
  _uid: string;
}

export function settingsToFormState(settings: ElectionSettingsRecord) {
  return {
    slug: settings.slug,
    title: settings.title,
    isPublished: settings.isPublished,
    showOnTop: settings.showOnTop,
    noticeDate: settings.noticeDate,
    earlyVotingStart: settings.earlyVotingStart,
    earlyVotingEnd: settings.earlyVotingEnd,
    votingDate: settings.votingDate,
    policyNote: settings.policyNote,
    issueFields: normalizeIssueFields(settings.issueFields).map(
      (field, index) => ({
        ...field,
        _uid: `issue-${field.key}-${index}`,
      })
    ),
  };
}

export { ELECTION_ISSUE_FIELDS };
