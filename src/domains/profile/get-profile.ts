import { PROFILE } from "@/content/profile";

import type { ProfileContent, ProfileRichTextSegment } from "./types";

function renderSegmentText(segment: ProfileRichTextSegment): string {
  return segment.kind === "link" ? segment.label : segment.text;
}

export function getProfilePlainTextDescription(
  profile: ProfileContent,
): string {
  if (profile.seoDescription?.trim()) {
    return profile.seoDescription.trim().slice(0, 320);
  }

  const lines = [
    profile.greeting.trim(),
    ...profile.paragraphs.map((paragraph) =>
      paragraph.map(renderSegmentText).join("").trim(),
    ),
  ].filter(Boolean);

  return lines.join("\n").slice(0, 320);
}

export function getProfile(entry: ProfileContent = PROFILE): ProfileContent {
  const greeting = entry.greeting.trim();

  if (!greeting) {
    throw new Error("Profile greeting must not be empty.");
  }

  if (entry.paragraphs.length === 0) {
    throw new Error("Profile must include at least one paragraph.");
  }

  const paragraphs = entry.paragraphs.map((paragraph, paragraphIndex) => {
    if (paragraph.length === 0) {
      throw new Error(`Profile paragraph ${paragraphIndex} must not be empty.`);
    }

    return paragraph.map((segment) => {
      if (segment.kind === "link") {
        if (!segment.label.trim() || !segment.href.trim()) {
          throw new Error(
            `Profile link in paragraph ${paragraphIndex} must have non-empty label and href.`,
          );
        }

        return {
          external: segment.external === true,
          href: segment.href.trim(),
          kind: "link" as const,
          label: segment.label,
        };
      }

      return {
        kind: "text" as const,
        text: segment.text,
      };
    });
  });

  return {
    greeting,
    paragraphs,
    seoDescription: entry.seoDescription?.trim() || undefined,
  };
}
