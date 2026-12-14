import { describe, expect, it } from "vitest";

import { PROJECTS } from "@/content/projects";
import { listProjects } from "@/domains/projects/list-projects";

describe("listProjects", () => {
  it("returns timed projects newest first and keeps undated projects at the bottom", () => {
    const items = listProjects([
      {
        id: "project-undated-a",
        title: "Undated Alpha",
        description: "First undated project",
        url: "https://example.com/undated-a",
        emoji: "🧭",
        period: null,
      },
      {
        id: "project-old",
        title: "Older Project",
        description: "Older description",
        url: "https://example.com/older",
        emoji: "🧪",
        period: "2025-12-01",
      },
      {
        id: "project-new",
        title: "Newest Project",
        description: "Newest description",
        url: "https://example.com/newest",
        emoji: "✨",
        period: "2026-02-01",
        presentationIntent: "feature",
      },
      {
        id: "project-undated-b",
        title: "Undated Beta",
        description: "Second undated project",
        url: null,
        emoji: null,
        period: null,
      },
    ]);

    expect(items).toHaveLength(4);
    expect(items.map((item) => item.title)).toEqual([
      "Newest Project",
      "Older Project",
      "Undated Alpha",
      "Undated Beta",
    ]);
    expect(items[0]).toMatchObject({
      id: "project-new",
      title: "Newest Project",
      description: "Newest description",
      url: "https://example.com/newest",
      emoji: "✨",
      presentationIntent: "feature",
    });
    expect(items[0]?.period?.toISOString()).toBe("2026-02-01T00:00:00.000Z");
    expect(items[3]).toMatchObject({
      id: "project-undated-b",
      url: "",
      emoji: null,
      period: null,
      displayedAt: null,
      presentationIntent: null,
    });
  });

  it("sorts by displayedAt when provided instead of period", () => {
    const items = listProjects([
      {
        id: "older-but-pinned",
        title: "Pinned Older",
        description: "Promoted project",
        url: "https://example.com/pinned",
        period: "2024-01-01",
        displayedAt: "2026-09-01",
      },
      {
        id: "newer-period",
        title: "Newer Period",
        description: "Regular project",
        url: "https://example.com/newer",
        period: "2026-05-01",
      },
    ]);

    expect(items.map((item) => item.id)).toEqual([
      "older-but-pinned",
      "newer-period",
    ]);
    expect(items[0]?.displayedAt?.toISOString()).toBe("2026-09-01T00:00:00.000Z");
    expect(items[0]?.period?.toISOString()).toBe("2024-01-01T00:00:00.000Z");
  });

  it("returns an explicit empty list when given no entries", () => {
    expect(listProjects([])).toEqual([]);
  });

  it("throws on duplicate project ids or invalid dates", () => {
    expect(() =>
      listProjects([
        { id: "dup", title: "One", description: "First" },
        { id: "dup", title: "Two", description: "Second" },
      ]),
    ).toThrow('Duplicate project id "dup"');

    expect(() =>
      listProjects([
        { id: "bad-date", title: "Bad", description: "Broken", period: "not-a-date" },
      ]),
    ).toThrow('Invalid period date "not-a-date" for project "bad-date"');
  });

  it("loads the repository projects catalog cleanly with valid entries and no Notion URLs", () => {
    const items = listProjects();

    expect(items).toHaveLength(PROJECTS.length);
    expect(items.length).toBe(15);
    expect(items.slice(0, 3).map((item) => item.id)).toEqual([
      "spelltip",
      "positionbar",
      "equation-lol",
    ]);
    expect(items.find((item) => item.id === "bri")?.description).toContain("podcasts");
    expect(items.filter((item) => item.period !== null)).toHaveLength(10);
    expect(items.filter((item) => item.period === null)).toHaveLength(5);
    expect(items.every((item) => !item.url.includes("notion.so") && !item.url.includes("notion.com"))).toBe(
      true,
    );
    expect(items.find((item) => item.id === "what-the-jike")?.url).toBe("");
  });
});
