import { describe, expect, it } from "vitest";
import {
  createEmptyDirectAnswers,
  createEmptyIssueAnswers,
  formatElectionDateJa,
  formatVoteCountJa,
  getCandidateTermByNoticeDate,
  getElectionResultBadgeLabel,
  getElectionSourceSummaryLabel,
  hasAnyElectionResult,
  isElectionPubliclyVisible,
  mergeCandidateSocialLinks,
  normalizeDirectAnswers,
  normalizeElectionResult,
  normalizeIssueAnswers,
  normalizeIssueFields,
  normalizePolicyTags,
  normalizePressSources,
  normalizeSocialLinks,
  normalizeSourceCategory,
  sanitizeHttpUrl,
  shouldShowElectionTopBanner,
  sortCandidatesByKana,
} from "./mayor-election";

describe("sortCandidatesByKana", () => {
  it("ふりがな五十音順で安定ソートする", () => {
    const input = [
      { kana: "のだ しんたろう", name: "野田 慎太郎" },
      { kana: "あべ ひろき", name: "阿部 洋樹" },
      { kana: "あだち しんや", name: "足立 信也" },
    ];
    const sorted = sortCandidatesByKana(input);
    expect(sorted.map((c) => c.name)).toEqual([
      "足立 信也",
      "阿部 洋樹",
      "野田 慎太郎",
    ]);
  });

  it("元の配列を変更しない", () => {
    const input = [
      { kana: "のだ", name: "野田" },
      { kana: "あだち", name: "足立" },
    ];
    const sorted = sortCandidatesByKana(input);
    expect(sorted).not.toBe(input);
    expect(input[0]?.name).toBe("野田");
  });
});

describe("normalizeIssueAnswers", () => {
  it("不正値や欠損フィールドでも4分野の空文字を補い、動的キーも保持する", () => {
    expect(normalizeIssueAnswers(null)).toEqual(createEmptyIssueAnswers());
    expect(
      normalizeIssueAnswers({
        childcare_education: "  無償化拡充  ",
        economy_industry: 123,
        custom_issue: "  独自争点  ",
      })
    ).toEqual({
      childcare_education: "無償化拡充",
      economy_industry: "",
      transport_machizukuri: "",
      admin_dx: "",
      custom_issue: "独自争点",
    });
  });
});

describe("normalizeDirectAnswers", () => {
  it("共通質問の欠損キーや非文字列を空文字に正規化する", () => {
    expect(normalizeDirectAnswers(undefined)).toEqual(
      createEmptyDirectAnswers()
    );
    expect(
      normalizeDirectAnswers({
        vision: "  市民参加の市政  ",
        priority_policy: 123,
      })
    ).toEqual({
      vision: "市民参加の市政",
      priority_policy: "",
      citizen_message: "",
    });
  });
});

describe("normalizeSocialLinks & mergeCandidateSocialLinks", () => {
  it("有効な種別と http/https URL のみ残す", () => {
    const normalized = normalizeSocialLinks([
      { type: "X", url: "https://x.com/example", label: "公式X" },
      { type: "不正種別", url: "https://example.com" },
      { type: "公式サイト", url: "javascript:alert(1)" },
      { type: "TikTok", url: "https://www.tiktok.com/@oita" },
    ]);
    expect(normalized).toEqual([
      { type: "X", url: "https://x.com/example", label: "公式X" },
      { type: "TikTok", url: "https://www.tiktok.com/@oita" },
    ]);
  });

  it("socialLinks が空の場合のみ旧 officialUrl / snsUrl からフォールバック生成する", () => {
    expect(
      mergeCandidateSocialLinks(
        [],
        "https://example.com/official",
        "https://x.com/test"
      )
    ).toEqual([
      { type: "公式サイト", url: "https://example.com/official" },
      { type: "X", url: "https://x.com/test" },
    ]);
  });
});

describe("normalizePressSources", () => {
  it("タイトルと安全なURLが揃った出典のみ保持する", () => {
    expect(
      normalizePressSources([
        {
          title: "大分合同新聞 報道",
          url: "https://www.oita-press.co.jp/",
          date: "2026-12-18",
        },
        { title: "", url: "https://example.com" },
        { title: "危険リンク", url: "javascript:void(0)" },
      ])
    ).toEqual([
      {
        title: "大分合同新聞 報道",
        url: "https://www.oita-press.co.jp/",
        date: "2026-12-18",
      },
    ]);
  });
});

describe("normalizePolicyTags", () => {
  it("カンマ・読点・改行区切りをトリムし重複を除去する", () => {
    expect(normalizePolicyTags("子育て支援、 DX推進\n子育て支援, 交通網")).toEqual([
      "子育て支援",
      "DX推進",
      "交通網",
    ]);
  });
});

describe("sanitizeHttpUrl", () => {
  it("http/https のみを許可し、javascript: 等を拒否する", () => {
    expect(sanitizeHttpUrl("https://example.com/path")).toBe(
      "https://example.com/path"
    );
    expect(sanitizeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeHttpUrl("not a url")).toBeNull();
    expect(sanitizeHttpUrl("   ")).toBeNull();
  });
});

describe("formatElectionDateJa", () => {
  it("2027年4月の日程を曜日付きでフォーマットする", () => {
    expect(formatElectionDateJa("2027-04-18")).toBe("2027年4月18日（日）");
    expect(formatElectionDateJa("2027-04-25")).toBe("2027年4月25日（日）");
  });

  it("不正な日付文字列はそのまま返す", () => {
    expect(formatElectionDateJa("2027-02-30")).toBe("2027-02-30");
    expect(formatElectionDateJa("invalid")).toBe("invalid");
  });
});

describe("公開状態判定", () => {
  it("is_published が false のときはトップバナーも非表示にする", () => {
    expect(isElectionPubliclyVisible({ isPublished: false })).toBe(false);
    expect(
      shouldShowElectionTopBanner({ isPublished: false, showOnTop: true })
    ).toBe(false);
    expect(
      shouldShowElectionTopBanner({ isPublished: true, showOnTop: false })
    ).toBe(false);
    expect(
      shouldShowElectionTopBanner({ isPublished: true, showOnTop: true })
    ).toBe(true);
  });
});

describe("選挙公報区分と動的争点テーマ", () => {
  it("source_category と AI整理フラグに応じたラベルを返す", () => {
    expect(normalizeSourceCategory("gazette")).toBe("gazette");
    expect(normalizeSourceCategory("unknown")).toBe("press");
    expect(getElectionSourceSummaryLabel("press", true)).toBe(
      "報道・会見をもとにAIで整理"
    );
    expect(getElectionSourceSummaryLabel("gazette", true)).toBe(
      "選挙公報（公式）をもとにAIで整理"
    );
    expect(getElectionSourceSummaryLabel("hybrid", true)).toBe(
      "選挙公報・報道をもとにAIで整理"
    );
  });

  it("issue_fields が空や不正値の場合はデフォルト4分野を返す", () => {
    expect(normalizeIssueFields(null)).toHaveLength(4);
    expect(normalizeIssueFields([])).toHaveLength(4);
    expect(
      normalizeIssueFields([
        { key: "childcare_education", label: "子育て・教育" },
        { key: "disaster", label: "防災・減災" },
      ])
    ).toEqual([
      { key: "childcare_education", label: "子育て・教育" },
      { key: "disaster", label: "防災・減災" },
    ]);
  });
});

describe("告示日切替・当選当確・得票数", () => {
  it("告示日前は立候補予定者、告示日以降は立候補者を返す", () => {
    expect(getCandidateTermByNoticeDate("2027-04-18", "2027-04-17")).toBe(
      "立候補予定者"
    );
    expect(getCandidateTermByNoticeDate("2027-04-18", "2027-04-18")).toBe(
      "立候補者"
    );
    expect(getCandidateTermByNoticeDate("2027-04-18", "2027-04-26")).toBe(
      "立候補者"
    );
    expect(getCandidateTermByNoticeDate("invalid", "2027-04-26")).toBe(
      "立候補予定者"
    );
  });

  it("選挙結果ラベル・任意得票数を整形し、落選表記を含まない", () => {
    expect(normalizeElectionResult("projected")).toBe("projected");
    expect(normalizeElectionResult("elected")).toBe("elected");
    expect(normalizeElectionResult("uncontested")).toBe("uncontested");
    expect(normalizeElectionResult("invalid")).toBe("none");

    expect(getElectionResultBadgeLabel("none")).toBeNull();
    expect(getElectionResultBadgeLabel("projected")).toBe("当確");
    expect(getElectionResultBadgeLabel("elected")).toBe("当選");
    expect(getElectionResultBadgeLabel("uncontested")).toBe("無投票当選");

    expect(formatVoteCountJa(null)).toBeNull();
    expect(formatVoteCountJa(-1)).toBeNull();
    expect(formatVoteCountJa(123456)).toBe("123,456票");

    expect(hasAnyElectionResult([{ electionResult: "none" }])).toBe(false);
    expect(
      hasAnyElectionResult([
        { electionResult: "none" },
        { electionResult: "elected" },
      ])
    ).toBe(true);
  });
});
