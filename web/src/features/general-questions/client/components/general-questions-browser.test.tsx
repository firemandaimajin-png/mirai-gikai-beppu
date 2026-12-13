// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SAMPLE_GENERAL_QUESTIONS } from "../../shared/utils/general-question-view";
import { GeneralQuestionsBrowser } from "./general-questions-browser";

afterEach(cleanup);

describe("GeneralQuestionsBrowser", () => {
  it("shows list cards first and opens one-on-one chat view on click", () => {
    render(<GeneralQuestionsBrowser questions={SAMPLE_GENERAL_QUESTIONS} />);

    // 初期状態は一覧のみ表示され、詳細の戻るボタンは表示されない
    expect(
      screen.queryByRole("button", { name: /質問者一覧に戻る/ })
    ).toBeNull();
    expect(screen.getByText("サンプル議員 A")).toBeTruthy();

    // カードをクリックすると一問一答詳細へ切り替わる（初期表示はAI要約）
    fireEvent.click(screen.getByRole("button", { name: /サンプル議員 A/ }));
    expect(
      screen.getByRole("button", { name: /質問者一覧に戻る/ })
    ).toBeTruthy();
    expect(screen.getByText("福祉避難所の開設手順と要配慮者支援")).toBeTruthy();
    expect(
      screen.getByText(/指定避難所から福祉避難所への移動に時間がかかる/)
    ).toBeTruthy();

    // 会議録イメージに切り替えたあと一覧へ戻り、再度開くとAI要約に戻る
    fireEvent.click(screen.getByRole("button", { name: "会議録イメージ" }));
    expect(
      screen.getByText(/大規模災害の際、高齢者や障がいのある方が/)
    ).toBeTruthy();

    // 戻るボタンで一覧に戻る
    fireEvent.click(screen.getByRole("button", { name: /質問者一覧に戻る/ }));
    expect(
      screen.queryByRole("button", { name: /質問者一覧に戻る/ })
    ).toBeNull();
    expect(screen.getByText("サンプル議員 B")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: /サンプル議員 B/ }));
    expect(
      screen.getByText(/朝一番に電話が繋がらないという保護者の声が多い/)
    ).toBeTruthy();

    const bubbleRows = document.querySelectorAll(".flex.items-start");
    expect(bubbleRows.length).toBeGreaterThanOrEqual(2);
    expect(document.querySelectorAll(".flex.items-end")).toHaveLength(0);
    const avatars = document.querySelectorAll(
      '.flex.items-start [data-slot="avatar"].size-9'
    );
    expect(avatars.length).toBeGreaterThanOrEqual(2);
    for (const avatar of avatars) {
      expect(avatar.className).toContain("mt-5");
    }
  });
});
