-- 2027年別府市長選挙 候補者情報（告示前・報道・公式発信ベース）

update election_candidates
set
  age = 51,
  status = '現職',
  party_support = '無所属',
  profile_summary = '別府市長。別府市議会議員を経て現職。',
  policy_tags = array[
    '子育て・教育',
    '観光・産業',
    '温泉資源',
    'ライドシェア',
    'まちづくり'
  ],
  official_url = 'https://y-nagano.com/',
  social_links = '[
    {"type":"公式サイト","url":"https://y-nagano.com/"},
    {"type":"選挙ドットコム","url":"https://go2senkyo.com/seijika/1473"}
  ]'::jsonb,
  source_category = 'press',
  press_summary = '公式HPでは、市政12年の実績として鉄輪みらい創生事業、ライドシェア、フリースクール支援、温泉資源保護、観光・産業支援を挙げています。',
  press_sources = '[
    {
      "title":"長野やすひろ公式ホームページ",
      "url":"https://y-nagano.com/",
      "date":"2027-01-01"
    },
    {
      "title":"選挙ドットコム 長野やすひろ",
      "url":"https://go2senkyo.com/seijika/1473",
      "date":"2027-01-01"
    }
  ]'::jsonb,
  is_ai_summarized = false,
  issue_answers = '{
    "childcare_education":"フリースクール利用者・運営事業者への助成制度を新設し、教育環境整備を掲げています。",
    "economy_industry":"観光施設改修支援、別府産農産物のブランド化、事業承継支援などを挙げています。",
    "transport_machizukuri":"ライドシェア路線の運行や温泉資源保護、持続可能なまちづくりを挙げています。",
    "admin_dx":"未公表（報道時点）"
  }'::jsonb,
  source_note = '告示前・公式発信ベース（確認日：2027年1月1日）。公式HPと選挙ドットコムを確認。',
  is_published = false,
  updated_at = timezone('utc'::text, now())
where election_slug = 'beppu-city-mayor-2027'
  and name = '長野 やすひろ';

update election_candidates
set
  age = 57,
  status = '新人',
  party_support = '無所属',
  profile_summary = '元参議院議員。',
  policy_tags = array[
    '温泉',
    '観光・まちづくり',
    '給食費',
    '教育',
    '交通'
  ],
  official_url = 'https://kiyoshi-adachi.com/',
  social_links = '[
    {"type":"公式サイト","url":"https://kiyoshi-adachi.com/"},
    {"type":"選挙ドットコム","url":"https://go2senkyo.com/seijika/157749"}
  ]'::jsonb,
  source_category = 'press',
  press_summary = '公式HPでは「今あるものを生かす」方針を掲げ、共同温泉、まちなみ、地域企業・商店を重視しています。',
  press_sources = '[
    {
      "title":"安達きよし公式ホームページ",
      "url":"https://kiyoshi-adachi.com/",
      "date":"2027-01-01"
    },
    {
      "title":"選挙ドットコム あだちきよし",
      "url":"https://go2senkyo.com/seijika/157749",
      "date":"2027-01-01"
    }
  ]'::jsonb,
  is_ai_summarized = false,
  issue_answers = '{
    "childcare_education":"幼稚園・中学校の給食費無償化、独自学力テストの抜本見直しを掲げています。",
    "economy_industry":"市営・共同温泉の市民無料化、温泉資源保護、地域企業・商店の事業承継支援を掲げています。",
    "transport_machizukuri":"ライドシェアを含む交通政策の見直し、商店街・まちなみ整備を掲げています。",
    "admin_dx":"未公表（報道時点）"
  }'::jsonb,
  source_note = '告示前・公式発信ベース（確認日：2027年1月1日）。公式HPと選挙ドットコムを確認。',
  is_published = false,
  updated_at = timezone('utc'::text, now())
where election_slug = 'beppu-city-mayor-2027'
  and name = 'あだち きよし';
