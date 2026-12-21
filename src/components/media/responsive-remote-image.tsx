import { useEffect, useLayoutEffect, useRef, useState } from "react";

import {
  isCanonicalImageCandidate,
  resolveCanonicalImageAsset,
} from "@/domains/media/canonical-image";
import {
  buildCloudflareImageSrcSet,
  buildCloudflareImageUrl,
  getCloudflareImagePreset,
  getDefaultImageSizes,
  type CloudflareImagePreset,
} from "@/lib/images/cloudflare";
import { cn } from "@/lib/utils";

type ResponsiveRemoteImageProps = {
  alt: string;
  className?: string;
  fetchPriority?: "auto" | "high" | "low";
  height?: number | null;
  loading?: "eager" | "lazy";
  preset: CloudflareImagePreset;
  sizes?: string;
  src: string;
  width?: number | null;
  wrapperClassName?: string;
};

type ImageLoadState = "loading" | "loaded" | "error";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

export function ResponsiveRemoteImage({
  alt,
  className,
  fetchPriority,
  height,
  loading,
  preset,
  sizes,
  src,
  width,
  wrapperClassName,
}: ResponsiveRemoteImageProps) {
  const presetConfig = getCloudflareImagePreset(preset);
  const imageWidth = width ?? presetConfig.width;
  const imageHeight = height ?? Math.round(presetConfig.width * 0.625);
  const isProduction = process.env.NODE_ENV === "production";
  const shouldUseDirectCanonicalMedia =
    isProduction && isCanonicalImageCandidate(src);

  const resolvedSrc = shouldUseDirectCanonicalMedia
    ? resolveCanonicalImageAsset(src).canonicalUrl
    : isProduction
      ? buildCloudflareImageUrl(src, preset)
      : src;
  const srcSet =
    isProduction && !shouldUseDirectCanonicalMedia
      ? buildCloudflareImageSrcSet(src, preset)
      : undefined;
  const resolvedSizes = srcSet
    ? (sizes ?? getDefaultImageSizes(preset))
    : undefined;

  const imgRef = useRef<HTMLImageElement | null>(null);
  const [loadState, setLoadState] = useState<ImageLoadState>("loading");

  useIsomorphicLayoutEffect(() => {
    const img = imgRef.current;

    if (!img) {
      return;
    }

    if (img.complete) {
      setLoadState(img.naturalWidth > 0 ? "loaded" : "error");
      return;
    }

    setLoadState("loading");
  }, [resolvedSrc]);

  const shouldFillHeight =
    preset === "hero" || Boolean(className?.includes("h-full"));

  return (
    <span
      className={cn(
        "dither-image-shell w-full",
        shouldFillHeight && "h-full",
        wrapperClassName,
      )}
      data-image-state={loadState}
    >
      <img
        alt={alt}
        className={cn(
          "transition-opacity duration-300 ease-out motion-reduce:transition-none",
          loadState === "loaded" ? "opacity-100" : "opacity-0",
          className,
        )}
        decoding="async"
        fetchPriority={fetchPriority}
        height={imageHeight}
        loading={loading ?? (fetchPriority === "high" ? "eager" : "lazy")}
        onError={() => setLoadState("error")}
        onLoad={() => setLoadState("loaded")}
        ref={imgRef}
        sizes={resolvedSizes}
        src={resolvedSrc}
        srcSet={srcSet}
        width={imageWidth}
      />
    </span>
  );
}
