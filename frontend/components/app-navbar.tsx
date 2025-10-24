'use client';

import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';

export function AppNavbar() {
  return (
    <header className="sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur">
      <div className="container flex h-14 items-center justify-between">
        <Link href="/dashboard" className="font-semibold">
          GripInvest
        </Link>
        <nav className="flex items-center gap-4 text-sm">
          <Link href="/dashboard" className="hover:underline">Dashboard</Link>
          <Link href="/products" className="hover:underline">Products</Link>
          <Link href="/portfolio" className="hover:underline">Portfolio</Link>
          <Link href="/logs" className="hover:underline">Logs</Link>
          <Link href="/profile" className="hover:underline">Profile</Link>
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
