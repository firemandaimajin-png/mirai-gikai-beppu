-- 選挙特設ページ用テーブル: election_settings / election_candidates

CREATE TABLE IF NOT EXISTS public.election_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  is_published boolean NOT NULL DEFAULT false,
  show_on_top boolean NOT NULL DEFAULT false,
  notice_date date,
  early_voting_start date,
  early_voting_end date,
  voting_date date,
  policy_note text NOT NULL DEFAULT '',
  issue_fields jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.election_settings IS '選挙特設ページの設定・日程・動的争点項目';
COMMENT ON COLUMN public.election_settings.issue_fields IS '動的に追加・編集可能な争点配列 [{ key, label }]';

CREATE TABLE IF NOT EXISTS public.election_candidates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  election_id uuid NOT NULL REFERENCES public.election_settings(id) ON DELETE CASCADE,
  election_slug text NOT NULL REFERENCES public.election_settings(slug) ON UPDATE CASCADE ON DELETE CASCADE,
  district text,
  name text NOT NULL,
  kana text NOT NULL DEFAULT '',
  age integer,
  status text NOT NULL DEFAULT '新人' CHECK (status IN ('現職', '新人', '元職')),
  party_support text NOT NULL DEFAULT '',
  profile_summary text NOT NULL DEFAULT '',
  policy_tags text[] NOT NULL DEFAULT '{}'::text[],
  avatar_url text,
  social_links jsonb NOT NULL DEFAULT '[]'::jsonb,
  source_category text NOT NULL DEFAULT 'press' CHECK (source_category IN ('press', 'gazette', 'hybrid')),
  gazette_url text,
  gazette_published_at date,
  press_summary text NOT NULL DEFAULT '',
  press_sources jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_ai_summarized boolean NOT NULL DEFAULT false,
  issue_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  contact_status text NOT NULL DEFAULT '未依頼' CHECK (contact_status IN ('未依頼', '依頼中', '回答済', '回答辞退')),
  direct_headline text NOT NULL DEFAULT '',
  direct_answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  answered_at date,
  official_url text,
  sns_url text,
  source_note text,
  election_result text NOT NULL DEFAULT 'none' CHECK (election_result IN ('none', 'projected', 'elected', 'uncontested')),
  vote_count integer CHECK (vote_count IS NULL OR vote_count >= 0),
  is_published boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

COMMENT ON TABLE public.election_candidates IS '選挙特設ページの立候補者・立候補予定者データ';
COMMENT ON COLUMN public.election_candidates.election_result IS '開票結果区分（none: 設定なし / projected: 当確 / elected: 当選 / uncontested: 無投票当選）';

CREATE INDEX IF NOT EXISTS idx_election_candidates_election_id
  ON public.election_candidates USING btree (election_id);
CREATE INDEX IF NOT EXISTS idx_election_candidates_election_slug
  ON public.election_candidates USING btree (election_slug);
CREATE INDEX IF NOT EXISTS idx_election_candidates_kana
  ON public.election_candidates USING btree (kana);

ALTER TABLE public.election_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.election_candidates ENABLE ROW LEVEL SECURITY;

CREATE TRIGGER set_election_settings_updated_at
  BEFORE UPDATE ON public.election_settings
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER set_election_candidates_updated_at
  BEFORE UPDATE ON public.election_candidates
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- 候補者似顔絵用 Storage バケット
INSERT INTO storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
VALUES (
  'election-avatars',
  'election-avatars',
  true,
  5242880,
  ARRAY['image/png', 'image/jpeg', 'image/gif', 'image/webp']
)
ON CONFLICT (id) DO NOTHING;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'storage'
      AND tablename = 'objects'
      AND policyname = 'Public access to election avatars'
  ) THEN
    CREATE POLICY "Public access to election avatars"
    ON storage.objects
    FOR SELECT
    USING (bucket_id = 'election-avatars');
  END IF;
END
$$;
