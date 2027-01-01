import { ExternalLink, FileText } from "lucide-react";
import { siteConfig } from "@/config/site.config";
import { resolveMinutesDetailDisplay } from "../../shared/utils/minutes-detail-display";
import { MinutesContent } from "./minutes-content";

/** 公開画面の「詳細議事録」セクション（全文表示または公式PDFリンクを表示） */
export function MinutesDetailSection({
  session,
  councilBaseUrl,
}: {
  session: {
    content?: string | null;
    pdf_url?: string | null;
    show_full_text?: boolean | null;
  };
  councilBaseUrl?: string | null;
}) {
  const display = resolveMinutesDetailDisplay(session);
  if (display.mode === "hidden") return null;

  return (
    <section className="bg-white rounded-lg p-6 border border-mirai-border">
      <h2 className="text-lg font-bold text-mirai-text mb-3">📝 詳細議事録</h2>

      {display.mode === "full_text" && (
        <MinutesContent content={display.content} />
      )}

      {display.mode === "pdf_link" && (
        <div className="space-y-2">
          <p className="text-sm text-mirai-text-secondary">
            詳細議事録は公式PDFで公開されています。
          </p>
          <a
            href={display.pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-md border border-primary-accent px-4 py-2 text-sm font-medium text-primary-accent hover:bg-primary-accent/5 transition-colors"
          >
            <FileText className="w-4 h-4" />
            公式議事録PDFを開く
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>
      )}

      {display.mode === "pdf_pending" && (
        <p className="text-sm text-mirai-text-muted">公式PDF準備中</p>
      )}

      {/* 出典情報・検索システムへのリンク */}
      <div className="mt-6 pt-4 border-t border-mirai-border text-xs text-mirai-text-muted flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <span>出典：{siteConfig.councilName}会議録</span>
        {councilBaseUrl && (
          <a
            href={councilBaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-primary-accent hover:underline inline-flex items-center gap-1 font-medium"
          >
            {siteConfig.councilName}公式サイトより ↗
          </a>
        )}
      </div>
    </section>
  );
}
