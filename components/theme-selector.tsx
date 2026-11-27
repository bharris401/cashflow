"use client";

import { useState } from "react";
import { Moon, Sun } from "lucide-react";

export function ThemeSelector({ initialTheme }: { initialTheme: "dark" | "light" }) {
  const [theme, setTheme] = useState(initialTheme);

  return (
    <label className="label cursor-pointer gap-3 rounded-box border border-base-300 bg-base-100 px-3 py-2">
      <Sun aria-hidden="true" className={`h-4 w-4 ${theme === "light" ? "text-primary" : "text-base-content/50"}`} />
      <input
        type="checkbox"
        role="switch"
        aria-label="Dark mode"
        checked={theme === "dark"}
        className="toggle toggle-primary toggle-sm"
        onChange={(event) => {
          const nextTheme = event.target.checked ? "dark" : "light";
          setTheme(nextTheme);
          document.documentElement.dataset.theme = nextTheme;
          document.cookie = `cashflow-theme=${nextTheme}; Path=/; Max-Age=31536000; SameSite=Lax`;
        }}
      />
      <Moon aria-hidden="true" className={`h-4 w-4 ${theme === "dark" ? "text-primary" : "text-base-content/50"}`} />
    </label>
  );
}
