import { ResponsiveRemoteImage } from "@/components/media/responsive-remote-image";
import { SiteLink } from "@/components/navigation/site-link";
import type { ArticleListItem } from "@/domains/article/types";
import { buildCloudflareImageUrl } from "@/lib/images/cloudflare";
import { cn } from "@/lib/utils";

type ArticleListProps = {
  items: ArticleListItem[];
  className?: string;
};

export function formatArticleDate(date: Date) {
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeZone: "UTC",
  }).format(date);
}

function getIconLabel(item: ArticleListItem) {
  if (item.icon?.kind === "emoji") {
    return item.icon.value;
  }

  return null;
}

function IconMark({ item }: { item: ArticleListItem }) {
  if (item.icon?.kind === "emoji") {
    return (
      <span className="inline-flex h-6 min-w-6 flex-none items-center justify-center text-base leading-none text-muted-foreground">
        {item.icon.value}
      </span>
    );
  }

  if (item.icon?.kind === "url") {
    return (
      <span
        aria-label={`${item.title} icon`}
        className="h-7 w-7 flex-none border border-border bg-card bg-cover bg-center bg-no-repeat"
        role="img"
        style={{
          backgroundImage: `url(${buildCloudflareImageUrl(item.icon.value, "icon")})`,
        }}
      />
    );
  }

  return null;
}

export function ArticleList({ items, className }: ArticleListProps) {
  return (
    <section
      aria-labelledby="blog-archive-title"
      className={cn(
        "mx-auto grid w-[min(100%_-_2.5rem,64rem)] gap-9 max-sm:w-[min(100%_-_2rem,64rem)]",
        className,
      )}
    >
      <h1 className="sr-only" id="blog-archive-title">
        Blog
      </h1>

      {items.length === 0 ? (
        <div
          className="frame-grimoire w-full max-w-2xl"
          aria-label="Article list empty state"
        >
          <div className="grid gap-3 bg-card bg-dither-subtle p-6">
            <h2 className="m-0 font-heading text-3xl font-normal leading-none tracking-tight md:text-4xl">
              No articles published yet.
            </h2>
            <p className="m-0 max-w-xl text-sm leading-relaxed text-muted-foreground">
              The archive is ready. As writing lands in Notion, published entries
              will appear here in reverse chronological order.
            </p>
          </div>
        </div>
      ) : (
        <div
          className="grid items-start gap-8 sm:grid-cols-2"
          aria-label="Article list"
        >
          {items.map((item, index) => {
            const href = `/articles/${item.slug}`;
            const iconLabel = getIconLabel(item);

            return (
              <article
                key={item.slug}
                className={cn(
                  "group relative min-w-0",
                  index === 0 && "sm:col-span-2",
                )}
              >
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border border-primary/45 bg-dither-shadow opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-2 group-hover:translate-y-2 group-hover:opacity-100 group-active:translate-x-1 group-active:translate-y-1"
                />
                <SiteLink
                  className={cn(
                    "relative z-10 grid gap-4 border border-border bg-card p-5 text-inherit no-underline transition-[transform,border-color] duration-200 ease-out group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:border-primary/75 group-active:translate-x-0 group-active:translate-y-0",
                    index === 0 &&
                      "sm:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)] sm:items-start",
                  )}
                  href={href}
                >
                  {item.cover ? (
                    <div
                      className={cn(
                        "relative h-72 w-full overflow-hidden border border-border bg-surface-sunken bg-dither-subtle",
                        index === 0 &&
                          "h-80 sm:row-span-3 sm:h-full sm:min-h-80",
                      )}
                    >
                      <ResponsiveRemoteImage
                        alt=""
                        className="block h-full w-full object-cover"
                        preset="article-card"
                        src={item.cover}
                      />
                    </div>
                  ) : null}

                  <div className="grid gap-2.5">
                    <time
                      className="font-mono text-xs uppercase leading-normal tracking-widest text-muted-foreground"
                      dateTime={item.date.toISOString()}
                    >
                      {formatArticleDate(item.date)}
                    </time>

                    <div className="flex min-w-0 items-start justify-between gap-4">
                      <h2
                        className={cn(
                          "m-0 text-pretty font-heading text-xl font-semibold leading-snug tracking-tight transition-colors group-hover:text-primary md:text-2xl",
                          item.cover && "text-2xl md:text-3xl",
                        )}
                      >
                        {item.title}
                      </h2>
                      {iconLabel ? (
                        <span className="inline-flex h-6 min-w-6 flex-none items-center justify-center text-base leading-none text-muted-foreground">
                          {iconLabel}
                        </span>
                      ) : null}
                      {!iconLabel ? <IconMark item={item} /> : null}
                    </div>
                  </div>

                  {item.summary ? (
                    <p className="m-0 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                      {item.summary}
                    </p>
                  ) : null}
                </SiteLink>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
