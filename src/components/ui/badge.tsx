import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type React from "react";

import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "relative inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-none border border-border font-mono font-medium uppercase tracking-[0.14em] outline-none transition-colors focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40 [&_svg:not([class*='opacity-'])]:opacity-90 [&_svg:not([class*='size-'])]:size-3 [&_svg]:pointer-events-none [&_svg]:shrink-0 [button&,a&]:cursor-pointer",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-5.5 min-w-5.5 px-2 text-[10px] leading-none",
        lg: "h-6.5 min-w-6.5 px-2.5 text-[11px] leading-none",
        sm: "h-4.5 min-w-4.5 px-1.5 text-[10px] leading-none",
      },
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground [button&,a&]:hover:bg-primary/90",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground [button&,a&]:hover:bg-destructive/90",
        error:
          "border-destructive/40 bg-destructive/10 text-destructive-foreground",
        info: "border-info/40 bg-info/10 text-info-foreground",
        outline:
          "border-border bg-background text-muted-foreground [button&,a&]:hover:border-primary [button&,a&]:hover:bg-dither-amber [button&,a&]:hover:text-primary",
        secondary:
          "border-border bg-surface-sunken text-muted-foreground [button&,a&]:hover:border-primary [button&,a&]:hover:text-primary",
        success: "border-success/40 bg-success/10 text-success-foreground",
        warning: "border-primary/45 bg-dither-amber text-primary",
      },
    },
  },
);

export interface BadgeProps extends useRender.ComponentProps<"span"> {
  variant?: VariantProps<typeof badgeVariants>["variant"];
  size?: VariantProps<typeof badgeVariants>["size"];
}

export function Badge({
  className,
  variant,
  size,
  render,
  ...props
}: BadgeProps): React.ReactElement {
  const defaultProps = {
    className: cn(badgeVariants({ className, size, variant })),
    "data-slot": "badge",
  };

  return useRender({
    defaultTagName: "span",
    props: mergeProps<"span">(defaultProps, props),
    render,
  });
}
