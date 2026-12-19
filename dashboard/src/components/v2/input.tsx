import * as React from "react";
import {
  Field,
  fieldHeight,
  fieldShell,
  useFieldId,
  type FieldChrome,
} from "./field";
import { cn } from "@/lib/utils";

export interface InputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "size">,
    FieldChrome {
  iconLeading?: React.ReactNode;
  iconTrailing?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      label,
      helper,
      error,
      required,
      size = "md",
      className,
      iconLeading,
      iconTrailing,
      id,
      disabled,
      ...props
    },
    ref,
  ) => {
    const fieldId = useFieldId(id);
    return (
      <Field
        label={label}
        helper={helper}
        error={error}
        required={required}
        htmlFor={fieldId}
        className={className}
      >
        <div className="relative flex items-center">
          {iconLeading ? (
            <span className="pointer-events-none absolute left-3 text-muted-foreground">
              {iconLeading}
            </span>
          ) : null}
          <input
            ref={ref}
            id={fieldId}
            disabled={disabled}
            aria-invalid={error ? true : undefined}
            className={cn(
              fieldShell(Boolean(error), disabled),
              fieldHeight[size],
              iconLeading && "pl-9",
              iconTrailing && "pr-9",
            )}
            {...props}
          />
          {iconTrailing ? (
            <span className="absolute right-3 text-muted-foreground">
              {iconTrailing}
            </span>
          ) : null}
        </div>
      </Field>
    );
  },
);
Input.displayName = "Input";
