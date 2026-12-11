import { Archive, Check, Mail, MailOpen, Phone, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Badge, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { cn, formatDateTime, telHref, whatsappHref } from "@/lib/utils";
import { deleteMessage, setMessageStatus } from "../../actions";

export const metadata: Metadata = { title: "Messages" };

const FILTERS = [
  { key: "inbox", label: "Inbox" },
  { key: "new", label: "New" },
  { key: "replied", label: "Replied" },
  { key: "archived", label: "Archived" },
] as const;

const TONE = { new: "gold", read: "grey", replied: "green", archived: "grey" } as const;

type Row = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  subject: string | null;
  message: string;
  status: keyof typeof TONE;
  created_at: string;
};

export default async function MessagesPage({ searchParams }: PageProps<"/admin/messages">) {
  await requireStaff("admin");
  const sp = await searchParams;
  const filter = FILTERS.some((f) => f.key === sp.filter) ? (sp.filter as string) : "inbox";

  const supabase = await serverClient();
  let q = supabase.from("contact_messages").select("*").order("created_at", { ascending: false }).limit(300);
  if (filter === "inbox") q = q.neq("status", "archived");
  else q = q.eq("status", filter);
  const { data } = await q;
  const rows = (data ?? []) as Row[];

  return (
    <>
      <AdminHeader title="Messages" description="Messages sent through the contact form." />
      <nav aria-label="Filter" className="mb-6 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <Link
            key={f.key}
            href={`/admin/messages?filter=${f.key}`}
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
        <Panel className="p-10 text-center text-lg text-ink-500">No messages here.</Panel>
      ) : (
        <ul className="space-y-5">
          {rows.map((m) => {
            const wa = m.phone ? whatsappHref(m.phone) : null;
            return (
              <li key={m.id}>
                <Panel className={cn("p-6", m.status === "new" && "border-gold-500/60")}>
                  <div className="mb-2 flex flex-wrap items-center gap-3">
                    <Badge tone={TONE[m.status]}>{m.status}</Badge>
                    <span className="text-lg font-semibold">{m.name}</span>
                    <span className="ml-auto text-sm text-ink-500">{formatDateTime(m.created_at)}</span>
                  </div>
                  {m.subject && <p className="mb-2 text-base font-semibold text-wine-800">{m.subject}</p>}
                  <p className="mb-4 text-base whitespace-pre-line text-ink-700">{m.message}</p>
                  <div className="flex flex-wrap items-center gap-2 border-t border-wine-900/10 pt-4">
                    {m.email && (
                      <a href={`mailto:${m.email}?subject=${encodeURIComponent(`Re: ${m.subject ?? "Your message to House of Help"}`)}`} className="btn-outline min-h-10 px-4 py-1.5 text-sm">
                        <Mail className="size-4" aria-hidden /> {m.email}
                      </a>
                    )}
                    {m.phone && (
                      <a href={telHref(m.phone)} className="btn-outline min-h-10 px-4 py-1.5 text-sm">
                        <Phone className="size-4" aria-hidden /> {m.phone}
                      </a>
                    )}
                    {wa && (
                      <a href={wa} target="_blank" rel="noopener noreferrer" className="btn-outline min-h-10 px-4 py-1.5 text-sm">
                        WhatsApp
                      </a>
                    )}
                    <span className="flex-1" />
                    {m.status === "new" && (
                      <form action={setMessageStatus.bind(null, m.id, "read")}>
                        <ConfirmButton confirm={false} className="text-ink-700 hover:bg-cream-200">
                          <MailOpen className="size-4" aria-hidden /> Mark read
                        </ConfirmButton>
                      </form>
                    )}
                    {m.status !== "replied" && (
                      <form action={setMessageStatus.bind(null, m.id, "replied")}>
                        <ConfirmButton confirm={false} className="text-emerald-800 hover:bg-emerald-50">
                          <Check className="size-4" aria-hidden /> Mark replied
                        </ConfirmButton>
                      </form>
                    )}
                    {m.status !== "archived" && (
                      <form action={setMessageStatus.bind(null, m.id, "archived")}>
                        <ConfirmButton confirm={false} className="text-ink-700 hover:bg-cream-200">
                          <Archive className="size-4" aria-hidden /> Archive
                        </ConfirmButton>
                      </form>
                    )}
                    <form action={deleteMessage.bind(null, m.id)}>
                      <ConfirmButton message="Delete this message permanently?" className="text-wine-700 hover:bg-wine-100">
                        <Trash2 className="size-4" aria-hidden /> Delete
                      </ConfirmButton>
                    </form>
                  </div>
                </Panel>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
