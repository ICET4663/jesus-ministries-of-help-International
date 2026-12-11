import { Download, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { formatDateTime } from "@/lib/utils";
import { deleteSubscriber } from "../../actions";

export const metadata: Metadata = { title: "Subscribers" };

export default async function SubscribersPage() {
  await requireStaff("admin");
  const supabase = await serverClient();
  const { data } = await supabase.from("newsletter_subscribers").select("*").order("created_at", { ascending: false }).limit(2000);
  const rows = (data ?? []) as { id: string; email: string; created_at: string }[];
  return (
    <>
      <AdminHeader
        title="Newsletter Subscribers"
        description={`${rows.length} people have subscribed to updates.`}
        actions={
          rows.length > 0 ? (
            <a href="/admin/export/subscribers" download className="btn-outline">
              <Download className="size-5" aria-hidden /> Download list (CSV)
            </a>
          ) : undefined
        }
      />
      {rows.length === 0 ? (
        <Panel className="p-10 text-center text-lg text-ink-500">No subscribers yet.</Panel>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full text-left text-base">
            <thead className="border-b border-wine-900/10 text-sm text-ink-500">
              <tr>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Subscribed</th>
                <th className="px-4 py-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wine-900/5">
              {rows.map((r) => (
                <tr key={r.id}>
                  <td className="px-4 py-3">{r.email}</td>
                  <td className="px-4 py-3 text-sm text-ink-500">{formatDateTime(r.created_at)}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteSubscriber.bind(null, r.id)}>
                      <ConfirmButton message={`Remove ${r.email}?`} className="text-wine-700 hover:bg-wine-100">
                        <Trash2 className="size-4" aria-hidden /> Remove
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
