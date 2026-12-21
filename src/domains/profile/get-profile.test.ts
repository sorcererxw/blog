import { describe, expect, it } from "vitest";

import {
  getProfile,
  getProfilePlainTextDescription,
} from "@/domains/profile/get-profile";

describe("getProfile", () => {
  it("loads the local repository-owned profile content synchronously", () => {
    const profile = getProfile();

    expect(profile.greeting).toBe("Hey, sorcererxw here.");
    expect(profile.paragraphs).toHaveLength(2);

    const links = profile.paragraphs.flatMap((paragraph) =>
      paragraph.filter((segment) => segment.kind === "link"),
    );

    expect(links.map((link) => link.href)).toEqual([
      "/?type=projects",
      "/?type=writing",
      "https://t.me/s/tech_bb",
      "https://github.com/sorcererxw",
      "https://x.com/sorcererxw",
      "https://jike.sorcererxw.com/",
    ]);
  });

  it("derives a clean plain-text SEO description from profile copy", () => {
    const profile = getProfile();
    const description = getProfilePlainTextDescription(profile);

    expect(description).toContain("Hey, sorcererxw here.");
    expect(description).toContain("fantastic products");
    expect(description).toContain("GitHub, X, and JIKE.");
    expect(description.length).toBeLessThanOrEqual(320);
  });

  it("rejects invalid profile entries", () => {
    expect(() =>
      getProfile({
        greeting: "   ",
        paragraphs: [[{ kind: "text", text: "Hello" }]],
      }),
    ).toThrow(/greeting/i);

    expect(() =>
      getProfile({
        greeting: "Hi",
        paragraphs: [],
      }),
    ).toThrow(/paragraph/i);
  });
});
