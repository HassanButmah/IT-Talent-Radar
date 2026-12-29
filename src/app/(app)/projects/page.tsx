"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Plus,
  Github,
  ExternalLink,
  Loader2,
  FolderKanban,
} from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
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

  const [error, setError] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const loadProjects = async () => {
    try {
      const profile = await (await fetch("/api/profile")).json();
      if (!profile.success) throw new Error();
      const res = await (
        await fetch(
          "/api/projects?ownerId=" + encodeURIComponent(profile.data.id),
        )
      ).json();
      if (!res.success) throw new Error();
      setProjects(res.data);
    } catch {
      setError("تعذّر تحميل المشاريع. أعد المحاولة.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    void loadProjects();
  }, []);
  const handleCreate = async () => {
    const technologies = form.technologies
      .split(/[,،]/)
      .map((t) => t.trim())
      .filter(Boolean);
    if (
      form.title.trim().length < 2 ||
      form.description.trim().length < 10 ||
      !technologies.length
    ) {
      setError("أدخل عنوانًا ووصفًا من 10 أحرف على الأقل وتقنية واحدة.");
      return;
    }
    if (
      [form.githubUrl, form.demoUrl].some(
        (url) => url && !/^https?:\/\//i.test(url),
      )
    ) {
      setError("أدخل رابطًا يبدأ بـ https://");
      return;
    }
    if (
      image &&
      (image.size > 3 * 1024 * 1024 ||
        !["image/jpeg", "image/png", "image/webp"].includes(image.type))
    ) {
      setError("اختر صورة PNG أو JPG أو WebP حتى 3 ميغابايت.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      const body = new FormData();
      body.append("project", JSON.stringify({ ...form, technologies }));
      if (image) body.append("image", image);
      const res = await fetch("/api/projects", { method: "POST", body });
      const result = await res.json();
      if (!result.success) throw new Error();
      setDialogOpen(false);
      setImage(null);
      setForm({
        title: "",
        description: "",
        technologies: "",
        githubUrl: "",
        demoUrl: "",
      });
      await loadProjects();
    } catch {
      setError("تعذّر حفظ المشروع. راجع الروابط والصورة ثم حاول مرة أخرى.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="font-sans">
      <PageHeader
        title="مشاريعي"
        description="اعرض أعمالك ومشاريعك البرمجية لأعضاء النادي"
      >
        <Dialog
          open={dialogOpen}
          onOpenChange={(open) => {
            if (!saving) {
              setDialogOpen(open);
              setImage(null);
              setError("");
            }
          }}
        >
          <DialogTrigger asChild>
            <Button className="shadow-md">
              <Plus className="ml-2 h-4 w-4" /> مشروع جديد
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader className="text-right">
              <DialogTitle className="text-xl font-bold">
                إضافة مشروع جديد
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4 text-right">
              <div className="space-y-1">
                <Label className="font-semibold">عنوان المشروع</Label>
                <Input
                  value={form.title}
                  className="text-right"
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">وصف المشروع</Label>
                <Textarea
                  value={form.description}
                  className="text-right"
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                  rows={4}
                />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">
                  التقنيات المستخدمة (مفصولة بفاصلة)
                </Label>
                <Input
                  placeholder="React, Node.js, TailwindCSS"
                  className="text-right font-mono"
                  value={form.technologies}
                  onChange={(e) =>
                    setForm({ ...form, technologies: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">رابط GitHub</Label>
                <Input
                  value={form.githubUrl}
                  className="text-right font-mono"
                  placeholder="https://github.com/..."
                  onChange={(e) =>
                    setForm({ ...form, githubUrl: e.target.value })
                  }
                />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">
                  رابط العرض المباشر (Demo)
                </Label>
                <Input
                  value={form.demoUrl}
                  className="text-right font-mono"
                  placeholder="https://..."
                  onChange={(e) =>
                    setForm({ ...form, demoUrl: e.target.value })
                  }
                />
              </div>
              <Label className="block">
                صورة الغلاف (اختياري، حتى 3 ميغابايت)
                <Input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={(e) => setImage(e.target.files?.[0] || null)}
                />
              </Label>
              {error && (
                <p role="alert" className="text-destructive">
                  {error}
                </p>
              )}
              <Button
                onClick={handleCreate}
                disabled={saving}
                className="w-full font-bold shadow-lg shadow-primary/20"
              >
                {saving ? (
                  <Loader2 className="h-4 w-4 animate-spin mx-auto" />
                ) : (
                  "إنشاء المشروع"
                )}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {!dialogOpen && error && <p role="alert">{error}</p>}
      {projects.length === 0 ? (
        <Card className="border-border/50 bg-card/50">
          <CardContent className="flex flex-col items-center py-12">
            <FolderKanban className="mb-4 h-12 w-12 text-muted-foreground animate-pulse" />
            <p className="text-muted-foreground font-semibold">
              لم تقم بإضافة أي مشاريع بعد. أنشئ مشروعك الأول الآن!
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {projects.map((project, i) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: Math.min(i, 4) * 0.03 }}
            >
              <Card className="h-full border-border/50 bg-card/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1.5 hover:border-primary/20">
                {project.images?.[0] && (
                  <div
                    className="aspect-video rounded-t-2xl bg-cover bg-center"
                    role="img"
                    aria-label={project.title}
                    style={{
                      backgroundImage:
                        "url(" + JSON.stringify(project.images[0]) + ")",
                    }}
                  />
                )}
                <CardHeader className="text-right">
                  <CardTitle className="text-lg font-bold">
                    {project.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-3 font-semibold text-xs text-muted-foreground leading-relaxed mt-1">
                    {project.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="text-right">
                  <div className="mb-4 flex flex-wrap gap-1 justify-start">
                    {project.technologies.map((tech) => (
                      <Badge
                        key={tech}
                        variant="secondary"
                        className="text-[10px] font-bold px-2 py-0.5"
                      >
                        {tech}
                      </Badge>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    {project.githubUrl && (
                      <a
                        href={project.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-1 font-semibold text-xs"
                        >
                          <Github className="h-3 w-3" />
                          <span>مستودع الكود</span>
                        </Button>
                      </a>
                    )}
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        <Button
                          variant="outline"
                          size="sm"
                          className="flex items-center gap-1 font-semibold text-xs"
                        >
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
