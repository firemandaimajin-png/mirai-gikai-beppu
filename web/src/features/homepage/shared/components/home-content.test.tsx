import {
  homepageDefaults,
  homepageKeys,
} from "@mirai-gikai/shared/homepage/content";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { About } from "@/components/top/about";
import { CityIntroduction } from "@/components/top/city-introduction";
import { Hero } from "@/components/top/hero";
import { siteConfig } from "@/config/site.config";
import { CurrentCouncilSession } from "@/features/council-sessions/client/components/current-council-session";
import { HomeCouncilHeading, HomeGuideBanner } from "./home-guide-banner";

describe("editable homepage rendering", () => {
  it("uses every editable field on its intended public surface", () => {
    for (const key of homepageKeys) {
      // サイト全体の見た目・運営設定（表示名・シンボル・色・アイコン・共有画像・運営者・議会URL）は
      // トップ本体ではなく共通レイアウトや各ページで使う
      if (
        [
          "siteBrandName",
          "siteSymbol",
          "brandColor",
          "siteIcon",
          "ogpImage",
          "pageHeaderImage",
          "billsHeaderImage",
          "committeesHeaderImage",
          "politiciansHeaderImage",
          "mayorHeaderImage",
          "topicsHeaderImage",
          "operatorName",
          "operatorContactUrl",
          "sourceCodeUrl",
          "councilBaseUrl",
          "councilBillsUrl",
          // 表示/非表示のスイッチ（true/false）は文言ではないので対象外
          "citySectionVisible",
          "flowerVisible",
          "treeVisible",
        ].includes(key)
      ) {
        continue;
      }
      if (key === "sessionStatusName") {
        // 会期名は開始日と一緒に入っているときだけ表示される
        const named = {
          ...homepageDefaults,
          sessionStatusName: "homepage-test-sessionStatusName",
          sessionStatusStartDate: "2026-11-30",
          sessionStatusEndDate: "2026-12-14",
        };
        expect(
          renderToStaticMarkup(
            <CurrentCouncilSession
              currentSession={null}
              nextSession={null}
              content={named}
            />
          )
        ).toContain("homepage-test-sessionStatusName");
        continue;
      }
      if (key === "sessionStatusStartDate" || key === "sessionStatusEndDate") {
        const sessionContent = {
          ...homepageDefaults,
          sessionStatusName: "令和8年第4回定例会",
          sessionStatusStartDate: "2026-11-30",
          sessionStatusEndDate: "2026-12-14",
        };
        const sessionHtml = renderToStaticMarkup(
          <CurrentCouncilSession
            currentSession={null}
            nextSession={null}
            content={sessionContent}
          />
        );
        expect(sessionHtml).toContain("11/30〜12/14");
        continue;
      }

      const marker = `homepage-test-${key}`;
      const value =
        key.endsWith("Url") || key.endsWith("Image")
          ? `https://example.com/${marker}.png`
          : marker;
      const content = {
        ...homepageDefaults,
        // 任意リンクは URL が空だと非表示になるため、ラベル検証時は URL を補う
        flowerUrl: "https://example.com/flower",
        treeUrl: "https://example.com/tree",
        tourismUrl: "https://example.com/tourism",
        citySourceUrl: "https://example.com/source",
        [key]: value,
        budgetUrl: "https://example.com/budget",
        ...(key === "budgetUrl" ? { budgetUrl: value } : {}),
      };
      const html = renderToStaticMarkup(
        <>
          <Hero content={content} />
          <CurrentCouncilSession
            currentSession={null}
            nextSession={null}
            content={content}
          />
          <HomeCouncilHeading content={content} />
          {(
            [
              "bills",
              "questions",
              "topics",
              "committees",
              "politicians",
              "budget",
            ] as const
          ).map((kind) => (
            <HomeGuideBanner
              key={kind}
              kind={kind}
              content={content}
              sessionSlug={
                key === "questionsUrl" || key === "billsUrl" ? undefined : "r8"
              }
            />
          ))}
          <CityIntroduction content={content} />
          <About content={content} />
        </>
      );
      expect(html, key).toContain(marker);
    }
  });
  it("keeps policies and visitor notices unchanged when ordinary copy changes", () => {
    const content = {
      ...homepageDefaults,
      aboutDescription: "新しい紹介文",
      cityDescription: "新しい市の紹介文",
    };
    const html = renderToStaticMarkup(
      <>
        <About content={content} />
        <CityIntroduction content={content} />
      </>
    );
    expect(html).toContain("新しい紹介文");
    expect(html).toContain(
      `本サイトは政党チームみらいや${siteConfig.councilName}が運営しているものではありません`
    );
    expect(html).toContain("みらいぎかいっちの目的とポリシー");
    expect(html).toContain(
      siteConfig.interviewTone.dialectName
        ? "（押したら見れるで！）"
        : "（クリックで開きます）"
    );
    expect(html).toContain(siteConfig.externalLinks.localPortal);
    expect(html).toContain("AIを使って情報を整理しています");
  });
  it("議案バナーは最新会期の議案一覧へ自動でつながり、会期もリンク先もないときは出ない", () => {
    const withSession = renderToStaticMarkup(
      <HomeGuideBanner
        kind="bills"
        content={homepageDefaults}
        sessionSlug="r8-1-teirei"
      />
    );
    expect(withSession).toContain('href="/bills"');
    expect(withSession).toContain(homepageDefaults.billsTitle);

    const custom = renderToStaticMarkup(
      <HomeGuideBanner
        kind="bills"
        content={{ ...homepageDefaults, billsUrl: "/sessions/custom/bills" }}
        sessionSlug="r8-1-teirei"
      />
    );
    expect(custom).toContain('href="/sessions/custom/bills"');

    expect(
      renderToStaticMarkup(
        <HomeGuideBanner kind="bills" content={homepageDefaults} />
      )
    ).toBe("");
  });
  it("retains latest-session links and safely renders text rather than HTML", () => {
    const html = renderToStaticMarkup(
      <HomeGuideBanner
        kind="questions"
        content={{
          ...homepageDefaults,
          questionsTitle: "<script>alert(1)</script>",
        }}
        sessionSlug="r8"
      />
    );
    expect(html).toContain('href="/general-questions"');
    expect(html).toContain("&lt;script&gt;");
    expect(html).not.toContain("<script>");
  });
  it("does not render budget banner when budgetUrl is empty", () => {
    const html = renderToStaticMarkup(
      <HomeGuideBanner
        kind="budget"
        content={{
          ...homepageDefaults,
          budgetUrl: "",
        }}
      />
    );
    expect(html).toBe("");
  });
  it("renders budget banner when budgetUrl is specified", () => {
    const html = renderToStaticMarkup(
      <HomeGuideBanner
        kind="budget"
        content={{
          ...homepageDefaults,
          budgetTitle: "令和8年度 予算ビュー",
          budgetUrl: "/budget",
        }}
      />
    );
    expect(html).toContain("令和8年度 予算ビュー");
    expect(html).toContain('href="/budget"');
  });
});
