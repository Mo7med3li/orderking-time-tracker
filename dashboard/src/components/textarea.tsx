import * as React from "react";
import { Field, fieldShell, useFieldId, type FieldChrome } from "./field";
import { cn } from "@/lib/utils";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>,
    FieldChrome {}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  (
    {
      label,
      helper,
      error,
      required,
      className,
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
        <textarea
          ref={ref}
          id={fieldId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          className={cn(fieldShell(Boolean(error), disabled), "min-h-24 py-2")}
          {...props}
        />
      </Field>
    );
  },
);
Textarea.displayName = "Textarea";
