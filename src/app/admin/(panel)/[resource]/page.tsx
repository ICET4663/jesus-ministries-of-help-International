import { ExternalLink, Pencil, Plus, Trash2, Users } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader, Badge, Notice, Panel } from "@/components/admin/admin-ui";
import { ConfirmButton } from "@/components/admin/confirm-button";
import { GalleryUploader } from "@/components/admin/gallery-uploader";
import { getResource, type ColumnDef, type ResourceDef } from "@/lib/admin/resources";
import { requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { formatDate, formatDateTime, truncate } from "@/lib/utils";
import { deleteResource } from "../../actions";

function Cell({ col, row, res }: { col: ColumnDef; row: Record<string, unknown>; res: ResourceDef }) {
  const v = row[col.name];
  switch (col.kind) {
    case "image":
      return v ? (
        // eslint-disable-next-line @next/next/no-img-element -- small admin thumbnail
        <img src={String(v)} alt="" className="size-14 rounded-lg object-cover" loading="lazy" />
      ) : (
        <span className="block size-14 rounded-lg bg-wine-100" />
      );
    case "bool":
      return v ? <Badge tone="green">Yes</Badge> : <Badge>No</Badge>;
    case "date":
      if (!v) return <span className="text-ink-500">—</span>;
      return <span>{String(v).length > 10 ? formatDateTime(String(v)) : formatDate(String(v))}</span>;
    case "option": {
      const field = res.fields.find((f) => f.name === col.name);
      return <span>{field?.options?.[String(v)] ?? String(v ?? "")}</span>;
    }
    default:
      return <span>{truncate(v == null ? "" : String(v), 80) || <span className="text-ink-500">—</span>}</span>;
  }
}

export default async function ResourceListPage({ params, searchParams }: PageProps<"/admin/[resource]">) {
  await requireStaff();
  const { resource } = await params;
  const res = getResource(resource);
  if (!res) notFound();
  const sp = await searchParams;

  const supabase = await serverClient();
  const { data, error } = await supabase
    .from(res.table)
    .select("*")
    .order(res.orderBy.column, { ascending: res.orderBy.ascending, nullsFirst: false })
    .limit(500);
  const rows = (data ?? []) as Record<string, unknown>[];

  return (
    <>
      <AdminHeader
        title={res.plural}
        description={res.description}
        actions={
          <Link href={`/admin/${res.key}/new`} className="btn-wine">
            <Plus className="size-5" aria-hidden /> Add {res.singular.toLowerCase()}
          </Link>
        }
      />
      {sp.saved && <Notice tone="success">Saved. The website has been updated.</Notice>}
      {sp.deleted && <Notice tone="success">Deleted.</Notice>}
      {error && <Notice>Could not load {res.plural.toLowerCase()}. Please refresh the page.</Notice>}

      {res.key === "gallery" && <GalleryUploader />}

      {rows.length === 0 ? (
        <Panel className="p-10 text-center text-lg text-ink-500">
          Nothing here yet.{" "}
          <Link href={`/admin/${res.key}/new`} className="font-semibold text-wine-700 underline">
            Add the first {res.singular.toLowerCase()}
          </Link>
          .
        </Panel>
      ) : (
        <Panel className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-base">
            <thead className="border-b border-wine-900/10 text-sm text-ink-500">
              <tr>
                {res.columns.map((c) => (
                  <th key={c.name} scope="col" className="px-4 py-3 font-semibold">
                    {c.label || <span className="sr-only">Image</span>}
                  </th>
                ))}
                <th scope="col" className="px-4 py-3 text-right font-semibold">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-wine-900/5">
              {rows.map((row) => {
                const id = String(row.id);
                return (
                  <tr key={id} className="hover:bg-cream-100/60">
                    {res.columns.map((c) => (
                      <td key={c.name} className="px-4 py-3 align-middle">
                        {c.name === res.titleField ? (
                          <Link href={`/admin/${res.key}/${id}`} className="font-semibold text-wine-900 hover:underline">
                            <Cell col={c} row={row} res={res} />
                          </Link>
                        ) : (
                          <Cell col={c} row={row} res={res} />
                        )}
                      </td>
                    ))}
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {res.key === "events" && Boolean(row.registration_enabled) && (
                          <Link href={`/admin/events/${id}/registrations`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-ink-700 hover:bg-cream-200">
                            <Users className="size-4" aria-hidden /> RSVPs
                          </Link>
                        )}
                        {res.publicPath && Boolean(row.published) && (
                          <Link
                            href={res.publicPath(row)}
                            target="_blank"
                            className="inline-flex size-10 items-center justify-center rounded-lg text-ink-700 hover:bg-cream-200"
                            aria-label="View on website"
                          >
                            <ExternalLink className="size-4" />
                          </Link>
                        )}
                        <Link href={`/admin/${res.key}/${id}`} className="inline-flex min-h-10 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-wine-700 hover:bg-wine-100">
                          <Pencil className="size-4" aria-hidden /> Edit
                        </Link>
                        <form action={deleteResource.bind(null, res.key, id)}>
                          <ConfirmButton
                            message={`Delete this ${res.singular.toLowerCase()}? This cannot be undone.`}
                            className="text-wine-700 hover:bg-wine-100"
                          >
                            <Trash2 className="size-4" aria-hidden /> <span className="sr-only sm:not-sr-only">Delete</span>
                          </ConfirmButton>
                        </form>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Panel>
      )}
    </>
  );
}
