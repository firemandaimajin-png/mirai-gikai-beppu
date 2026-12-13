import { siteConfig } from "../config/site-config";
import { DEFAULT_BRAND_COLOR, isBrandColor } from "./brand-palette";
import { normalizeBrandName } from "./site-name";

type Field = {
  section: string;
  label: string;
  kind:
    | "text"
    | "body"
    | "image"
    | "link"
    | "optional-link"
    | "optional-text"
    | "date"
    | "optional-date"
    | "toggle"
    | "color";
  value: string;
};

/** 画像の既定値（自治体ごとに管理画面から差し替える） */
export const HOMEPAGE_PLACEHOLDER_IMAGE = "/img/placeholder-photo.png";

/** サイトのシンボル（ヘッダー・フッター・お知らせ見出しに表示）の既定画像 */
export const DEFAULT_SITE_SYMBOL = "/illustrations/site-symbol.svg";

const APPEARANCE_SECTION = "サイト全体の見た目";
const OPERATION_SECTION = "サイト運営・外部リンク";

export type HomepageMunicipality = {
  /** サイト名（ブランド名）。「サイト名＠自治体名」の「サイト名」の部分 */
  brandName: string;
  cityName: string;
  councilName: string;
  catchphrase: string;
  subCatchphrase: string;
  homeAgendaHeading: string;
  /** 会期ステータスの初期値に使う直近の会期（未指定なら空。トップには「閉会中（次回定例会未定）」と出る） */
  session?: { name: string; startDate: string; endDate: string };
};

const EMPTY_SESSION = { name: "", startDate: "", endDate: "" };

/**
 * トップページの既定文言を自治体設定から組み立てる。
 * 管理画面のトップページ編集で上書きできる初期値として使われる。
 */
export function createHomepageFields(municipality: HomepageMunicipality) {
  const {
    brandName,
    cityName,
    councilName,
    catchphrase,
    subCatchphrase,
    homeAgendaHeading,
  } = municipality;
  const session = municipality.session ?? EMPTY_SESSION;
  const citySection = `${cityName}紹介`;
  const flowerSection = `${cityName}の花`;
  const treeSection = `${cityName}の木`;

  return {
    siteBrandName: {
      section: APPEARANCE_SECTION,
      label:
        "サイト名（例: みらいぎかいっち。「＠自治体名」は自動で付き、ヘッダー・ブラウザのタブ・フッター・各ページの文章など、サイト全体が一斉に変わります）",
      kind: "text",
      value: brandName,
    },
    siteSymbol: {
      section: APPEARANCE_SECTION,
      label: "シンボル画像（ヘッダー左の小さな絵。正方形に近いPNG・WebP推奨）",
      kind: "image",
      value: DEFAULT_SITE_SYMBOL,
    },
    brandColor: {
      section: APPEARANCE_SECTION,
      label: "サイト全体の色（ボタン・見出し・背景のもとになる1色）",
      kind: "color",
      value: DEFAULT_BRAND_COLOR,
    },
    siteIcon: {
      section: APPEARANCE_SECTION,
      label: "ブラウザのタブのアイコン（正方形のPNG・SVGなど）",
      kind: "image",
      value: siteConfig.assets.icon,
    },
    ogpImage: {
      section: APPEARANCE_SECTION,
      label: "SNSで共有されたときに表示される画像（横長 1200×630 推奨）",
      kind: "image",
      value: siteConfig.assets.ogpImage,
    },
    pageHeaderImage: {
      section: APPEARANCE_SECTION,
      label: "各ページ見出しの共通背景画像（個別画像が未設定のページに使用）",
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    billsHeaderImage: {
      section: APPEARANCE_SECTION,
      label: "議案ページ見出しの背景画像",
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    committeesHeaderImage: {
      section: APPEARANCE_SECTION,
      label: "本会議・委員会（定例会・臨時会）ページ見出しの背景画像",
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    politiciansHeaderImage: {
      section: APPEARANCE_SECTION,
      label: `${siteConfig.mayorLabel}・議員紹介ページ見出しの背景画像`,
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    mayorHeaderImage: {
      section: APPEARANCE_SECTION,
      label: `${siteConfig.mayorLabel}紹介ページ見出しの背景画像`,
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    topicsHeaderImage: {
      section: APPEARANCE_SECTION,
      label: "トピックスページ見出しの背景画像",
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    operatorName: {
      section: OPERATION_SECTION,
      label: "運営者名（フッター・利用規約・お問い合わせ先に表示）",
      kind: "text",
      value: siteConfig.operator.name,
    },
    operatorContactUrl: {
      section: OPERATION_SECTION,
      label: "運営者への連絡先URL（空欄でリンクなし）",
      kind: "optional-link",
      value: siteConfig.operator.contactUrl,
    },
    councilBaseUrl: {
      section: OPERATION_SECTION,
      label: "議会の公式サイトのURL（空欄でリンクなし）",
      kind: "optional-link",
      value: siteConfig.councilBaseUrl,
    },
    councilBillsUrl: {
      section: OPERATION_SECTION,
      label: "議会の議案・議決結果ページのURL（空欄でリンクなし）",
      kind: "optional-link",
      value: siteConfig.councilBillsDetailUrl,
    },
    sourceCodeUrl: {
      section: OPERATION_SECTION,
      label:
        "ソースコード（GitHub）のURL。TOPとフッターに表示（AGPLの条件のため、フォーク先のURLにしてください。空欄でリンクなし）",
      kind: "optional-link",
      value: siteConfig.externalLinks.github,
    },
    heroBadge: {
      section: "メイン画像・文章",
      label: "肩書き",
      kind: "text",
      value: `${cityName}の暮らしとつながる議会情報`,
    },
    heroTitle: {
      section: "メイン画像・文章",
      label: "キャッチコピー",
      kind: "text",
      value: `「${catchphrase}」`,
    },
    heroSubtitle: {
      section: "メイン画像・文章",
      label: "サブコピー",
      kind: "text",
      value: subCatchphrase,
    },
    heroImage: {
      section: "メイン画像・文章",
      label: "メイン背景画像",
      kind: "image",
      value: "/img/hero_background_pastel.png",
    },
    councilBadge: {
      section: "案内バナー",
      label: "議会のラベル",
      kind: "text",
      value: "議会",
    },
    councilTitle: {
      section: "案内バナー",
      label: "議会の見出し",
      kind: "text",
      value: homeAgendaHeading,
    },
    billsTitle: {
      section: "案内バナー",
      label: "議案の見出し",
      kind: "text",
      value: "議案",
    },
    billsDescription: {
      section: "案内バナー",
      label: "議案の説明",
      kind: "body",
      value: "議会に提出された議案を、暮らしへの影響などからわかりやすく解説します",
    },
    billsUrl: {
      section: "案内バナー",
      label: "議案のリンク先（空欄で最新会期の議案一覧に自動設定）",
      kind: "optional-link",
      value: "",
    },
    questionsTitle: {
      section: "案内バナー",
      label: "一般質問の見出し",
      kind: "text",
      value: "一般質問",
    },
    questionsDescription: {
      section: "案内バナー",
      label: "一般質問の説明",
      kind: "body",
      value: `議員が${siteConfig.mayorLabel}や担当部局に質問した内容をわかりやすく解説します`,
    },
    questionsUrl: {
      section: "案内バナー",
      label: "一般質問のリンク先（空欄で最新会期に自動設定）",
      kind: "optional-link",
      value: "",
    },
    topicsTitle: {
      section: "案内バナー",
      label: "トピックスの見出し",
      kind: "text",
      value: "トピックス",
    },
    topicsDescription: {
      section: "案内バナー",
      label: "トピックスの説明",
      kind: "body",
      value: "議会で話し合われている政策や課題を、わかりやすく翻訳した記事です",
    },
    topicsUrl: {
      section: "案内バナー",
      label: "トピックスのリンク先",
      kind: "link",
      value: "/topics",
    },
    committeesTitle: {
      section: "案内バナー",
      label: "本会議・委員会の見出し",
      kind: "text",
      value: "本会議・委員会",
    },
    committeesDescription: {
      section: "案内バナー",
      label: "本会議・委員会の説明",
      kind: "body",
      value: "議会でどんな議論があったかを分かりやすくまとめています",
    },
    committeesUrl: {
      section: "案内バナー",
      label: "本会議・委員会のリンク先",
      kind: "link",
      value: "/committees",
    },
    politiciansTitle: {
      section: "案内バナー",
      label: `${siteConfig.mayorLabel}・議員紹介の見出し`,
      kind: "text",
      value: `${siteConfig.mayorLabel}・議員紹介`,
    },
    politiciansDescription: {
      section: "案内バナー",
      label: `${siteConfig.mayorLabel}・議員紹介の説明`,
      kind: "body",
      value: `${cityName}の首長と${councilName}の議員を紹介します`,
    },
    politiciansUrl: {
      section: "案内バナー",
      label: `${siteConfig.mayorLabel}・議員紹介のリンク先`,
      kind: "link",
      value: "/politicians",
    },
    budgetTitle: {
      section: "案内バナー",
      label: "予算ビューの見出し",
      kind: "text",
      value: "予算ビュー",
    },
    budgetDescription: {
      section: "案内バナー",
      label: "予算ビューの説明",
      kind: "body",
      value: `${cityName}の予算の使い道や重点施策をわかりやすく解説します`,
    },
    budgetUrl: {
      section: "案内バナー",
      label: "予算ビューのリンク先（空欄で非表示）",
      kind: "optional-link",
      value: "",
    },
    citySectionVisible: {
      section: citySection,
      label: `トップページに「${cityName}紹介」（花・木・観光・グルメなど）を表示する`,
      kind: "toggle",
      value: "true",
    },
    cityBadge: {
      section: citySection,
      label: "紹介ラベル",
      kind: "text",
      value: "このまちのこと",
    },
    cityTitle: {
      section: citySection,
      label: "紹介見出し",
      kind: "text",
      value: `${cityName}って、どんなまち？`,
    },
    cityDescription: {
      section: citySection,
      label: "まちの紹介文",
      kind: "body",
      value: `${cityName}の自然・歴史・文化など、まちの魅力を紹介します。この文章は管理画面のトップページ編集から変更できます。`,
    },
    cityImage: {
      section: citySection,
      label: "まちの背景写真",
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    flowerVisible: {
      section: flowerSection,
      label: `${cityName}の花を表示する`,
      kind: "toggle",
      value: "true",
    },
    flowerTitle: {
      section: flowerSection,
      label: "花の見出し",
      kind: "text",
      value: `${siteConfig.municipalityKind}の花`,
    },
    flowerImage: {
      section: flowerSection,
      label: "花の画像",
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    flowerDescription: {
      section: flowerSection,
      label: "花の紹介文",
      kind: "body",
      value: `${cityName}の花を紹介します。制定年や由来などを管理画面から入力してください。`,
    },
    flowerLinkLabel: {
      section: flowerSection,
      label: "花のリンク表示名",
      kind: "text",
      value: `詳しく知る（${cityName}公式）`,
    },
    flowerUrl: {
      section: flowerSection,
      label: "花のリンク先（空欄で非表示）",
      kind: "optional-link",
      value: "",
    },
    treeVisible: {
      section: treeSection,
      label: `${cityName}の木を表示する`,
      kind: "toggle",
      value: "true",
    },
    treeTitle: {
      section: treeSection,
      label: "木の見出し",
      kind: "text",
      value: `${siteConfig.municipalityKind}の木`,
    },
    treeDescription: {
      section: treeSection,
      label: "木の紹介文",
      kind: "body",
      value: `${cityName}の木を紹介します。制定年や由来などを管理画面から入力してください。`,
    },
    treeLinkLabel: {
      section: treeSection,
      label: "木のリンク表示名",
      kind: "text",
      value: `詳しく知る（${cityName}公式）`,
    },
    treeUrl: {
      section: treeSection,
      label: "木のリンク先（空欄で非表示）",
      kind: "optional-link",
      value: "",
    },
    tourismTitle: {
      section: "観光・グルメ",
      label: "観光の見出し",
      kind: "text",
      value: `${cityName}を楽しむ`,
    },
    tourismImage: {
      section: "観光・グルメ",
      label: "観光の背景写真",
      kind: "image",
      value: HOMEPAGE_PLACEHOLDER_IMAGE,
    },
    natureTitle: {
      section: "観光・グルメ",
      label: "自然と歴史の見出し",
      kind: "text",
      value: "自然と歴史に出会う",
    },
    natureDescription: {
      section: "観光・グルメ",
      label: "自然と歴史の紹介文",
      kind: "body",
      value:
        "自然や歴史を感じられる、まちの見どころを紹介します。管理画面から入力してください。",
    },
    foodTitle: {
      section: "観光・グルメ",
      label: "食の見出し",
      kind: "text",
      value: `${cityName}ならではの味`,
    },
    foodDescription: {
      section: "観光・グルメ",
      label: "食の紹介文",
      kind: "body",
      value:
        "地元の恵みを味わえる名物グルメを紹介します。管理画面から入力してください。",
    },
    tourismLinkLabel: {
      section: "観光・グルメ",
      label: "観光のリンク表示名",
      kind: "text",
      value: "観光・グルメを探す",
    },
    tourismUrl: {
      section: "観光・グルメ",
      label: "観光のリンク先（空欄で非表示）",
      kind: "optional-link",
      value: "",
    },
    citySourceLabel: {
      section: "観光・グルメ",
      label: `${siteConfig.municipalityKind}の公式出典の表示名`,
      kind: "text",
      value: `${cityName}のあらまし（公式）`,
    },
    citySourceUrl: {
      section: "観光・グルメ",
      label: `${siteConfig.municipalityKind}の公式出典のリンク先（空欄で非表示）`,
      kind: "optional-link",
      value: "",
    },
    aboutTitle: {
      section: "サイト紹介",
      label: "サイト紹介の見出し",
      kind: "text",
      value: "このサイトについて",
    },
    aboutBadge: {
      section: "サイト紹介",
      label: "サイト紹介ラベル（{siteName} はサイト名＠自治体名に自動で置き換わります）",
      kind: "text",
      value: "{siteName}とは",
    },
    aboutHeadline: {
      section: "サイト紹介",
      label: "サイト紹介のキャッチコピー（改行可）",
      kind: "body",
      value: `${cityName}の暮らしと\n議会の話を、やさしくつなぐ`,
    },
    aboutDescription: {
      section: "サイト紹介",
      label: "サイト紹介文（{siteName} はサイト名＠自治体名に自動で置き換わります）",
      kind: "body",
      value: `{siteName}は、${councilName}を暮らしの視点でやさしく伝えるプラットフォームです。${siteConfig.residentShortLabel}の暮らしと政治が近づくように、わかりやすく整えて発信していきます。`,
    },
    sessionStatusName: {
      section: "議会の活動ステータス",
      label:
        "会期名（例: 令和8年第4回定例会。空欄のときは「閉会中（次回定例会未定）」と表示）",
      kind: "optional-text",
      value: session.name,
    },
    sessionStatusStartDate: {
      section: "議会の活動ステータス",
      label: "会期開始日（YYYY-MM-DD）",
      kind: "optional-date",
      value: session.startDate,
    },
    sessionStatusEndDate: {
      section: "議会の活動ステータス",
      label: "会期終了日（YYYY-MM-DD）",
      kind: "optional-date",
      value: session.endDate,
    },
    sessionStatusCustomText: {
      section: "議会の活動ステータス",
      label: "カスタム表示文言（空欄時は自動判定：開会中／閉会中）",
      kind: "optional-text",
      value: "",
    },
  } satisfies Record<string, Field>;
}

const configuredSession = siteConfig.councilSchedule[0];

export const homepageFields = createHomepageFields({
  brandName: siteConfig.brandName,
  cityName: siteConfig.cityName,
  councilName: siteConfig.councilName,
  catchphrase: siteConfig.catchphrase,
  subCatchphrase: siteConfig.subCatchphrase,
  homeAgendaHeading: siteConfig.interviewTone.homeAgendaHeading,
  session: configuredSession
    ? {
        name: configuredSession.name,
        startDate: configuredSession.start_date,
        endDate: configuredSession.end_date ?? configuredSession.start_date,
      }
    : undefined,
});

export type HomepageField = keyof typeof homepageFields;
export type HomepageContent = Record<HomepageField, string>;
export type HomepageRecord = { content: HomepageContent; revision: number };
export const homepageKeys = Object.keys(homepageFields) as HomepageField[];
export const homepageDefaults = Object.fromEntries(
  homepageKeys.map((key) => [key, homepageFields[key].value])
) as HomepageContent;

export function isHomepageUrl(value: string): boolean {
  if (/[\s\\\u0000-\u001f\u007f]/u.test(value)) return false;
  if (value.startsWith("/") && !value.startsWith("//")) {
    try {
      return (
        new URL(value, "https://homepage.invalid").origin ===
        "https://homepage.invalid"
      );
    } catch {
      return false;
    }
  }
  try {
    if (!value.startsWith("https://")) return false;
    const url = new URL(value);
    return (
      /^https:\/\/[^/]/u.test(value) &&
      url.protocol === "https:" &&
      !url.username &&
      !url.password
    );
  } catch {
    return false;
  }
}

export function parseHomepageContent(input: unknown): HomepageContent {
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    throw new Error("トップページの入力形式が不正です");
  }
  // 以前の保存データ（サイトの表示名 siteTitle）は、サイト名 siteBrandName として読み替える
  const source: Record<string, unknown> = { ...input };
  if (Object.hasOwn(source, "siteTitle")) {
    if (!Object.hasOwn(source, "siteBrandName")) {
      source.siteBrandName = source.siteTitle;
    }
    delete source.siteTitle;
  }
  const entries = Object.entries(source);
  if (entries.some(([key]) => !Object.hasOwn(homepageFields, key))) {
    throw new Error("不明なフィールドが含まれています。再読み込みしてください");
  }
  const content = { ...homepageDefaults };
  for (const key of homepageKeys) {
    const field: Field = homepageFields[key];
    const raw: unknown = Reflect.get(source, key);
    // 旧DBデータに新フィールドが存在しない場合はデフォルト値のまま使用
    if (raw === undefined) continue;
    if (typeof raw !== "string")
      throw new Error(`${field.label}は文字列で入力してください`);
    // 「みらいぎかいっち＠自治体名」まで入力されても、自治体名は自動で付くのでサイト名の部分だけにする
    const value =
      key === "siteBrandName" ? normalizeBrandName(raw.trim()) : raw.trim();
    // 画像・色を空にした場合は、公開ページが壊れないよう標準のものに戻す
    if (!value && (field.kind === "image" || field.kind === "color")) {
      content[key] = homepageDefaults[key];
      continue;
    }
    // 表示/非表示のスイッチは "true" / "false" だけを受け付ける（空欄は既定の「表示」）
    if (field.kind === "toggle") {
      if (value && value !== "true" && value !== "false") {
        throw new Error(`${field.label}は表示する／しないのどちらかを選んでください`);
      }
      content[key] = value || homepageDefaults[key];
      continue;
    }
    const limit =
      field.kind === "body"
        ? 5000
        : field.kind === "text" || field.kind === "optional-text"
          ? 200
          : field.kind === "date" || field.kind === "optional-date"
            ? 20
            : 4000;
    if (
      value.length > limit ||
      (!value &&
        field.kind !== "optional-link" &&
        field.kind !== "optional-text" &&
        field.kind !== "optional-date")
    ) {
      throw new Error(`${field.label}は1〜${limit}文字で入力してください`);
    }
    if (
      value &&
      (field.kind === "date" || field.kind === "optional-date") &&
      !/^\d{4}-\d{2}-\d{2}$/.test(value)
    ) {
      throw new Error(
        `${field.label}はYYYY-MM-DD形式（例: 2026-11-30）で入力してください`
      );
    }
    if (field.kind === "color" && !isBrandColor(value)) {
      throw new Error(`${field.label}は #RRGGBB 形式で指定してください`);
    }
    if (
      value &&
      ["image", "link", "optional-link"].includes(field.kind) &&
      !isHomepageUrl(value)
    ) {
      throw new Error(
        `${field.label}はサイト内のパス（/で開始）か認証情報を含まないhttpsのURLを指定してください`
      );
    }
    content[key] = value;
  }
  return content;
}

export function parseHomepageRevision(value: unknown): number {
  if (typeof value !== "number" || !Number.isSafeInteger(value) || value < 0) {
    throw new Error("更新番号が不正です。再読み込みしてください");
  }
  return value;
}

/** トップページの「まちの紹介」（このまちのこと）を表示するか。既定は表示 */
export function isCitySectionVisible(
  content: Pick<HomepageContent, "citySectionVisible">
): boolean {
  return content.citySectionVisible !== "false";
}

/** トップページの「花」を表示するか。既定は表示 */
export function isFlowerVisible(
  content: Pick<HomepageContent, "flowerVisible">
): boolean {
  return content.flowerVisible !== "false";
}

/** トップページの「木」を表示するか。既定は表示 */
export function isTreeVisible(
  content: Pick<HomepageContent, "treeVisible">
): boolean {
  return content.treeVisible !== "false";
}

export function homepageGuide(
  content: HomepageContent,
  kind: "bills" | "questions" | "topics" | "committees" | "politicians" | "budget",
  sessionSlug?: string
) {
  return {
    title: content[`${kind}Title`],
    description: content[`${kind}Description`],
    url:
      kind === "questions"
        ? content.questionsUrl ||
          (sessionSlug ? `/sessions/${sessionSlug}/questions` : "")
        : kind === "bills"
          ? content.billsUrl ||
            (sessionSlug ? `/sessions/${sessionSlug}/bills` : "")
          : content[`${kind}Url`],
  };
}

export * from "./session-status";
