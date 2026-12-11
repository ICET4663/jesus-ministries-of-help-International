import type { Metadata } from "next";
import { AdminHeader, Notice, Panel } from "@/components/admin/admin-ui";
import { requireStaff, ROLE_LABELS } from "@/lib/auth";
import { AccountForm } from "./account-form";

export const metadata: Metadata = { title: "My Account" };

export default async function AccountPage({ searchParams }: PageProps<"/admin/account">) {
  const staff = await requireStaff();
  const sp = await searchParams;
  return (
    <>
      <AdminHeader title="My Account" description={`${staff.email} · ${ROLE_LABELS[staff.role]}`} />
      {sp.welcome && <Notice>Welcome! Please choose a password so you can sign in next time.</Notice>}
      <Panel className="max-w-2xl p-6 sm:p-8">
        <AccountForm name={staff.name === staff.email ? "" : staff.name} />
      </Panel>
    </>
  );
}
