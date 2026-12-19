import * as React from "react";
import { Spinner } from "./spinner";
import { cn } from "@/lib/utils";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "danger"
  | "danger-outline";
export type ControlSize = "sm" | "md" | "lg";

export const controlHeight: Record<ControlSize, string> = {
  sm: "h-8 max-md:h-11",
  md: "h-10 max-md:h-11",
  lg: "h-12",
};

const variantClass: Record<ButtonVariant, string> = {
  primary: "bg-primary text-primary-foreground hover:bg-primary/90",
  secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
  outline: "border border-border bg-card text-foreground hover:bg-muted",
  ghost: "text-foreground hover:bg-muted",
  danger: "bg-destructive text-white hover:bg-destructive/90",
  "danger-outline":
    "border border-destructive text-destructive hover:bg-destructive/10",
};

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ControlSize;
  loading?: boolean;
  iconLeading?: React.ReactNode;
  iconTrailing?: React.ReactNode;
  /** Allow rapid repeat clicks. Leave off for save, approve, or export. */
  repeatable?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "md",
      loading = false,
      iconLeading,
      iconTrailing,
      repeatable = false,
      disabled,
      onClick,
      className,
      children,
      type = "button",
      ...props
    },
    ref,
  ) => {
    const lastClick = React.useRef(0);
    const guarded: React.MouseEventHandler<HTMLButtonElement> | undefined =
      loading || !onClick
        ? undefined
        : repeatable
          ? onClick
          : (event) => {
              const now = event.timeStamp;
              if (now - lastClick.current < 400) return;
              lastClick.current = now;
              onClick(event);
            };

    return (
      <button
        ref={ref}
        type={type}
        disabled={disabled}
        aria-busy={loading || undefined}
        aria-disabled={loading || undefined}
        className={cn(
          "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-semibold transition",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          "disabled:cursor-not-allowed disabled:opacity-50",
          controlHeight[size],
          { sm: "px-3 text-xs", md: "px-4 text-sm", lg: "px-5 text-base" }[size],
          loading && "cursor-progress",
          variantClass[variant],
          className,
        )}
        onClick={guarded}
        {...props}
      >
        {loading ? <Spinner size="sm" /> : iconLeading}
        {children}
        {iconTrailing}
      </button>
    );
  },
);
Button.displayName = "Button";
