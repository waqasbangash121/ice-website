import { notFound } from "next/navigation";
import { requireStaff } from "@/lib/admin/auth";
import { findService } from "@/lib/admin/content-store";
import { ServiceEditor } from "@/components/admin/service-editor";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const staff = await requireStaff();
  const { id } = await params;
  const record = await findService(id);
  if (!record) notFound();
  return <ServiceEditor key={`${id}-${record.version}`} record={record} owner={staff.username}/>;
}
