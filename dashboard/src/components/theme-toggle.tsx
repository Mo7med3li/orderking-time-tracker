import { Moon, Sun } from "lucide-react";
import { IconButton } from "@/components/icon-button";
import { useTheme } from "@/providers/theme-provider";

/** Light / dark switch. Label names the mode the click will apply. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, toggleTheme } = useTheme();
  const next = theme === "dark" ? "light" : "dark";

  return (
    <IconButton
      className={className}
      variant="outline"
      size="sm"
      label={next === "dark" ? "Switch to dark mode" : "Switch to light mode"}
      icon={theme === "dark" ? <Sun className="size-4" /> : <Moon className="size-4" />}
      onClick={toggleTheme}
    />
  );
}
