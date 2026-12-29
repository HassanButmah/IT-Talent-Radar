"use client";
import { useState } from "react";
import Link from "next/link";
import {
  Radar,
  ArrowLeft,
  Code2,
  Layers,
  CircuitBoard,
  Users,
  FolderOpen,
  ScanSearch,
} from "lucide-react";
import Mode from "@/components/Mode";

const fields = [
  {
    label: "تطوير الويب",
    icon: Code2,
    stack: "React · TypeScript",
    idea: "ابحث عن مطوّر واجهات لتصميم لوحة تحكم فريقك.",
  },
  {
    label: "تصميم التجربة",
    icon: Layers,
    stack: "Figma · UX",
    idea: "تعاون مع مصمّم يختبر رحلة المستخدم قبل البرمجة.",
  },
  {
    label: "تحليل البيانات",
    icon: CircuitBoard,
    stack: "Python · SQL",
    idea: "اعثر على زميل يحوّل بيانات مشروعك إلى رسوم تفاعلية.",
  },
];
export default function Home() {
  const [pick, setPick] = useState(0);
  const entry = fields[pick];
  return (
    <div className="radar-home">
      <header className="rnav">
        <div className="rwrap">
          <Link className="rlogo" href="/">
            <Radar size={36} />
            رادار المواهب
          </Link>
          <nav>
            <Mode />
            <Link href="/login">تسجيل الدخول</Link>
            <Link href="/register" className="rbtn">
              انضم للنادي
            </Link>
          </nav>
        </div>
      </header>
      <main>
        <section className="rhero">
          <div className="rwrap rgrid">
            <div className="rcopy">
              <p className="reyebrow">
                نادي تكنولوجيا المعلومات · جامعة الخليل
              </p>
              <h1>
                فكرتك تحتاج
                <br />
                <em>الفريق المناسب.</em>
              </h1>
              <p>
                اعرض مشاريعك ومهاراتك، وتعرّف على طلبة يكملون خبرتك لبناء مشروع
                التخرّج أو خوض الهاكاثون القادم.
              </p>
              <div className="ractions">
                <Link href="/register" className="rbtn">
                  أنشئ ملفك <ArrowLeft size={20} />
                </Link>
                <a href="#tools">كيف يعمل الرادار؟</a>
              </div>
            </div>
            <div
              className="scope-art"
              role="group"
              aria-label="استكشف أمثلة المهارات"
            >
              <div className="dial" aria-hidden="true">
                <div className="sweep" />
                <Radar size={52} />
              </div>
              {fields.map(({ icon: Icon, label }, i) => (
                <button
                  key={label}
                  className={"pin pin" + i}
                  aria-pressed={pick === i}
                  onClick={() => setPick(i)}
                >
                  <Icon size={20} />
                  {label}
                </button>
              ))}
              <div className="insight" aria-live="polite">
                <b dir="ltr">{entry.stack}</b>
                <p>{entry.idea}</p>
              </div>
            </div>
          </div>
        </section>
        <section id="tools" className="rwrap rtools">
          <h2>من ملفّك إلى فريقك</h2>
          <div>
            {(
              [
                [
                  FolderOpen,
                  "اعرض أعمالك",
                  "أضف صورة للمشروع ورابط الكود والتقنيات التي استخدمتها.",
                  "/projects",
                ],
                [
                  ScanSearch,
                  "ابحث بمهارة",
                  "اختر المهارة ومستوى الخبرة لتجد أعضاء النادي المناسبين.",
                  "/club/talent-search",
                ],
                [
                  Users,
                  "كوّن فريقك",
                  "حدّد الأدوار المطلوبة واستعرض ترشيحات لكل دور.",
                  "/club/team-builder",
                ],
              ] as const
            ).map(([Icon, title, desc, href]) => (
              <Link href={String(href)} key={String(href)}>
                <Icon size={28} />
                <h3>{String(title)}</h3>
                <p>{String(desc)}</p>
                <ArrowLeft size={20} />
              </Link>
            ))}
          </div>
        </section>
      </main>
      <footer className="rwrap">جامعة الخليل · نادي تكنولوجيا المعلومات</footer>
    </div>
  );
}
