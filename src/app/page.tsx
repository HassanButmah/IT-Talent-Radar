"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import {
  Radar,
  Search,
  Users,
  FolderKanban,
  Bot,
  ArrowLeft,
  Sparkles,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

const features = [
  {
    icon: Search,
    title: "ذكاء المهارات",
    description: "بحث دلالي مدعوم بـ ChromaDB للعثور على الطلاب بناءً على المهارات والمشاريع والخبرات الفنية.",
  },
  {
    icon: Users,
    title: "اكتشاف المواهب",
    description: "تصفية وفرز المهارات، وبناء فرق الهاكاثون، وتعيين متحدثي الورش التدريبية بمرونة كاملة.",
  },
  {
    icon: FolderKanban,
    title: "معرض المشاريع",
    description: "استعراض مشاريع النادي البرمجية مع تفاصيل التقنيات المستخدمة، وأعضاء الفريق، وروابط المعاينة المباشرة.",
  },
  {
    icon: Bot,
    title: "المساعد الذكي (AI)",
    description: "مساعد توليد معزز بالاسترجاع (RAG) يجيب على الاستفسارات الفنية والتنظيمية باستخدام بيانات النادي.",
  },
];

const stats = [
  { value: "+٥٠٠", label: "مهارات مصنفة" },
  { value: "+١٠٠", label: "مشاريع مؤرشفة" },
  { value: "+٥٠", label: "أعضاء نشطين" },
  { value: "٢٤/٧", label: "متاح للبحث" },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <header className="sticky top-0 z-50 border-b bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4">
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary animate-pulse">
              <Radar className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="text-right">
              <p className="text-sm font-extrabold tracking-tight">رادار مواهب تكنولوجيا المعلومات</p>
              <p className="text-xs text-muted-foreground font-semibold">نادي تكنولوجيا المعلومات - جامعة الخليل</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="ghost" asChild>
              <Link href="/login">تسجيل الدخول</Link>
            </Button>
            <Button asChild className="shadow-lg shadow-primary/20 transition-all hover:shadow-xl hover:scale-105">
              <Link href="/register">الانضمام للنادي</Link>
            </Button>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden py-24 lg:py-32">
        <div className="absolute inset-0 grid-pattern" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/10 via-transparent to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border bg-card/80 px-4 py-1.5 text-sm font-semibold glass-morphic">
              <Sparkles className="h-4 w-4 text-primary animate-spin-slow" />
              <span>نظام إدارة وإحصائيات مواهب تكنولوجيا المعلومات</span>
            </div>
            <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight lg:text-6xl leading-tight">
              اكتشف المواهب.{" "}
              <span className="gradient-text">ابنِ الفرق.</span>{" "}
              تتبع النمو الفني.
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
              منصة رادار المواهب هي المحرك الذكي لنادي تكنولوجيا المعلومات بجامعة الخليل — بحث دلالي متقدم عن المهارات والمشاريع، بناء للفرق بذكاء، وتحليلات مدعومة بالذكاء الاصطناعي.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Button size="lg" asChild className="w-full sm:w-auto shadow-xl shadow-primary/20 hover:scale-105 transition-all">
                <Link href="/register" className="flex items-center gap-2">
                  <span>ابدأ رحلتك الآن</span>
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="w-full sm:w-auto hover:bg-muted/50 transition-all">
                <Link href="/login">دخول لوحة التحكم</Link>
              </Button>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
            className="mt-16 grid grid-cols-2 gap-4 md:grid-cols-4"
          >
            {stats.map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.4 + i * 0.1 }}
                className="rounded-xl border border-border/50 bg-card/40 p-5 backdrop-blur-md hover:border-primary/20 transition-all"
              >
                <p className="text-3xl font-extrabold text-primary">{stat.value}</p>
                <p className="text-sm font-semibold text-muted-foreground mt-1">{stat.label}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-extrabold">ميزات المنصة</h2>
          <p className="mt-2 text-muted-foreground font-semibold">
            كل ما يحتاجه نادي الحاسوب لإدارة القدرات البرمجية والنمو الجماعي
          </p>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {features.map((feature, i) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="h-full border-border/50 transition-all duration-300 hover:shadow-xl hover:-translate-y-1.5 hover:border-primary/20 bg-card/50">
                <CardContent className="p-6 text-right">
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="mb-2 text-lg font-bold">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed font-medium">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </section>

      <section className="border-t bg-muted/20 py-20 relative overflow-hidden">
        <div className="absolute inset-0 grid-pattern opacity-30" />
        <div className="relative mx-auto max-w-7xl px-4 text-center">
          <Shield className="mx-auto mb-4 h-12 w-12 text-primary animate-bounce-slow" />
          <h2 className="text-3xl font-extrabold">بُنيت خصيصاً لنادي تكنولوجيا المعلومات بجامعة الخليل</h2>
          <p className="mx-auto mt-4 max-w-2xl text-muted-foreground leading-relaxed font-semibold">
            حماية كاملة بترميز JWT، تحكم بالصلاحيات للمسؤولين، بحث ثنائي متطور لقواعد البيانات ومتجه الذكاء الاصطناعي (PostgreSQL + ChromaDB)، وواجهة متقنة بأفضل المعايير.
          </p>
          <Button className="mt-8 shadow-xl shadow-primary/20 hover:scale-105 transition-all" size="lg" asChild>
            <Link href="/register">انضم إلينا الآن</Link>
          </Button>
        </div>
      </section>

      <footer className="border-t py-8 text-center text-sm text-muted-foreground font-semibold">
        <p>رادار مواهب IT &copy; {new Date().getFullYear()} نادي تكنولوجيا المعلومات بجامعة الخليل</p>
      </footer>
    </div>
  );
}
