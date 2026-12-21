import { MasonryFeed } from "@/components/feed/masonry-feed";
import { SiteLink } from "@/components/navigation/site-link";
import { Card, CardContent } from "@/components/ui/card";
import type { ProjectListItem } from "@/domains/projects/types";
import { cn } from "@/lib/utils";

type ProjectsListProps = {
  items: ProjectListItem[];
  className?: string;
};

function calculateProjectHeight(item: ProjectListItem, columns: number) {
  if (columns === 1) {
    return item.description.length + 36;
  }

  if (columns === 2) {
    return item.description.length / 60 + 36;
  }

  return item.description.length / 40 + 36;
}

export function ProjectsList({ items, className }: ProjectsListProps) {
  if (items.length === 0) {
    return (
      <section aria-label="Projects list empty state" className={cn(className)}>
        <div className="frame-grimoire mx-auto w-[min(100%-2rem,40rem)]">
          <Card className="border-0 bg-card bg-dither-subtle py-12">
            <CardContent className="flex flex-col gap-4 text-center">
              <p className="font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Projects
              </p>
              <h2 className="publication-home-title text-4xl">
                No projects published yet.
              </h2>
              <p className="publication-home-summary">
                The public projects index is ready. Entries will appear here as
                they are published.
              </p>
            </CardContent>
          </Card>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-label="Projects list"
      className={cn("publication-project-list", className)}
    >
      <MasonryFeed
        calculateItemHeight={calculateProjectHeight}
        className="mt-0"
        getItemKey={(item) => item.id ?? `${item.title}-${item.url}`}
        items={items}
        renderItem={(item) => {
          const card = (
            <Card
              className={cn(
                "relative z-10 h-full rounded-none border border-border bg-card py-0 transition-[transform,border-color] duration-200 ease-out [&:hover_.project-card-cta]:text-primary [&:hover_.project-card-title]:text-primary",
                item.url &&
                  "group-hover:-translate-x-1 group-hover:-translate-y-1 group-hover:border-primary/75 group-active:translate-x-0 group-active:translate-y-0",
              )}
            >
              <div className="grid h-full gap-4 p-5">
                <div className="flex items-start gap-3">
                  {item.emoji ? (
                    <span className="inline-flex h-6 min-w-6 items-center justify-center text-base leading-none text-muted-foreground">
                      {item.emoji}
                    </span>
                  ) : null}
                  <h3 className="project-card-title m-0 font-heading text-xl font-semibold leading-snug tracking-tight transition-colors">
                    {item.title}
                  </h3>
                </div>
                <p className="m-0 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
                {item.url ? (
                  <span className="project-card-cta mt-auto inline-flex pt-1 font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors">
                    Visit project ↗
                  </span>
                ) : null}
              </div>
            </Card>
          );

          return (
            <article className={cn("relative h-full", item.url && "group")}>
              {item.url ? (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 border border-primary/45 bg-dither-shadow opacity-0 transition-[opacity,transform] duration-200 ease-out group-hover:translate-x-2 group-hover:translate-y-2 group-hover:opacity-100 group-active:translate-x-1 group-active:translate-y-1"
                />
              ) : null}
              {item.url ? (
                <SiteLink
                  className="relative z-10 flex h-full flex-col text-inherit no-underline"
                  href={item.url}
                  rel="noreferrer"
                  target="_blank"
                >
                  {card}
                </SiteLink>
              ) : (
                <div className="flex h-full flex-col text-inherit">{card}</div>
              )}
            </article>
          );
        }}
      />
    </section>
  );
}
