import { useRouter } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import {
  Fragment,
  memo,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { ResponsiveRemoteImage } from "@/components/media/responsive-remote-image";
import { SiteLink } from "@/components/navigation/site-link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import {
  PixelGlyph,
  type PixelGlyphName,
} from "@/components/ui/pixel-glyph";
import { Tabs, TabsList, TabsTab } from "@/components/ui/tabs";
import {
  assignFeedLayout,
  getFeedModuleSize,
} from "@/domains/feed/feed-layout-engine";
import type { OverviewFeedViewItem } from "@/domains/feed/overview-feed-view-model";
import type {
  FeedDestination,
  FeedFilter,
  FeedMediaPreview,
  FeedQuotePreview,
  FeedRichTextSegment,
  ModuleSize,
} from "@/domains/feed/types";
import { cn } from "@/lib/utils";

import masonryStyles from "./masonry-feed.module.css";

type OverviewFeedProps = {
  initialFilter: FeedFilter;
  items: OverviewFeedViewItem[];
};

type TransitionState = "active" | "enter" | "exit";

const filterLinks: Array<{
  glyph: PixelGlyphName;
  href: string;
  key: string;
  label: string;
  matches: (filter: FeedFilter) => boolean;
}> = [
  {
    glyph: "all",
    href: "/",
    key: "all",
    label: "All",
    matches: (filter: FeedFilter) => !filter.type && !filter.source,
  },
  {
    glyph: "writing",
    href: "/?type=writing",
    key: "writing",
    label: "Writing",
    matches: (filter: FeedFilter) => filter.type === "writing",
  },
  {
    glyph: "projects",
    href: "/?type=projects",
    key: "projects",
    label: "Projects",
    matches: (filter: FeedFilter) => filter.type === "projects",
  },
  {
    glyph: "telegram",
    href: "/?source=telegram",
    key: "telegram",
    label: "Telegram",
    matches: (filter: FeedFilter) => filter.source === "telegram",
  },
  {
    glyph: "x",
    href: "/?source=x",
    key: "x",
    label: "X",
    matches: (filter: FeedFilter) => filter.source === "x",
  },
];

function getItemGlyph(item: OverviewFeedViewItem): PixelGlyphName {
  if (item.source === "telegram") {
    return "telegram";
  }

  if (item.source === "x") {
    return "x";
  }

  if (item.type === "projects") {
    return "projects";
  }

  return "writing";
}

function getEagerMediaLimit(filter: FeedFilter) {
  return filter.type ? 3 : 2;
}

function normalizeFilter(filter: FeedFilter): FeedFilter {
  return {
    source: filter.source || null,
    type: filter.type || null,
  };
}

function parseFilterFromLocation() {
  const searchParams = new URLSearchParams(window.location.search);
  const type = searchParams.get("type");

  return normalizeFilter({
    source: searchParams.get("source"),
    type:
      type === "writing" || type === "projects" || type === "social"
        ? type
        : null,
  });
}

function matchesFilter(item: OverviewFeedViewItem, filter: FeedFilter) {
  if (filter.type && item.type !== filter.type) {
    return false;
  }

  if (filter.source && item.source !== filter.source) {
    return false;
  }

  return true;
}

function formatFeedDate(item: OverviewFeedViewItem) {
  const date = item.displayedAt ?? item.sourcePublishedAt;

  if (!date) {
    return "Undated";
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(new Date(date));
}

function renderRichTextSegment(
  segment: FeedRichTextSegment,
  index: number,
): ReactNode {
  if (!segment.plainText) {
    return null;
  }

  let content: ReactNode = segment.plainText;

  if (segment.url) {
    content = (
      <SiteLink
        className="break-all font-medium text-foreground underline decoration-primary/70 underline-offset-4 transition-colors hover:text-primary"
        href={segment.url}
        prefetch={false}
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
        className="my-2 border-l-2 border-primary/80 bg-surface-sunken bg-dither-subtle px-3 py-1.5 text-foreground"
        key={index}
      >
        {content}
      </blockquote>
    );
  }

  return <Fragment key={index}>{content}</Fragment>;
}

function FeedText({ item }: { item: OverviewFeedViewItem }) {
  if (item.summaryRichText?.length) {
    return (
      <p className="m-0 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
        {item.summaryRichText.map(renderRichTextSegment)}
      </p>
    );
  }

  return item.summary ? (
    <p className="m-0 whitespace-pre-wrap break-words text-sm leading-relaxed text-muted-foreground">
      {item.summary}
    </p>
  ) : null;
}

function MediaGrid({
  eager,
  item,
}: {
  eager: boolean;
  item: OverviewFeedViewItem;
}) {
  if (item.media.length === 0) {
    return null;
  }

  if (item.media.length === 1) {
    const [media] = item.media;

    return (
      <div className="aspect-[16/10] overflow-hidden bg-surface-sunken bg-dither-subtle">
        <ResponsiveRemoteImage
          alt={media.alt}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.015]"
          fetchPriority={eager ? "high" : undefined}
          height={media.height ?? 720}
          loading={eager ? "eager" : "lazy"}
          preset={item.source === "telegram" ? "thought-photo" : "article-card"}
          src={media.src}
          width={media.width ?? 1280}
        />
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden bg-background">
      {item.media.map((media, index) => (
        <div
          className={cn(
            "aspect-square overflow-hidden bg-surface-sunken bg-dither-subtle",
            item.media.length % 2 === 1 &&
              index === 0 &&
              "col-span-2 aspect-[16/10]",
          )}
          key={`${media.src}-${index}`}
        >
          <ResponsiveRemoteImage
            alt={media.alt}
            className="h-full w-full object-cover"
            fetchPriority={eager && index === 0 ? "high" : undefined}
            height={media.height ?? 720}
            loading={eager && index === 0 ? "eager" : "lazy"}
            preset={
              item.source === "telegram" ? "thought-photo" : "article-card"
            }
            src={media.src}
            width={media.width ?? 1280}
          />
        </div>
      ))}
    </div>
  );
}

function getSingleQuoteMediaAspectRatio(item: FeedMediaPreview) {
  if (!item.width || !item.height) {
    return 16 / 10;
  }

  const ratio = item.width / item.height;
  return Math.min(Math.max(ratio, 4 / 3), 2);
}

function QuoteMediaGrid({ media }: { media: FeedMediaPreview[] }) {
  const visibleMedia = media.slice(0, 4);

  if (visibleMedia.length === 0) {
    return null;
  }

  if (visibleMedia.length === 1) {
    const [item] = visibleMedia;

    return (
      <div
        className="mt-3 overflow-hidden bg-surface-sunken bg-dither-subtle"
        style={{ aspectRatio: String(getSingleQuoteMediaAspectRatio(item)) }}
      >
        <ResponsiveRemoteImage
          alt={item.alt}
          className="h-full w-full object-cover"
          height={item.height ?? 720}
          loading="lazy"
          preset="article-card"
          src={item.src}
          width={item.width ?? 1280}
        />
      </div>
    );
  }

  return (
    <div className="mt-3 grid grid-cols-2 gap-px overflow-hidden bg-background">
      {visibleMedia.map((item, index) => (
        <div
          className={cn(
            "aspect-square overflow-hidden bg-surface-sunken bg-dither-subtle",
            visibleMedia.length % 2 === 1 &&
              index === 0 &&
              "col-span-2 aspect-[16/10]",
          )}
          key={`${item.src}-${index}`}
        >
          <ResponsiveRemoteImage
            alt={item.alt}
            className="h-full w-full object-cover"
            height={item.height ?? 720}
            loading="lazy"
            preset="article-card"
            src={item.src}
            width={item.width ?? 1280}
          />
        </div>
      ))}
    </div>
  );
}

function QuotePreview({ quote }: { quote: FeedQuotePreview }) {
  const author = quote.authorName || quote.authorUsername;
  const handle = quote.authorUsername ? `@${quote.authorUsername}` : null;

  return (
    <SiteLink
      className="block border-l-2 border-primary/45 bg-surface-sunken/85 px-4 py-3 text-inherit no-underline transition-colors hover:border-primary hover:bg-surface-sunken"
      href={quote.url}
      prefetch={false}
      rel="noreferrer"
      target="_blank"
    >
      {author || handle ? (
        <div className="mb-2 flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs leading-tight text-foreground">
          {author ? <span className="font-semibold">{author}</span> : null}
          {handle ? (
            <span className="font-mono text-muted-foreground">{handle}</span>
          ) : null}
        </div>
      ) : null}
      <p className="m-0 whitespace-pre-wrap break-words text-sm leading-relaxed text-foreground/90">
        {quote.text}
      </p>
      <QuoteMediaGrid media={quote.media} />
    </SiteLink>
  );
}

function ModuleInner({
  eagerMedia,
  footerDestination,
  item,
  moduleSize,
}: {
  eagerMedia: boolean;
  footerDestination?: FeedDestination | null;
  item: OverviewFeedViewItem;
  moduleSize: ModuleSize;
}) {
  const isTelegram = item.source === "telegram";
  const hasDestination = Boolean(
    footerDestination && footerDestination.kind !== "none",
  );
  const time = (
    <time
      className="inline-flex items-center font-mono text-xs uppercase tracking-wider text-muted-foreground transition-colors"
      dateTime={item.displayedAt ?? item.sourcePublishedAt ?? undefined}
    >
      {formatFeedDate(item)}
    </time>
  );

  return (
    <>
      <MediaGrid eager={eagerMedia} item={item} />
      <div
        className={cn(
          "grid gap-3 p-5 min-w-0 grid-cols-[minmax(0,1fr)]",
          moduleSize === "compact" && "gap-2",
        )}
      >
        <div className="justify-self-start">
          <Badge variant="secondary">
            <PixelGlyph
              className="text-primary"
              name={getItemGlyph(item)}
              size={10}
            />
            <span>{item.metaLabel ?? item.type}</span>
          </Badge>
        </div>
        {isTelegram || !item.title ? null : (
          <h2
            className={cn(
              "m-0 flex items-baseline gap-2 font-heading text-xl font-semibold leading-snug tracking-tight text-foreground transition-colors",
              hasDestination && "group-hover:text-primary",
              moduleSize === "compact" && "text-lg",
              moduleSize === "feature" && "text-2xl",
            )}
          >
            {item.titleEmoji ? (
              <span aria-hidden="true" className="shrink-0">
                {item.titleEmoji}
              </span>
            ) : null}
            <span>{item.title}</span>
          </h2>
        )}
        <FeedText item={item} />
        {item.quote ? <QuotePreview quote={item.quote} /> : null}
        <div className="flex items-center justify-between gap-3 pt-1">
          {footerDestination && footerDestination.kind !== "none" ? (
            <SiteLink
              className="justify-self-start no-underline hover:[&_time]:text-primary hover:[&_time]:underline hover:[&_time]:underline-offset-4"
              href={footerDestination.href}
              prefetch={false}
              rel={
                footerDestination.kind === "external" ? "noreferrer" : undefined
              }
              target={
                footerDestination.kind === "external" ? "_blank" : undefined
              }
            >
              {time}
            </SiteLink>
          ) : (
            time
          )}
          {hasDestination ? (
            <ArrowUpRight
              aria-hidden="true"
              className="size-3.5 shrink-0 text-muted-foreground/70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary"
            />
          ) : null}
        </div>
      </div>
    </>
  );
}

function isInteractiveTarget(
  target: EventTarget | null,
  currentTarget: EventTarget | null,
) {
  if (!(target instanceof Element) || !(currentTarget instanceof Element)) {
    return false;
  }

  const interactiveTarget = target.closest(
    'a, button, input, select, textarea, summary, [role="button"], [role="link"]',
  );

  return Boolean(interactiveTarget && interactiveTarget !== currentTarget);
}

const FeedModule = memo(function FeedModule({
  eagerMedia,
  item,
}: {
  eagerMedia: boolean;
  item: OverviewFeedViewItem;
}) {
  const router = useRouter({ warn: false });
  const moduleSize = getFeedModuleSize(item);
  const destination =
    item.destination.kind === "none" ? null : item.destination;

  const navigateToDestination = () => {
    if (!destination) {
      return;
    }

    if (destination.kind === "external") {
      window.open(destination.href, "_blank", "noopener,noreferrer");
      return;
    }

    if (router) {
      void router.navigate({ to: destination.href as never });
      return;
    }

    window.location.assign(destination.href);
  };

  const handleCardClick = (event: MouseEvent<HTMLElement>) => {
    if (isInteractiveTarget(event.target, event.currentTarget)) {
      return;
    }

    navigateToDestination();
  };

  const handleCardKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (isInteractiveTarget(event.target, event.currentTarget)) {
      return;
    }

    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      navigateToDestination();
    }
  };

  const isFeature = moduleSize === "feature";

  const surface = (
    <Card
      aria-label={
        destination ? `Open ${item.metaLabel ?? item.type} item` : undefined
      }
      className={cn(
        "relative z-10 block gap-0 overflow-hidden border border-border bg-card px-0 py-0 text-inherit no-underline transition-[transform,border-color,background-color] duration-200 ease-out focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary motion-reduce:transition-none",
        isFeature && "border-t-2 border-t-primary/70",
        destination &&
          "cursor-pointer group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:border-primary/75 group-focus-within:-translate-x-1 group-focus-within:-translate-y-1 group-focus-within:border-primary/75 group-active:translate-x-0 group-active:translate-y-0",
      )}
      data-size={moduleSize}
      onClick={destination ? handleCardClick : undefined}
      onKeyDown={destination ? handleCardKeyDown : undefined}
      role={destination ? "link" : undefined}
      tabIndex={destination ? 0 : undefined}
    >
      <ModuleInner
        eagerMedia={eagerMedia}
        footerDestination={item.destination}
        item={item}
        moduleSize={moduleSize}
      />
    </Card>
  );

  return (
    <article className={cn("relative", destination && "group")}>
      {destination ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 border border-primary/45 bg-dither-shadow opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-2 group-hover:translate-y-2 group-hover:opacity-100 group-focus-within:translate-x-2 group-focus-within:translate-y-2 group-focus-within:opacity-100 group-active:translate-x-1 group-active:translate-y-1 motion-reduce:transition-none"
        />
      ) : null}
      {surface}
    </article>
  );
});

function getColumnCount(width: number) {
  if (width >= 1024) {
    return 3;
  }

  if (width >= 640) {
    return 2;
  }

  return 1;
}

function buildTransitionStates(
  items: OverviewFeedViewItem[],
  state: TransitionState,
): Record<string, TransitionState> {
  return Object.fromEntries(items.map((item) => [item.id, state]));
}

function mergeItemsForExit(
  nextItems: OverviewFeedViewItem[],
  previousItems: OverviewFeedViewItem[],
) {
  const nextIds = new Set(nextItems.map((item) => item.id));
  const exitingItems = previousItems.filter((item) => !nextIds.has(item.id));

  return [...nextItems, ...exitingItems];
}

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

const FEED_COLUMN_GAP = 20;

type MeasuredHeightCache = {
  columnWidthKey: number;
  heights: Record<string, number>;
};

export function OverviewFeed({ initialFilter, items }: OverviewFeedProps) {
  const [filter, setFilter] = useState<FeedFilter>(() =>
    normalizeFilter(initialFilter),
  );
  useEffect(() => {
    setFilter(normalizeFilter(initialFilter));
  }, [initialFilter.source, initialFilter.type]);
  const filteredItems = useMemo(
    () => items.filter((item) => matchesFilter(item, filter)),
    [filter, items],
  );
  const eagerMediaIds = useMemo(
    () =>
      new Set(
        filteredItems
          .filter((item) => item.media.length > 0)
          .slice(0, getEagerMediaLimit(filter))
          .map((item) => item.id),
      ),
    [filter, filteredItems],
  );
  const [renderedItems, setRenderedItems] = useState(() => filteredItems);
  const [transitionStates, setTransitionStates] = useState<
    Record<string, TransitionState>
  >(() => buildTransitionStates(filteredItems, "active"));
  const previousItemsRef = useRef(filteredItems);
  const feedRegionRef = useRef<HTMLDivElement | null>(null);
  const didMountRef = useRef(false);
  const transitionTimerRef = useRef<number | null>(null);
  const [containerWidth, setContainerWidth] = useState<number | null>(null);
  const [fontMeasurementEpoch, setFontMeasurementEpoch] = useState(0);
  const [measuredCache, setMeasuredCache] = useState<MeasuredHeightCache>({
    columnWidthKey: 0,
    heights: {},
  });
  const [hasRevealed, setHasRevealed] = useState(false);
  const measurementPassRef = useRef<{ key: string; count: number }>({
    count: 0,
    key: "",
  });

  useEffect(() => {
    const handlePopState = () => {
      setFilter(parseFilterFromLocation());
    };

    window.addEventListener("popstate", handlePopState);

    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    const fonts = document.fonts;

    if (!fonts || fonts.status === "loaded") {
      return;
    }

    let cancelled = false;
    void fonts.ready.then(() => {
      if (!cancelled) {
        setFontMeasurementEpoch((epoch) => epoch + 1);
      }
    });

    return () => {
      cancelled = true;
    };
  }, []);

  useIsomorphicLayoutEffect(() => {
    const node = feedRegionRef.current;

    if (!node) {
      return;
    }

    const observer = new ResizeObserver((entries) => {
      const [entry] = entries;

      if (entry) {
        setContainerWidth(entry.contentRect.width);
      }
    });

    observer.observe(node);
    setContainerWidth(node.getBoundingClientRect().width);

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!didMountRef.current) {
      didMountRef.current = true;
      previousItemsRef.current = filteredItems;
      setRenderedItems(filteredItems);
      setTransitionStates(buildTransitionStates(filteredItems, "active"));
      return;
    }

    if (transitionTimerRef.current) {
      window.clearTimeout(transitionTimerRef.current);
    }

    const previousItems = previousItemsRef.current;
    const previousIds = new Set(previousItems.map((item) => item.id));
    const nextIds = new Set(filteredItems.map((item) => item.id));
    const states: Record<string, TransitionState> = {};

    for (const item of filteredItems) {
      states[item.id] = previousIds.has(item.id) ? "active" : "enter";
    }

    for (const item of previousItems) {
      if (!nextIds.has(item.id)) {
        states[item.id] = "exit";
      }
    }

    setRenderedItems(mergeItemsForExit(filteredItems, previousItems));
    setTransitionStates(states);
    previousItemsRef.current = filteredItems;

    transitionTimerRef.current = window.setTimeout(() => {
      setRenderedItems(filteredItems);
      setTransitionStates(buildTransitionStates(filteredItems, "active"));
    }, 220);
  }, [filteredItems]);

  const handleFilterClick =
    (href: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      event.preventDefault();
      const url = new URL(href, window.location.origin);

      window.history.pushState(
        null,
        "",
        `${url.pathname}${url.search}${url.hash}`,
      );
      setFilter(parseFilterFromLocation());
    };
  const columnCount = containerWidth ? getColumnCount(containerWidth) : 1;
  const columnWidthKey =
    containerWidth && columnCount > 1
      ? Math.round(
          (containerWidth - FEED_COLUMN_GAP * (columnCount - 1)) / columnCount,
        )
      : 0;
  const activeMeasuredHeights =
    columnWidthKey > 0 &&
    Math.abs(measuredCache.columnWidthKey - columnWidthKey) <= 1
      ? measuredCache.heights
      : undefined;
  const hydratedLayout = useMemo(
    () =>
      containerWidth && columnCount > 1
        ? assignFeedLayout(renderedItems, {
            columnCount,
            containerWidth,
            gap: FEED_COLUMN_GAP,
            measuredHeights: activeMeasuredHeights,
          })
        : null,
    [activeMeasuredHeights, columnCount, containerWidth, renderedItems],
  );

  useIsomorphicLayoutEffect(() => {
    const region = feedRegionRef.current;

    if (!region || !hydratedLayout || columnWidthKey <= 0) {
      return;
    }

    const passKey = `${columnWidthKey}:${fontMeasurementEpoch}:${renderedItems.length}:${renderedItems[0]?.id ?? ""}`;
    if (measurementPassRef.current.key !== passKey) {
      measurementPassRef.current = { count: 0, key: passKey };
    }
    if (measurementPassRef.current.count >= 2) {
      return;
    }

    const cellNodes = region.querySelectorAll<HTMLElement>(
      "[data-feed-cell-id]",
    );
    if (cellNodes.length === 0) {
      return;
    }

    const isSameWidth =
      Math.abs(measuredCache.columnWidthKey - columnWidthKey) <= 1;
    const nextHeights: Record<string, number> = isSameWidth
      ? { ...measuredCache.heights }
      : {};
    let changed = !isSameWidth;

    for (const cell of cellNodes) {
      if (cell.dataset.feedTransition === "exit") {
        continue;
      }

      const id = cell.dataset.feedCellId;
      if (!id) {
        continue;
      }

      const measuredHeight = Math.round(cell.getBoundingClientRect().height);
      if (measuredHeight <= 0) {
        continue;
      }

      const previousHeight = nextHeights[id];
      if (
        previousHeight === undefined ||
        Math.abs(previousHeight - measuredHeight) > 1
      ) {
        nextHeights[id] = measuredHeight;
        changed = true;
      }
    }

    if (changed) {
      measurementPassRef.current.count += 1;
      setMeasuredCache({
        columnWidthKey,
        heights: nextHeights,
      });
    }
  }, [
    columnWidthKey,
    fontMeasurementEpoch,
    hydratedLayout,
    measuredCache,
    renderedItems,
  ]);

  const hasMeasuredInitialMasonry =
    columnCount === 1 ||
    (hydratedLayout !== null &&
      (renderedItems.length === 0 ||
        (columnWidthKey > 0 &&
          Math.abs(measuredCache.columnWidthKey - columnWidthKey) <= 1 &&
          Object.keys(measuredCache.heights).length > 0)));
  const isFeedLayoutReady =
    containerWidth !== null && (hasRevealed || hasMeasuredInitialMasonry);

  useIsomorphicLayoutEffect(() => {
    if (!hasRevealed && isFeedLayoutReady) {
      setHasRevealed(true);
    }
  }, [hasRevealed, isFeedLayoutReady]);
  const activeFilterKey =
    filterLinks.find((link) => link.matches(filter))?.key ?? "all";

  return (
    <section
      aria-label="Overview feed"
      className="mx-auto w-full max-w-6xl px-5 pb-16"
      data-overview-feed
      id="overview"
    >
      <div className="mb-6 flex flex-nowrap items-center justify-start gap-4 overflow-x-auto sm:justify-end">
        <Tabs value={activeFilterKey}>
          <TabsList aria-label="Overview feed filters">
            {filterLinks.map((link) => (
              <TabsTab
                key={link.key}
                nativeButton={false}
                render={
                  <SiteLink
                    data-overview-filter-link
                    href={link.href}
                    onClick={handleFilterClick(link.href)}
                  />
                }
                value={link.key}
              >
                <PixelGlyph
                  className="text-primary"
                  name={link.glyph}
                  size={10}
                />
                <span>{link.label}</span>
              </TabsTab>
            ))}
          </TabsList>
        </Tabs>
      </div>

      <div aria-live="polite" data-overview-feed-region ref={feedRegionRef}>
        <noscript>
          <style>{`[data-overview-feed-reveal="pending"]{opacity:1!important}`}</style>
        </noscript>
        {renderedItems.length > 0 ? (
          <div
            className={cn(
              "transition-opacity duration-300 ease-out",
              isFeedLayoutReady ? "opacity-100" : "opacity-0",
            )}
            data-overview-feed-reveal={isFeedLayoutReady ? "ready" : "pending"}
          >
            {hydratedLayout ? (
              <div
                className="mt-4 grid gap-5"
                data-feed-layout="hydrated-masonry"
                style={{
                  gridTemplateColumns: `repeat(${hydratedLayout.columns.length}, minmax(0, 1fr))`,
                }}
              >
                {hydratedLayout.columns.map((column, columnIndex) => (
                  <div className="flex min-w-0 flex-col gap-5" key={columnIndex}>
                    {column.items.map(({ item }) => (
                      <div
                        className={cn(masonryStyles.cell, "min-w-0")}
                        data-feed-cell-id={item.id}
                        data-feed-transition={transitionStates[item.id]}
                        key={item.id}
                      >
                        <FeedModule
                          eagerMedia={eagerMediaIds.has(item.id)}
                          item={item}
                        />
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            ) : (
              <div
                className="mt-4 flex min-w-0 flex-col gap-5"
                data-feed-layout="fallback-single-column"
              >
                {renderedItems.map((item) => (
                  <div
                    className={cn(masonryStyles.cell, "min-w-0")}
                    data-feed-transition={transitionStates[item.id]}
                    key={item.id}
                  >
                    <FeedModule
                      eagerMedia={eagerMediaIds.has(item.id)}
                      item={item}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="frame-grimoire">
            <div className="bg-card bg-dither-subtle p-8 font-mono text-xs uppercase tracking-widest text-muted-foreground">
              No feed items match this filter.
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
