import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ResourceForm } from "@/components/admin/resource-form";
import { getResource } from "@/lib/admin/resources";
import { requireStaff } from "@/lib/auth";
import { serverClient } from "@/lib/supabase/server";
import { saveResource } from "../../../actions";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export default async function EditResourcePage({ params }: PageProps<"/admin/[resource]/[id]">) {
  await requireStaff();
  const { resource, id } = await params;
  const res = getResource(resource);
  if (!res || !UUID.test(id)) notFound();

  const supabase = await serverClient();
  const { data } = await supabase.from(res.table).select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  const row = data as Record<string, unknown>;

  return (
    <>
      <AdminHeader
        title={`Edit ${res.singular.toLowerCase()}`}
        description={String(row[res.titleField] ?? "")}
        actions={
          res.publicPath && row.published ? (
            <Link href={res.publicPath(row)} target="_blank" className="btn-outline">
              <ExternalLink className="size-5" aria-hidden /> View on website
            </Link>
          ) : undefined
        }
      />
      <Panel className="p-6 pb-0 sm:p-8 sm:pb-0">
        <ResourceForm
          fields={res.fields}
          values={row}
          action={saveResource.bind(null, res.key, id)}
          cancelHref={`/admin/${res.key}`}
          folder={res.key}
          submitLabel="Save changes"
        />
      </Panel>
    </>
  );
}
