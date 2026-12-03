import { requireStaff } from "@/lib/admin/auth";
import { ServiceEditor } from "@/components/admin/service-editor";
export default async function Page() {
  const staff = await requireStaff();
  return <ServiceEditor owner={staff.username}/>;
}
