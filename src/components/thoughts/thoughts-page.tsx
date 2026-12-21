import type { ReactNode } from "react";
import React from "react";

import { MasonryFeed } from "@/components/feed/masonry-feed";
import { ResponsiveRemoteImage } from "@/components/media/responsive-remote-image";
import { SiteLink } from "@/components/navigation/site-link";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listThoughts } from "@/domains/thoughts/list-thoughts";
import type {
  ThoughtListItem,
  ThoughtRichTextSegment,
} from "@/domains/thoughts/types";
import {
  createPublicProviderCache,
  withCachedThoughtProvider,
} from "@/integrations/kv/provider-wrappers";
import { cn } from "@/lib/utils";

const LOCAL_ID_PREFIX = "1_";

type ThoughtItem = ThoughtListItem;

export function formatThoughtDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }).format(date);
}

const localMessageAnchor = (id: string) => `${LOCAL_ID_PREFIX}${id}`;

const replyPreview = (item: ThoughtItem, lookup: Map<string, ThoughtItem>) => {
  if (!item.replyTo) {
    return null;
  }

  const replied = lookup.get(item.replyTo);
  if (!replied) {
    return {
      href: undefined,
      text: `Replying to message #${item.replyTo}`,
    };
  }

  const text = replied.richText
    .map((segment) => segment.plainText)
    .join("")
    .trim();

  return {
    href: `#${localMessageAnchor(replied.id)}`,
    text: text || `Replying to message #${replied.id}`,
  };
};

const calculateThoughtHeight = (item: ThoughtItem) => {
  let height =
    30 +
    item.richText.reduce(
      (total, segment) => total + segment.plainText.length,
      0,
    );

  if (item.photos.length > 0) {
    height += 200;
  }

  if (item.replyTo) {
    height += 50;
  }

  if (item.webpage) {
    height += 80;
  }

  return height;
};

function renderRichText(segments: ThoughtRichTextSegment[]): ReactNode[] {
  return segments.map((segment, index) => {
    if (!segment.plainText) {
      return null;
    }

    let content: ReactNode = segment.plainText;

    if (segment.url) {
      content = (
        <SiteLink
          className="pointer-events-auto break-all font-medium text-foreground underline decoration-primary/70 underline-offset-4 hover:text-primary"
          href={segment.url}
          rel="noreferrer"
          target="_blank"
        >
          {content}
        </SiteLink>
      );
    }

    if (segment.hashTag) {
      content = <span className="font-mono text-xs text-primary">{content}</span>;
    }

    if (segment.bold) {
      content = <strong>{content}</strong>;
    }

    if (segment.italic) {
      content = <em>{content}</em>;
    }

    if (segment.underline) {
      content = <u>{content}</u>;
    }

    if (segment.monospace) {
      content = (
        <code className="border border-border bg-surface-sunken px-1 py-0.5 font-code text-xs">
          {content}
        </code>
      );
    }

    if (segment.strike) {
      content = <s>{content}</s>;
    }

    if (segment.quote) {
      return (
        <blockquote
          key={index}
          className="my-2 border-l-2 border-primary/80 bg-surface-sunken bg-dither-subtle px-3 py-1.5 text-muted-foreground"
        >
          {content}
        </blockquote>
      );
    }

    return <React.Fragment key={index}>{content}</React.Fragment>;
  });
}

function ReplyPreview({
  item,
  lookup,
}: {
  item: ThoughtItem;
  lookup: Map<string, ThoughtItem>;
}) {
  const preview = replyPreview(item, lookup);
  if (!preview) {
    return null;
  }

  const body = (
    <div className="line-clamp-2 text-xs text-muted-foreground">
      <span className="mr-1 font-mono uppercase tracking-wider text-primary">
        Replying to
      </span>
      {preview.text}
    </div>
  );

  if (!preview.href) {
    return (
      <div className="flex flex-row border-l-2 border-primary/70 pl-2.5">
        {body}
      </div>
    );
  }

  return (
    <SiteLink
      className="pointer-events-auto relative z-10 flex flex-row border-l-2 border-primary/70 pl-2.5 transition-colors hover:border-primary"
      href={preview.href}
    >
      {body}
    </SiteLink>
  );
}

function WebpagePreview({ item }: { item: ThoughtItem }) {
  if (!item.webpage) {
    return null;
  }

  const photoSrc =
    item.webpage.photo?.originalUrl ?? item.webpage.photo?.thumbnailUrl ?? null;

  return (
    <Card className="my-4 gap-3 border border-border bg-surface-sunken bg-dither-subtle py-3">
      {photoSrc ? (
        <ResponsiveRemoteImage
          alt=""
          className="aspect-[16/9] w-full border-b border-border object-cover"
          height={item.webpage.photo?.height ?? 720}
          preset="thought-photo"
          src={photoSrc}
          width={item.webpage.photo?.width ?? 1280}
        />
      ) : null}
      <CardHeader className="gap-1 px-3 pb-0 pt-0">
        <div className="font-mono text-xs uppercase tracking-wider text-primary">
          {item.webpage.sitename}
        </div>
        <CardTitle className="font-heading text-lg font-semibold">
          {item.webpage.title}
        </CardTitle>
      </CardHeader>
      <CardContent className="px-3 pb-0 pt-0">
        <CardDescription>{item.webpage.description}</CardDescription>
      </CardContent>
    </Card>
  );
}

function ThoughtsPageBody({ items }: { items: ThoughtItem[] }) {
  if (items.length === 0) {
    return (
      <div className="frame-grimoire">
        <div className="bg-card bg-dither-subtle p-6 font-mono text-xs uppercase tracking-widest text-muted-foreground">
          No thoughts published yet.
        </div>
      </div>
    );
  }

  const lookup = new Map(items.map((item) => [item.id, item]));

  return (
    <MasonryFeed
      calculateItemHeight={(item) => calculateThoughtHeight(item)}
      getItemKey={(item) => item.id}
      items={items}
      renderItem={(item) => {
        const dateLabel = formatThoughtDate(item.date);

        return (
          <article
            id={localMessageAnchor(item.id)}
            className="group relative overflow-hidden rounded-none border border-border bg-card transition-colors hover:border-primary/80"
          >
            <SiteLink
              aria-label={`Open thought from ${dateLabel} in Telegram`}
              className="absolute inset-0 z-0"
              href={item.link}
              rel="noreferrer"
              target="_blank"
            />
            <div className="pointer-events-none relative z-10 space-y-4 p-5">
              <ReplyPreview item={item} lookup={lookup} />

              {item.forwardedFrom ? (
                <div className="mb-2 mt-4">
                  <div className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
                    Forwarded from {item.forwardedFrom}
                  </div>
                </div>
              ) : null}

              {item.photos.length > 0 ? (
                <div className="mb-4 grid gap-3">
                  {item.photos.map((photo) => {
                    const src = photo.originalUrl ?? photo.thumbnailUrl;
                    if (!src) {
                      return null;
                    }

                    return (
                      <ResponsiveRemoteImage
                        key={`${item.id}-${photo.id}`}
                        alt=""
                        className="w-full border border-border object-cover"
                        height={photo.height ?? 720}
                        preset="thought-photo"
                        src={src}
                        width={photo.width ?? 1280}
                      />
                    );
                  })}
                </div>
              ) : null}

              {item.richText.length > 0 ? (
                <div className="my-4 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
                  {renderRichText(item.richText)}
                </div>
              ) : null}

              <WebpagePreview item={item} />

              <div
                className={cn(
                  "mt-4 grid grid-cols-[1fr_auto] items-center gap-3 border-t border-border/80 pt-3",
                  item.reactions.length === 0 && "grid-cols-[auto] justify-end",
                )}
              >
                <div className="grid grid-flow-col items-center justify-start gap-2">
                  {item.reactions.map((reaction, index) => (
                    <Badge key={`${item.id}-${index}`} variant="secondary">
                      {reaction.emoticon} {reaction.count}
                    </Badge>
                  ))}
                </div>
                <div className="flex items-center gap-3 font-mono text-xs uppercase tracking-wider text-muted-foreground">
                  <time dateTime={item.date.toISOString()}>{dateLabel}</time>
                </div>
              </div>
            </div>
          </article>
        );
      }}
    />
  );
}

export async function ThoughtsPage() {
  const providerCache = await createPublicProviderCache();
  const cachedListThoughts = withCachedThoughtProvider(
    listThoughts,
    providerCache,
  );
  const items = await cachedListThoughts();

  return (
    <section className="mx-auto w-[min(100%-2.5rem,66rem)] space-y-6">
      <ThoughtsPageBody items={items} />
    </section>
  );
}
