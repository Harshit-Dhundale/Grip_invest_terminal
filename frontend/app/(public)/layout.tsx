import type React from "react"
import { AppNavbar } from "@/components/app-navbar";

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-background text-foreground">
      <AppNavbar />
      <main className="container py-6">{children}</main>
    </div>
  );
}
