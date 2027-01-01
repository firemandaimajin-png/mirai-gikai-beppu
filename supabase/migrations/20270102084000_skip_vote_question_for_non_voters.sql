-- 選挙AIインタビュー: 有権者でない場合は投票予定を聞かない

UPDATE public.interview_configs
SET knowledge_source = replace(
  knowledge_source,
  '・有権者でない方（市外・町外在住者や選挙権年齢未満の方など）のご意見も歓迎し、同じ姿勢で丁寧に聴き取ってください。',
  '・有権者でない方（市外・町外在住者や選挙権年齢未満の方など）のご意見も歓迎し、同じ姿勢で丁寧に聴き取ってください。
・有権者でないことが明らかになった場合は、投票に行く予定や投票先を聞かず、次の質問へ進んでください。'
)
WHERE election_id IS NOT NULL;

UPDATE public.interview_questions
SET
  question = '有権者の場合のみお聞きします。今回の選挙では投票に行く予定ですか？もし差し支えなければ、行こうと思っている理由や、迷っている・行かない理由も教えてください。',
  follow_up_guide = '有権者でないことが明らかになった場合は、この質問をせず次の質問へ進んでください。投票に行かない理由も否定せずフラットに受け止めてください。'
WHERE question_order = 2
  AND interview_config_id IN (
    SELECT id
    FROM public.interview_configs
    WHERE election_id IS NOT NULL
  );
