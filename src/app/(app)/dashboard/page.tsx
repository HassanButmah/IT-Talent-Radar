"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  FolderKanban,
  Sparkles,
  Calendar,
  Users,
  ArrowLeft,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { SkillBadge } from "@/components/shared/skill-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

export default function DashboardPage() {
  const [profile, setProfile] = useState<{
    fullName: string;
    bio: string;
    skills: { skill: { name: string }; level: string }[];
    projects: { id: string; title: string }[];
  } | null>(null);
  const [stats, setStats] = useState<{
    totalMembers: number;
    totalProjects: number;
    upcomingEvents: number;
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/profile").then((r) => r.json()),
      fetch("/api/analytics").then((r) => r.json()),
    ]).then(([profileRes, analyticsRes]) => {
      if (profileRes.success) setProfile(profileRes.data);
      if (analyticsRes.success) setStats(analyticsRes.data.stats);
      setLoading(false);
    });
  }, []);

  if (loading) return <LoadingSpinner />;

  const quickLinks = [
    { href: "/profile", label: "الملف الشخصي", icon: Users },
    { href: "/projects", label: "مشاريعي الفنية", icon: FolderKanban },
    { href: "/skills", label: "إدارة مهاراتي", icon: Sparkles },
    { href: "/club/talent-search", label: "البحث عن المواهب", icon: TrendingUp },
  ];

  return (
    <div className="font-sans">
      <PageHeader
        title={`مرحباً بك، ${profile?.fullName?.split(" ")[0] || "العضو"}!`}
        description="لوحة التحكم الخاصة بنادي تكنولوجيا المعلومات"
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="أعضاء النادي" value={stats?.totalMembers || 0} icon={Users} index={0} />
        <StatCard title="إجمالي المشاريع" value={stats?.totalProjects || 0} icon={FolderKanban} index={1} />
        <StatCard title="الفعاليات القادمة" value={stats?.upcomingEvents || 0} icon={Calendar} index={2} />
        <StatCard title="مهاراتك المسجلة" value={profile?.skills?.length || 0} icon={Sparkles} index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="border-border/50 bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-bold">مهاراتك</CardTitle>
              <Button variant="ghost" size="sm" asChild className="flex gap-1">
                <Link href="/skills">
                  <span>إدارة</span>
                  <ArrowLeft className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {profile?.skills?.length ? (
                <div className="flex flex-wrap gap-2 justify-start">
                  {profile.skills.map((s) => (
                    <SkillBadge key={s.skill.name} name={s.skill.name} level={s.level} />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground text-right font-medium">
                  لم تقم بإضافة أي مهارات بعد.{" "}
                  <Link href="/skills" className="text-primary hover:underline font-bold">أضف مهاراتك الأولى</Link>
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Card className="border-border/50 bg-card/50">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg font-bold">المشاريع الأخيرة</CardTitle>
              <Button variant="ghost" size="sm" asChild className="flex gap-1">
                <Link href="/projects">
                  <span>عرض الكل</span>
                  <ArrowLeft className="h-3 w-3" />
                </Link>
              </Button>
            </CardHeader>
            <CardContent>
              {profile?.projects?.length ? (
                <ul className="space-y-2 text-right">
                  {profile.projects.slice(0, 5).map((p) => (
                    <li key={p.id} className="flex items-center gap-2 text-sm font-semibold">
                      <FolderKanban className="h-4 w-4 text-primary" />
                      {p.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-muted-foreground text-right font-medium">
                  لا توجد مشاريع مضافة بعد.{" "}
                  <Link href="/projects" className="text-primary hover:underline font-bold">أنشئ مشروعك الأول</Link>
                </p>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {quickLinks.map((link, i) => (
          <motion.div
            key={link.href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 + i * 0.1 }}
          >
            <Link href={link.href}>
              <Card className="border-border/50 bg-card/50 transition-all duration-300 hover:shadow-md hover:-translate-y-1 hover:border-primary/20">
                <CardContent className="flex items-center justify-between p-4">
                  <div className="flex items-center gap-3">
                    <link.icon className="h-5 w-5 text-primary" />
                    <span className="font-bold text-sm">{link.label}</span>
                  </div>
                  <ArrowLeft className="h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
