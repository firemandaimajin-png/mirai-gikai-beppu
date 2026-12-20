export const CANDIDATE_STATUSES = ["現職", "新人", "元職"] as const;
export type CandidateStatus = (typeof CANDIDATE_STATUSES)[number];

export const CONTACT_STATUSES = [
  "未依頼",
  "依頼中",
  "回答済",
  "回答辞退",
] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export const SOURCE_CATEGORIES = ["press", "gazette", "hybrid"] as const;
export type SourceCategory = (typeof SOURCE_CATEGORIES)[number];

export const SOURCE_CATEGORY_LABELS: Record<SourceCategory, string> = {
  press: "報道・公式発信ベース",
  gazette: "選挙公報ベース",
  hybrid: "選挙公報＋報道ベース",
};

export const ELECTION_RESULTS = [
  "none",
  "projected",
  "elected",
  "uncontested",
] as const;
export type ElectionResult = (typeof ELECTION_RESULTS)[number];

export const ELECTION_RESULT_LABELS: Record<ElectionResult, string> = {
  none: "設定なし",
  projected: "当確",
  elected: "当選",
  uncontested: "無投票当選",
};

export type ElectionIssueField = {
  key: string;
  label: string;
};

export const DEFAULT_ISSUE_FIELDS: readonly ElectionIssueField[] = [
  { key: "economy_industry", label: "経済・産業・観光" },
  { key: "childcare_education", label: "子育て・教育" },
  { key: "welfare_medical", label: "福祉・医療・防災" },
  { key: "administration_finance", label: "行財政・まちづくり" },
];

export const SOCIAL_LINK_TYPES = [
  "official",
  "x",
  "instagram",
  "youtube",
  "facebook",
  "line",
  "tiktok",
  "note",
  "senkyo",
] as const;
export type SocialLinkType = (typeof SOCIAL_LINK_TYPES)[number];

export const SOCIAL_LINK_LABELS: Record<SocialLinkType, string> = {
  official: "公式HP",
  x: "X",
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
  line: "LINE",
  tiktok: "TikTok",
  note: "note",
  senkyo: "選挙ドットコム",
};

export type ElectionSocialLink = {
  type: SocialLinkType;
  url: string;
  label?: string;
};

export type ElectionPressSource = {
  title: string;
  url: string;
  date?: string;
};

export const COMMON_QUESTIONS = [
  {
    key: "priority_policy",
    label: "1. 当選後に最優先で取り組みたい政策・課題は何ですか？",
  },
  {
    key: "municipality_vision",
    label: "2. 4年後のまちの姿・目指す地域像を教えてください。",
  },
  {
    key: "citizen_participation",
    label: "3. 市民の声を議会や行政にどう反映させたいですか？",
  },
] as const;

export const DEFAULT_ELECTION_POLICY_NOTE = [
  "・当ページは有権者の皆さまが政策や経歴を公平に比較できるよう、選挙公報・公式発信・報道・本人回答をもとに中立的な立場で整理しています。",
  "・すべての立候補（予定）者を同一規格・五十音順で掲載し、特定の候補者や政党への投票を推奨・誘導するものではありません。",
  "・掲載内容の訂正・更新やご本人からの回答送付は、サイトのお問い合わせ窓口までご連絡ください。",
].join("\n");
