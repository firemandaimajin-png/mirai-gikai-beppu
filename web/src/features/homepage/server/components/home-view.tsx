import "server-only";
import {
  homepageDefaults,
  isCitySectionVisible,
} from "@mirai-gikai/shared/homepage/content";
import { Container } from "@/components/layouts/container";
import { CouncilSessionSkeleton } from "@/components/skeletons/council-session-skeleton";
import { FeaturedBillSectionSkeleton } from "@/components/skeletons/featured-bill-section-skeleton";
import { About } from "@/components/top/about";
import { CityIntroduction } from "@/components/top/city-introduction";
import { Hero } from "@/components/top/hero";
import { TeamMirai } from "@/components/top/team-mirai";
import { BillDisclaimer } from "@/features/bills/client/components/bill-detail/bill-disclaimer";
import { FeaturedBillSection } from "@/features/bills/server/components/featured-bill-section";
import { getPublishedArticles } from "@/features/bills/server/loaders/get-articles";
import { getLatestSessionWithBills } from "@/features/bills/server/loaders/get-latest-session-with-bills";
import { loadHomeData } from "@/features/bills/server/loaders/load-home-data";
import { hasPublishedMeetings } from "@/features/committee-minutes/server/loaders/has-published-meetings";
import { CurrentCouncilSession } from "@/features/council-sessions/client/components/current-council-session";
import { getCurrentCouncilSession } from "@/features/council-sessions/server/loaders/get-current-council-session";
import { getNextCouncilSession } from "@/features/council-sessions/server/loaders/get-next-council-session";
import { TopElectionBanner } from "@/features/elections/server/components/top-election-banner";
import { getLatestSessionWithQuestions } from "@/features/general-questions/server/loaders/get-latest-session-with-questions";
import { InformationSection } from "@/features/information/server/components/information-section";
import { getJapanTime } from "@/lib/utils/date";
import {
  HomeCouncilHeading,
  HomeGuideBanner,
} from "../../shared/components/home-guide-banner";
import { getHomepageContent } from "../repositories/homepage-repository";

export async function HomeView() {
  const content = await getHomepageContent();
  let featuredBills: Awaited<ReturnType<typeof loadHomeData>>["featuredBills"] =
    [];
  let articles: Awaited<ReturnType<typeof getPublishedArticles>> = [];
  let currentSession: Awaited<ReturnType<typeof getCurrentCouncilSession>> =
    null;
  let nextSession: Awaited<ReturnType<typeof getNextCouncilSession>> = null;
  let latestQuestionsSlug: string | null = null;
  let latestBillsSlug: string | null = null;
  // 議事録がない自治体ではトップの「本会議・委員会」バナーを出さない（エラー時は表示する）
  let showCommitteesBanner = true;
  let loadError = false;
  let errorMessage = "";

  // First, try to load home data
  try {
    console.log("[DEBUG] Starting to load home data...");
    const homeData = await loadHomeData();
    console.log("[DEBUG] Home data loaded:", { hasData: !!homeData });
    featuredBills = homeData.featuredBills || [];
  } catch (error) {
    console.error("[DEBUG] Failed to load home data:", error);
    errorMessage =
      error instanceof Error ? error.message : "home data load failed";
    loadError = true;
  }

  // Load articles
  try {
    console.log("[DEBUG] Starting to load articles...");
    articles = await getPublishedArticles();
    console.log("[DEBUG] Articles loaded:", { count: articles.length });
  } catch (error) {
    console.error("[DEBUG] Failed to load articles:", error);
  }

  // Then, try to load session data
  try {
    console.log("[DEBUG] Starting to load council session data...");
    const current = await getCurrentCouncilSession(getJapanTime()).catch(
      (e) => {
        console.error("[DEBUG] getCurrentCouncilSession error:", e);
        return null;
      }
    );
    const next = await getNextCouncilSession(getJapanTime()).catch((e) => {
      console.error("[DEBUG] getNextCouncilSession error:", e);
      return null;
    });
    const latestQuestions = await getLatestSessionWithQuestions().catch((e) => {
      console.error("[DEBUG] getLatestSessionWithQuestions error:", e);
      return null;
    });
    latestBillsSlug = await getLatestSessionWithBills().catch((e) => {
      console.error("[DEBUG] getLatestSessionWithBills error:", e);
      return null;
    });
    const hasMeetings = await hasPublishedMeetings().catch((e) => {
      console.error("[DEBUG] hasPublishedMeetings error:", e);
      return true;
    });
    // 管理画面でリンク先を独自のURLに変えている場合は、記録の有無に関わらず表示する
    showCommitteesBanner =
      hasMeetings || content.committeesUrl !== homepageDefaults.committeesUrl;

    console.log("[DEBUG] Session data loaded");
    currentSession = current;
    nextSession = next;
    latestQuestionsSlug = latestQuestions;
  } catch (error) {
    console.error("[DEBUG] Failed to load council session data:", error);
    if (!errorMessage) {
      errorMessage =
        error instanceof Error ? error.message : "session data load failed";
    }
    loadError = true;
  }

  return (
    <>
      {loadError && (
        <div className="w-full bg-red-100 border border-red-400 text-red-700 px-4 py-3 mb-4">
          <p className="font-bold">⚠️ データ読込エラー</p>
          <p className="text-sm">
            {errorMessage || "データベースからのデータ取得に失敗しました"}
          </p>
        </div>
      )}

      <Hero content={content} />

      {/* 本日の定例会セクション */}
      {loadError ? (
        <CouncilSessionSkeleton />
      ) : (
        <CurrentCouncilSession
          currentSession={currentSession}
          nextSession={nextSession}
          content={content}
        />
      )}

      <Container className="pt-6">
        <InformationSection />
      </Container>

      <Container className="pt-4">
        <TopElectionBanner />
      </Container>

      <Container className="pt-6">
        <HomeCouncilHeading content={content} />
      </Container>

      {/* トピックスバナー */}

      {articles.length > 0 && (
        <Container className="pt-3">
          <HomeGuideBanner content={content} kind="topics" />
        </Container>
      )}

      {/* 議案バナー（議事録がなくても、公開した議案から入れる） */}

      {(latestBillsSlug || content.billsUrl || featuredBills.length > 0) && (
        <Container className="pt-3">
          <HomeGuideBanner
            content={content}
            kind="bills"
            sessionSlug={
              latestBillsSlug ??
              (featuredBills.length > 0 ? "featured" : undefined)
            }
          />
        </Container>
      )}

      {/* 一般質問バナー */}

      {latestQuestionsSlug && (
        <Container className="pt-3">
          <HomeGuideBanner
            content={content}
            kind="questions"
            sessionSlug={latestQuestionsSlug}
          />
        </Container>
      )}

      {/* 予算ビューバナー */}

      {content.budgetUrl && (
        <Container className="pt-3">
          <HomeGuideBanner content={content} kind="budget" />
        </Container>
      )}

      {/* 委員会バナー */}

      {showCommitteesBanner && (
        <Container className="pt-3">
          <HomeGuideBanner content={content} kind="committees" />
        </Container>
      )}

      {/* 議員紹介バナー */}

      <Container className="pt-3">
        <HomeGuideBanner content={content} kind="politicians" />
      </Container>

      {/* 議案一覧セクション */}

      {(loadError || featuredBills.length > 0) && (
        <Container>
          <div className="py-10">
            <main className="flex flex-col gap-16">
              {/* 注目の議案セクション */}
              {loadError ? (
                <FeaturedBillSectionSkeleton />
              ) : (
                <FeaturedBillSection bills={featuredBills} />
              )}
            </main>
          </div>
        </Container>
      )}

      <Container>
        {isCitySectionVisible(content) && (
          <CityIntroduction content={content} />
        )}

        {/* みらい議会とは セクション */}

        <About content={content} />

        {/* チームみらいについて セクション */}

        <TeamMirai />

        <BillDisclaimer />
      </Container>
    </>
  );
}
