import { requireStaff } from "@/lib/admin/auth";
import { readCompositions, studioPublicLinks } from "@/lib/blocks/store";
import { settingsRecord } from "@/lib/site-settings/schema";
import { SiteSettingsEditor } from "@/components/admin/site-settings-editor";
export default async function Page() {
  const staff = await requireStaff();
  const store = await readCompositions();
  return <SiteSettingsEditor actor={staff.username} initial={settingsRecord(store)} paths={await studioPublicLinks(store)}/>;
}
