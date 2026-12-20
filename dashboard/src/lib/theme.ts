export type Theme = "light" | "dark";

export const THEME_KEY = "orderking_admin_theme";

function isTheme(value: string | null): value is Theme {
  return value === "light" || value === "dark";
}

/** Saved choice, or light when storage is empty, blocked, or invalid. */
export function readStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    return isTheme(stored) ? stored : "light";
  } catch {
    return "light";
  }
}

/** Puts `dark` on `<html>` so token CSS and shadcn `dark:` styles apply. */
export function applyTheme(theme: Theme) {
  document.documentElement.classList.toggle("dark", theme === "dark");
}

/** Persist the choice. Storage failures leave the in-memory theme in place. */
export function storeTheme(theme: Theme) {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Session still uses the chosen theme.
  }
}
