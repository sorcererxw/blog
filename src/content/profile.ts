import type { ProfileContent } from "@/domains/profile/types";

export const PROFILE: ProfileContent = {
  greeting: "Hey, sorcererxw here.",
  paragraphs: [
    [
      {
        kind: "text",
        text: "I'm a software engineer that focuses on turning ideas into ",
      },
      {
        href: "/?type=projects",
        kind: "link",
        label: "fantastic products",
      },
      {
        kind: "text",
        text: ". I share what I learn through ",
      },
      {
        href: "/?type=writing",
        kind: "link",
        label: "articles",
      },
      {
        kind: "text",
        text: " and ",
      },
      {
        external: true,
        href: "https://t.me/s/tech_bb",
        kind: "link",
        label: "the Telegram channel",
      },
      {
        kind: "text",
        text: ".",
      },
    ],
    [
      {
        kind: "text",
        text: "You can find me on ",
      },
      {
        external: true,
        href: "https://github.com/sorcererxw",
        kind: "link",
        label: "GitHub",
      },
      {
        kind: "text",
        text: ", ",
      },
      {
        external: true,
        href: "https://x.com/sorcererxw",
        kind: "link",
        label: "X",
      },
      {
        kind: "text",
        text: ", and ",
      },
      {
        external: true,
        href: "https://jike.sorcererxw.com/",
        kind: "link",
        label: "JIKE",
      },
      {
        kind: "text",
        text: ".",
      },
    ],
  ],
};
