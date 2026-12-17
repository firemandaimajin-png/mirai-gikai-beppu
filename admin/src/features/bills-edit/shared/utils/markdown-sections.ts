export type MarkdownSection = { key: string; heading: string; body: string };

export const STANDARD_BILL_CONTENT_HEADINGS = [
  "取り組みの詳細",
  "背景・理由",
  "重要ポイント",
  "主な影響を受ける人・対象者",
  "審議結果・出典",
] as const;

function normalizeHeadingTitle(heading: string): string {
  return heading.replace(/^##\s+/, "").trim();
}

export function splitMarkdownSections(markdown: string): MarkdownSection[] {
  const sections: MarkdownSection[] = [{ key: "intro", heading: "", body: "" }];
  const headingCounts = new Map<string, number>();
  let fence: { marker: string; length: number } | null = null;
  for (const line of markdown.split(/(?<=\n)/)) {
    const match = line.match(/^ {0,3}(`{3,}|~{3,})/);
    if (match) {
      if (!fence) fence = { marker: match[1][0], length: match[1].length };
      else if (
        match[1][0] === fence.marker &&
        match[1].length >= fence.length &&
        line.slice(match[0].length).trim() === ""
      )
        fence = null;
      sections[sections.length - 1].body += line;
    } else if (!fence && /^##\s+\S/.test(line)) {
      const occurrence = (headingCounts.get(line) ?? 0) + 1;
      headingCounts.set(line, occurrence);
      sections.push({ key: `${line}-${occurrence}`, heading: line, body: "" });
    } else {
      sections[sections.length - 1].body += line;
    }
  }
  return sections;
}

export function joinMarkdownSections(sections: MarkdownSection[]): string {
  return sections
    .map((section, index) => {
      const text = section.heading + section.body;
      return index < sections.length - 1 && text && !text.endsWith("\n")
        ? `${text}\n\n`
        : text;
    })
    .join("");
}

/**
 * 本文末尾に新しい Markdown 見出し（## ...）を追加する。
 */
export function appendMarkdownSection(
  markdown: string,
  headingTitle = "新しい見出し"
): string {
  const trimmed = markdown.trimEnd();
  const section = `## ${headingTitle}\n`;
  return trimmed ? `${trimmed}\n\n${section}` : section;
}

/**
 * 既存のMarkdown本文から、指示書で定められた標準項目を補完した編集用セクション一覧を組み立てる。
 */
export function buildEditableMarkdownSections(
  markdown: string
): MarkdownSection[] {
  const parsed = splitMarkdownSections(markdown);
  const intro = parsed[0];
  const existingHeadings = parsed.slice(1);
  const consumedIndices = new Set<number>();
  const result: MarkdownSection[] = [];

  if (intro && intro.body.trim() !== "") {
    result.push(intro);
  }

  for (const title of STANDARD_BILL_CONTENT_HEADINGS) {
    const matchIndex = existingHeadings.findIndex(
      (section, index) =>
        !consumedIndices.has(index) &&
        normalizeHeadingTitle(section.heading) === title
    );
    if (matchIndex >= 0) {
      consumedIndices.add(matchIndex);
      result.push(existingHeadings[matchIndex]);
    } else {
      result.push({
        key: `standard-${title}`,
        heading: `## ${title}\n`,
        body: "",
      });
    }
  }

  existingHeadings.forEach((section, index) => {
    if (!consumedIndices.has(index)) {
      result.push(section);
    }
  });

  return result;
}

/**
 * 本文が入力されているセクションだけを残してMarkdown文字列へ結合する。
 */
export function joinEditableMarkdownSections(
  sections: MarkdownSection[]
): string {
  const nonEmptySections = sections.filter(
    (section) => section.body.trim() !== ""
  );
  return joinMarkdownSections(nonEmptySections);
}
