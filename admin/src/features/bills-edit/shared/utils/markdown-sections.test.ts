import { describe, expect, it } from "vitest";
import {
  appendMarkdownSection,
  buildEditableMarkdownSections,
  joinEditableMarkdownSections,
  joinMarkdownSections,
  splitMarkdownSections,
} from "./markdown-sections";

describe("Markdown section editing", () => {
  it("uses unique heading keys that survive body edits and insertion of other headings", () => {
    const original = splitMarkdownSections("## 詳細\n本文\n## 詳細\n別の本文");
    const edited = splitMarkdownSections(
      "## 新しい見出し\n追加\n## 詳細\n変更\n## 詳細\n別の変更"
    );
    expect(new Set(original.map((section) => section.key)).size).toBe(3);
    expect(edited.slice(2).map((section) => section.key)).toEqual(
      original.slice(1).map((section) => section.key)
    );
  });
  it.each([
    "",
    "前置き\n",
    "## 取り組みの詳細\n本文\n\n## 理由\n理由",
    "## 詳細\r\n本文\r\n",
    "前置き\n## 詳細\n本文\n",
  ])("preserves unchanged source exactly", (content) => {
    expect(joinMarkdownSections(splitMarkdownSections(content))).toBe(content);
  });
  it("does not split headings inside fenced source examples", () => {
    const content = "## 詳細\n```md\n## 例\n```\n## 理由\n説明";
    expect(splitMarkdownSections(content)).toHaveLength(3);
    expect(joinMarkdownSections(splitMarkdownSections(content))).toBe(content);
  });
  it("maintains a heading boundary when an edited body has no final newline", () => {
    const sections = splitMarkdownSections("## 詳細\n旧本文\n## 理由\n理由");
    sections[1].body = "新本文";
    expect(joinMarkdownSections(sections)).toBe(
      "## 詳細\n新本文\n\n## 理由\n理由"
    );
  });
  it("appends a new markdown heading section cleanly", () => {
    expect(appendMarkdownSection("")).toBe("## 新しい見出し\n");
    expect(appendMarkdownSection("## 詳細\n本文")).toBe(
      "## 詳細\n本文\n\n## 新しい見出し\n"
    );
  });
  it("builds standard bill sections for empty markdown and omits empty sections on join", () => {
    const sections = buildEditableMarkdownSections("");
    expect(sections.map((s) => s.heading.trim())).toEqual([
      "## 取り組みの詳細",
      "## 背景・理由",
      "## 重要ポイント",
      "## 主な影響を受ける人・対象者",
      "## 審議結果・出典",
    ]);

    sections[0].body = "救急車を買い替えます。";
    sections[1].body = "老朽化のためです。";
    expect(joinEditableMarkdownSections(sections)).toBe(
      "## 取り組みの詳細\n救急車を買い替えます。\n\n## 背景・理由\n老朽化のためです。"
    );
  });
});
