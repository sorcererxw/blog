export type ProjectEntry = {
  id: string;
  title: string;
  description: string;
  url?: string | null;
  emoji?: string | null;
  period?: string | null;
  displayedAt?: string | null;
  presentationIntent?: "feature" | null;
};

export type ProjectListItem = {
  id?: string;
  title: string;
  description: string;
  url: string;
  emoji: string | null;
  displayedAt?: Date | null;
  presentationIntent?: "feature" | null;
  period?: Date | null;
};
