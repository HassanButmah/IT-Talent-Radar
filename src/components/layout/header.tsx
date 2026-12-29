"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Moon, Sun, LogOut, Bell, Menu } from "lucide-react";
import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { getInitials } from "@/lib/utils";

interface HeaderProps {
  user?: {
    email: string;
    role: string;
    profile?: { fullName: string; profileImage: string | null } | null;
  };
  onMenuClick?: () => void;
}

export function Header({ user, onMenuClick }: HeaderProps) {
  const { resolvedTheme: theme, setTheme } = useTheme();
  const router = useRouter();

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  };

  return (
    <motion.header
      initial={{ y: -20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-40 flex h-16 items-center justify-between border-b bg-background/80 px-4 backdrop-blur-xl lg:px-6"
    >
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden"
          aria-label="فتح القائمة"
          onClick={onMenuClick}
        >
          <Menu className="h-5 w-5" />
        </Button>
        <Link href="/dashboard" className="lg:hidden">
          <span className="text-sm font-bold">رادار مواهب IT</span>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <Button
          variant="ghost"
          size="icon"
          aria-label="تبديل المظهر"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>

        {user && (
          <>
            <Button variant="ghost" size="icon" asChild>
              <Link href="/dashboard">
                <Bell className="h-4 w-4" />
              </Link>
            </Button>

            <div className="flex items-center gap-3 pr-2">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.profile?.profileImage || undefined} />
                <AvatarFallback className="text-xs">
                  {getInitials(user.profile?.fullName || user.email)}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-right">
                <p className="text-sm font-semibold">
                  {user.profile?.fullName || user.email}
                </p>
                <p className="text-xs text-muted-foreground capitalize">
                  {user.role === "ADMIN"
                    ? "مسؤول النظام"
                    : user.role === "CLUB_LEADER"
                      ? "قائد النادي"
                      : "طالب عضو"}
                </p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleLogout}
                title="تسجيل الخروج"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </motion.header>
  );
}
