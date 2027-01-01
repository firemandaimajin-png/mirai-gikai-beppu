-- 選挙特設ページ向け 匿名AIインタビュー対応（interview_configs 拡張 + 初期設定）

ALTER TABLE public.interview_configs
  ALTER COLUMN bill_id DROP NOT NULL;

ALTER TABLE public.interview_configs
  ADD COLUMN IF NOT EXISTS election_id uuid REFERENCES public.election_settings(id) ON DELETE CASCADE;

CREATE UNIQUE INDEX IF NOT EXISTS idx_interview_configs_election_id_unique
  ON public.interview_configs (election_id)
  WHERE election_id IS NOT NULL;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'interview_configs_target_check'
      AND conrelid = 'public.interview_configs'::regclass
  ) THEN
    ALTER TABLE public.interview_configs
      ADD CONSTRAINT interview_configs_target_check
      CHECK (bill_id IS NOT NULL OR election_id IS NOT NULL);
  END IF;
END
$$;

-- 対象の election_settings レコードがある場合、初期の選挙AIインタビュー設定（非公開・bulkモード・4問）を登録
DO $$
DECLARE
  v_election record;
  v_config_id uuid;
  v_knowledge text := E'【選挙AIインタビュー 中立性・進行ルール】\n・特定の候補者・政党・団体の推奨や批判は一切行わないでください。\n・有権者でない方（市外・町外在住者や選挙権年齢未満の方など）のご意見も歓迎し、同じ姿勢で丁寧に聴き取ってください。\n・投票に行かない予定や未定という回答も否定・説教せず、その理由をフラットに聴き取ってください。\n・深掘りしすぎず、事前定義の4問を中心に4〜5往復で簡潔にまとめてください。';
BEGIN
  FOR v_election IN
    SELECT es.id, es.title
    FROM public.election_settings es
    WHERE NOT EXISTS (
      SELECT 1 FROM public.interview_configs ic WHERE ic.election_id = es.id
    )
  LOOP
    INSERT INTO public.interview_configs (
      bill_id,
      election_id,
      name,
      mode,
      status,
      estimated_duration,
      knowledge_source,
      themes
    )
    VALUES (
      NULL,
      v_election.id,
      v_election.title || ' 匿名AIインタビュー',
      'bulk',
      'closed',
      5,
      v_knowledge,
      ARRAY['有権者・投票予定', '投票の理由・課題感', '望むまちの姿', '投票先を選ぶ視点・メッセージ']
    )
    RETURNING id INTO v_config_id;

    INSERT INTO public.interview_questions (
      interview_config_id,
      question_order,
      question,
      follow_up_guide,
      quick_replies
    )
    VALUES
      (
        v_config_id,
        1,
        '今回の選挙についてお聞きします。あなたは今回の選挙の有権者（投票できる方）ですか？市外・町外の方や学生さんなどのご意見も歓迎しています。',
        '有権者かどうかに関わらず歓迎の姿勢を示し、次の質問へ進んでください。',
        ARRAY['有権者です', '有権者ではない（市外・町外など）', '答えたくない']
      ),
      (
        v_config_id,
        2,
        '今回の選挙では投票に行く予定ですか？もし差し支えなければ、行こうと思っている理由や、迷っている・行かない理由も教えてください。',
        '投票に行かない理由も否定せずフラットに受け止めてください。',
        ARRAY['投票に行く予定', '期日前投票に行く予定', '迷っている', '行かない予定']
      ),
      (
        v_config_id,
        3,
        'これから数年間で、このまち・自治体がどんな姿になってほしいですか？暮らしの中で気になっていることがあれば教えてください。',
        '具体的な生活実感や関心テーマを1つ受け止めたら次の質問へ進んでください。',
        ARRAY['子育て・教育を充実してほしい', '暮らし・交通・医療を良くしてほしい', '地域の経済や観光を元気にしたい']
      ),
      (
        v_config_id,
        4,
        '最後に、投票先を選ぶうえで重視したいポイントや、候補者・議会に届けたい自由なメッセージがあれば教えてください。',
        '回答を受け止めたら、summaryフェーズへ進んでまとめを作成してください。',
        ARRAY['政策の具体性を重視したい', '地域への想いや人柄を見たい', '特にメッセージはない']
      );
  END LOOP;
END
$$;
