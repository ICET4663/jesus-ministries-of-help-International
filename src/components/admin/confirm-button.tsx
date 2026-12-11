"use client";

import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { cn } from "@/lib/utils";

/** Submit button that asks for confirmation first (e.g. before deleting). */
export function ConfirmButton({
  children,
  message = "Are you sure? This cannot be undone.",
  className,
  confirm = true,
}: {
  children: ReactNode;
  message?: string;
  className?: string;
  confirm?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      type="submit"
      disabled={pending}
      onClick={(e) => {
        if (confirm && !window.confirm(message)) e.preventDefault();
      }}
      className={cn("inline-flex min-h-10 items-center justify-center gap-1.5 rounded-lg px-3 text-sm font-semibold transition disabled:opacity-60", className)}
    >
      {pending && <Loader2 className="size-4 animate-spin" aria-hidden />}
      {children}
    </button>
  );
}
