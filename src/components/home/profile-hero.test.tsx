import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { getProfile } from "@/domains/profile/get-profile";

import { ProfileHero } from "./profile-hero";

describe("ProfileHero", () => {
  it("renders the local profile content directly without collapsed controls", () => {
    const markup = renderToStaticMarkup(<ProfileHero profile={getProfile()} />);

    expect(markup).toContain('aria-label="Profile hero"');
    expect(markup).toContain('id="profile"');
    expect(markup).toContain("Hey, sorcererxw here.");
    expect(markup).toContain('href="/?type=projects"');
    expect(markup).toContain('href="/?type=writing"');
    expect(markup).toContain('href="https://t.me/s/tech_bb"');
    expect(markup).toContain('href="https://github.com/sorcererxw"');
    expect(markup).toContain('href="https://x.com/sorcererxw"');
    expect(markup).toContain('href="https://jike.sorcererxw.com/"');
    expect(markup).toContain("grid max-w-3xl grid-cols-1 gap-5");
    expect(markup).not.toContain("space-y-");
    expect(markup).not.toContain('class="m-0');
    expect(markup).not.toContain('href="https://sorcererxw.com/blog"');
    expect(markup).not.toContain('href="#profile"');
    expect(markup).not.toContain("More profile");
    expect(markup).not.toContain('href="#overview"');
    expect(markup).not.toContain("Less profile");
  });
});
