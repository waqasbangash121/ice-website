import "server-only";
import { databaseEnabled, privateDatabase } from "@/lib/supabase/storage";
import type { ContentJob } from "./model";
import type { ContentTopic } from "./model";
export const operationScope = () => process.env.ICE_STORAGE_SCOPE || "main";
export async function contentRpc<T>(name: string, params: Record<string, unknown> = {}): Promise<T> {
  if (!databaseEnabled()) throw new Error("Content operations require Supabase storage.");
  const { data, error } = await privateDatabase().rpc(name, { p_scope: operationScope(), ...params });
  if (error) throw new Error(error.message?.includes("workspace-conflict") ? "The workspace changed. Retry the import." : "Content operation failed. Check database availability and migration status.");
  return data as T;
}
export async function listContentJobs(): Promise<ContentJob[]> {
  if (!databaseEnabled()) return [];
  const { data, error } = await privateDatabase().from("ice_content_jobs").select("*").eq("scope", operationScope()).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Automation storage unavailable. Apply the content operations migration and check connectivity.");
  const jobs = data as ContentJob[];
  if (!jobs.length) return jobs;
  const budgets = await privateDatabase().from("ice_content_budget_reservations").select("job_id,reserved_micros").eq("scope", operationScope()).in("job_id", jobs.map(job => job.id));
  if (budgets.error) throw new Error("Job budget receipts unavailable.");
  return jobs.map(job => ({ ...job, reservedMicros: budgets.data.filter(row => row.job_id === job.id).reduce((sum, row) => sum + Number(row.reserved_micros), 0) }));
}
export async function getContentJob(id: string): Promise<ContentJob> {
  if (!/^[a-f0-9-]{36}$/.test(id)) throw new Error("Invalid job identity.");
  const { data, error } = await privateDatabase().from("ice_content_jobs").select("*").eq("scope", operationScope()).eq("id", id).single();
  if (error || !data) throw new Error("Content job unavailable."); return data as ContentJob;
}
export async function cancelContentJob(id: string) {
  const job = await getContentJob(id); if (["draft-created", "cancelled"].includes(job.state)) return;
  const { error } = await privateDatabase().from("ice_content_jobs").update({ cancel_requested: true, state: "cancelled", lease: null, lease_until: null, updated_at: new Date().toISOString() }).eq("scope", operationScope()).eq("id", id).neq("state", "draft-created");
  if (error) throw new Error("Unable to cancel this job.");
}
export async function listArtifacts(jobId: string) {
  const { data, error } = await privateDatabase().from("ice_content_job_artifacts").select("stage,attempt,artifact").eq("scope", operationScope()).eq("job_id", jobId).order("id");
  if (error) throw new Error("Job artifacts unavailable."); return data as { stage: string; attempt: number; artifact: unknown }[];
}
export async function listContentTopics(): Promise<ContentTopic[]> {
  if (!databaseEnabled()) return [];
  const { data, error } = await privateDatabase().from("ice_content_topics").select("payload").eq("scope", operationScope()).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error("Topic backlog unavailable."); return data.map(row => row.payload as ContentTopic);
}
