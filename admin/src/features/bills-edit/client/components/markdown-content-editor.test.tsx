// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { MarkdownContentEditor } from "./markdown-content-editor";

afterEach(cleanup);

function ControlledEditor({ initialValue }: { initialValue: string }) {
  const [value, setValue] = useState(initialValue);
  return <MarkdownContentEditor value={value} onChange={setValue} />;
}

describe("MarkdownContentEditor", () => {
  it("shows the full Markdown editor directly when no headings exist yet", () => {
    render(<ControlledEditor initialValue="" />);

    expect(
      screen.queryByRole("button", { name: "本文全体・見出しを編集" })
    ).toBeNull();
    expect(screen.getByLabelText("詳細本文（Markdown）")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "見出しを追加" }));
    expect(
      (screen.getByLabelText("詳細本文（Markdown）") as HTMLTextAreaElement)
        .value
    ).toBe("## 新しい見出し\n");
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
