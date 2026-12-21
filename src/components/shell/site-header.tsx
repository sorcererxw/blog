import { SiteLink } from "@/components/navigation/site-link";
import { ThemeToggle } from "@/components/shell/theme-toggle";
import {
  getCurrentPublicRoute,
  getPublicRoutes,
} from "@/domains/shell/site-links";
import { cn } from "@/lib/utils";

type SiteHeaderProps = {
  currentPath?: string | null;
};

export function SiteHeader({ currentPath = null }: SiteHeaderProps) {
  const currentRoute = getCurrentPublicRoute(currentPath);
  const publicRoutes = getPublicRoutes(currentRoute);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-xs">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5">
        <SiteLink
          className="group inline-flex items-center gap-3 text-foreground transition-colors hover:text-primary focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary"
          href="/"
        >
          <span className="inline-flex size-9 shrink-0 items-center justify-center border border-border bg-card p-1.5 transition-colors group-hover:border-primary group-hover:bg-dither-amber">
            <img
              alt="sorcererxw blog logo"
              className="h-full w-auto flex-none"
              height={24}
              src="/favicon.svg"
              width={22}
            />
          </span>
          <span className="font-heading text-2xl leading-none tracking-tight sm:text-3xl">
            sorcererxw
          </span>
        </SiteLink>

        <div className="flex items-center gap-3">
          {publicRoutes.length > 0 ? (
            <nav
              aria-label="Public routes"
              className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs uppercase tracking-widest"
            >
              {publicRoutes.map((route) => (
                <SiteLink
                  key={route.key}
                  aria-current={route.active ? "page" : undefined}
                  className={cn(
                    "transition-colors hover:text-primary",
                    route.active
                      ? "text-primary underline underline-offset-4"
                      : "text-muted-foreground",
                  )}
                  href={route.href}
                >
                  {route.label}
                </SiteLink>
              ))}
            </nav>
          ) : null}
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
