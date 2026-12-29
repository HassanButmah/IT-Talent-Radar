"use client";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "next-themes";
export default function Mode() {
  const { resolvedTheme, setTheme } = useTheme();
  return (
    <button
      type="button"
      className="rmode"
      aria-label="تبديل الوضع الليلي"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <Moon className="dark:hidden" size={20} />
      <Sun className="hidden dark:block" size={20} />
    </button>
  );
}
