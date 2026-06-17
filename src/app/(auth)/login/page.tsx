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

export default function LoginPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ email: "", password: "" });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);
      router.push("/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "فشل تسجيل الدخول");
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
          <motion.div
            animate={{ rotate: [0, 360] }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/20"
          >
            <Radar className="h-7 w-7 text-primary-foreground" />
          </motion.div>
          <h1 className="text-2xl font-extrabold tracking-tight">أهلاً بك مجدداً</h1>
          <p className="text-muted-foreground font-medium mt-1">سجل دخولك لرادار مواهب IT</p>
        </div>

        <Card className="border-border/50 shadow-xl glass-morphic">
          <CardHeader className="text-right">
            <CardTitle className="text-xl font-bold">تسجيل الدخول</CardTitle>
            <CardDescription className="font-semibold text-xs text-muted-foreground">أدخل البريد الإلكتروني وكلمة المرور للمتابعة</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="rounded-md bg-destructive/10 p-3 text-sm text-destructive font-semibold text-right"
                >
                  {error === "Invalid credentials" ? "بيانات الدخول غير صحيحة" : error}
                </motion.div>
              )}
              <div className="space-y-2 text-right">
                <Label htmlFor="email" className="font-semibold">البريد الإلكتروني</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="student@hebron.edu"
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
                  className="text-right font-medium"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
              </div>
              <Button type="submit" className="w-full shadow-lg shadow-primary/20 hover:scale-[1.02] transition-transform font-bold" disabled={loading}>
                {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "دخول"}
              </Button>
            </form>
            <p className="mt-6 text-center text-sm text-muted-foreground font-semibold">
              ليس لديك حساب؟{" "}
              <Link href="/register" className="text-primary hover:underline font-bold">
                سجل الآن كعضو جديد
              </Link>
            </p>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
