import * as React from "react";
import { ChevronDown } from "lucide-react";
import {
  Field,
  fieldHeight,
  fieldShell,
  useFieldId,
  type FieldChrome,
} from "./field";
import { cn } from "@/lib/utils";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "size">,
    FieldChrome {
  options: SelectOption[];
  placeholder?: string;
}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      label,
      helper,
      error,
      required,
      size = "md",
      className,
      id,
      disabled,
      options,
      placeholder = "Select…",
      value,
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
          <select
            ref={ref}
            id={fieldId}
            disabled={disabled}
            value={value}
            aria-invalid={error ? true : undefined}
            className={cn(
              fieldShell(Boolean(error), disabled),
              fieldHeight[size],
              "cursor-pointer appearance-none pr-9",
              !value && "text-muted-foreground",
            )}
            {...props}
          >
            {options.some((option) => option.value === "") ? null : (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </select>
          <ChevronDown
            aria-hidden
            className="pointer-events-none absolute right-3 size-4 text-muted-foreground"
          />
        </div>
      </Field>
    );
  },
);
Select.displayName = "Select";
