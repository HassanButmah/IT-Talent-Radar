"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Radar, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function RegisterPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    email: "",
    password: "",
    fullName: "",
    studentId: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشلت عملية التسجيل");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-primary/5 p-4 font-sans">
      <div className="absolute inset-0 grid-pattern opacity-50" />
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative w-full max-w-md"
      >
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20">
            <Radar className="h-7 w-7 text-primary-foreground" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">انضم إلى رادار مواهب IT</h1>
          <p className="text-muted-foreground font-medium mt-1">أنشئ ملفك التقني لمشاركة مهاراتك ومشاريعك</p>
        </div>

        <Card className="border-border/50 shadow-xl glass-morphic">
          <CardHeader className="text-right">
            <CardTitle className="text-xl font-bold">إنشاء حساب جديد</CardTitle>
            <CardDescription className="font-semibold text-xs text-muted-foreground">انضم إلى مجتمع نادي تكنولوجيا المعلومات بجامعة الخليل</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="rounded-md bg-destructive/10 p-3 text-sm text-destructive font-semibold text-right">{error}</div>
              )}
              <div className="space-y-2 text-right">
                <Label htmlFor="fullName" className="font-semibold">الاسم الكامل</Label>
                <Input
                  id="fullName"
                  value={form.fullName}
                  className="text-right font-medium"
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2 text-right">
                <Label htmlFor="studentId" className="font-semibold">الرقم الجامعي</Label>
                <Input
                  id="studentId"
                  placeholder="HU-2026-001"
                  className="text-right font-medium"
                  value={form.studentId}
                  onChange={(e) => setForm({ ...form, studentId: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2 text-right">
                <Label htmlFor="email" className="font-semibold">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="name@hebron.edu"
                  className="text-right font-medium"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2 text-right">
                <Label htmlFor="password" className="font-semibold">كلمة المرور</Label>
                <Input
                  id="password"
                  type="password"
                  minLength={8}
                  className="text-right font-medium"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform font-bold" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "إنشاء حساب جديد"}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground font-semibold">
              لديك حساب بالفعل؟{" "}
              <Link href="/login" className="text-primary hover:underline font-bold">
                سجل الدخول هنا
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
