"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Github, ExternalLink, Loader2, FolderKanban } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { LoadingSpinner } from "@/components/shared/loading-spinner";

interface Project {
  id: string;
  title: string;
  description: string;
  technologies: string[];
  githubUrl: string | null;
  demoUrl: string | null;
  images: string[];
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    technologies: "",
    githubUrl: "",
    demoUrl: "",
  });

  const loadProjects = () => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          const profileId = data.data.id;
          fetch(`/api/projects?ownerId=${profileId}`)
            .then((r) => r.json())
            .then((res) => {
              if (res.success) setProjects(res.data);
              setLoading(false);
            });
        }
      });
  };

  useEffect(() => { loadProjects(); }, []);

  const handleCreate = async () => {
    setSaving(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...form,
        technologies: form.technologies.split(",").map((t) => t.trim()).filter(Boolean),
      }),
    });
    const data = await res.json();
    if (data.success) {
      loadProjects();
      setDialogOpen(false);
      setForm({ title: "", description: "", technologies: "", githubUrl: "", demoUrl: "" });
    }
    setSaving(false);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="font-sans">
      <PageHeader title="مشاريعي" description="اعرض أعمالك ومشاريعك البرمجية لأعضاء النادي">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-md"><Plus className="ml-2 h-4 w-4" /> مشروع جديد</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader className="text-right">
              <DialogTitle className="text-xl font-bold">إضافة مشروع جديد</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4 text-right">
              <div className="space-y-1">
                <Label className="font-semibold">عنوان المشروع</Label>
                <Input value={form.title} className="text-right" onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">وصف المشروع</Label>
                <Textarea value={form.description} className="text-right" onChange={(e) => setForm({ ...form, description: e.target.value })} rows={4} />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">التقنيات المستخدمة (مفصولة بفاصلة)</Label>
                <Input placeholder="React, Node.js, TailwindCSS" className="text-right font-mono" value={form.technologies} onChange={(e) => setForm({ ...form, technologies: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">رابط GitHub</Label>
                <Input value={form.githubUrl} className="text-right font-mono" placeholder="https://github.com/..." onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">رابط العرض المباشر (Demo)</Label>
                <Input value={form.demoUrl} className="text-right font-mono" placeholder="https://..." onChange={(e) => setForm({ ...form, demoUrl: e.target.value })} />
              </div>
              <Button onClick={handleCreate} disabled={saving} className="w-full font-bold shadow-lg shadow-primary/20">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "إنشاء المشروع"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {projects.length === 0 ? (
        <Card className="border-border/50 bg-card/50">
          <CardContent className="flex flex-col items-center py-12">
            <FolderKanban className="mb-4 h-12 w-12 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground font-semibold">لم تقم بإضافة أي مشاريع بعد. أنشئ مشروعك الأول الآن!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full border-border/50 bg-card/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 hover:border-primary/20">
                <CardHeader className="text-right">
                  <CardTitle className="text-lg font-bold">{project.title}</CardTitle>
                  <CardDescription className="line-clamp-3 font-semibold text-xs text-muted-foreground leading-relaxed mt-1">{project.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-right">
                  <div className="mb-4 flex flex-wrap gap-1 justify-start">
                    {project.technologies.map((tech) => (
                      <Badge key={tech} variant="secondary" className="text-[10px] font-bold px-2 py-0.5">{tech}</Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    {project.githubUrl && (
                      <a href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="flex items-center gap-1 font-semibold text-xs">
                          <Github className="h-3 w-3" />
                          <span>مستودع الكود</span>
                        </Button>
                      </a>
                    )}
                    {project.demoUrl && (
                      <a href={project.demoUrl} target="_blank" rel="noopener noreferrer">
                        <Button variant="outline" size="sm" className="flex items-center gap-1 font-semibold text-xs">
                          <ExternalLink className="h-3 w-3" />
                          <span>معاينة مباشرة</span>
                        </Button>
                      </a>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
