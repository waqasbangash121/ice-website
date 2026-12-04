import "server-only";
import { automationConfiguration } from "./config";
import { contentRpc, listArtifacts } from "./repository";
import { generationRequest, requestOpenAi, researchTopic, validateGeneratedArticle, articleBundle } from "./generation";
import { publicLinks, readCompositions } from "@/lib/blocks/store";
import type { ContentJob } from "./model";
import { getServices } from "@/lib/content";
import { privateDatabase } from "@/lib/supabase/storage";
import { operationScope } from "./repository";

export async function processContentStage() {
  const config = automationConfiguration(); if (!config.ready) return { processed: false, reason: "disabled-or-unconfigured" };
  const job = await contentRpc<ContentJob | { skipped: boolean } | null>("ice_content_claim");
  if (!job) return { processed: false }; if ("skipped" in job) return { processed: true, skipped: true };
  const finish = (state: string, artifact: unknown, issues: string[] = [], attempt = job.attempt, error: string | null = null) => contentRpc<boolean>("ice_content_finish", { p_id: job.id, p_lease: job.lease, p_state: state, p_artifact: artifact, p_issues: issues, p_attempt: attempt, p_error: error });
  const reserve = (operation: string, attempt: number, amount: number) => contentRpc<boolean>("ice_content_reserve", { p_id: job.id, p_lease: job.lease, p_operation: operation, p_attempt: attempt, p_amount: amount, p_daily: config.daily, p_monthly: config.monthly, p_job_limit: config.perJob });
  try {
    if (job.state === "researching") {
      if (!config.research) await finish("generating", { available: false, reason: "Research is disabled; generation uses the human-approved brief only." });
      else {
        if (!await reserve("research", 0, config.researchReserve)) throw new Error("budget-or-uncertain-attempt");
        await finish("generating", await researchTopic(job.payload, process.env.SERPER_API_KEY!));
      }
    } else if (job.state === "generating") {
      const artifacts = await listArtifacts(job.id); const research = artifacts.find(a => a.stage === "researching")?.artifact;
      const request = generationRequest(job.payload, research, publicLinks(await readCompositions(), (await getServices()).map(s => `/services/${s.slug}`)), job.issues, job.result);
      const inputRate = Number(process.env.ICE_OPENAI_INPUT_USD_PER_MILLION); const outputRate = Number(process.env.ICE_OPENAI_OUTPUT_USD_PER_MILLION);
      if (!(inputRate > 0 && outputRate > 0)) throw new Error("model-costs-unconfigured");
      // UTF-8 bytes conservatively bound input token count; reserve output ceiling too.
      const bound = Math.ceil((Buffer.byteLength(JSON.stringify(request), "utf8") + 2048) * inputRate + 7000 * outputRate);
      if (bound > config.perAttempt || !await reserve("generation", job.attempt + 1, bound)) throw new Error("budget-or-uncertain-attempt");
      const generated = await requestOpenAi(request, config.model, process.env.OPENAI_API_KEY!);
      // Keep a conservative reservation even after recording usage; no unverified
      // price estimate is refunded into the spend budget.
      await privateDatabase().from("ice_content_budget_reservations").update({ usage: { ...generated.usage, model: generated.model, promptVersion: generated.promptVersion } }).eq("scope", operationScope()).eq("job_id", job.id).eq("operation", "generation").eq("attempt", job.attempt + 1);
      await finish("validating", generated, [], job.attempt + 1);
    } else if (job.state === "validating") {
      try {
        const raw = (job.result as { draft?: unknown })?.draft;
        const article = validateGeneratedArticle(raw, publicLinks(await readCompositions(), (await getServices()).map(s => `/services/${s.slug}`)), job.payload.sources.map(s => s.id));
        await finish("ready", articleBundle(job, article));
      } catch (error) {
        const issues = [error instanceof Error ? error.message.slice(0, 600) : "Generated content is invalid."];
        await finish(job.attempt < 3 ? "generating" : "failed", { issues }, issues, job.attempt, job.attempt < 3 ? null : "quality-gates-failed");
      }
    }
  } catch (error) {
    const code = error instanceof Error && ["budget-or-uncertain-attempt", "model-costs-unconfigured", "provider-unavailable", "provider-incomplete", "research-unavailable"].includes(error.message) ? error.message : "stage-failed";
    await finish("failed", { code }, [], job.attempt, code);
  }
  return { processed: true, jobId: job.id };
}
