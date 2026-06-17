"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Calendar, MapPin, Users, Loader2 } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { formatDate } from "@/lib/utils";

interface Event {
  id: string;
  title: string;
  description: string;
  type: string;
  status: string;
  location: string | null;
  startDate: string;
  endDate: string;
  maxParticipants: number | null;
  _count: { registrations: number };
}

export default function EventsPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState<string | null>(null);

  const loadEvents = () => {
    fetch("/api/events")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setEvents(data.data);
        setLoading(false);
      });
  };

  useEffect(() => { loadEvents(); }, []);

  const handleRegister = async (eventId: string) => {
    setRegistering(eventId);
    await fetch(`/api/events/${eventId}/register`, { method: "POST" });
    loadEvents();
    setRegistering(null);
  };

  const typeColor: Record<string, string> = {
    WORKSHOP: "bg-blue-500/10 text-blue-600 font-bold border-blue-500/20",
    HACKATHON: "bg-purple-500/10 text-purple-600 font-bold border-purple-500/20",
    MEETING: "bg-green-500/10 text-green-600 font-bold border-green-500/20",
  };

  const statusLabel: Record<string, string> = {
    UPCOMING: "قادم",
    ONGOING: "مستمر",
    COMPLETED: "مكتمل",
    CANCELLED: "ملغى",
  };

  const typeLabel: Record<string, string> = {
    WORKSHOP: "ورشة عمل",
    HACKATHON: "هاكاثون",
    MEETING: "اجتماع",
  };

  const renderEvents = (filtered: Event[]) => (
    <div className="grid gap-4 md:grid-cols-2">
      {filtered.map((event, i) => (
        <motion.div
          key={event.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: i * 0.05 }}
        >
          <Card className="h-full border-border/50 bg-card/50 transition-all duration-300 hover:shadow-lg hover:-translate-y-1 hover:border-primary/20">
            <CardHeader className="text-right">
              <div className="flex items-center gap-2 justify-end mb-2">
                <Badge variant="outline" className="font-bold text-[10px]">{statusLabel[event.status] || event.status}</Badge>
                <Badge className={typeColor[event.type]}>{typeLabel[event.type] || event.type}</Badge>
              </div>
              <CardTitle className="text-xl font-bold">{event.title}</CardTitle>
              <CardDescription className="line-clamp-2 text-muted-foreground font-semibold mt-1 leading-relaxed">{event.description}</CardDescription>
            </CardHeader>
            <CardContent className="text-right">
              <div className="space-y-3 text-sm text-muted-foreground font-medium">
                <div className="flex items-center gap-2 justify-end">
                  <span>{formatDate(event.endDate)} — {formatDate(event.startDate)}</span>
                  <Calendar className="h-4 w-4" />
                </div>
                {event.location && (
                  <div className="flex items-center gap-2 justify-end">
                    <span>{event.location}</span>
                    <MapPin className="h-4 w-4" />
                  </div>
                )}
                <div className="flex items-center gap-2 justify-end">
                  <span>
                    {event._count.registrations} {event.maxParticipants ? `من أصل ${event.maxParticipants}` : ""} مسجل
                  </span>
                  <Users className="h-4 w-4" />
                </div>
              </div>
              {event.status === "UPCOMING" && (
                <Button
                  className="mt-6 w-full font-bold shadow-lg shadow-primary/20"
                  onClick={() => handleRegister(event.id)}
                  disabled={registering === event.id}
                >
                  {registering === event.id ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "تسجيل الحضور"}
                </Button>
              )}
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );

  if (loading) return <LoadingSpinner />;

  return (
    <div className="font-sans">
      <PageHeader title="الفعاليات" description="ورش العمل التدريبية، الهاكاثون، واجتماعات النادي القادمة" />

      <Tabs defaultValue="all" dir="rtl">
        <TabsList className="mb-6 bg-card/50 border border-border/50 shadow-sm p-1">
          <TabsTrigger value="all" className="font-bold">الكل</TabsTrigger>
          <TabsTrigger value="workshop" className="font-bold">ورش العمل</TabsTrigger>
          <TabsTrigger value="hackathon" className="font-bold">الهاكاثون</TabsTrigger>
          <TabsTrigger value="meeting" className="font-bold">الاجتماعات</TabsTrigger>
        </TabsList>
        <TabsContent value="all">{renderEvents(events)}</TabsContent>
        <TabsContent value="workshop">{renderEvents(events.filter((e) => e.type === "WORKSHOP"))}</TabsContent>
        <TabsContent value="hackathon">{renderEvents(events.filter((e) => e.type === "HACKATHON"))}</TabsContent>
        <TabsContent value="meeting">{renderEvents(events.filter((e) => e.type === "MEETING"))}</TabsContent>
      </Tabs>
    </div>
  );
}
