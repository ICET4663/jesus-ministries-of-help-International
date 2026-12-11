import { ArrowLeft, Download, Trash2 } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { formatDateRange, formatDateTime } from "@/lib/utils";
import { deleteRegistration } from "../../../../actions";

export default async function RegistrationsPage({ params }: PageProps<"/admin/[resource]/[id]/registrations">) {
  await requireStaff();
  const { resource, id } = await params;
  if (resource !== "events") notFound();

  const supabase = await serverClient();
  const [{ data: event }, { data: regs }] = await Promise.all([
    supabase.from("events").select("id,title,start_date,end_date").eq("id", id).maybeSingle(),
    supabase.from("event_registrations").select("*").eq("event_id", id).order("created_at", { ascending: false }),
  ]);
  if (!event) notFound();
  const rows = regs ?? [];
  const total = rows.reduce((n, r) => n + (r.attendees ?? 1), 0);

  return (
    <>
      <Link href="/admin/events" className="mb-4 inline-flex items-center gap-2 text-base font-semibold text-wine-700 hover:underline">
        <ArrowLeft className="size-4" aria-hidden /> Events
      </Link>
      <AdminHeader
        title="Registrations"
        description={`${event.title} · ${formatDateRange(event.start_date, event.end_date)} · ${rows.length} registrations, ${total} people`}
        actions={
          rows.length > 0 ? (
            <a href={`/admin/export/registrations?event=${id}`} download className="btn-outline">
              <Download className="size-5" aria-hidden /> Download spreadsheet (CSV)
            </a>
          ) : undefined
        }
      />
      {rows.length === 0 ? (
        <Panel className="p-10 text-center text-lg text-ink-500">No registrations yet.</Panel>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-base">
            <thead className="border-b border-wine-900/10 text-sm text-ink-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Phone</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">People</th>
                <th className="px-4 py-3">Notes</th>
                <th className="px-4 py-3">Registered</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wine-900/5">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3 font-semibold">{r.full_name}</td>
                  <td className="px-4 py-3">{r.phone ? <a href={`tel:${r.phone}`} className="text-wine-700 underline">{r.phone}</a> : "—"}</td>
                  <td className="px-4 py-3">{r.email ? <a href={`mailto:${r.email}`} className="text-wine-700 underline">{r.email}</a> : "—"}</td>
                  <td className="px-4 py-3">{r.attendees}</td>
                  <td className="max-w-xs px-4 py-3 text-sm">{r.notes ?? "—"}</td>
                  <td className="px-4 py-3 text-sm text-ink-500">{formatDateTime(r.created_at)}</td>
                  <td className="px-4 py-3">
                    <form action={deleteRegistration.bind(null, r.id)}>
                      <ConfirmButton message="Remove this registration?" className="text-wine-700 hover:bg-wine-100">
                        <Trash2 className="size-4" aria-hidden /> <span className="sr-only">Remove</span>
                      </ConfirmButton>
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Panel>
      )}
    </>
  );
}
