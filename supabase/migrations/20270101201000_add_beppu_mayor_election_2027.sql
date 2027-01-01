-- 2027年別府市長選挙 特設ページ

create table if not exists election_settings (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  is_published boolean not null default false,
  show_on_top boolean not null default false,
  notice_date date not null,
  early_voting_start date not null,
  early_voting_end date not null,
  voting_date date not null,
  policy_note text not null default '',
  issue_fields jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now())
);

create table if not exists election_candidates (
  id uuid primary key default gen_random_uuid(),
  election_id uuid references election_settings(id) on delete cascade,
  election_slug text not null references election_settings(slug) on delete cascade,
  district text,
  name text not null,
  kana text not null,
  age integer check (age is null or (age >= 0 and age <= 120)),
  status text not null check (status in ('現職', '新人', '元職')),
  party_support text not null default '未発表',
  profile_summary text not null default '',
  policy_tags text[] not null default '{}',
  issue_answers jsonb not null default '{}'::jsonb,
  avatar_url text,
  official_url text,
  sns_url text,
  social_links jsonb not null default '[]'::jsonb,
  source_category text not null default 'press',
  gazette_url text,
  gazette_published_at date,
  press_summary text not null default '',
  press_sources jsonb not null default '[]'::jsonb,
  is_ai_summarized boolean not null default false,
  contact_status text not null default '未依頼',
  direct_headline text not null default '',
  direct_answers jsonb not null default '{}'::jsonb,
  answered_at date,
  source_note text not null default '',
  election_result text not null default 'none',
  vote_count integer,
  is_published boolean not null default false,
  created_at timestamptz not null default timezone('utc'::text, now()),
  updated_at timestamptz not null default timezone('utc'::text, now()),
  constraint election_candidates_source_category_check
    check (source_category in ('press', 'gazette', 'hybrid')),
  constraint election_candidates_contact_status_check
    check (contact_status in ('未依頼', '依頼中', '回答済', '回答辞退')),
  constraint election_candidates_election_result_check
    check (election_result in ('none', 'projected', 'elected', 'uncontested')),
  constraint election_candidates_vote_count_check
    check (vote_count is null or vote_count >= 0)
);

alter table election_settings enable row level security;
alter table election_candidates enable row level security;

create index if not exists idx_election_candidates_slug_published_kana
  on election_candidates(election_slug, is_published, kana);
create index if not exists idx_election_candidates_election_id_published_kana
  on election_candidates(election_id, is_published, kana);

insert into election_settings (
  slug,
  title,
  is_published,
  show_on_top,
  notice_date,
  early_voting_start,
  early_voting_end,
  voting_date,
  policy_note,
  issue_fields
)
values (
  'beppu-city-mayor-2027',
  '2027年 別府市長選挙',
  false,
  false,
  '2027-04-29',
  '2027-04-29',
  '2027-04-29',
  '2027-04-29',
  '・本ページは特定の立候補予定者・政党等の支持や不支持を目的とせず、有権者の判断材料となる事実情報を中立かつ公平に整理して掲載します。
・候補者は公職選挙法上の立候補予定に関する報道・公式発表等を確認し、並び順はふりがな五十音順で固定します。
・各候補者の表示項目と枠サイズは同一規格とし、主観的評価や優劣を示す表現は行いません。
・投票日および告示日が未確定のため、確定情報を公式発表で確認次第更新します。',
  '[{"key":"childcare_education","label":"子育て・教育"},{"key":"economy_industry","label":"経済・産業"},{"key":"transport_machizukuri","label":"交通・まちづくり"},{"key":"admin_dx","label":"行財政・DX"}]'::jsonb
)
on conflict (slug) do nothing;

insert into election_candidates (
  election_id,
  election_slug,
  name,
  kana,
  age,
  status,
  party_support,
  profile_summary,
  policy_tags,
  issue_answers,
  official_url,
  social_links,
  source_note,
  is_published
)
select
  s.id,
  s.slug,
  '長野 やすひろ',
  'ながの やすひろ',
  51,
  '現職',
  '無所属',
  '別府市長。別府市生まれ。',
  '{}',
  '{}'::jsonb,
  'https://y-nagano.com/',
  '[{"type":"公式サイト","url":"https://y-nagano.com/"},{"type":"選挙ドットコム","url":"https://go2senkyo.com/seijika/1473"}]'::jsonb,
  '選挙ドットコムの2027年別府市長選挙予想顔ぶれ（確認日：2027年1月1日）',
  false
from election_settings s
where s.slug = 'beppu-city-mayor-2027'
union all
select
  s.id,
  s.slug,
  'あだち きよし',
  'あだち きよし',
  57,
  '新人',
  '無所属',
  '元参議院議員。',
  '{}',
  '{}'::jsonb,
  'https://kiyoshi-adachi.com/',
  '[{"type":"公式サイト","url":"https://kiyoshi-adachi.com/"},{"type":"選挙ドットコム","url":"https://go2senkyo.com/seijika/157749"}]'::jsonb,
  '選挙ドットコムの2027年別府市長選挙予想顔ぶれ（確認日：2027年1月1日）',
  false
from election_settings s
where s.slug = 'beppu-city-mayor-2027';
