"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Shield, Users, Calendar, BarChart3, RefreshCw, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatCard } from "@/components/shared/stat-card";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

export default function AdminPage() {
  const [stats, setStats] = useState<Record<string, number> | null>(null);
  const [loading, setLoading] = useState(true);
  const [reindexing, setReindexing] = useState(false);

  useEffect(() => {
    fetch("/api/analytics")
      .then((r) => r.json())
      .then((res) => {
        if (res.success) setStats(res.data.stats);
        setLoading(false);
      });
  }, []);

  const handleReindex = async () => {
    setReindexing(true);
    await fetch("/api/reindex", { method: "POST" });
    setReindexing(false);
  };

  if (loading) return <LoadingSpinner />;

  const adminLinks = [
    { href: "/admin/users", label: "User Management", icon: Users, desc: "Manage roles and accounts" },
    { href: "/admin/events", label: "Event Management", icon: Calendar, desc: "Create and manage events" },
    { href: "/admin/analytics", label: "Skill Analytics", icon: BarChart3, desc: "Deep skill insights" },
  ];

  return (
    <div>
      <PageHeader title="Admin Panel" description="Manage the IT Talent Radar platform">
        <Button variant="outline" onClick={handleReindex} disabled={reindexing}>
          {reindexing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <RefreshCw className="mr-2 h-4 w-4" />}
          Reindex ChromaDB
        </Button>
      </PageHeader>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Members" value={stats?.totalMembers || 0} icon={Users} index={0} />
        <StatCard title="Projects" value={stats?.totalProjects || 0} icon={Shield} index={1} />
        <StatCard title="Events" value={stats?.totalEvents || 0} icon={Calendar} index={2} />
        <StatCard title="Skills" value={stats?.totalSkills || 0} icon={BarChart3} index={3} />
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {adminLinks.map((link, i) => (
          <motion.div
            key={link.href}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <Link href={link.href}>
              <Card className="transition-all hover:shadow-lg hover:-translate-y-1">
                <CardHeader>
                  <link.icon className="mb-2 h-8 w-8 text-primary" />
                  <CardTitle>{link.label}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground">{link.desc}</p>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
