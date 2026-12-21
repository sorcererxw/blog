import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "bg-image": [
        "bg-dither",
        "bg-dither-subtle",
        "bg-dither-amber",
        "bg-dither-checker",
        "bg-dither-shadow",
      ],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
