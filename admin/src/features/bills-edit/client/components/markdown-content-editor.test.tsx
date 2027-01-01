// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { MarkdownContentEditor } from "./markdown-content-editor";

afterEach(cleanup);

function ControlledEditor({ initialValue }: { initialValue: string }) {
  const [value, setValue] = useState(initialValue);
  return (
    <div>
      <MarkdownContentEditor value={value} onChange={setValue} />
      <pre data-testid="raw-markdown">{value}</pre>
    </div>
  );
}

describe("MarkdownContentEditor", () => {
  it("shows standard bill sections even when empty and builds proper markdown headings", () => {
    render(<ControlledEditor initialValue="" />);

    expect(screen.getByLabelText("取り組みの詳細")).toBeTruthy();
    expect(screen.getByLabelText("背景・理由")).toBeTruthy();
    expect(screen.getByLabelText("重要ポイント")).toBeTruthy();
    expect(screen.getByLabelText("主な影響を受ける人・対象者")).toBeTruthy();
    expect(screen.getByLabelText("審議結果・出典")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("取り組みの詳細"), {
      target: { value: "新しい救急車を導入します。" },
    });
    fireEvent.change(screen.getByLabelText("背景・理由"), {
      target: { value: "老朽化対策です。" },
    });

    expect(screen.getByTestId("raw-markdown").textContent).toBe(
      "## 取り組みの詳細\n新しい救急車を導入します。\n\n## 背景・理由\n老朽化対策です。"
    );
  });

  it("toggles between section mode and full source mode and supports adding a heading", () => {
    render(<ControlledEditor initialValue={"## 取り組みの詳細\n詳細本文\n"} />);

    expect(screen.getByLabelText("取り組みの詳細")).toBeTruthy();
    expect(screen.queryByLabelText("詳細本文（Markdown）")).toBeNull();

    fireEvent.click(
      screen.getByRole("button", { name: "本文全体・見出しを編集" })
    );
    const sourceTextarea = screen.getByLabelText(
      "詳細本文（Markdown）"
    ) as HTMLTextAreaElement;
    expect(sourceTextarea.value).toContain("## 取り組みの詳細");

    fireEvent.click(screen.getByRole("button", { name: "見出しを追加" }));
    expect(sourceTextarea.value).toContain("## 新しい見出し");

    fireEvent.click(
      screen.getByRole("button", { name: "項目ごとの編集に戻る" })
    );
    expect(screen.getByLabelText("新しい見出し")).toBeTruthy();
  });
});
