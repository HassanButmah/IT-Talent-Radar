"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Sidebar } from "./sidebar";
import { Header } from "./header";

interface AppShellProps {
  children: React.ReactNode;
  user?: {
    email: string;
    role: string;
    profile?: { fullName: string; profileImage: string | null } | null;
  };
}

export function AppShell({ children, user }: AppShellProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar role={user?.role} />

      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: 280 }}
              onKeyDown={(e) => {
                if (e.key === "Escape") setMobileOpen(false);
              }}
              animate={{ x: 0 }}
              exit={{ x: 280 }}
              transition={{ type: "spring", damping: 25 }}
              onClick={(e) => {
                if ((e.target as Element).closest("a")) setMobileOpen(false);
              }}
              className="mobile-drawer fixed inset-y-0 right-0 z-50 w-64 overflow-y-auto border-l bg-card lg:hidden"
            >
              <button
                className="absolute left-2 top-3 h-10 w-10"
                aria-label="إغلاق القائمة"
                onClick={() => setMobileOpen(false)}
              >
                ✕
              </button>
              <Sidebar role={user?.role} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex min-w-0 flex-1 flex-col">
        <Header user={user} onMenuClick={() => setMobileOpen(true)} />
        <main className="flex-1 overflow-auto p-4 lg:p-6">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {children}
          </motion.div>
        </main>
      </div>
    </div>
  );
}
