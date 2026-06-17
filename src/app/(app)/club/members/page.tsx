"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SkillBadge } from "@/components/shared/skill-badge";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { getInitials } from "@/lib/utils";

interface Member {
  id: string;
  fullName: string;
  studentId: string;
  bio: string;
  profileImage: string | null;
  skills: { skill: { name: string }; level: string }[];
  _count: { projects: number };
}

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const params = search ? `?search=${encodeURIComponent(search)}` : "";
    fetch(`/api/members${params}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setMembers(data.data);
        setLoading(false);
      });
  }, [search]);

  return (
    <div>
      <PageHeader title="Club Members" description="Browse all IT Club members and their skills" />

      <div className="relative mb-6 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search by name or student ID..."
          className="pl-10"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {members.map((member, i) => (
            <motion.div
              key={member.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
            >
              <Card className="h-full transition-all hover:shadow-md hover:-translate-y-0.5">
                <CardContent className="p-6">
                  <div className="flex items-center gap-3">
                    <Avatar>
                      <AvatarImage src={member.profileImage || undefined} />
                      <AvatarFallback>{getInitials(member.fullName)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <h3 className="font-semibold">{member.fullName}</h3>
                      <p className="text-xs text-muted-foreground">{member.studentId}</p>
                    </div>
                  </div>
                  {member.bio && (
                    <p className="mt-3 text-sm text-muted-foreground line-clamp-2">{member.bio}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-1">
                    {member.skills.slice(0, 4).map((s) => (
                      <SkillBadge key={s.skill.name} name={s.skill.name} level={s.level} />
                    ))}
                    {member.skills.length > 4 && (
                      <span className="text-xs text-muted-foreground">+{member.skills.length - 4} more</span>
                    )}
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">{member._count.projects} projects</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
