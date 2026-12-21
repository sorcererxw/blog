import { Fragment, type ComponentType, type ReactNode } from "react";

import { ResponsiveRemoteImage } from "@/components/media/responsive-remote-image";
import { SiteLink } from "@/components/navigation/site-link";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import type { HomePageBlock } from "@/integrations/notion/home";
import { cn } from "@/lib/utils";

import styles from "./intro.module.css";

export type RichContentTableComponents = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RichContentTable: ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RichContentTableBody: ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RichContentTableCell: ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RichContentTableColumn: ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RichContentTableHeader: ComponentType<any>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  RichContentTableRow: ComponentType<any>;
};

export type HomePageContentProps = {
  blocks: HomePageBlock[];
  className?: string;
  tableComponents?: RichContentTableComponents;
};

type NotionRichText = {
  plain_text?: string;
  href?: string | null;
  annotations?: {
    bold?: boolean;
    italic?: boolean;
    strikethrough?: boolean;
    underline?: boolean;
    code?: boolean;
  };
  text?: {
    content?: string;
    link?: { url?: string | null } | null;
  };
};

export function hasHomeTableBlock(blocks: HomePageBlock[]): boolean {
  for (const block of blocks) {
    if (block.type === "table") {
      return true;
    }

    if (block.children.length > 0 && hasHomeTableBlock(block.children)) {
      return true;
    }
  }

  return false;
}

const isListBlock = (type: string) =>
  type === "bulleted_list_item" || type === "numbered_list_item";

const getBlockValue = (block: HomePageBlock) =>
  block[block.type] as
    | { rich_text?: unknown; caption?: unknown; url?: string }
    | undefined;

const getRichText = (block: HomePageBlock): NotionRichText[] => {
  const value = getBlockValue(block);

  if (!value || !Array.isArray(value.rich_text)) {
    return [];
  }

  return value.rich_text as NotionRichText[];
};

const readPlainText = (value: unknown): string => {
  if (!Array.isArray(value)) {
    return "";
  }

  return value
    .map((part) => {
      if (typeof part !== "object" || part === null) {
        return "";
      }

      const item = part as NotionRichText;

      return item.plain_text ?? item.text?.content ?? "";
    })
    .join("")
    .trim();
};

const hasVisibleRichText = (richText: NotionRichText[]): boolean =>
  richText.some(
    (segment) =>
      (segment.plain_text ?? segment.text?.content ?? "").trim().length > 0,
  );

const inferImageDimensions = (
  url: string,
): { width: number; height: number } | null => {
  const matched = url.match(/\/(\d+)x(\d+)(@(\d+)x)?(?:\?|$)/i);

  if (!matched) {
    return null;
  }

  const width = Number(matched[1]);
  const height = Number(matched[2]);
  const scale = matched[4] ? Number(matched[4]) : 1;

  return {
    width: width * scale,
    height: height * scale,
  };
};

function renderRichText(richText: NotionRichText[]): ReactNode[] {
  return richText.map((segment, index) => {
    const text = segment.plain_text ?? segment.text?.content ?? "";

    if (!text) {
      return null;
    }

    let content: ReactNode = <>{text}</>;
    const href = segment.href ?? segment.text?.link?.url ?? null;

    if (href) {
      content = (
        <SiteLink
          className="break-all text-foreground underline decoration-primary/70 underline-offset-4 transition-colors hover:text-primary"
          href={href}
          rel="noreferrer"
          target="_blank"
        >
          {content}
        </SiteLink>
      );
    }

    if (segment.annotations?.code) {
      content = (
        <code className="border border-border bg-surface-sunken px-1.5 py-0.5 font-code text-xs text-foreground">
          {content}
        </code>
      );
    }

    if (segment.annotations?.bold) {
      content = <strong>{content}</strong>;
    }

    if (segment.annotations?.italic) {
      content = <em>{content}</em>;
    }

    if (segment.annotations?.underline) {
      content = <u>{content}</u>;
    }

    if (segment.annotations?.strikethrough) {
      content = <s>{content}</s>;
    }

    return <span key={index}>{content}</span>;
  });
}

function renderChildren(
  block: HomePageBlock,
  tableComponents?: RichContentTableComponents,
) {
  if (block.children.length === 0) {
    return null;
  }

  return (
    <div className="mt-4 space-y-4">
      {renderBlocks(block.children, tableComponents)}
    </div>
  );
}

function renderListItems(
  items: HomePageBlock[],
  ordered: boolean,
  tableComponents?: RichContentTableComponents,
) {
  const listClass = ordered ? "list-decimal" : "list-disc";
  const ListTag = ordered ? "ol" : "ul";

  return (
    <ListTag
      className={cn(
        "grid min-w-0 grid-cols-[minmax(0,1fr)] gap-2.5 pl-5",
        listClass,
      )}
    >
      {items.map((item) => (
        <li
          key={item.id}
          className="text-base leading-relaxed text-foreground/90"
        >
          <div className="space-y-3">
            <div>{renderRichText(getRichText(item))}</div>
            {item.children.length > 0 ? (
              <div className="space-y-3">
                {renderBlocks(item.children, tableComponents)}
              </div>
            ) : null}
          </div>
        </li>
      ))}
    </ListTag>
  );
}

function renderBlock(
  block: HomePageBlock,
  tableComponents?: RichContentTableComponents,
): ReactNode {
  const value = getBlockValue(block);

  switch (block.type) {
    case "heading_1":
      return (
        <>
          <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl md:text-5xl">
            {renderRichText(getRichText(block))}
          </h1>
          {renderChildren(block, tableComponents)}
        </>
      );
    case "heading_2":
      return (
        <>
          <h2 className="font-heading text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            {renderRichText(getRichText(block))}
          </h2>
          {renderChildren(block, tableComponents)}
        </>
      );
    case "heading_3":
      return (
        <>
          <h3 className="font-heading text-xl font-semibold tracking-tight text-foreground sm:text-2xl">
            {renderRichText(getRichText(block))}
          </h3>
          {renderChildren(block, tableComponents)}
        </>
      );
    case "paragraph":
      if (!hasVisibleRichText(getRichText(block))) {
        return renderChildren(block, tableComponents);
      }

      return (
        <>
          <p>{renderRichText(getRichText(block))}</p>
          {renderChildren(block, tableComponents)}
        </>
      );
    case "quote":
      return (
        <>
          <blockquote>{renderRichText(getRichText(block))}</blockquote>
          {renderChildren(block, tableComponents)}
        </>
      );
    case "callout": {
      const callout = value as
        | { icon?: { type?: string; emoji?: string } | null }
        | undefined;
      const icon = callout?.icon?.type === "emoji" ? callout.icon.emoji : null;

      return (
        <Card className={cn(styles.callout, "bg-surface-sunken bg-dither-subtle")}>
          <CardContent className="grid grid-cols-[auto_minmax(0,1fr)] gap-4 pt-5">
            <div className="pt-0.5 font-mono text-base text-primary">
              {icon ?? "!"}
            </div>
            <div className="min-w-0 space-y-3 text-base leading-relaxed text-foreground">
              <div>{renderRichText(getRichText(block))}</div>
              {renderChildren(block, tableComponents)}
            </div>
          </CardContent>
        </Card>
      );
    }
    case "code":
      return (
        <>
          <pre className="overflow-x-auto text-sm text-foreground">
            <code className="whitespace-pre-wrap font-code">
              {(value as { language?: string | null } | undefined)?.language
                ? `${(value as { language?: string | null }).language}\n`
                : ""}
              {renderRichText(getRichText(block))}
            </code>
          </pre>
          {renderChildren(block, tableComponents)}
        </>
      );
    case "image": {
      const image = value as
        | {
            external?: { url?: string };
            file?: { url?: string };
            caption?: unknown;
          }
        | undefined;
      const url = image?.external?.url ?? image?.file?.url ?? "";

      if (!url) {
        return null;
      }

      const caption = image?.caption ? readPlainText(image.caption) : "";
      const dimensions = inferImageDimensions(url);

      return (
        <>
          <figure className="space-y-2.5">
            <ResponsiveRemoteImage
              alt={caption || ""}
              className="object-cover"
              height={dimensions?.height}
              preset="content-image"
              src={url}
              width={dimensions?.width}
            />
            {caption ? <figcaption>{caption}</figcaption> : null}
          </figure>
          {renderChildren(block, tableComponents)}
        </>
      );
    }
    case "bookmark": {
      const bookmark = value as { url?: string; caption?: unknown } | undefined;
      const url = bookmark?.url ?? "";

      if (!url) {
        return null;
      }

      return (
        <>
          <SiteLink
            className={styles.bookmarkLink}
            href={url}
            rel="noreferrer"
            target="_blank"
          >
            <Card className={styles.bookmark}>
              <CardHeader className="gap-1.5">
                <CardDescription className="font-mono text-xs uppercase tracking-widest text-primary">
                  Reference
                </CardDescription>
                <CardTitle className="font-heading text-lg font-semibold text-foreground">
                  {readPlainText(bookmark?.caption) || url}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="break-all font-mono text-xs text-muted-foreground">
                  {url}
                </p>
              </CardContent>
            </Card>
          </SiteLink>
          {renderChildren(block, tableComponents)}
        </>
      );
    }
    case "divider":
      return (
        <>
          <Separator className={styles.divider} />
          {renderChildren(block, tableComponents)}
        </>
      );
    case "toggle":
      return (
        <details>
          <summary className="cursor-pointer font-mono text-sm font-medium text-foreground">
            {renderRichText(getRichText(block))}
          </summary>
          {renderChildren(block, tableComponents)}
        </details>
      );
    case "column_list": {
      const columns = block.children;

      if (columns.length === 0) {
        return null;
      }

      return (
        <div
          className={cn(
            "grid gap-6",
            columns.length === 2
              ? "md:grid-cols-2"
              : columns.length === 3
                ? "md:grid-cols-3"
                : "md:grid-cols-2",
          )}
        >
          {columns.map((column) => (
            <div key={column.id} className="space-y-4">
              {renderBlocks(column.children, tableComponents)}
            </div>
          ))}
        </div>
      );
    }
    case "column":
      return (
        <div className="space-y-4">
          {renderBlocks(block.children, tableComponents)}
        </div>
      );
    case "table": {
      if (!tableComponents) {
        return null;
      }

      const table = value as
        | {
            has_column_header?: boolean;
            has_row_header?: boolean;
            rows?: Array<{
              cells?: Array<{
                rich_text?: unknown;
              }>;
            }>;
          }
        | undefined;

      if (!Array.isArray(table?.rows) || table.rows.length === 0) {
        return null;
      }

      const rows = table.rows;
      const columnCount = Math.max(
        ...rows.map((row) => row.cells?.length ?? 0),
        0,
      );
      const bodyRows = rows.slice(table.has_column_header ? 1 : 0);

      if (columnCount === 0) {
        return null;
      }

      const {
        RichContentTable,
        RichContentTableBody,
        RichContentTableCell,
        RichContentTableColumn,
        RichContentTableHeader,
        RichContentTableRow,
      } = tableComponents;

      return (
        <div className={styles.tableShell}>
          <RichContentTable aria-label="Home page table">
            <RichContentTableHeader>
              {Array.from({ length: columnCount }).map((_, cellIndex) => (
                <RichContentTableColumn
                  id={`column-${cellIndex}`}
                  isRowHeader={cellIndex === 0}
                  key={cellIndex}
                >
                  {table.has_column_header && rows[0]?.cells?.[cellIndex]
                    ? renderRichText(
                        (rows[0].cells[cellIndex].rich_text as
                          | NotionRichText[]
                          | undefined) ?? [],
                      )
                    : `Column ${cellIndex + 1}`}
                </RichContentTableColumn>
              ))}
            </RichContentTableHeader>
            <RichContentTableBody>
              {bodyRows.map((row, rowIndex) => (
                <RichContentTableRow id={rowIndex} key={rowIndex}>
                  {Array.from({ length: columnCount }).map((_, cellIndex) => (
                    <RichContentTableCell
                      isRowHeader={cellIndex === 0}
                      key={cellIndex}
                    >
                      {row.cells?.[cellIndex]
                        ? renderRichText(
                            (row.cells[cellIndex].rich_text as
                              | NotionRichText[]
                              | undefined) ?? [],
                          )
                        : null}
                    </RichContentTableCell>
                  ))}
                </RichContentTableRow>
              ))}
            </RichContentTableBody>
          </RichContentTable>
        </div>
      );
    }
    default:
      return renderChildren(block, tableComponents);
  }
}

function renderBlocks(
  blocks: HomePageBlock[],
  tableComponents?: RichContentTableComponents,
): ReactNode[] {
  const nodes: ReactNode[] = [];

  for (let index = 0; index < blocks.length; ) {
    const block = blocks[index];

    if (isListBlock(block.type)) {
      const ordered = block.type === "numbered_list_item";
      const listBlocks: HomePageBlock[] = [];

      while (index < blocks.length && blocks[index].type === block.type) {
        listBlocks.push(blocks[index]);
        index += 1;
      }

      nodes.push(
        <Fragment key={`${block.id}-list`}>
          {renderListItems(listBlocks, ordered, tableComponents)}
        </Fragment>,
      );
      continue;
    }

    const content = renderBlock(block, tableComponents);

    if (content == null) {
      index += 1;
      continue;
    }

    nodes.push(<Fragment key={block.id}>{content}</Fragment>);
    index += 1;
  }

  return nodes;
}

export function HomePageContentBase({
  blocks,
  className,
  tableComponents,
}: HomePageContentProps) {
  if (blocks.length === 0) {
    return (
      <section
        className={cn(styles.page, className)}
        aria-label="Home page content empty state"
      >
        <div className={styles.emptyState}>
          <Card className="bg-surface-sunken bg-dither-subtle">
            <CardContent className="space-y-2 pt-5">
              <CardTitle>Home</CardTitle>
              <CardDescription>The home page content is empty.</CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section
      className={cn(styles.page, className)}
      aria-label="Home page content"
    >
      <div className={styles.reading}>
        {renderBlocks(blocks, tableComponents)}
      </div>
    </section>
  );
}
