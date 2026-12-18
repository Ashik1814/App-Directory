import type { ReactNode } from "react";

type BlockType = "h2" | "h3" | "p" | "ul" | "ol";
type Block = { type: BlockType; lines: string[] };

function parseBlocks(text: string): Block[] {
  const blocks: Block[] = [];
  let current: Block | null = null;
  const flush = () => {
    if (current) blocks.push(current);
    current = null;
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line === "---") {
      flush();
      continue;
    }
    const heading = /^##\s+(.+)$/.exec(line);
    if (heading) {
      flush();
      blocks.push({ type: "h2", lines: [heading[1]] });
      continue;
    }
    const subheading = /^###\s+(.+)$/.exec(line);
    if (subheading) {
      flush();
      blocks.push({ type: "h3", lines: [subheading[1]] });
      continue;
    }
    const bullet = /^[-*]\s+(.+)$/.exec(line);
    if (bullet) {
      if (current?.type !== "ul") {
        flush();
        current = { type: "ul", lines: [] };
      }
      current.lines.push(bullet[1]);
      continue;
    }
    const numbered = /^\d+[.)]\s+(.+)$/.exec(line);
    if (numbered) {
      if (current?.type !== "ol") {
        flush();
        current = { type: "ol", lines: [] };
      }
      current.lines.push(numbered[1]);
      continue;
    }
    if (current?.type !== "p") {
      flush();
      current = { type: "p", lines: [] };
    }
    current.lines.push(line);
  }
  flush();
  return blocks;
}

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`)/g).filter(Boolean);
  return parts.map((part, index) => {
    const key = `${keyPrefix}-${index}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key}>{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={key} className="rounded bg-white/[50] px-1 py-0.5 text-[0.85em] text-accent-300">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <span key={key}>{part}</span>;
  });
}

export function RichText({ text, className }: { text: string; className?: string }) {
  const blocks = parseBlocks(text ?? "");
  return (
    <div className={`space-y-4 text-[15px] leading-relaxed text-ink-200 ${className ?? ""}`}>
      {blocks.map((block, index) => {
        switch (block.type) {
          case "h2":
            return (
              <h2 key={index} className="pt-2 text-lg font-bold text-ink-50">
                {renderInline(block.lines[0], `h2-${index}`)}
              </h2>
            );
          case "h3":
            return (
              <h3 key={index} className="pt-2 text-base font-semibold text-ink-50">
                {renderInline(block.lines[0], `h3-${index}`)}
              </h3>
            );
          case "ul":
            return (
              <ul key={index} className="list-disc space-y-1.5 pl-5 marker:text-accent-400">
                {block.lines.map((line, lineIndex) => (
                  <li key={lineIndex}>{renderInline(line, `ul-${index}-${lineIndex}`)}</li>
                ))}
              </ul>
            );
          case "ol":
            return (
              <ol key={index} className="list-decimal space-y-1.5 pl-5 marker:font-semibold marker:text-accent-400">
                {block.lines.map((line, lineIndex) => (
                  <li key={lineIndex}>{renderInline(line, `ol-${index}-${lineIndex}`)}</li>
                ))}
              </ol>
            );
          default:
            return <p key={index}>{renderInline(block.lines.join(" "), `p-${index}`)}</p>;
        }
      })}
    </div>
  );
}
