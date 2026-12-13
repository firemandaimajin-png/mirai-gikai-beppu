import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { QuestionChatView } from "./question-chat-view";

describe("QuestionChatView", () => {
  it("aligns question and answer avatars to the top of the bubble", () => {
    const html = renderToStaticMarkup(
      <QuestionChatView
        topics={[
          {
            title: "防災対策",
            question_summary: "避難所の体制はどうなっていますか？",
            answer_summary: "備蓄と人員体制を強化しています。",
            answerer_role: "市長",
            answerer_name: "確認用 市長",
          },
        ]}
      />
    );

    expect(html).toContain("flex items-start justify-end gap-2");
    expect(html).toContain("flex items-start gap-2");
    expect(html).toContain("mt-5 flex h-8 w-8 shrink-0");
    expect(html).not.toContain("items-end");
  });
});
