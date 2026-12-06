"use client";
import { Moon, Sun } from "@phosphor-icons/react";

export function ThemeToggle({ className }: { className?: string }) {
  return (
    <button
      type="button"
      aria-label="Toggle dark mode"
      className={"press grid size-9 place-items-center rounded-xl border border-line bg-surface text-muted hover:text-ink " + (className || "")}
      onClick={() => {
        const dark = document.documentElement.classList.toggle("dark");
        try { localStorage.setItem("rz-theme", dark ? "dark" : "light"); } catch {}
      }}
    >
      <Sun size={17} className="hidden dark:block" />
      <Moon size={17} className="dark:hidden" />
    </button>
  );
}
