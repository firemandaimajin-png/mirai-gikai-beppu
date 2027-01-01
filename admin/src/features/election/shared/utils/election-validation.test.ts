import { describe, expect, it } from "vitest";
import {
  electionCandidatePayloadSchema,
  electionSettingsPayloadSchema,
} from "./election-validation";

describe("electionSettingsPayloadSchema", () => {
  it("正常な選挙設定をパースできる", () => {
    const result = electionSettingsPayloadSchema.safeParse({
      slug: "oita-city-mayor-2027",
      title: "2027年 大分市長選挙",
      isPublished: false,
      showOnTop: false,
      noticeDate: "2027-04-18",
      earlyVotingStart: "2027-04-19",
      earlyVotingEnd: "2027-04-24",
      votingDate: "2027-04-25",
      policyNote: "中立・公平に掲載します。",
    });
    expect(result.success).toBe(true);
  });

  it("投開票日が期日前投票より前の場合はエラーになる", () => {
    const result = electionSettingsPayloadSchema.safeParse({
      slug: "oita-city-mayor-2027",
      title: "2027年 大分市長選挙",
      isPublished: true,
      showOnTop: true,
      noticeDate: "2027-04-18",
      earlyVotingStart: "2027-04-19",
      earlyVotingEnd: "2027-04-25",
      votingDate: "2027-04-24",
      policyNote: "",
    });
    expect(result.success).toBe(false);
  });
});

describe("electionCandidatePayloadSchema", () => {
  it("SNSリンク・出典リンク・AI要約・本人回答を正規化してパースする", () => {
    const result = electionCandidatePayloadSchema.safeParse({
      electionSlug: "oita-city-mayor-2027",
      name: "大分 太郎",
      kana: "おおいた たろう",
      age: 50,
      status: "新人",
      partySupport: "無所属",
      profileSummary: "経歴サンプル",
      policyTags: "子育て, 経済, 子育て",
      avatarUrl: "",
      sourceCategory: "hybrid",
      gazetteUrl: "https://www.city.oita.oita.jp/senkyo/koho.pdf",
      gazettePublishedAt: "2027-04-19",
      socialLinks: [
        { type: "公式サイト", url: "https://example.com", label: "公式HP" },
        { type: "X", url: "https://x.com/oita" },
      ],
      pressSummary: "出馬会見で子育て支援を表明。",
      pressSources: [
        {
          title: "大分合同新聞",
          url: "https://www.oita-press.co.jp/",
          date: "2026-12-18",
        },
      ],
      isAiSummarized: true,
      issueAnswers: { childcare_education: "給食費無償化" },
      contactStatus: "回答済",
      directHeadline: "子育て世帯の負担軽減",
      directAnswers: { vision: "対話の市政" },
      answeredAt: "2026-12-19",
      sourceNote: "公式発表",
      isPublished: true,
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.policyTags).toEqual(["子育て", "経済"]);
      expect(result.data.socialLinks).toHaveLength(2);
      expect(result.data.pressSources).toHaveLength(1);
      expect(result.data.isAiSummarized).toBe(true);
      expect(result.data.contactStatus).toBe("回答済");
      expect(result.data.answeredAt).toBe("2026-12-19");
      expect(result.data.sourceCategory).toBe("hybrid");
      expect(result.data.gazetteUrl).toBe(
        "https://www.city.oita.oita.jp/senkyo/koho.pdf"
      );
      expect(result.data.gazettePublishedAt).toBe("2027-04-19");
      expect(result.data.directAnswers.priority_policy).toBe("");
    }
  });

  it("javascript: スキームのURLを拒否する", () => {
    const result = electionCandidatePayloadSchema.safeParse({
      electionSlug: "oita-city-mayor-2027",
      name: "大分 太郎",
      kana: "おおいた たろう",
      age: 50,
      status: "新人",
      socialLinks: [{ type: "X", url: "javascript:alert(1)" }],
    });
    expect(result.success).toBe(false);
  });
});
