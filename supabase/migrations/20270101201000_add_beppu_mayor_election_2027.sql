-- 2027年別府市長選挙の初期データ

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
  null,
  null,
  null,
  null,
  '・本ページは特定の立候補予定者・政党等の支持や不支持を目的とせず、有権者の判断材料となる事実情報を中立かつ公平に整理して掲載します。
・候補者は公職選挙法上の立候補予定に関する報道・公式発表等を確認し、並び順はふりがな五十音順で固定します。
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
  '別府市長。',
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
  'https://kiyoshi-adachi.com/',
  '[{"type":"公式サイト","url":"https://kiyoshi-adachi.com/"},{"type":"選挙ドットコム","url":"https://go2senkyo.com/seijika/157749"}]'::jsonb,
  '選挙ドットコムの2027年別府市長選挙予想顔ぶれ（確認日：2027年1月1日）',
  false
from election_settings s
where s.slug = 'beppu-city-mayor-2027';
