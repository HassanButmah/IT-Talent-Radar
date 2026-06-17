"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Users, Loader2, Sparkles } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/utils";

interface Requirement {
  role: string;
  skill: string;
  level: string;
}

interface Suggestion {
  role: string;
  profileId: string;
  fullName: string;
  studentId: string;
  profileImage: string | null;
  matchingSkills: { name: string; level: string }[];
  score: number;
}

export default function TeamBuilderPage() {
  const [requirements, setRequirements] = useState<Requirement[]>([
    { role: "Frontend Developer", skill: "React", level: "INTERMEDIATE" },
    { role: "Backend Developer", skill: "Node.js", level: "INTERMEDIATE" },
    { role: "AI Engineer", skill: "Python", level: "BEGINNER" },
  ]);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [coverage, setCoverage] = useState(0);
  const [missingRoles, setMissingRoles] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  const addRequirement = () => {
    setRequirements([...requirements, { role: "", skill: "", level: "BEGINNER" }]);
  };

  const removeRequirement = (index: number) => {
    setRequirements(requirements.filter((_, i) => i !== index));
  };

  const updateRequirement = (index: number, field: keyof Requirement, value: string) => {
    const updated = [...requirements];
    updated[index] = { ...updated[index], [field]: value };
    setRequirements(updated);
  };

  const handleBuild = async () => {
    setLoading(true);
    const res = await fetch("/api/team-builder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        requirements: requirements.map((r) => ({
          ...r,
          level: r.level || undefined,
        })),
      }),
    });
    const data = await res.json();
    if (data.success) {
      setSuggestions(data.data.suggestions);
      setCoverage(data.data.coverage);
      setMissingRoles(data.data.missingRoles);
    }
    setLoading(false);
  };

  return (
    <div className="font-sans">
      <PageHeader
        title="بناء الفرق"
        description="اقتراح فرق برمجية تلقائياً من أعضاء النادي بناءً على المهارات والأدوار المطلوبة"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="border-border/50 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between text-right">
            <CardTitle className="text-xl font-bold">متطلبات الفريق</CardTitle>
            <Button variant="outline" size="sm" onClick={addRequirement} className="shadow-sm">
              <Plus className="ml-1 h-3 w-3" /> إضافة دور
            </Button>
          </CardHeader>
          <CardContent className="space-y-4">
            {requirements.map((req, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex gap-2 items-end"
              >
                <Button variant="ghost" size="icon" onClick={() => removeRequirement(i)} title="حذف">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
                <div className="w-32 space-y-2 text-right">
                  <Label className="font-semibold">المستوى</Label>
                  <Select value={req.level} onValueChange={(v) => updateRequirement(i, "level", v)}>
                    <SelectTrigger className="text-right"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="BEGINNER">مبتدئ</SelectItem>
                      <SelectItem value="INTERMEDIATE">متوسط</SelectItem>
                      <SelectItem value="ADVANCED">متقدم</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1 space-y-2 text-right">
                  <Label className="font-semibold">المهارة</Label>
                  <Input
                    placeholder="مثال: React"
                    className="text-right font-medium"
                    value={req.skill}
                    onChange={(e) => updateRequirement(i, "skill", e.target.value)}
                  />
                </div>
                <div className="flex-1 space-y-2 text-right">
                  <Label className="font-semibold">الدور (Role)</Label>
                  <Input
                    placeholder="مطور واجهات"
                    className="text-right font-medium"
                    value={req.role}
                    onChange={(e) => updateRequirement(i, "role", e.target.value)}
                  />
                </div>
              </motion.div>
            ))}

            <Button onClick={handleBuild} disabled={loading} className="w-full font-bold shadow-lg shadow-primary/20">
              {loading ? <Loader2 className="ml-2 h-4 w-4 animate-spin" /> : <Sparkles className="ml-2 h-4 w-4" />}
              توليد الفريق المناسب
            </Button>
          </CardContent>
        </Card>

        <div className="space-y-4 text-right">
          {suggestions.length > 0 && (
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-6">
                <div className="mb-4 flex items-center justify-between">
                  <span className="text-sm font-extrabold text-primary">{Math.round(coverage)}%</span>
                  <span className="text-sm font-bold">نسبة تغطية المهارات</span>
                </div>
                <Progress value={coverage} className="mb-6" />
              </CardContent>
            </Card>
          )}

          <AnimatePresence>
            {suggestions.map((s, i) => (
              <motion.div
                key={s.profileId + s.role}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
              >
                <Card className="border-border/50 bg-card/50 transition-all hover:shadow-md hover:border-primary/20">
                  <CardContent className="flex items-center gap-4 p-4 text-right">
                    <div className="text-left w-16">
                      <div className="flex items-center justify-end gap-1">
                        <span className="text-xs font-bold text-muted-foreground">تطابق {Math.round(s.score * 100)}%</span>
                        <Users className="h-4 w-4 text-primary" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-start gap-2 flex-row-reverse">
                        <span className="font-bold">{s.fullName}</span>
                        <Badge className="font-bold text-[10px]">{s.role}</Badge>
                      </div>
                      <p className="text-xs text-muted-foreground font-semibold mt-1">{s.studentId}</p>
                      <div className="mt-2 flex flex-wrap gap-1 justify-start flex-row-reverse">
                        {s.matchingSkills.map((sk) => (
                          <Badge key={sk.name} variant="outline" className="text-[10px] font-bold">
                            {sk.name} ({sk.level === "BEGINNER" ? "مبتدئ" : sk.level === "INTERMEDIATE" ? "متوسط" : "متقدم"})
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={s.profileImage || undefined} />
                      <AvatarFallback className="font-bold">{getInitials(s.fullName)}</AvatarFallback>
                    </Avatar>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </AnimatePresence>

          {missingRoles.length > 0 && (
            <Card className="border-destructive/50 bg-destructive/5">
              <CardContent className="p-4">
                <p className="text-sm font-bold text-destructive mb-1">أدوار لم يتم تغطيتها في النادي:</p>
                <p className="text-sm text-destructive/80 font-semibold">{missingRoles.join("، ")}</p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
