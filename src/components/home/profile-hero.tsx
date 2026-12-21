import { Fragment } from "react";

import { SiteLink } from "@/components/navigation/site-link";
import type {
  ProfileContent,
  ProfileRichTextSegment,
} from "@/domains/profile/types";

type ProfileHeroProps = {
  profile: ProfileContent;
};

function renderSegment(segment: ProfileRichTextSegment, index: number) {
  if (segment.kind === "text") {
    return <Fragment key={index}>{segment.text}</Fragment>;
  }

  return (
    <SiteLink
      key={index}
      className="break-words text-foreground underline decoration-primary/70 underline-offset-4 transition-colors hover:text-primary"
      href={segment.href}
      rel={segment.external ? "noreferrer" : undefined}
      target={segment.external ? "_blank" : undefined}
    >
      {segment.label}
    </SiteLink>
  );
}

export function ProfileHero({ profile }: ProfileHeroProps) {
  return (
    <section
      aria-label="Profile hero"
      className="relative mx-auto w-full max-w-6xl px-5 pb-10 pt-4 sm:pt-6"
      id="profile"
    >
      <div className="frame-grimoire">
        <div className="max-h-none overflow-visible bg-card p-6 sm:p-8">
          <div className="grid max-w-3xl grid-cols-1 gap-5">
            <h1 className="font-heading text-3xl font-semibold leading-tight tracking-tight text-foreground sm:text-4xl lg:text-5xl">
              {profile.greeting}
            </h1>
            {profile.paragraphs.map((paragraph, paragraphIndex) => (
              <p
                key={paragraphIndex}
                className="text-base leading-7 text-foreground"
              >
                {paragraph.map(renderSegment)}
              </p>
            ))}
          </div>
        </div>
      </div>
      <div aria-hidden="true" className="dither-rule mt-10" />
    </section>
  );
}
