"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Users,
  FolderKanban,
  Calendar,
  Sparkles,
  TrendingUp,
  ArrowRight,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { getInitials } from "@/lib/utils";

export default function ClubDashboardPage() {
  const [data, setData] = useState<{
    stats: Record<string, number>;
    topContributors: { fullName: string; profileImage: string | null; totalScore: number; projectCount: number }[];
    skillDistribution: { name: string; total: number }[];
  } | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setData(res.data);
        setLoading(false);
      });
  }, []);

  if (loading) return <LoadingSpinner />;

  const stats = data?.stats;

  return (
    <div>
      <PageHeader
        title="Club Dashboard"
        description="Overview of IT Club talent and activity"
      />

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Members" value={stats?.totalMembers || 0} icon={Users} index={0} />
        <StatCard title="Active Projects" value={stats?.activeProjects || 0} icon={FolderKanban} index={1} />
        <StatCard title="Upcoming Events" value={stats?.upcomingEvents || 0} icon={Calendar} index={2} />
        <StatCard title="Skills Tracked" value={stats?.totalSkills || 0} icon={Sparkles} index={3} />
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Top Contributors</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/club/members">View All <ArrowRight className="ml-1 h-3 w-3" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.topContributors?.slice(0, 5).map((c, i) => (
                <motion.div
                  key={c.fullName}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex items-center gap-3"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                    {i + 1}
                  </span>
                  <Avatar className="h-8 w-8">
                    <AvatarImage src={c.profileImage || undefined} />
                    <AvatarFallback className="text-xs">{getInitials(c.fullName)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{c.fullName}</p>
                    <p className="text-xs text-muted-foreground">{c.projectCount} projects</p>
                  </div>
                  <span className="text-sm font-semibold text-primary">{c.totalScore} pts</span>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle>Top Skills</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/club/analytics">Analytics <ArrowRight className="ml-1 h-3 w-3" /></Link>
            </Button>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {data?.skillDistribution?.slice(0, 8).map((skill, i) => (
                <motion.div
                  key={skill.name}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <div className="mb-1 flex justify-between text-sm">
                    <span>{skill.name}</span>
                    <span className="text-muted-foreground">{skill.total} members</span>
                  </div>
                  <div className="h-2 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      className="h-full rounded-full bg-primary"
                      initial={{ width: 0 }}
                      animate={{ width: `${Math.min((skill.total / (data?.skillDistribution?.[0]?.total || 1)) * 100, 100)}%` }}
                      transition={{ delay: 0.3 + i * 0.05, duration: 0.5 }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-3">
        {[
          { href: "/club/talent-search", label: "Talent Search", icon: TrendingUp },
          { href: "/club/team-builder", label: "Team Builder", icon: Users },
          { href: "/club/assistant", label: "AI Assistant", icon: Sparkles },
        ].map((link, i) => (
          <motion.div key={link.href} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}>
            <Link href={link.href}>
              <Card className="transition-all hover:shadow-md hover:-translate-y-1">
                <CardContent className="flex items-center gap-3 p-6">
                  <link.icon className="h-6 w-6 text-primary" />
                  <span className="font-semibold">{link.label}</span>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground" />
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
