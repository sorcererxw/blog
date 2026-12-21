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
          <img
            alt="sorcererxw blog logo"
            className="h-8 w-auto flex-none"
            height={32}
            src="/favicon.svg"
            width={30}
          />
          <span className="font-serif text-2xl font-normal leading-none tracking-tight sm:text-3xl">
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
