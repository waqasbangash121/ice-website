import { requireStaff } from "@/lib/admin/auth";
import { listContentJobs, listContentTopics } from "@/lib/content-automation/repository";
import { automationConfiguration } from "@/lib/content-automation/config";
import { getServices } from "@/lib/content";
import { ContentAutomation } from "@/components/admin/content-automation";
import { OpsEmpty } from "@/components/admin/operations-ui";
import Link from "next/link";
export default async function Page() {
  await requireStaff(); const config = automationConfiguration();
  const [jobs,topics,services] = await Promise.allSettled([listContentJobs(),listContentTopics(),getServices()]);
  if (jobs.status === "rejected" || topics.status === "rejected" || services.status === "rejected") {
    return <div className="content-ops"><header className="ops-heading"><div><p className="ops-overline">Content studio / Automation</p><h1>Content automation</h1></div></header><section className="ops-panel"><OpsEmpty title="Your workspace is temporarily unavailable" icon="help"><p role="alert">We couldn’t load saved briefs and jobs. Check storage connectivity and the content operations migration, then try again.</p><Link className="button button-secondary" href="/admin/automation">Retry workspace</Link></OpsEmpty></section></div>;
  }
  return <ContentAutomation initialJobs={jobs.value} initialTopics={topics.value} services={services.value.map(s => ({id:s.id,name:s.name}))} ready={config.ready} configuration={{ model: config.model, daily: config.daily, monthly: config.monthly }}/>;
}
