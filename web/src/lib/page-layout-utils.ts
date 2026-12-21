/**
 * ページレイアウトに関するユーティリティ
 *
 * TOPページや議案詳細などを「メインページ」として扱い、
 * MainLayoutのチャットサイドバー用オフセット判定に使用する。
 */

/** メインページ（TOP、議案詳細、予算概要）かどうかを判定 */
export function isMainPage(pathname: string): boolean {
  // トップページ
  if (pathname === "/") return true;
  // 議案詳細ページ（/bills/[id]）- サブパスは除外
  if (/\/bills\/[^/]+$/.test(pathname)) return true;
  // 予算概要ページ（/budget/...）
  if (pathname.startsWith("/budget/")) return true;
  return false;
}

/** インタビューチャットページかどうかを判定 */
export function isInterviewPage(pathname: string): boolean {
  // /bills/[id]/interview/chat または /elections/[slug]/interview/chat
  return /^\/(?:preview\/)?(?:bills|elections)\/[^/]+\/interview\/chat$/.test(
    pathname
  );
}

/** インタビューセクション（LP・チャット含む）かどうかを判定 */
export function isInterviewSection(pathname: string): boolean {
  // /bills/[id]/interview または /elections/[slug]/interview 以下すべて
  return /^\/(?:preview\/)?(?:bills|elections)\/[^/]+\/interview(\/|$)/.test(
    pathname
  );
}

export function shouldShowDifficultySelector(pathname: string): boolean {
  return (
    isMainPage(pathname) &&
    pathname !== "/" &&
    !/\/bills\/[^/]+(?:\/|$)/.test(pathname)
  );
}

/** インタビューページからbillIdを抽出 */
export function extractBillIdFromPath(pathname: string): string | null {
  const match = pathname.match(/\/bills\/([^/]+)/);
  return match ? match[1] : null;
}
