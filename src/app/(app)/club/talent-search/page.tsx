"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, Loader2, User } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SkillBadge } from "@/components/shared/skill-badge";
import { Badge } from "@/components/ui/badge";
import { getInitials } from "@/lib/utils";

interface TalentResult {
  profileId: string;
  fullName: string;
  studentId: string;
  bio: string;
  profileImage: string | null;
  skills: { name: string; level: string }[];
  score: number;
  matchSource: string[];
}

export default function TalentSearchPage() {
  const [query, setQuery] = useState("");
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState("");
  const [results, setResults] = useState<TalentResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async () => {
    setLoading(true);
    setSearched(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (skill) params.set("skill", skill);
    if (level && level !== "all") params.set("level", level);

    const res = await fetch(`/api/search/talent?${params}`);
    const data = await res.json();
    if (data.success) setResults(data.data);
    setLoading(false);
  };

  return (
    <div className="font-sans">
      <PageHeader
        title="البحث عن المواهب"
        description="نظام بحث ثنائي الطبقة: تصفية قواعد بيانات PostgreSQL + بحث دلالي ذكي باستخدام ChromaDB"
      />

      <Card className="mb-8 border-border/50 bg-card/50">
        <CardContent className="p-6">
          <div className="flex flex-col gap-4 lg:flex-row text-right">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder='جرب البحث عن: "طلاب يتقنون فلاتر" أو "مطور React + Node.js"'
                className="pr-10 text-right"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSearch()}
              />
            </div>
            <Input
              placeholder="تصفية حسب المهارة"
              className="lg:w-48 text-right"
              value={skill}
              onChange={(e) => setSkill(e.target.value)}
            />
            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger className="lg:w-40 text-right">
                <SelectValue placeholder="المستوى" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">كل المستويات</SelectItem>
                <SelectItem value="BEGINNER">مبتدئ (Beginner)</SelectItem>
                <SelectItem value="INTERMEDIATE">متوسط (Intermediate)</SelectItem>
                <SelectItem value="ADVANCED">متقدم (Advanced)</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={handleSearch} disabled={loading} className="font-bold shadow-lg shadow-primary/20">
              {loading ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : <Search className="ml-2 h-4 w-4" />}
              {!loading && "بحث"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </motion.div>
        ) : searched && results.length === 0 ? (
          <motion.div key="empty" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <Card className="border-border/50 bg-card/50"><CardContent className="py-12 text-center text-muted-foreground font-semibold">لم نجد أي طالباً مطابقاً لبحثك. جرب كلمات مفتاحية أو تقنيات أخرى.</CardContent></Card>
          </motion.div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {results.map((result, i) => (
              <motion.div
                key={result.profileId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <Card className="border-border/50 bg-card/50 transition-all duration-300 hover:shadow-md hover:border-primary/20">
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={result.profileImage || undefined} />
                        <AvatarFallback className="font-bold">{getInitials(result.fullName)}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 text-right">
                        <div className="flex items-center justify-between">
                          <div className="text-right">
                            <h3 className="font-bold text-base">{result.fullName}</h3>
                            <p className="text-xs text-muted-foreground font-semibold">{result.studentId}</p>
                          </div>
                          <Badge variant="secondary" className="font-extrabold text-xs">تطابق {Math.round(result.score * 100)}%</Badge>
                        </div>
                        {result.bio && (
                          <p className="mt-2 text-sm text-muted-foreground leading-relaxed line-clamp-2 font-medium">{result.bio}</p>
                        )}
                        <div className="mt-3 flex flex-wrap gap-1 justify-start">
                          {result.skills.slice(0, 6).map((s) => (
                            <SkillBadge key={s.name} name={s.name} level={s.level} />
                          ))}
                        </div>
                        <div className="mt-2 flex gap-1 justify-start">
                          {result.matchSource.map((src) => (
                            <Badge key={src} variant="outline" className="text-[9px] font-bold">
                              {src === "skill" ? "المهارات" : src === "bio" ? "نبذة" : src === "project" ? "المشاريع" : src}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </AnimatePresence>

      {!searched && (
        <div className="grid gap-4 md:grid-cols-3">
          {[
            { en: "students good at Flutter", ar: "طلاب يتقنون فلاتر (Flutter)" },
            { en: "who knows cybersecurity basics", ar: "من يعرف أساسيات الأمن السيبراني" },
            { en: "React + Node.js developers", ar: "مطورين React + Node.js" },
          ].map((item, i) => (
            <motion.button
              key={item.en}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => { setQuery(item.en); }}
              className="rounded-lg border border-border/50 bg-card/40 p-4 text-right text-sm transition-all duration-300 hover:border-primary/45 hover:shadow-md font-semibold flex items-center justify-between"
            >
              <div className="flex items-center gap-2">
                <User className="h-4 w-4 text-primary" />
                <span>{item.ar}</span>
              </div>
            </motion.button>
          ))}
        </div>
      )}
    </div>
  );
}
