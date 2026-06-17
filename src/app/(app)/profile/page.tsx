"use client";

import { useEffect, useState, useRef } from "react";
import { motion } from "framer-motion";
import { Camera, Github, Linkedin, Globe, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SkillBadge } from "@/components/shared/skill-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { getInitials, formatDate } from "@/lib/utils";

export default function ProfilePage() {
  const [profile, setProfile] = useState<Record<string, unknown> | null>(null);
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    fullName: "",
    bio: "",
    githubUrl: "",
    linkedinUrl: "",
    portfolioUrl: "",
  });
  const fileRef = useRef<HTMLInputElement>(null);

  const loadProfile = () => {
    fetch("/api/profile")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setProfile(data.data);
          setForm({
            fullName: data.data.fullName,
            bio: data.data.bio || "",
            githubUrl: data.data.githubUrl || "",
            linkedinUrl: data.data.linkedinUrl || "",
            portfolioUrl: data.data.portfolioUrl || "",
          });
        }
        setLoading(false);
      });
  };

  useEffect(() => { loadProfile(); }, []);

  const handleSave = async () => {
    setSaving(true);
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (data.success) {
      setProfile(data.data);
      setEditing(false);
    }
    setSaving(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append("image", file);
    const res = await fetch("/api/profile/upload", { method: "POST", body: fd });
    const data = await res.json();
    if (data.success) loadProfile();
  };

  if (loading) return <LoadingSpinner />;

  const p = profile as {
    fullName: string;
    studentId: string;
    bio: string;
    profileImage: string | null;
    githubUrl: string | null;
    linkedinUrl: string | null;
    portfolioUrl: string | null;
    joinedClubDate: string;
    skills: { skill: { name: string }; level: string }[];
    projects: unknown[];
    certificates: unknown[];
  };

  return (
    <div className="font-sans">
      <PageHeader title="ملفي الشخصي" description="ملفك الشخصي التقني في نادي تكنولوجيا المعلومات">
        <Button onClick={() => editing ? handleSave() : setEditing(true)} disabled={saving} className="shadow-md">
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : editing ? "حفظ التغييرات" : "تعديل الملف الشخصي"}
        </Button>
      </PageHeader>

      <div className="grid gap-6 lg:grid-cols-3">
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-1">
          <Card className="border-border/50 bg-card/50">
            <CardContent className="flex flex-col items-center p-6">
              <div className="relative">
                <Avatar className="h-24 w-24">
                  <AvatarImage src={p.profileImage || undefined} />
                  <AvatarFallback className="text-2xl font-bold">{getInitials(p.fullName)}</AvatarFallback>
                </Avatar>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="absolute bottom-0 left-0 rounded-full bg-primary p-1.5 text-primary-foreground shadow-lg transition-transform hover:scale-110"
                  title="تغيير الصورة الشخصية"
                >
                  <Camera className="h-3 w-3" />
                </button>
                <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
              </div>
              <h2 className="mt-4 text-xl font-bold">{p.fullName}</h2>
              <p className="text-sm text-muted-foreground font-semibold">{p.studentId}</p>
              <p className="mt-1 text-xs text-muted-foreground font-semibold">
                انضم في {formatDate(p.joinedClubDate)}
              </p>
              <div className="mt-4 flex gap-2">
                {p.githubUrl && (
                  <a href={p.githubUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="icon"><Github className="h-4 w-4" /></Button>
                  </a>
                )}
                {p.linkedinUrl && (
                  <a href={p.linkedinUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="icon"><Linkedin className="h-4 w-4" /></Button>
                  </a>
                )}
                {p.portfolioUrl && (
                  <a href={p.portfolioUrl} target="_blank" rel="noopener noreferrer">
                    <Button variant="outline" size="icon"><Globe className="h-4 w-4" /></Button>
                  </a>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} className="lg:col-span-2 space-y-6">
          <Card className="border-border/50 bg-card/50">
            <CardHeader className="text-right">
              <CardTitle className="text-lg font-bold">نبذة عني</CardTitle>
            </CardHeader>
            <CardContent>
              {editing ? (
                <div className="space-y-4 text-right">
                  <div className="space-y-1">
                    <Label className="font-semibold">الاسم الكامل</Label>
                    <Input value={form.fullName} className="text-right" onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="font-semibold">السيرة الذاتية (Bio)</Label>
                    <Textarea value={form.bio} className="text-right" onChange={(e) => setForm({ ...form, bio: e.target.value })} rows={4} />
                  </div>
                  <div className="space-y-1">
                    <Label className="font-semibold">رابط GitHub</Label>
                    <Input value={form.githubUrl} className="text-right font-mono" placeholder="https://github.com/..." onChange={(e) => setForm({ ...form, githubUrl: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="font-semibold">رابط LinkedIn</Label>
                    <Input value={form.linkedinUrl} className="text-right font-mono" placeholder="https://linkedin.com/in/..." onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label className="font-semibold">رابط الموقع الشخصي (Portfolio)</Label>
                    <Input value={form.portfolioUrl} className="text-right font-mono" placeholder="https://..." onChange={(e) => setForm({ ...form, portfolioUrl: e.target.value })} />
                  </div>
                </div>
              ) : (
                <p className="text-muted-foreground text-right leading-relaxed font-semibold">{p.bio || "لم تقم بإضافة نبذة شخصية بعد."}</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/50 bg-card/50">
            <CardHeader className="text-right">
              <CardTitle className="text-lg font-bold">المهارات ({p.skills?.length || 0})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 justify-start">
                {p.skills?.map((s) => (
                  <SkillBadge key={s.skill.name} name={s.skill.name} level={s.level} />
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2">
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-extrabold text-primary">{p.projects?.length || 0}</p>
                <p className="text-sm text-muted-foreground font-bold mt-1">المشاريع</p>
              </CardContent>
            </Card>
            <Card className="border-border/50 bg-card/50">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-extrabold text-primary">{p.certificates?.length || 0}</p>
                <p className="text-sm text-muted-foreground font-bold mt-1">الشهادات</p>
              </CardContent>
            </Card>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
