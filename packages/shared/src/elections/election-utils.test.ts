import { describe, expect, it } from "vitest";
import { DEFAULT_ISSUE_FIELDS } from "./election-constants";
import {
  extractDistricts,
  filterCandidatesByDistrict,
  formatDateWithWeekdayJa,
  formatVoteCountJa,
  getCandidateTermByNoticeDate,
  getElectionResultBadgeLabel,
  getPressSourceDisplayLabel,
  getTodayJstDateString,
  hasAnyElectionResult,
  normalizeElectionResult,
  normalizeHttpUrl,
  normalizeIssueFields,
  normalizePressSources,
  normalizeRecordTextMap,
  normalizeSocialLinks,
  normalizeVoteCount,
  resolveEffectiveIssueFields,
  shouldShowElectionOnTop,
  sortCandidatesByKana,
} from "./election-utils";

describe("election-utils", () => {
  it("getTodayJstDateString は JST 基準の日付文字列を返す", () => {
    // 2026-04-11T15:30:00Z は JST では 2026-04-12 00:30:00
    expect(getTodayJstDateString(new Date("2026-04-11T15:30:00Z"))).toBe(
      "2026-04-12"
    );
  });

  it("getCandidateTermByNoticeDate は告示日の前後で呼称を切り替える", () => {
    expect(getCandidateTermByNoticeDate("2026-04-12", "2026-04-11")).toBe(
      "立候補予定者"
    );
    expect(getCandidateTermByNoticeDate("2026-04-12", "2026-04-12")).toBe(
      "立候補者"
    );
    expect(getCandidateTermByNoticeDate("2026-04-12", "2026-04-19")).toBe(
      "立候補者"
    );
    expect(getCandidateTermByNoticeDate(null, "2026-04-19")).toBe(
      "立候補予定者"
    );
  });

  it("開票結果と得票数の正規化・フォーマットを行う", () => {
    expect(normalizeElectionResult("elected")).toBe("elected");
    expect(normalizeElectionResult("invalid")).toBe("none");
    expect(getElectionResultBadgeLabel("none")).toBeNull();
    expect(getElectionResultBadgeLabel("projected")).toBe("当確");
    expect(getElectionResultBadgeLabel("elected")).toBe("当選");
    expect(getElectionResultBadgeLabel("uncontested")).toBe("無投票当選");
    expect(
      hasAnyElectionResult([
        { election_result: "none" },
        { election_result: "elected" },
      ])
    ).toBe(true);
    expect(hasAnyElectionResult([{ election_result: "none" }])).toBe(false);

    expect(normalizeVoteCount(123456)).toBe(123456);
    expect(normalizeVoteCount("100")).toBe(100);
    expect(normalizeVoteCount(-1)).toBeNull();
    expect(normalizeVoteCount("")).toBeNull();
    expect(formatVoteCountJa(123456)).toBe("123,456票");
    expect(formatVoteCountJa(null)).toBeNull();
  });

  it("五十音順ソート・選挙区抽出と絞り込みを行う", () => {
    const list = [
      { name: "山田太郎", kana: "やまだたろう", district: "A区" },
      { name: "青木花子", kana: "あおきはなこ", district: "B区" },
      { name: "佐藤次郎", kana: "さとうじろう", district: null },
    ];
    expect(sortCandidatesByKana(list).map((c) => c.name)).toEqual([
      "青木花子",
      "佐藤次郎",
      "山田太郎",
    ]);
    expect(extractDistricts(list)).toEqual(["A区", "B区"]);
    expect(filterCandidatesByDistrict(list, "A区").map((c) => c.name)).toEqual([
      "山田太郎",
    ]);
    expect(filterCandidatesByDistrict(list, null)).toHaveLength(3);
  });

  it("URL・SNS・出典・争点の正規化を行う", () => {
    expect(normalizeHttpUrl("https://example.com/a")).toBe(
      "https://example.com/a"
    );
    expect(normalizeHttpUrl("javascript:alert(1)")).toBeNull();
    expect(normalizeHttpUrl("https://user:pass@example.com")).toBeNull();

    expect(
      normalizeSocialLinks([
        { type: "x", url: "https://x.com/test", label: "公式X" },
        { type: "unknown", url: "https://example.com" },
        { type: "official", url: "javascript:alert(1)" },
      ])
    ).toEqual([{ type: "x", url: "https://x.com/test", label: "公式X" }]);

    expect(
      normalizePressSources([
        { title: "記事", url: "https://example.com/news", date: "2026-04-01" },
        { title: "", url: "https://example.com/empty" },
      ])
    ).toEqual([
      { title: "記事", url: "https://example.com/news", date: "2026-04-01" },
    ]);

    expect(normalizeIssueFields([{ key: "k1", label: "争点1" }])).toEqual([
      { key: "k1", label: "争点1" },
    ]);
    expect(resolveEffectiveIssueFields([])).toEqual([...DEFAULT_ISSUE_FIELDS]);
    expect(normalizeRecordTextMap({ a: " 回答 ", b: "" })).toEqual({
      a: "回答",
    });
  });

  it("情報源ラベル・曜日付き日付・トップ表示判定を行う", () => {
    expect(getPressSourceDisplayLabel("gazette")).toBe("選挙公報ベース");
    expect(getPressSourceDisplayLabel("hybrid")).toBe("選挙公報＋報道ベース");
    expect(getPressSourceDisplayLabel("unknown")).toBe("報道・公式発信ベース");

    expect(formatDateWithWeekdayJa("2026-04-12")).toBe("2026年4月12日（日）");
    expect(formatDateWithWeekdayJa("2026-02-30")).toBeNull();

    expect(
      shouldShowElectionOnTop({ is_published: true, show_on_top: true })
    ).toBe(true);
    expect(
      shouldShowElectionOnTop({ is_published: false, show_on_top: true })
    ).toBe(false);
  });
});
