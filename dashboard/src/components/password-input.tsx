import * as React from "react";
import { Eye, EyeOff } from "lucide-react";
import { IconButton } from "./icon-button";
import { Input, type InputProps } from "./input";

export const PasswordInput = React.forwardRef<
  HTMLInputElement,
  Omit<InputProps, "type" | "iconTrailing">
>(function PasswordInput(props, ref) {
  const [visible, setVisible] = React.useState(false);
  return (
    <Input
      ref={ref}
      type={visible ? "text" : "password"}
      autoComplete={props.autoComplete ?? "current-password"}
      iconTrailing={
        <IconButton
          size="sm"
          label={visible ? "Hide password" : "Show password"}
          icon={
            visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />
          }
          onClick={() => setVisible((value) => !value)}
        />
      }
      {...props}
    />
  );
});
