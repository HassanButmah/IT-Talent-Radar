import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import { ThemeProvider } from "@/components/providers/theme-provider";
import "./globals.css";

const cairo = Cairo({ subsets: ["arabic"], variable: "--font-cairo" });

export const metadata: Metadata = {
  title: "رادار مواهب تكنولوجيا المعلومات | نادي تكنولوجيا المعلومات بجامعة الخليل",
  description: "منصة لاكتشاف المواهب، وبناء بورتفوليو، ورسم خرائط المهارات لأعضاء نادي تكنولوجيا المعلومات في جامعة الخليل",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body className={`${cairo.variable} font-sans`}>
        <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
