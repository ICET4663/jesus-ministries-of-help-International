import Link from "next/link";
import type { ReactNode } from "react";
import { Emblem } from "@/components/site/logo";

export function AuthShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <main className="bg-sanctuary flex min-h-dvh items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <Link href="/" className="mb-8 flex flex-col items-center gap-3 text-center">
          <Emblem className="size-16" />
          <span className="font-display text-xl font-semibold text-cream-50">House of Help</span>
          <span className="text-sm tracking-[0.25em] text-gold-400 uppercase">Staff Dashboard</span>
        </Link>
        <div className="rounded-2xl bg-cream-50 p-7 shadow-2xl sm:p-9">
          <h1 className="mb-6 text-center text-3xl font-bold">{title}</h1>
          {children}
        </div>
        <p className="mt-6 text-center">
          <Link href="/" className="text-base text-cream-100/80 hover:text-gold-300">
            ← Back to the website
          </Link>
        </p>
      </div>
    </main>
  );
}
