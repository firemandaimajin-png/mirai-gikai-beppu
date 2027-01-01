-- meeting_sessions に公式議事録PDFのURLと全文表示切替フラグを追加する
ALTER TABLE public.meeting_sessions
  ADD COLUMN IF NOT EXISTS pdf_url text,
  ADD COLUMN IF NOT EXISTS show_full_text boolean NOT NULL DEFAULT false;

COMMENT ON COLUMN public.meeting_sessions.pdf_url IS '公式議事録PDFのURL';
COMMENT ON COLUMN public.meeting_sessions.show_full_text IS '公開画面で詳細議事録の全文を表示するかどうか（false時はpdf_urlリンクを表示）';
