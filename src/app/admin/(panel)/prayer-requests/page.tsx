import { Lock, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Badge, Notice, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { cn, formatDateTime } from "@/lib/utils";
import { deletePrayerRequest, updatePrayerRequest } from "../../actions";
import { PrayerItemForm } from "./prayer-item-form";

export const metadata: Metadata = { title: "Prayer Requests" };

const FILTERS = [
  { key: "open", label: "Open" },
  { key: "new", label: "New" },
  { key: "praying", label: "Praying" },
  { key: "answered", label: "Answered" },
  { key: "closed", label: "Closed" },
  { key: "all", label: "All" },
] as const;

const TONE = { new: "gold", praying: "wine", answered: "green", closed: "grey" } as const;

type Row = { id: string; name: string | null; contact: string | null; message: string; status: keyof typeof TONE; notes: string | null; created_at: string };

export default async function PrayerRequestsPage({ searchParams }: PageProps<"/admin/prayer-requests">) {
  await requireStaff("admin");
  const sp = await searchParams;
  const filter = FILTERS.some((f) => f.key === sp.filter) ? (sp.filter as string) : "open";

  const supabase = await serverClient();
  let q = supabase.from("prayer_requests").select("*").order("created_at", { ascending: false }).limit(300);
  if (filter === "open") q = q.in("status", ["new", "praying"]);
  else if (filter !== "all") q = q.eq("status", filter);
  const { data } = await q;
  const rows = (data ?? []) as Row[];

  return (
    <>
      <AdminHeader
        title="Prayer Requests"
        description={
          <span className="inline-flex items-center gap-2">
            <Lock className="size-4" aria-hidden /> Confidential. Visible only to Administrators and Super Admins.
          </span>
        }
      />
      {sp.deleted && <Notice tone="success">Prayer request deleted.</Notice>}
      <nav aria-label="Filter" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={`/admin/prayer-requests?filter=${f.key}`}
            aria-current={filter === f.key ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center rounded-full border px-5 text-base font-semibold",
              filter === f.key ? "border-wine-800 bg-wine-800 text-cream-50" : "border-wine-700/25 bg-white text-wine-800 hover:bg-wine-100",
            )}
          >
            {f.label}
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <Panel className="p-10 text-center text-lg text-ink-500">No prayer requests here.</Panel>
      ) : (
        <ul className="space-y-5">
          {rows.map((r) => (
            <li key={r.id}>
              <Panel className="p-6">
                <div className="mb-3 flex flex-wrap items-center gap-3">
                  <Badge tone={TONE[r.status]}>{r.status}</Badge>
                  <span className="text-base font-semibold">{r.name || "Anonymous"}</span>
                  {r.contact && <span className="text-base text-wine-700">{r.contact}</span>}
                  <span className="ml-auto text-sm text-ink-500">{formatDateTime(r.created_at)}</span>
                </div>
                <p className="mb-5 text-lg whitespace-pre-line text-ink-900">{r.message}</p>
                <div className="flex flex-col gap-3 border-t border-wine-900/10 pt-4 lg:flex-row lg:items-start">
                  <div className="flex-1">
                    <PrayerItemForm action={updatePrayerRequest.bind(null, r.id)} status={r.status} notes={r.notes} />
                  </div>
                  <form action={deletePrayerRequest.bind(null, r.id)}>
                    <ConfirmButton message="Delete this prayer request permanently?" className="text-wine-700 hover:bg-wine-100">
                      <Trash2 className="size-4" aria-hidden /> Delete
                    </ConfirmButton>
                  </form>
                </div>
              </Panel>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
