import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("ar-PS", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export function getInitials(name: string) {
  return name
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);
}

export function skillLevelLabel(level: string) {
  const labels: Record<string, string> = {
    BEGINNER: "مبتدئ",
    INTERMEDIATE: "متوسط",
    ADVANCED: "متقدم",
  };
  return labels[level] || level;
}

export function skillLevelColor(level: string) {
  const colors: Record<string, string> = {
    BEGINNER: "bg-green-500/10 text-green-600 dark:text-green-400 font-bold",
    INTERMEDIATE: "bg-yellow-500/10 text-yellow-600 dark:text-yellow-400 font-bold",
    ADVANCED: "bg-red-500/10 text-red-600 dark:text-red-400 font-bold",
  };
  return colors[level] || "bg-muted text-muted-foreground";
}
