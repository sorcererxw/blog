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
      className="relative mx-auto w-full max-w-6xl px-5 pb-10 pt-4 sm:pt-6"
      id="profile"
    >
      <div className="frame-grimoire">
        <div className="max-h-none overflow-visible bg-card p-6 sm:p-8">
          <HomePageContentBase
            blocks={blocks}
            tableComponents={tableComponents}
          />
        </div>
      </div>
      <div aria-hidden="true" className="dither-rule mt-10" />
    </section>
  );
}
