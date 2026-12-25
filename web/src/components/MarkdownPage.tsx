"use client";

import type { ReactNode } from "react";

function renderInline(line: string, accentClass: string): ReactNode[] {
  const parts = line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className={`font-semibold ${accentClass}`}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return (
        <em key={idx} className="italic opacity-95">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

/**
 * Lightweight safe Markdown renderer for scanned book pages.
 * Turns raw `#` / `##` / `*italic*` / `**bold**` into published book typography
 * without using dangerouslySetInnerHTML.
 */
export function MarkdownPage({
  text,
  headingClass,
  bodyClass,
}: {
  text: string;
  headingClass: string;
  bodyClass: string;
}) {
  const blocks = text
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <div className={`rb-serif space-y-4 text-[1.08rem] leading-[1.78] ${bodyClass}`}>
      {blocks.map((block, i) => {
        const headingMatch = block.match(/^(#{1,3})\s+(.+)$/);
        if (headingMatch) {
          const level = headingMatch[1].length;
          const title = headingMatch[2].trim();
          return (
            <h3
              key={`h-${i}`}
              className={`rb-display font-semibold tracking-wide ${headingClass} ${
                level === 1
                  ? "text-2xl sm:text-3xl"
                  : level === 2
                    ? "text-xl sm:text-2xl"
                    : "text-lg sm:text-xl"
              }`}
            >
              {title}
            </h3>
          );
        }

        const lines = block.split("\n");
        return (
          <p key={`p-${i}`} className="whitespace-pre-line">
            {lines.map((line, lIdx) => (
              <span key={`l-${lIdx}`}>
                {renderInline(line, headingClass)}
                {lIdx < lines.length - 1 ? "\n" : ""}
              </span>
            ))}
          </p>
        );
      })}
    </div>
  );
}
