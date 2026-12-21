import { ArrowUpRight } from "lucide-react";

import { SiteLink } from "@/components/navigation/site-link";
import { getFooterLinks } from "@/domains/shell/site-links";

export function SiteFooter() {
  const footerGroups = getFooterLinks();

  return (
    <footer className="mt-8 bg-card/60">
      <div aria-hidden="true" className="dither-rule" />
      <div className="mx-auto grid w-full max-w-6xl gap-6 px-5 py-10 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:gap-12">
        <div className="flex flex-col gap-2 text-muted-foreground">
          <p className="m-0 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            © 2026 sorcererxw
          </p>
        </div>

        <nav
          aria-label="Footer site map"
          className="grid gap-4 sm:justify-self-end"
        >
          {footerGroups.map((group) => (
            <div
              key={group.title}
              className="flex flex-wrap items-center gap-x-6 gap-y-3"
            >
              {group.links.map((link) =>
                link.external ? (
                  <SiteLink
                    key={link.label}
                    className="group inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    href={link.href}
                    rel="noreferrer"
                    target="_blank"
                  >
                    <span>{link.label}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="size-3 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                    />
                  </SiteLink>
                ) : (
                  <SiteLink
                    key={link.label}
                    className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-widest text-muted-foreground transition-colors hover:text-primary focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary"
                    href={link.href}
                  >
                    {link.label}
                  </SiteLink>
                ),
              )}
            </div>
          ))}
        </nav>
      </div>
    </footer>
  );
}
