import { notFound } from "next/navigation";
import { AdminHeader, Panel } from "@/components/admin/admin-ui";
import { ResourceForm } from "@/components/admin/resource-form";
import { getResource } from "@/lib/admin/resources";
import { requireStaff } from "@/lib/auth";
import { saveResource } from "../../../actions";

export default async function NewResourcePage({ params }: PageProps<"/admin/[resource]/new">) {
  await requireStaff();
  const { resource } = await params;
  const res = getResource(resource);
  if (!res) notFound();
  return (
    <>
      <AdminHeader title={`Add ${res.singular.toLowerCase()}`} description={res.description} />
      <Panel className="p-6 pb-0 sm:p-8 sm:pb-0">
        <ResourceForm
          fields={res.fields}
          values={null}
          action={saveResource.bind(null, res.key, null)}
          cancelHref={`/admin/${res.key}`}
          folder={res.key}
          submitLabel={`Save ${res.singular.toLowerCase()}`}
        />
      </Panel>
    </>
  );
}
