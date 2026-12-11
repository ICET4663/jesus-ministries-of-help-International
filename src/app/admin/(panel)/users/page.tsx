import type { Metadata } from "next";
import { AdminHeader, Badge, Notice, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireStaff, ROLE_LABELS } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import type { AppRole } from "@/lib/types";
import { formatDateTime } from "@/lib/utils";
import { setUserRole } from "../../actions";
import { InviteForm } from "./staff-forms";

export const metadata: Metadata = { title: "Staff Accounts" };

const ROLE_HELP: Record<AppRole, string> = {
  editor: "Events, sermons, gallery, announcements, testimonies, ministries and leadership.",
  admin: "Everything an editor can do, plus prayer requests, messages, subscribers and church information.",
  super_admin: "Full access, including managing staff accounts and roles.",
};

type Profile = { id: string; email: string | null; full_name: string | null; role: AppRole | null; created_at: string };

export default async function UsersPage() {
  const me = await requireStaff("super_admin");
  const supabase = await serverClient();
  const { data } = await supabase.from("profiles").select("*").order("created_at");
  const people = (data ?? []) as Profile[];
  const canInvite = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);

  return (
    <>
      <AdminHeader title="Staff Accounts" description="Who can sign in to this dashboard, and what they can do." />

      <Panel className="mb-8 p-6">
        <h2 className="mb-4 text-2xl font-semibold">Invite a staff member</h2>
        {!canInvite && (
          <Notice>
            To invite from here, add <code>SUPABASE_SERVICE_ROLE_KEY</code> to the hosting environment. Otherwise, invite
            people from the Supabase dashboard (Authentication → Users → Invite) and then give them a role below.
          </Notice>
        )}
        <InviteForm enabled={canInvite} />
      </Panel>

      <Panel className="mb-8 p-6">
        <h2 className="mb-3 text-xl font-semibold">Roles</h2>
        <dl className="grid gap-3 md:grid-cols-3">
          {(Object.keys(ROLE_HELP) as AppRole[]).map((r) => (
            <div key={r} className="rounded-xl bg-cream-100 p-4">
              <dt className="font-semibold text-wine-900">{ROLE_LABELS[r]}</dt>
              <dd className="text-sm text-ink-700">{ROLE_HELP[r]}</dd>
            </div>
          ))}
        </dl>
      </Panel>

      <Panel className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-base">
          <thead className="border-b border-wine-900/10 text-sm text-ink-500">
            <tr>
              <th className="px-4 py-3">Person</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Access</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-wine-900/5">
            {people.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3">
                  <span className="block font-semibold">{p.full_name || "—"}</span>
                  <span className="text-sm text-ink-500">{p.email}</span>
                </td>
                <td className="px-4 py-3 text-sm text-ink-500">{formatDateTime(p.created_at)}</td>
                <td className="px-4 py-3">
                  {p.id === me.id ? (
                    <Badge tone="gold">{ROLE_LABELS[me.role]} (you)</Badge>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {(["editor", "admin", "super_admin", "none"] as const).map((r) => {
                        const current = (p.role ?? "none") === r;
                        return (
                          <form key={r} action={setUserRole.bind(null, p.id, r)}>
                            <ConfirmButton
                              confirm={r === "super_admin" || r === "none"}
                              message={r === "none" ? "Remove this person's dashboard access?" : "Give this person full Super Admin access?"}
                              className={current ? "bg-wine-800 text-cream-50" : "border border-wine-700/25 text-wine-800 hover:bg-wine-100"}
                            >
                              {r === "none" ? "No access" : ROLE_LABELS[r]}
                            </ConfirmButton>
                          </form>
                        );
                      })}
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </Panel>
    </>
  );
}
