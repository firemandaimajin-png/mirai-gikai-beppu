// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { InterviewErrorDisplay } from "./interview-error-display";

describe("InterviewErrorDisplay", () => {
  it("HTMLレスポンスがエラーメッセージに含まれる場合は汎用メッセージを表示する", () => {
    render(
      <InterviewErrorDisplay
        error={new Error("<!DOCTYPE html><html><body>500</body></html>")}
        canRetry={true}
        onRetry={vi.fn()}
        isRetrying={false}
      />
    );

    expect(
      screen.getByText("エラーが発生しました。もう一度お試しください。")
    ).toBeTruthy();
    expect(screen.queryByText(/<!DOCTYPE html>/)).toBeNull();
  });

  it("通常のエラーメッセージはそのまま表示する", () => {
    render(
      <InterviewErrorDisplay
        error={new Error("通信エラーが発生しました")}
        canRetry={false}
        onRetry={vi.fn()}
        isRetrying={false}
      />
    );

    expect(screen.getByText("通信エラーが発生しました")).toBeTruthy();
  });
});
