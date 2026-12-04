"use client";

import { Moon, Sun } from "lucide-react";
import { useDarkMode } from "./useDarkMode";

/** light / dark switch; the choice is remembered on this device */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const dark = useDarkMode();
  const flip = () => {
    const next = !dark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("bos-theme", next ? "dark" : "light");
    } catch {}
  };
  return (
    <button
      type="button"
      onClick={flip}
      className={`flex h-[34px] w-[34px] items-center justify-center border border-ink text-ink/80 transition-colors hover:bg-ink hover:text-paper ${className}`}
      aria-label={dark ? "switch to light mode" : "switch to dark mode"}
      title={dark ? "light mode" : "dark mode"}
    >
      {dark ? <Sun size={16} /> : <Moon size={16} />}
    </button>
  );
}
