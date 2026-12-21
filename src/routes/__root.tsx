import {
  createRootRoute,
  HeadContent,
  Outlet,
  Scripts,
} from "@tanstack/react-router";
import { useEffect, type ReactNode } from "react";

import { SiteLink } from "@/components/navigation/site-link";
import { PublicBoundary } from "@/components/shell/public-boundary";
import { SiteFooter } from "@/components/shell/site-footer";
import { SiteHeader } from "@/components/shell/site-header";
import {
  TRAKS_QUEUE_INIT_SCRIPT,
  TRAKS_SCRIPT_SRC,
  TRAKS_SITE_KEY,
  trackTraks404,
} from "@/lib/analytics/traks";
import appCss from "@/styles/globals.css?url";

const themeInitScript = `
(function () {
  try {
    var storedTheme = window.localStorage.getItem("blog-theme");
    var theme = storedTheme === "light" || storedTheme === "dark"
      ? storedTheme
      : window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
    var root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    root.dataset.theme = theme;
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute("content", theme === "dark" ? "#141413" : "#f4f1e8");
    }
  } catch (_) {}
})();
`;

function RootDocument({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html
      className="h-full font-sans dark:antialiased"
      lang="en"
      suppressHydrationWarning
    >
      <head>
        <HeadContent />
        <noscript>
          <style>{`[data-image-state="loading"] img{opacity:1!important}[data-image-state="loading"]::after{display:none!important}`}</style>
        </noscript>
        <script
          dangerouslySetInnerHTML={{ __html: TRAKS_QUEUE_INIT_SCRIPT }}
        />
        <script
          data-site={TRAKS_SITE_KEY}
          defer
          src={TRAKS_SCRIPT_SRC}
        />
      </head>
      <body className="relative min-h-full bg-background text-foreground">
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
        <div className="isolate relative flex min-h-svh flex-col overflow-x-clip">
          <SiteHeader />
          <main className="w-full min-w-0 flex-1 py-8 sm:py-12">{children}</main>
          <SiteFooter />
        </div>
        <Scripts />
      </body>
    </html>
  );
}

function RootNotFound() {
  useEffect(() => {
    trackTraks404();
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-6xl justify-center px-5 py-8">
      <PublicBoundary
        actions={[
          { href: "/", label: "Open homepage" },
          { href: "/?type=writing", label: "Open writing" },
        ]}
        message="The requested page is missing. Open the homepage or return to the reading surfaces."
        title="Page not found."
      />
    </div>
  );
}

function RootErrorBoundary() {
  return (
    <div className="mx-auto flex w-full max-w-6xl justify-center px-5 py-8">
      <section className="frame-grimoire w-full max-w-2xl">
        <div className="flex flex-col gap-5 bg-card p-6 sm:p-8">
          <p className="border-b border-border pb-3 font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">
            Publication boundary
          </p>
          <h1 className="publication-home-title text-4xl">
            The page hit an unexpected error.
          </h1>
          <p className="publication-home-summary">
            Retry the page or return to the public reading surfaces. The failure
            was captured in the app boundary.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <button
              className="publication-button"
              onClick={() => window.location.reload()}
              type="button"
            >
              Try again
            </button>
            <SiteLink className="publication-link" href="/">
              Open homepage
            </SiteLink>
            <SiteLink className="publication-link" href="/?type=writing">
              Open writing
            </SiteLink>
          </div>
        </div>
      </section>
    </div>
  );
}

export const Route = createRootRoute({
  component: () => <Outlet />,
  errorComponent: RootErrorBoundary,
  head: () => ({
    links: [
      { href: appCss, rel: "stylesheet" },
      { href: "/favicon.svg", rel: "icon", type: "image/svg+xml" },
      { href: "/favicon.svg", rel: "shortcut icon", type: "image/svg+xml" },
    ],
    meta: [
      { charSet: "utf-8" },
      { content: "width=device-width, initial-scale=1", name: "viewport" },
      { content: "#141413", name: "theme-color" },
      { title: "sorcererxw" },
    ],
  }),
  notFoundComponent: RootNotFound,
  shellComponent: RootDocument,
});
