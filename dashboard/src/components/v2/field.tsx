import * as React from "react";
import { type ControlSize } from "./button";
import { cn } from "@/lib/utils";

export interface FieldChrome {
  label?: string;
  helper?: string;
  error?: string;
  required?: boolean;
  size?: ControlSize;
  className?: string;
}

export const fieldHeight: Record<ControlSize, string> = {
  sm: "h-8 max-md:h-11",
  md: "h-10 max-md:h-11",
  lg: "h-12",
};

export function fieldShell(error?: boolean, disabled?: boolean) {
  return cn(
    "w-full rounded-lg border bg-card px-3 text-sm text-foreground outline-none",
    "placeholder:text-muted-foreground",
    "focus-visible:ring-2 focus-visible:ring-ring",
    error ? "border-destructive" : "border-input",
    disabled && "cursor-not-allowed bg-muted opacity-70",
  );
}

export function useFieldId(provided?: string) {
  const generated = React.useId();
  return provided ?? generated;
}

export function Field({
  label,
  helper,
  error,
  required,
  htmlFor,
  className,
  children,
}: FieldChrome & {
  htmlFor: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("flex w-full min-w-0 flex-col gap-1.5", className)}>
      {label ? (
        <label htmlFor={htmlFor} className="text-sm font-medium text-foreground">
          {label}
          {required ? (
            <span className="ml-0.5 text-destructive" aria-hidden>
              *
            </span>
          ) : null}
        </label>
      ) : null}
      {children}
      {error || helper ? (
        <p
          className={cn(
            "text-xs",
            error ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {error || helper}
        </p>
      ) : null}
    </div>
  );
}
