import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DEFAULT_PHOTO_URL } from "@/components/layouts/photo-background";
import { BillPickupsView } from "./bill-pickups-view";

describe("BillPickupsView", () => {
  it("keeps the pickup heading pink with the photo background", () => {
    const html = renderToStaticMarkup(<BillPickupsView items={[]} />);
    expect(html).toContain("ピックアップ");
    expect(html).toContain("議案一覧");
    expect(html).toContain(encodeURIComponent(DEFAULT_PHOTO_URL));
    expect(html).toContain("from-brand-light to-brand-accent");
  });

  it("links back to / in list mode and /bills in detail mode by default", () => {
    const listHtml = renderToStaticMarkup(<BillPickupsView items={[]} />);
    expect(listHtml).toContain('href="/"');
    expect(listHtml).toContain("トップページへ戻る");

    const detailHtml = renderToStaticMarkup(
      <BillPickupsView items={[]} detailMode />
    );
    expect(detailHtml).toContain('href="/bills"');
    expect(detailHtml).toContain("議案一覧へ戻る");

    const customHtml = renderToStaticMarkup(
      <BillPickupsView
        items={[]}
        backHref="/committees"
        backLabel="本会議・委員会一覧へ戻る"
      />
    );
    expect(customHtml).toContain('href="/committees"');
    expect(customHtml).toContain("本会議・委員会一覧へ戻る");
  });

  it("renders an AI interview button when hasInterviewConfig is true", () => {
    const baseItem = {
      billId: "bill-21",
      title: "乳児等の通園支援を安心して利用できる基準へ",
      description: "基準を見直す条例改正です。",
      kind: "法案" as const,
      updatedAt: null,
      status: "approved",
      categories: [],
      relatedTopicArticleIds: [],
      relatedTopicTitles: [],
      references: [
        {
          meetingId: 1,
          meetingTitle: "本会議",
          meetingType: "本会議",
          sessionId: 1,
          date: "2026-03-10",
          billNumber: "議第21号",
          billName: "別府市乳児等通園支援事業の基準条例改正",
          description: null,
        },
      ],
    };

    const withInterviewHtml = renderToStaticMarkup(
      <BillPickupsView items={[{ ...baseItem, hasInterviewConfig: true }]} />
    );
    expect(withInterviewHtml).toContain('href="/bills/bill-21/interview"');
    expect(withInterviewHtml).toContain("AIインタビューへ進む");

    const withoutInterviewHtml = renderToStaticMarkup(
      <BillPickupsView items={[{ ...baseItem, hasInterviewConfig: false }]} />
    );
    expect(withoutInterviewHtml).not.toContain(
      'href="/bills/bill-21/interview"'
    );

    const topicSliceHtml = renderToStaticMarkup(
      <BillPickupsView
        items={[{ ...baseItem, hasInterviewConfig: true }]}
        detailMode
        detailTitle="トピックス別説明"
      />
    );
    expect(topicSliceHtml).not.toContain('href="/bills/bill-21/interview"');
  });
});
