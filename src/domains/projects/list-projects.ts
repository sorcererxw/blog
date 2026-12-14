import { PROJECTS } from "@/content/projects";
import type { ProjectEntry, ProjectListItem } from "@/domains/projects/types";

const parseOptionalDate = (
  value: string | null | undefined,
  field: "period" | "displayedAt",
  projectId: string,
): Date | null => {
  if (!value) {
    return null;
  }

  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new Error(`Invalid ${field} date "${value}" for project "${projectId}".`);
  }

  return parsed;
};

const getSortTime = (item: ProjectListItem): number | null =>
  item.displayedAt?.getTime() ?? item.period?.getTime() ?? null;

const compareProjects = (left: ProjectListItem, right: ProjectListItem): number => {
  const leftTime = getSortTime(left);
  const rightTime = getSortTime(right);

  if (leftTime === null && rightTime === null) {
    return 0;
  }

  if (leftTime === null) {
    return 1;
  }

  if (rightTime === null) {
    return -1;
  }

  return rightTime - leftTime;
};

export const normalizeProjectEntry = (entry: ProjectEntry): ProjectListItem => {
  const id = entry.id.trim();

  if (!id) {
    throw new Error("Project entry is missing a non-empty id.");
  }

  return {
    id,
    title: entry.title.trim(),
    description: entry.description.trim(),
    url: entry.url?.trim() ?? "",
    emoji: entry.emoji ?? null,
    period: parseOptionalDate(entry.period, "period", id),
    displayedAt: parseOptionalDate(entry.displayedAt, "displayedAt", id),
    presentationIntent: entry.presentationIntent === "feature" ? "feature" : null,
  };
};

export const listProjects = (
  entries: readonly ProjectEntry[] = PROJECTS,
): ProjectListItem[] => {
  const seenIds = new Set<string>();
  const normalized = entries.map((entry) => {
    const item = normalizeProjectEntry(entry);

    if (item.id && seenIds.has(item.id)) {
      throw new Error(`Duplicate project id "${item.id}".`);
    }

    if (item.id) {
      seenIds.add(item.id);
    }

    return item;
  });

  return normalized.sort(compareProjects);
};
