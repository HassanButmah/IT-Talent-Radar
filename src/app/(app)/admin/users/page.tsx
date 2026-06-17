"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PageHeader } from "@/components/shared/page-header";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LoadingSpinner } from "@/components/shared/loading-spinner";
import { getInitials } from "@/lib/utils";

interface User {
  id: string;
  email: string;
  role: string;
  createdAt: string;
  profile: { fullName: string; studentId: string; profileImage: string | null } | null;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) setUsers(data.data);
        setLoading(false);
      });
  };

  useEffect(() => { loadUsers(); }, []);

  const handleRoleChange = async (userId: string, role: string) => {
    await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId, role }),
    });
    loadUsers();
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <PageHeader title="User Management" description="Manage user roles and accounts" />

      <div className="space-y-3">
        {users.map((user, i) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
          >
            <Card>
              <CardContent className="flex items-center gap-4 p-4">
                <Avatar>
                  <AvatarImage src={user.profile?.profileImage || undefined} />
                  <AvatarFallback>{getInitials(user.profile?.fullName || user.email)}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="font-medium">{user.profile?.fullName || "No profile"}</p>
                  <p className="text-sm text-muted-foreground">{user.email}</p>
                  {user.profile && (
                    <p className="text-xs text-muted-foreground">{user.profile.studentId}</p>
                  )}
                </div>
                <Badge variant={user.role === "ADMIN" ? "default" : "secondary"}>
                  {user.role}
                </Badge>
                <Select value={user.role} onValueChange={(v) => handleRoleChange(user.id, v)}>
                  <SelectTrigger className="w-32">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="STUDENT">Student</SelectItem>
                    <SelectItem value="ADMIN">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
