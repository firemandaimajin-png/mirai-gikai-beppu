import "server-only";

import {
  buildGreetingInstruction,
  type InterviewToneConfig,
} from "@mirai-gikai/shared/config/interview-tone";
import { generateText, type LanguageModel, Output } from "ai";
import { siteConfig } from "@/config/site.config";
import { getBillByIdAdmin } from "@/features/bills/server/loaders/get-bill-by-id-admin";
import { resolveChatModel } from "@/features/chat/server/utils/resolve-chat-model";
import {
  getInterviewConfigAdmin,
  getInterviewConfigByIdAdmin,
} from "@/features/interview-config/server/loaders/get-interview-config-admin";
import { getInterviewQuestions } from "@/features/interview-config/server/loaders/get-interview-questions";
import { DEFAULT_INTERVIEW_CHAT_MODEL } from "@/lib/ai/models";
import { interviewChatTextSchema } from "../../shared/schemas";
import type { InterviewMessage } from "../../shared/types";
import { overrideInitialTopicTitle } from "../../shared/utils/override-initial-topic-title";
import { createInterviewMessage } from "../repositories/interview-session-repository";
import { buildInterviewSystemPrompt } from "../utils/build-interview-system-prompt";

type GenerateInitialQuestionParams = {
  sessionId: string;
  billId?: string | null;
  interviewConfigId: string;
  deps?: GenerateQuestionDeps;
  /** 聞き役AIの口調（未指定時は siteConfig.interviewTone） */
  tone?: InterviewToneConfig;
};

/** テスト時にモック注入するための外部依存 */
export type GenerateQuestionDeps = {
  model?: LanguageModel;
};

/**
 * インタビューの最初の質問を生成して保存
 */
export async function generateInitialQuestion({
  sessionId,
  billId,
  interviewConfigId,
  deps,
  tone = siteConfig.interviewTone,
}: GenerateInitialQuestionParams): Promise<InterviewMessage | null> {
  try {
    // インタビュー設定と議案情報を取得
    // どちらもサーバーサイドでの生成処理のため、常にAdmin用（非公開制限なし）を使用する
    const [interviewConfig, bill, questions] = await Promise.all([
      billId
        ? getInterviewConfigAdmin(billId)
        : getInterviewConfigByIdAdmin(interviewConfigId),
      billId ? getBillByIdAdmin(billId) : Promise.resolve(null),
      getInterviewQuestions(interviewConfigId),
    ]);

    if (!interviewConfig) {
      throw new Error("Interview config not found");
    }

    // プロンプトを構築（初期質問なので currentStage は chat、askedQuestionIds は空）
    const systemPrompt = buildInterviewSystemPrompt({
      bill,
      interviewConfig,
      questions,
      currentStage: "chat",
      askedQuestionIds: new Set(),
      tone,
    });

    // インタビュー開始の指示を追加（最初の質問にはクイックリプライとquestion_idを含める）
    const firstQuestionId = questions[0]?.id;
    const billTitle =
      bill?.bill_content?.title ??
      bill?.name ??
      interviewConfig.name ??
      "このテーマ";
    const enhancedSystemPrompt = `${systemPrompt}\n\n## 重要: これはインタビューの開始です。ユーザーからのメッセージはありません。事前定義質問の最初の質問から始めてください。${buildGreetingInstruction(tone, billTitle)}全体を200文字以内に収めてください。最初の質問にクイックリプライが設定されている場合は、必ず quick_replies フィールドに含めてください。${firstQuestionId ? `最初の質問は ID: ${firstQuestionId} であり、レスポンスの question_id にこの値を含めてください。` : ""}`;

    // メッセージ履歴なしで最初の質問を生成（構造化出力）
    const { model } = resolveChatModel(
      deps?.model,
      interviewConfig.chat_model ?? DEFAULT_INTERVIEW_CHAT_MODEL
    );
    const result = await generateText({
      model,
      prompt: enhancedSystemPrompt,
      output: Output.object({ schema: interviewChatTextSchema }),
      experimental_telemetry: {
        isEnabled: true,
        functionId: "interview-initial-question",
        metadata: {
          sessionId,
          billId: billId ?? "",
          interviewConfigId,
        },
      },
    });

    const generatedText = result.text;

    if (!generatedText?.trim()) {
      console.error("Generated question is empty");
      return null;
    }

    // 初回メッセージのtopic_titleを「はじめに」に強制上書き
    const content = overrideInitialTopicTitle(generatedText);

    // 生成した質問を保存
    return await createInterviewMessage({
      sessionId,
      role: "assistant",
      content,
    });
  } catch (error) {
    console.error("Failed to generate initial question:", error);
    return null;
  }
}
