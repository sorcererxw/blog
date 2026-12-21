import { SiteLink } from "@/components/navigation/site-link";
import { PixelGlyph } from "@/components/ui/pixel-glyph";

type BoundaryAction = {
  href: string;
  label: string;
};

type PublicBoundaryProps = {
  eyebrow?: string;
  title: string;
  message: string;
  actions: BoundaryAction[];
  note?: string;
};

export function PublicBoundary({
  eyebrow = "Publication boundary",
  title,
  message,
  actions,
  note,
}: PublicBoundaryProps) {
  return (
    <section className="frame-grimoire w-full max-w-2xl">
      <div className="flex flex-col gap-5 bg-card p-6 sm:p-8">
        <p className="flex items-center gap-2 border-b border-border pb-3 font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">
          <PixelGlyph className="text-primary" name="spark" size={12} />
          <span>{eyebrow}</span>
        </p>
        <h1 className="publication-home-title text-4xl sm:text-5xl">{title}</h1>
        <p className="publication-home-summary">{message}</p>
        <div className="flex flex-wrap gap-3 pt-2">
          {actions.map((action) => (
            <SiteLink
              key={action.label}
              className="publication-link"
              href={action.href}
            >
              {action.label}
            </SiteLink>
          ))}
        </div>
        {note ? <p className="publication-note">{note}</p> : null}
      </div>
    </section>
  );
}
