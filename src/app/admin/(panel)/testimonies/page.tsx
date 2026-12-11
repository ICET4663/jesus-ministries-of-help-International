import { Check, Star, StarOff, Trash2, X } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { AdminHeader, Badge, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { cn, formatDateTime } from "@/lib/utils";
import { moderateTestimony } from "../../actions";

export const metadata: Metadata = { title: "Testimonies" };

const TABS = [
  { key: "pending", label: "Awaiting approval" },
  { key: "approved", label: "Published" },
  { key: "rejected", label: "Not published" },
] as const;

type Row = {
  id: string;
  name: string | null;
  title: string;
  body: string;
  image_path: string | null;
  image_url: string | null;
  status: string;
  featured: boolean;
  created_at: string;
};

export default async function TestimoniesAdminPage({ searchParams }: PageProps<"/admin/testimonies">) {
  await requireStaff();
  const sp = await searchParams;
  const status = TABS.some((t) => t.key === sp.status) ? (sp.status as string) : "pending";

  const supabase = await serverClient();
  const [{ data }, ...counts] = await Promise.all([
    supabase.from("testimonies").select("*").eq("status", status).order("created_at", { ascending: false }).limit(200),
    ...TABS.map((t) => supabase.from("testimonies").select("id", { count: "exact", head: true }).eq("status", t.key)),
  ]);
  const rows = (data ?? []) as Row[];

  // Private photos are shown to staff through short-lived signed links.
  const signed = new Map<string, string>();
  const paths = rows.filter((r) => r.image_path && !r.image_url).map((r) => r.image_path!);
  if (paths.length) {
    const { data: urls } = await supabase.storage.from("submissions").createSignedUrls(paths, 3600);
    for (const u of urls ?? []) if (u.path && u.signedUrl) signed.set(u.path, u.signedUrl);
  }

  return (
    <>
      <AdminHeader title="Testimonies" description="Review testimonies before they appear on the website." />
      <nav aria-label="Testimony status" className="mb-6 flex flex-wrap gap-2">
        {TABS.map((t, i) => (
          <Link
            key={t.key}
            href={`/admin/testimonies?status=${t.key}`}
            aria-current={status === t.key ? "page" : undefined}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full border px-5 text-base font-semibold",
              status === t.key ? "border-wine-800 bg-wine-800 text-cream-50" : "border-wine-700/25 bg-white text-wine-800 hover:bg-wine-100",
            )}
          >
            {t.label}
            <span className="rounded-full bg-black/10 px-2 text-sm">{counts[i].count ?? 0}</span>
          </Link>
        ))}
      </nav>

      {rows.length === 0 ? (
        <Panel className="p-10 text-center text-lg text-ink-500">No testimonies here.</Panel>
      ) : (
        <ul className="space-y-5">
          {rows.map((t) => {
            const img = t.image_url ?? (t.image_path ? signed.get(t.image_path) : undefined);
            return (
              <li key={t.id}>
                <Panel className="p-6">
                  <div className="flex flex-col gap-5 md:flex-row">
                    {img && (
                      <a href={img} target="_blank" rel="noopener noreferrer" className="shrink-0">
                        {/* eslint-disable-next-line @next/next/no-img-element -- signed private URL */}
                        <img src={img} alt="Attached photo" className="h-40 w-full rounded-lg object-cover md:w-56" />
                      </a>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="mb-2 flex flex-wrap items-center gap-2">
                        <h2 className="text-xl font-semibold">{t.title}</h2>
                        {t.featured && <Badge tone="gold">Featured</Badge>}
                      </div>
                      <p className="mb-3 text-sm text-ink-500">
                        {t.name || "Anonymous"} · {formatDateTime(t.created_at)}
                      </p>
                      <p className="text-base whitespace-pre-line text-ink-700">{t.body}</p>
                    </div>
                  </div>
                  <div className="mt-5 flex flex-wrap gap-2 border-t border-wine-900/10 pt-4">
                    {t.status !== "approved" && (
                      <form action={moderateTestimony.bind(null, t.id, "approve")}>
                        <ConfirmButton confirm={false} className="bg-emerald-700 px-4 text-white hover:bg-emerald-800">
                          <Check className="size-4" aria-hidden /> Approve &amp; publish
                        </ConfirmButton>
                      </form>
                    )}
                    {t.status === "approved" && (
                      <form action={moderateTestimony.bind(null, t.id, t.featured ? "unfeature" : "feature")}>
                        <ConfirmButton confirm={false} className="border border-gold-600/50 px-4 text-gold-700 hover:bg-gold-100">
                          {t.featured ? <StarOff className="size-4" aria-hidden /> : <Star className="size-4" aria-hidden />}
                          {t.featured ? "Remove from featured" : "Feature"}
                        </ConfirmButton>
                      </form>
                    )}
                    {t.status !== "rejected" && (
                      <form action={moderateTestimony.bind(null, t.id, "reject")}>
                        <ConfirmButton
                          confirm={t.status === "approved"}
                          message="Remove this testimony from the website?"
                          className="border border-ink-500/30 px-4 text-ink-700 hover:bg-cream-200"
                        >
                          <X className="size-4" aria-hidden /> {t.status === "approved" ? "Unpublish" : "Don't publish"}
                        </ConfirmButton>
                      </form>
                    )}
                    <form action={moderateTestimony.bind(null, t.id, "delete")} className="ml-auto">
                      <ConfirmButton message="Delete this testimony permanently?" className="text-wine-700 hover:bg-wine-100">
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
