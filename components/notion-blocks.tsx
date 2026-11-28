import type { ReactNode } from "react";
import type { RichTextItemResponse } from "@notionhq/client";
import type { BlockWithChildren } from "@/lib/posts";

// 리치 텍스트(굵게, 기울임, 코드, 링크 등)를 렌더링한다
function RichText({ items }: { items: RichTextItemResponse[] }) {
  return (
    <>
      {items.map((item, i) => {
        const { bold, italic, strikethrough, underline, code } = item.annotations;
        let node: ReactNode = item.plain_text;

        if (code) {
          node = (
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.9em]">
              {node}
            </code>
          );
        }
        if (bold) node = <strong>{node}</strong>;
        if (italic) node = <em>{node}</em>;
        if (strikethrough) node = <s>{node}</s>;
        if (underline) node = <u>{node}</u>;
        if (item.href) {
          node = (
            <a
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className="underline underline-offset-2 hover:text-primary"
            >
              {node}
            </a>
          );
        }
        return <span key={i}>{node}</span>;
      })}
    </>
  );
}

function Children({ blocks }: { blocks?: BlockWithChildren[] }) {
  if (!blocks?.length) return null;
  return <NotionBlocks blocks={blocks} />;
}

function Block({ block }: { block: BlockWithChildren }) {
  switch (block.type) {
    case "paragraph":
      return block.paragraph.rich_text.length === 0 ? (
        <div className="h-4" />
      ) : (
        <p className="leading-7">
          <RichText items={block.paragraph.rich_text} />
        </p>
      );
    case "heading_1":
      return (
        <h2 className="mt-10 text-3xl font-bold tracking-tight">
          <RichText items={block.heading_1.rich_text} />
        </h2>
      );
    case "heading_2":
      return (
        <h3 className="mt-8 text-2xl font-semibold tracking-tight">
          <RichText items={block.heading_2.rich_text} />
        </h3>
      );
    case "heading_3":
      return (
        <h4 className="mt-6 text-xl font-semibold">
          <RichText items={block.heading_3.rich_text} />
        </h4>
      );
    case "quote":
      return (
        <blockquote className="border-l-4 border-border pl-4 text-muted-foreground">
          <RichText items={block.quote.rich_text} />
          <Children blocks={block.children} />
        </blockquote>
      );
    case "callout":
      return (
        <div className="flex gap-3 rounded-lg border bg-muted/50 p-4">
          {block.callout.icon?.type === "emoji" && (
            <span aria-hidden>{block.callout.icon.emoji}</span>
          )}
          <div className="space-y-2">
            <RichText items={block.callout.rich_text} />
            <Children blocks={block.children} />
          </div>
        </div>
      );
    case "code":
      return (
        <pre className="overflow-x-auto rounded-lg bg-muted p-4 text-sm">
          <code className="font-mono">
            <RichText items={block.code.rich_text} />
          </code>
        </pre>
      );
    case "divider":
      return <hr className="my-6 border-border" />;
    case "to_do":
      return (
        <div className="flex items-start gap-2">
          <input type="checkbox" checked={block.to_do.checked} readOnly className="mt-1.5" />
          <span className={block.to_do.checked ? "text-muted-foreground line-through" : ""}>
            <RichText items={block.to_do.rich_text} />
          </span>
        </div>
      );
    case "toggle":
      return (
        <details className="rounded-md border px-4 py-2">
          <summary className="cursor-pointer font-medium">
            <RichText items={block.toggle.rich_text} />
          </summary>
          <div className="mt-2 space-y-3">
            <Children blocks={block.children} />
          </div>
        </details>
      );
    case "image": {
      const src =
        block.image.type === "external" ? block.image.external.url : block.image.file.url;
      const caption = block.image.caption.map((c) => c.plain_text).join("");
      return (
        <figure className="space-y-2">
          {/* Notion 이미지 URL은 만료되므로 next/image 최적화 대신 원본 URL을 사용한다 */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={caption} className="w-full rounded-lg" loading="lazy" />
          {caption && (
            <figcaption className="text-center text-sm text-muted-foreground">
              {caption}
            </figcaption>
          )}
        </figure>
      );
    }
    case "table":
      return (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <tbody>
              {block.children?.map((row, rowIndex) =>
                row.type === "table_row" ? (
                  <tr key={row.id} className="border-b">
                    {row.table_row.cells.map((cell, cellIndex) => {
                      const isHeader =
                        (block.table.has_column_header && rowIndex === 0) ||
                        (block.table.has_row_header && cellIndex === 0);
                      const Cell = isHeader ? "th" : "td";
                      return (
                        <Cell
                          key={cellIndex}
                          className={`px-3 py-2 text-left ${isHeader ? "bg-muted font-semibold" : ""}`}
                        >
                          <RichText items={cell} />
                        </Cell>
                      );
                    })}
                  </tr>
                ) : null,
              )}
            </tbody>
          </table>
        </div>
      );
    case "bookmark":
      return (
        <a
          href={block.bookmark.url}
          target="_blank"
          rel="noopener noreferrer"
          className="block truncate rounded-lg border p-3 text-sm underline-offset-2 hover:underline"
        >
          {block.bookmark.url}
        </a>
      );
    default:
      // 지원하지 않는 블록 타입은 건너뛴다
      return null;
  }
}

// 블록 목록을 렌더링한다. 연속된 목록 항목은 하나의 ul/ol로 묶는다
export function NotionBlocks({ blocks }: { blocks: BlockWithChildren[] }) {
  const nodes: ReactNode[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];

    if (block.type === "bulleted_list_item" || block.type === "numbered_list_item") {
      const listType = block.type;
      const items: BlockWithChildren[] = [];
      while (i < blocks.length && blocks[i].type === listType) {
        items.push(blocks[i]);
        i++;
      }
      i--;

      const ListTag = listType === "bulleted_list_item" ? "ul" : "ol";
      nodes.push(
        <ListTag
          key={block.id}
          className={`space-y-1 pl-6 ${listType === "bulleted_list_item" ? "list-disc" : "list-decimal"}`}
        >
          {items.map((item) => {
            const richText =
              item.type === "bulleted_list_item"
                ? item.bulleted_list_item.rich_text
                : item.type === "numbered_list_item"
                  ? item.numbered_list_item.rich_text
                  : [];
            return (
              <li key={item.id} className="leading-7">
                <RichText items={richText} />
                <Children blocks={item.children} />
              </li>
            );
          })}
        </ListTag>,
      );
      continue;
    }

    nodes.push(<Block key={block.id} block={block} />);
  }

  return <div className="space-y-4">{nodes}</div>;
}
