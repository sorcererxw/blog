import { cn } from "@/lib/utils";

export type PixelGlyphName =
  | "all"
  | "writing"
  | "projects"
  | "telegram"
  | "x"
  | "spark";

const GLYPH_PATHS: Record<PixelGlyphName, string> = {
  all: "M0 0h2v2h-2zM4 0h2v2h-2zM2 2h2v2h-2zM6 2h2v2h-2zM0 4h2v2h-2zM4 4h2v2h-2zM2 6h2v2h-2zM6 6h2v2h-2z",
  writing:
    "M1 0h5v1h-5zM1 1h1v6h-1zM6 1h1v1h-1zM7 2h1v5h-1zM3 2h2v1h-2zM3 4h3v1h-3zM3 6h2v1h-2zM1 7h7v1h-7z",
  projects:
    "M2 0h4v1h-4zM1 1h1v1h-1zM6 1h1v1h-1zM0 2h8v1h-8zM0 3h1v4h-1zM3 3h2v4h-2zM7 3h1v4h-1zM1 7h6v1h-6z",
  telegram:
    "M6 0h2v2h-2zM4 1h2v2h-2zM2 2h2v2h-2zM0 3h2v1h-2zM2 4h3v1h-3zM5 3h2v2h-2zM3 5h2v2h-2zM5 5h1v1h-1z",
  x: "M0 0h2v1h-2zM6 0h2v1h-2zM1 1h2v1h-2zM5 1h2v1h-2zM2 2h4v1h-4zM3 3h2v2h-2zM2 5h4v1h-4zM1 6h2v1h-2zM5 6h2v1h-2zM0 7h2v1h-2zM6 7h2v1h-2z",
  spark:
    "M3 0h2v2h-2zM2 2h4v1h-4zM0 3h8v2h-8zM2 5h4v1h-4zM3 6h2v2h-2z",
};

type PixelGlyphProps = {
  className?: string;
  name: PixelGlyphName;
  size?: number;
};

export function PixelGlyph({
  className,
  name,
  size = 12,
}: PixelGlyphProps) {
  return (
    <svg
      aria-hidden="true"
      className={cn("inline-block shrink-0", className)}
      focusable="false"
      height={size}
      shapeRendering="crispEdges"
      viewBox="0 0 8 8"
      width={size}
    >
      <path d={GLYPH_PATHS[name]} fill="currentColor" />
    </svg>
  );
}
