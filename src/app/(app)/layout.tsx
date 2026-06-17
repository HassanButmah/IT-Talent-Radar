import { redirect } from "next/navigation";
import { getAuthUserWithProfile } from "@/lib/auth";
import { AppShell } from "@/components/layout/app-shell";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const auth = await getAuthUserWithProfile();
  if (!auth) redirect("/login");

  return (
    <AppShell
      user={{
        email: auth.email,
        role: auth.role,
        profile: auth.user.profile
          ? {
              fullName: auth.user.profile.fullName,
              profileImage: auth.user.profile.profileImage,
            }
          : null,
      }}
    >
      {children}
    </AppShell>
  );
}
