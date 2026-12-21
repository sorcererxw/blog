import { PixelGlyph } from "@/components/ui/pixel-glyph";
import type { HomePageBlock } from "@/integrations/notion/home";

import {
  HomePageContentBase,
  type RichContentTableComponents,
} from "./intro-content";

type ProfileHeroProps = {
  blocks: HomePageBlock[];
  tableComponents?: RichContentTableComponents;
};

export function ProfileHero({ blocks, tableComponents }: ProfileHeroProps) {
  return (
    <section
      aria-label="Profile hero"
      className="relative mx-auto w-full max-w-6xl px-5 pb-10 pt-2 sm:pt-4"
      id="profile"
    >
      <div className="frame-grimoire">
        <div className="bg-card p-5 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <PixelGlyph className="text-primary" name="spark" size={12} />
              <span>Profile</span>
            </span>
            <span className="text-primary">@sorcererxw</span>
          </div>
          <div className="max-h-none overflow-visible">
            <HomePageContentBase
              blocks={blocks}
              tableComponents={tableComponents}
            />
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="dither-rule mt-10" />
    </section>
  );
}
