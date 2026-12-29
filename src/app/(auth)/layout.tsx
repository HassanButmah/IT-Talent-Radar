import Mode from "@/components/Mode";
import Link from "next/link";
export default function Auth({ children }: { children: React.ReactNode }) {
  return (
    <div className="radar-auth">
      <nav className="rwrap">
        <Link href="/">→ الرئيسية</Link>
        <Mode />
      </nav>
      {children}
    </div>
  );
}
