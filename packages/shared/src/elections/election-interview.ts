export const DEFAULT_ELECTION_INTERVIEW_KNOWLEDGE_SOURCE = [
  "【選挙AIインタビュー 中立性・進行ルール】",
  "・特定の候補者・政党・団体の推奨や批判は一切行わないでください。",
  "・有権者でない方（市外・町外在住者や選挙権年齢未満の方など）のご意見も歓迎し、同じ姿勢で丁寧に聴き取ってください。",
  "・有権者でないことが明らかになった場合は、投票に行く予定や投票先を聞かず、次の質問へ進んでください。",
  "・投票に行かない予定や未定という回答も否定・説教せず、その理由をフラットに聴き取ってください。",
  "・深掘りしすぎず、事前定義の4問を中心に4〜5往復で簡潔にまとめてください。",
].join("\n");

export const DEFAULT_ELECTION_INTERVIEW_THEMES = [
  "有権者・投票予定",
  "投票の理由・課題感",
  "望むまちの姿",
  "投票先を選ぶ視点・メッセージ",
] as const;

export const DEFAULT_ELECTION_INTERVIEW_QUESTIONS = [
  {
    question_order: 1,
    question:
      "今回の選挙についてお聞きします。あなたは今回の選挙の有権者（投票できる方）ですか？市外・町外の方や学生さんなどのご意見も歓迎しています。",
    follow_up_guide:
      "有権者かどうかに関わらず歓迎の姿勢を示し、次の質問へ進んでください。",
    quick_replies: [
      "有権者です",
      "有権者ではない（市外・町外など）",
      "答えたくない",
    ],
  },
  {
    question_order: 2,
    question:
      "有権者の場合のみお聞きします。今回の選挙では投票に行く予定ですか？もし差し支えなければ、行こうと思っている理由や、迷っている・行かない理由も教えてください。",
    follow_up_guide:
      "有権者でないことが明らかになった場合は、この質問をせず次の質問へ進んでください。投票に行かない理由も否定せずフラットに受け止めてください。",
    quick_replies: [
      "投票に行く予定",
      "期日前投票に行く予定",
      "迷っている",
      "行かない予定",
    ],
  },
  {
    question_order: 3,
    question:
      "これから数年間で、このまち・自治体がどんな姿になってほしいですか？暮らしの中で気になっていることがあれば教えてください。",
    follow_up_guide:
      "具体的な生活実感や関心テーマを1つ受け止めたら次の質問へ進んでください。",
    quick_replies: [
      "子育て・教育を充実してほしい",
      "暮らし・交通・医療を良くしてほしい",
      "地域の経済や観光を元気にしたい",
    ],
  },
  {
    question_order: 4,
    question:
      "最後に、投票先を選ぶうえで重視したいポイントや、候補者・議会に届けたい自由なメッセージがあれば教えてください。",
    follow_up_guide:
      "回答を受け止めたら、summaryフェーズへ進んでまとめを作成してください。",
    quick_replies: [
      "政策の具体性を重視したい",
      "地域への想いや人柄を見たい",
      "特にメッセージはない",
    ],
  },
] as const;

export function getElectionSpecialLink(slug: string): string {
  return `/elections/${slug}`;
}

export function getElectionInterviewLPLink(slug: string): string {
  return `/elections/${slug}/interview`;
}

export function getElectionInterviewChatLink(slug: string): string {
  return `/elections/${slug}/interview/chat`;
}

export function getElectionInterviewDisclosureLink(slug: string): string {
  return `/elections/${slug}/interview/disclosure`;
}

export function extractElectionSlugFromPath(pathname: string): string | null {
  const match = /^\/elections\/([^/]+)\/interview(?:\/|$)/.exec(pathname);
  return match?.[1] ?? null;
}
