"use client";

import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Bot, Send, Loader2, User } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";

interface Message {
  role: "user" | "assistant";
  content: string;
  sources?: { type: string; text: string }[];
}

const suggestions = [
  { en: "Who are the best React developers in the club?", ar: "من هم أفضل مطوري React في النادي؟" },
  { en: "Show me all AI projects done in the club", ar: "أظهر لي جميع مشاريع الذكاء الاصطناعي في النادي" },
  { en: "What workshops were done about cybersecurity?", ar: "ما هي ورش العمل التي أقيمت حول الأمن السيبراني؟" },
];

export default function AssistantPage() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "assistant",
      content: "مرحباً بك! أنا المساعد الذكي لنادي تكنولوجيا المعلومات. يمكنني الإجابة عن استفساراتك حول الأعضاء، المهارات، المشاريع، وورش العمل التدريبية بناءً على البيانات الحقيقية للنادي. كيف يمكنني مساعدتك اليوم؟",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (question?: string) => {
    const q = question || input;
    if (!q.trim()) return;

    setMessages((prev) => [...prev, { role: "user", content: q }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      const data = await res.json();
      if (data.success) {
        setMessages((prev) => [
          ...prev,
          {
            role: "assistant",
            content: data.data.answer,
            sources: data.data.sources,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "عذراً، واجهت مشكلة في الاتصال بالخادم. يرجى المحاولة مرة أخرى." },
      ]);
    }
    setLoading(false);
  };

  return (
    <div className="flex h-[calc(100vh-8rem)] flex-col font-sans">
      <PageHeader
        title="المساعد الذكي (AI)"
        description="مساعد مدعوم بنظام التوليد المعزز بالاسترجاع (RAG) يبحث دلالياً في مهارات ومشاريع وفعاليات النادي"
      />

      <Card className="flex flex-1 flex-col overflow-hidden border-border/50 bg-card/50">
        <CardContent className="flex flex-1 flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              <AnimatePresence>
                {messages.map((msg, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex gap-3 ${msg.role === "user" ? "justify-start flex-row-reverse" : "justify-start"}`}
                  >
                    {msg.role === "assistant" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary shadow-md">
                        <Bot className="h-4 w-4 text-primary-foreground" />
                      </div>
                    )}
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 text-right shadow-sm ${
                        msg.role === "user"
                          ? "bg-primary text-primary-foreground font-semibold"
                          : "bg-muted font-medium leading-relaxed"
                      }`}
                    >
                      <p className="whitespace-pre-wrap text-sm">{msg.content}</p>
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="mt-2.5 flex flex-wrap gap-1 justify-start">
                          {msg.sources.map((s, j) => (
                            <Badge key={j} variant="outline" className="text-[9px] font-bold">
                              {s.type === "skill" ? "المهارات" : s.type === "bio" ? "نبذة" : s.type === "project" ? "المشاريع" : s.type}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary shadow-sm">
                        <User className="h-4 w-4" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              {loading && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 justify-start">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary shadow-md">
                    <Bot className="h-4 w-4 text-primary-foreground" />
                  </div>
                  <div className="rounded-2xl bg-muted px-4 py-3 flex items-center justify-center">
                    <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                  </div>
                </motion.div>
              )}
              <div ref={scrollRef} />
            </div>
          </ScrollArea>

          {messages.length <= 1 && (
            <div className="flex flex-wrap gap-2 border-t border-border/50 p-4 justify-start">
              {suggestions.map((s) => (
                <button
                  key={s.en}
                  onClick={() => handleSend(s.en)}
                  className="rounded-full border border-border/50 bg-card/60 px-4.5 py-1.5 text-xs font-semibold transition-all hover:border-primary hover:bg-primary/5 hover:scale-105"
                >
                  {s.ar}
                </button>
              ))}
            </div>
          )}

          <div className="flex gap-2 border-t border-border/50 p-4">
            <Input
              placeholder="اسأل عن المطورين، المهارات البرمجية، المشاريع، ورش العمل..."
              className="text-right"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSend()}
              disabled={loading}
            />
            <Button onClick={() => handleSend()} disabled={loading || !input.trim()} className="shadow-lg shadow-primary/20">
              <Send className="h-4 w-4 -scale-x-100" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
