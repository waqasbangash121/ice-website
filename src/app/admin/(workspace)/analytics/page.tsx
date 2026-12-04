import { requireStaff } from "@/lib/admin/auth";
import { analyticsReport, analyticsEnvironment } from "@/lib/content-analytics/server";
import { reportRange } from "@/lib/content-analytics/reporting";
import { getServices } from "@/lib/content";
import { readCompositions } from "@/lib/blocks/store";
import { ContentAnalytics } from "@/components/admin/content-analytics";
export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireStaff();
  const params = await searchParams;
  const today = new Date().toISOString().slice(0,10);
  const value = (name: string, fallback = "") => typeof params[name] === "string" ? params[name] as string : fallback;
  const environment = params.environment === "qa" ? "qa" as const : "production" as const;
  const filters = { start:value("start",new Date(Date.parse(today)-27*86400000).toISOString().slice(0,10)), end:value("end",today), environment, service:value("service"), family:value("family"), content:value("content"), revision:value("revision") };
  const timezone = process.env.ICE_REPORTING_TIMEZONE || "Australia/Sydney";
  let report; let error = "";
  try { const range = reportRange(filters.start,filters.end,timezone); report = await analyticsReport(range.start,range.end,filters.environment,{serviceId:filters.service,family:filters.family,contentId:filters.content,revision:filters.revision}); }
  catch (failure) { error = failure instanceof Error ? failure.message : "Analytics unavailable."; }
  // Labels improve navigation; a catalogue outage must not hide a valid report.
  const [serviceResult,workspaceResult] = await Promise.allSettled([getServices(),readCompositions()]);
  const services = serviceResult.status === "fulfilled" ? serviceResult.value.map(s => ({id:s.id,name:s.name})) : [];
  const titles: Record<string,string> = {"route:home":"Homepage","route:services":"All services","route:guides":"Guides","route:blog":"Blog","route:quote":"Get a quote"};
  for (const service of services) { titles[`service:${service.id}`] = service.name; titles[`guide-hub:${service.id}`] = `${service.name} guides`; }
  if (workspaceResult.status === "fulfilled") for (const page of Object.values(workspaceResult.value.pages)) titles[`page:${page.draft.id}`] = page.publishedRevision > 0 ? page.published.title : page.draft.title;
  return <ContentAnalytics key={JSON.stringify(filters)} report={report} error={error} filters={filters} today={today} timezone={timezone} collection={analyticsEnvironment()} services={services} titles={titles}/>;
}
