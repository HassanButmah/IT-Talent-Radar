"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "framer-motion";
import {
  LayoutDashboard,
  Users,
  Search,
  FolderKanban,
  Calendar,
  UsersRound,
  BarChart3,
  Bot,
  Settings,
  User,
  Code2,
  Sparkles,
  Shield,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface SidebarProps {
  role?: string;
}

const studentLinks = [
  { href: "/dashboard", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/profile", label: "الملف الشخصي", icon: User },
  { href: "/projects", label: "مشاريعي", icon: FolderKanban },
  { href: "/skills", label: "المهارات", icon: Sparkles },
];

const clubLinks = [
  { href: "/club/dashboard", label: "لوحة تحكم النادي", icon: BarChart3 },
  { href: "/club/members", label: "الأعضاء", icon: Users },
  { href: "/club/talent-search", label: "البحث عن المواهب", icon: Search },
  { href: "/club/projects", label: "معرض المشاريع", icon: Code2 },
  { href: "/club/events", label: "الفعاليات", icon: Calendar },
  { href: "/club/team-builder", label: "منشئ الفرق", icon: UsersRound },
  { href: "/club/analytics", label: "التحليلات", icon: BarChart3 },
  { href: "/club/assistant", label: "المساعد الذكي (AI)", icon: Bot },
];

const adminLinks = [
  { href: "/admin", label: "لوحة الإدارة", icon: Shield },
  { href: "/admin/users", label: "إدارة المستخدمين", icon: Users },
  { href: "/admin/events", label: "إدارة الفعاليات", icon: Calendar },
  { href: "/admin/analytics", label: "تحليلات المهارات", icon: BarChart3 },
];

export function Sidebar({ role }: SidebarProps) {
  const pathname = usePathname();

  const renderLinks = (links: typeof studentLinks, title: string) => (
    <div className="mb-6">
      <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </p>
      <nav className="space-y-1">
        {links.map((link, i) => {
          const isActive = pathname === link.href || pathname.startsWith(link.href + "/");
          const Icon = link.icon;
          return (
            <motion.div
              key={link.href}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                href={link.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-all",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            </motion.div>
          );
        })}
      </nav>
    </div>
  );

  return (
    <aside className="hidden w-64 shrink-0 border-l bg-card/50 backdrop-blur-xl lg:block">
      <div className="flex h-16 items-center gap-2 border-b px-6">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Radar className="h-4 w-4 text-primary-foreground" />
        </div>
        <div>
          <p className="text-sm font-bold">رادار المواهب</p>
          <p className="text-xs text-muted-foreground font-semibold">جامعة الخليل</p>
        </div>
      </div>
      <div className="p-4">
        {renderLinks(studentLinks, "الطالب")}
        {renderLinks(clubLinks, "النادي")}
        {role === "ADMIN" && renderLinks(adminLinks, "الإدارة")}
      </div>
    </aside>
  );
}

function Radar({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <circle cx="12" cy="12" r="10" />
      <circle cx="12" cy="12" r="6" />
      <circle cx="12" cy="12" r="2" />
      <line x1="12" y1="12" x2="20" y2="4" />
    </svg>
  );
}
