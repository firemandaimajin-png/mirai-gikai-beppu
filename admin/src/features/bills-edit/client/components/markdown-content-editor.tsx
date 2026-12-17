"use client";

import { Plus } from "lucide-react";
import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  appendMarkdownSection,
  joinMarkdownSections,
  splitMarkdownSections,
} from "../../shared/utils/markdown-sections";

export function MarkdownContentEditor({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  const [sourceMode, setSourceMode] = useState(false);
  const id = useId();
  const sourceTextareaRef = useRef<HTMLTextAreaElement>(null);
  const sections = splitMarkdownSections(value);
  const hasSections = sections.length > 1;
  const showSourceEditor = sourceMode || !hasSections;

  function focusSourceTextarea() {
    requestAnimationFrame(() => {
      sourceTextareaRef.current?.focus();
    });
  }

  function handleToggleMode() {
    const nextMode = !sourceMode;
    setSourceMode(nextMode);
    if (nextMode) {
      focusSourceTextarea();
    }
  }

  function handleAddSection() {
    onChange(appendMarkdownSection(value));
    setSourceMode(true);
    focusSourceTextarea();
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {hasSections && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleToggleMode}
          >
            {sourceMode ? "項目ごとの編集に戻る" : "本文全体・見出しを編集"}
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleAddSection}
        >
          <Plus className="mr-1 h-4 w-4" />
          見出しを追加
        </Button>
      </div>
      {!hasSections && (
        <p className="text-xs text-muted-foreground">
          見出し（##
          〜）が未設定のため、下の欄で本文全体と見出しをそのまま編集できます。
        </p>
      )}
      {showSourceEditor ? (
        <div className="space-y-2">
          <Label htmlFor={id}>詳細本文（Markdown）</Label>
          <Textarea
            ref={sourceTextareaRef}
            id={id}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            rows={18}
          />
        </div>
      ) : (
        sections.map((section, index) => (
          <div key={section.key} className="space-y-2">
            <Label htmlFor={`${id}-${index}`}>
              {section.heading.replace(/^##\s+/, "").trim() || "冒頭の説明"}
            </Label>
            <Textarea
              id={`${id}-${index}`}
              rows={6}
              value={section.body}
              onChange={(event) =>
                onChange(
                  joinMarkdownSections(
                    sections.map((entry, entryIndex) =>
                      entryIndex === index
                        ? { ...entry, body: event.target.value }
                        : entry
                    )
                  )
                )
              }
            />
          </div>
        ))
      )}
    </div>
  );
}
