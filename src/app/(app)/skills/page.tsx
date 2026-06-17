"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SkillBadge } from "@/components/shared/skill-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { skillLevelColor, skillLevelLabel } from "@/lib/utils";
import { cn } from "@/lib/utils";

interface StudentSkill {
  id: string;
  level: string;
  skill: { id: string; name: string; category: string };
}

export default function SkillsPage() {
  const [skills, setSkills] = useState<StudentSkill[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ skillName: "", level: "BEGINNER" });

  const loadSkills = () => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setSkills(data.data.skills || []);
        setLoading(false);
      });
  };

  useEffect(() => { loadSkills(); }, []);

  const handleAdd = async () => {
    setSaving(true);
    const res = await fetch("/api/skills", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      loadSkills();
      setDialogOpen(false);
      setForm({ skillName: "", level: "BEGINNER" });
    }
    setSaving(false);
  };

  const handleDelete = async (skillId: string) => {
    await fetch(`/api/skills?skillId=${skillId}`, { method: "DELETE" });
    loadSkills();
  };

  if (loading) return <LoadingSpinner />;

  const grouped = skills.reduce<Record<string, StudentSkill[]>>((acc, s) => {
    const cat = s.skill.category;
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(s);
    return acc;
  }, {});

  return (
    <div className="font-sans">
      <PageHeader title="مهاراتي" description="إدارة مهاراتك التقنية ومستوى كفاءتك الحالية">
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button className="shadow-md"><Plus className="ml-2 h-4 w-4" /> إضافة مهارة</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader className="text-right">
              <DialogTitle className="text-xl font-bold">إضافة مهارة جديدة</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4 text-right">
              <div className="space-y-1">
                <Label className="font-semibold">اسم المهارة</Label>
                <Input
                  placeholder="مثال: React, Python, Cybersecurity"
                  className="text-right font-medium"
                  value={form.skillName}
                  onChange={(e) => setForm({ ...form, skillName: e.target.value })}
                />
              </div>
              <div className="space-y-1">
                <Label className="font-semibold">مستوى الإتقان</Label>
                <Select value={form.level} onValueChange={(v) => setForm({ ...form, level: v })}>
                  <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BEGINNER">مبتدئ (Beginner)</SelectItem>
                    <SelectItem value="INTERMEDIATE">متوسط (Intermediate)</SelectItem>
                    <SelectItem value="ADVANCED">متقدم (Advanced)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleAdd} disabled={saving || !form.skillName} className="w-full font-bold shadow-lg shadow-primary/20">
                {saving ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "إضافة المهارة"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </PageHeader>

      {skills.length === 0 ? (
        <Card className="border-border/50 bg-card/50">
          <CardContent className="py-12 text-center text-muted-foreground font-semibold">
            لم تقم بإضافة أي مهارات بعد. أضف مهاراتك الأولى ليتم اكتشافك من قبل النادي والفرق البرمجية!
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6 text-right">
          {Object.entries(grouped).map(([category, categorySkills], ci) => (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: ci * 0.1 }}
            >
              <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
                {category === "Frontend" ? "تطوير الواجهات الأمامية (Frontend)" :
                 category === "Backend" ? "تطوير الأنظمة الخلفية (Backend)" :
                 category === "Database" ? "قواعد البيانات (Database)" :
                 category === "Mobile" ? "تطوير تطبيقات الهاتف (Mobile)" :
                 category === "DevOps" ? "العمليات السحابية (DevOps)" : category}
              </h3>
              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence>
                  {categorySkills.map((s, i) => (
                    <motion.div
                      key={s.id}
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.9 }}
                      transition={{ delay: i * 0.05 }}
                    >
                      <Card className="group border-border/50 bg-card/50 transition-all duration-300 hover:shadow-md hover:border-primary/25">
                        <CardContent className="flex items-center justify-between p-4">
                          <div className="text-right">
                            <p className="font-bold text-sm">{s.skill.name}</p>
                            <span className={cn("mt-1.5 inline-block rounded px-2 py-0.5 text-[10px]", skillLevelColor(s.level))}>
                              {skillLevelLabel(s.level)}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="opacity-0 group-hover:opacity-100 transition-opacity"
                            onClick={() => handleDelete(s.skill.id)}
                            title="حذف المهارة"
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
