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
            <CardContent className="space-y-4 text-center">
              <p className="m-0 font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">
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
            <Card className="group h-full rounded-none border border-border bg-card py-0 transition-colors duration-150 hover:border-primary/80 [&:hover_.project-card-cta]:text-primary [&:hover_.project-card-title]:text-primary">
              <div className="grid h-full gap-4 p-5">
                <div className="flex items-start gap-3">
                  {item.emoji ? (
                    <span className="inline-flex h-6 min-w-6 items-center justify-center text-base leading-none text-muted-foreground">
                      {item.emoji}
                    </span>
                  ) : null}
                  <h3 className="project-card-title m-0 font-heading text-2xl font-normal leading-tight tracking-tight transition-colors">
                    {item.title}
                  </h3>
                </div>
                <p className="m-0 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {item.description}
                </p>
                {item.url ? (
                  <span className="project-card-cta mt-auto inline-flex border-t border-border/80 pt-3 font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground transition-colors">
                    Visit project ↗
                  </span>
                ) : null}
              </div>
            </Card>
          );

          return (
            <article className="h-full">
              {item.url ? (
                <SiteLink
                  className="flex h-full flex-col text-inherit no-underline"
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
