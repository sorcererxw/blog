import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import type * as React from "react";

import { Spinner } from "@/components/ui/spinner";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-none border font-mono font-medium uppercase tracking-[0.12em] outline-none transition-[background-color,border-color,color,transform] duration-150 select-none active:translate-y-[0.5px] pointer-coarse:after:absolute pointer-coarse:after:size-full pointer-coarse:after:min-h-11 pointer-coarse:after:min-w-11 focus-visible:outline-1 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:pointer-events-none disabled:opacity-40 data-loading:select-none data-loading:text-transparent text-xs [&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-3.5 sm:h-8",
        icon: "size-9 sm:size-8",
        "icon-lg": "size-10 sm:size-9",
        "icon-sm": "size-8",
        "icon-xl":
          "size-11 sm:size-10 [&_svg:not([class*='size-'])]:size-5 sm:[&_svg:not([class*='size-'])]:size-4.5",
        "icon-xs": "size-7 sm:size-6",
        lg: "h-10 px-4 sm:h-9",
        sm: "h-8 gap-1.5 px-2.5 sm:h-7 text-[11px]",
        xl: "h-11 px-5 sm:h-10",
        xs: "h-7 gap-1 px-2 text-[10px] sm:h-6",
      },
      variant: {
        default:
          "border-primary bg-primary text-primary-foreground hover:bg-primary/90 data-pressed:bg-primary/90 *:data-[slot=button-loading-indicator]:text-primary-foreground",
        destructive:
          "border-destructive bg-destructive text-destructive-foreground hover:bg-destructive/90 data-pressed:bg-destructive/90 *:data-[slot=button-loading-indicator]:text-destructive-foreground",
        "destructive-outline":
          "border-destructive/50 bg-card text-destructive hover:border-destructive hover:bg-destructive/10 data-pressed:bg-destructive/10 *:data-[slot=button-loading-indicator]:text-foreground",
        ghost:
          "border-border bg-card text-foreground hover:border-primary hover:bg-dither-amber hover:text-primary data-pressed:border-primary data-pressed:bg-dither-amber data-pressed:text-primary *:data-[slot=button-loading-indicator]:text-foreground",
        link: "border-transparent bg-transparent text-foreground underline-offset-4 hover:text-primary hover:underline data-pressed:underline *:data-[slot=button-loading-indicator]:text-foreground",
        outline:
          "border-border bg-card text-foreground hover:border-primary hover:bg-dither-amber hover:text-primary data-pressed:border-primary data-pressed:bg-dither-amber data-pressed:text-primary *:data-[slot=button-loading-indicator]:text-foreground",
        secondary:
          "border-border bg-secondary text-secondary-foreground hover:border-primary hover:bg-dither-subtle hover:text-primary data-pressed:bg-dither-subtle *:data-[slot=button-loading-indicator]:text-secondary-foreground",
      },
    },
  },
);

export interface ButtonProps extends useRender.ComponentProps<"button"> {
  variant?: VariantProps<typeof buttonVariants>["variant"];
  size?: VariantProps<typeof buttonVariants>["size"];
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  render,
  children,
  loading = false,
  disabled: disabledProp,
  ...props
}: ButtonProps): React.ReactElement {
  const isDisabled: boolean = Boolean(loading || disabledProp);
  const typeValue: React.ButtonHTMLAttributes<HTMLButtonElement>["type"] =
    render ? undefined : "button";

  const defaultProps = {
    "aria-disabled": loading || undefined,
    children: (
      <>
        {children}
        {loading && (
          <Spinner
            className="pointer-events-none absolute"
            data-slot="button-loading-indicator"
          />
        )}
      </>
    ),
    className: cn(buttonVariants({ className, size, variant })),
    "data-loading": loading ? "" : undefined,
    "data-slot": "button",
    disabled: isDisabled,
    type: typeValue,
  };

  return useRender({
    defaultTagName: "button",
    props: mergeProps<"button">(defaultProps, props),
    render,
  });
}
