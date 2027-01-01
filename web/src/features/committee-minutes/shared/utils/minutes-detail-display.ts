export type MinutesDetailDisplay =
  | { mode: "full_text"; content: string }
  | { mode: "pdf_link"; pdfUrl: string }
  | { mode: "pdf_pending" }
  | { mode: "hidden" };

/** 安全な http/https の PDF URL のみを正規化して返す */
export function normalizePdfUrl(url: string | null | undefined): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return null;
    }
    return parsed.toString();
  } catch {
    return null;
  }
}

/** 公開画面「詳細議事録」セクションの表示モードを判定する */
export function resolveMinutesDetailDisplay(session: {
  content?: string | null;
  pdf_url?: string | null;
  show_full_text?: boolean | null;
}): MinutesDetailDisplay {
  if (session.show_full_text) {
    return session.content
      ? { mode: "full_text", content: session.content }
      : { mode: "hidden" };
  }
  const pdfUrl = normalizePdfUrl(session.pdf_url);
  if (pdfUrl) {
    return { mode: "pdf_link", pdfUrl };
  }
  return { mode: "pdf_pending" };
}
