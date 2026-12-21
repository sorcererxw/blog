export type ProfileRichTextSegment =
  | {
      kind: "text";
      text: string;
    }
  | {
      external?: boolean;
      href: string;
      kind: "link";
      label: string;
    };

export type ProfileContent = {
  greeting: string;
  paragraphs: readonly (readonly ProfileRichTextSegment[])[];
  seoDescription?: string;
};
