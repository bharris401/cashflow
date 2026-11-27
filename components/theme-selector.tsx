"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeSelector({ initialTheme }: { initialTheme: "dark" | "light" }) {
  const [theme, setTheme] = useState(initialTheme);

  return (
    <label className="inline-flex items-center gap-2 rounded-md border border-ui-border bg-ui-input px-3 py-2 text-sm text-ui-text">
      {theme === "dark" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
      <span className="sr-only">Color mode</span>
      <select
        aria-label="Color mode"
        value={theme}
        className="bg-ui-input text-ui-text outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        onChange={(event) => {
          const nextTheme = event.target.value === "light" ? "light" : "dark";
          setTheme(nextTheme);
          document.documentElement.dataset.theme = nextTheme;
          document.cookie = `cashflow-theme=${nextTheme}; Path=/; Max-Age=31536000; SameSite=Lax`;
        }}
      >
        <option value="dark">Dark mode</option>
        <option value="light">Day mode</option>
      </select>
    </label>
  );
}
