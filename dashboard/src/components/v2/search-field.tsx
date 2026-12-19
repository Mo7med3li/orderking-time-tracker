import { Search, X } from "lucide-react";
import { IconButton } from "./icon-button";
import { Input, type InputProps } from "./input";

export function SearchField({
  value,
  onValueChange,
  ...props
}: Omit<InputProps, "value" | "onChange" | "iconLeading" | "iconTrailing"> & {
  value: string;
  onValueChange: (value: string) => void;
}) {
  return (
    <Input
      type="search"
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      onKeyDown={(event) => {
        if (event.key === "Escape" && value) {
          event.preventDefault();
          onValueChange("");
        }
      }}
      iconLeading={<Search className="size-4" aria-hidden />}
      iconTrailing={
        value ? (
          <IconButton
            size="sm"
            label="Clear search"
            icon={<X className="size-4" />}
            onClick={() => onValueChange("")}
          />
        ) : null
      }
      {...props}
    />
  );
}
