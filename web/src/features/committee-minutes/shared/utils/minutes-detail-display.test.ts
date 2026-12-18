import { describe, expect, it } from "vitest";
import {
  normalizePdfUrl,
  resolveMinutesDetailDisplay,
} from "./minutes-detail-display";

describe("normalizePdfUrl", () => {
  it("http/https の URL を正規化して返す", () => {
    expect(normalizePdfUrl(" https://example.com/minutes.pdf ")).toBe(
      "https://example.com/minutes.pdf"
    );
    expect(normalizePdfUrl("http://example.com/minutes.pdf")).toBe(
      "http://example.com/minutes.pdf"
    );
  });

  it("空文字や不正なスキームを拒否する", () => {
    expect(normalizePdfUrl(null)).toBeNull();
    expect(normalizePdfUrl("")).toBeNull();
    expect(normalizePdfUrl("   ")).toBeNull();
    expect(normalizePdfUrl("javascript:alert(1)")).toBeNull();
    expect(normalizePdfUrl("not-a-url")).toBeNull();
  });
});

describe("resolveMinutesDetailDisplay", () => {
  it("show_full_text が OFF（デフォルト）かつ pdf_url がある場合は PDF リンクを返す", () => {
    expect(
      resolveMinutesDetailDisplay({
        content: "本文全文",
        pdf_url: "https://example.com/minutes.pdf",
        show_full_text: false,
      })
    ).toEqual({
      mode: "pdf_link",
      pdfUrl: "https://example.com/minutes.pdf",
    });
  });

  it("show_full_text が未設定かつ pdf_url が未設定の場合は準備中を返す", () => {
    expect(
      resolveMinutesDetailDisplay({
        content: "本文全文",
        pdf_url: null,
      })
    ).toEqual({ mode: "pdf_pending" });
  });

  it("show_full_text が ON かつ content がある場合は全文表示を返す", () => {
    expect(
      resolveMinutesDetailDisplay({
        content: "本文全文",
        pdf_url: "https://example.com/minutes.pdf",
        show_full_text: true,
      })
    ).toEqual({
      mode: "full_text",
      content: "本文全文",
    });
  });

  it("show_full_text が ON かつ content が空の場合は非表示を返す", () => {
    expect(
      resolveMinutesDetailDisplay({
        content: "",
        pdf_url: "https://example.com/minutes.pdf",
        show_full_text: true,
      })
    ).toEqual({ mode: "hidden" });
  });
});
