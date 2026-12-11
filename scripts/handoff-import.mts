/** Handoff operator. A dry run is the default and main writes require reviewed evidence. */
import { createHash } from "node:crypto";
import { constants } from "node:fs";
import { open, readFile } from "node:fs/promises";
import { parseArgs } from "node:util";
import nextEnv from "@next/env";
import postgres from "postgres";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import type { HandoffImport } from "../src/lib/blocks/handoff-import";
import {
  commitHandoffImportIsolated, commitHandoffImportMainDrafts, handoffSupabaseProjectRef,
  prepareHandoffImport, rollbackHandoffImportMainDrafts,
  type MainDraftProof, type ReviewedMainDraftPlan, type ScopedImportBackup,
} from "../src/lib/blocks/handoff-storage";

async function readPrivateJson<T>(path: string) {
  const file = await open(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | constants.O_NONBLOCK);
  try {
    const info = await file.stat();
    if (!info.isFile() || (process.platform !== "win32" && (info.mode & 0o077) !== 0)) {
      throw new Error("Main H06 inputs must be regular private files, accessible only by their owner.");
    }
    const bytes = await file.readFile();
    return { bytes, data: JSON.parse(bytes.toString("utf8")) as T };
  } finally {
    await file.close();
  }
}

async function readMainProof(backupPath: string, receiptPath: string, planPath: string, projectRef: string): Promise<MainDraftProof> {
  const [{ bytes, data: backup }, { data: receipt }, { data: reviewed }] = await Promise.all([
    readPrivateJson<ScopedImportBackup>(backupPath),
    readPrivateJson<{ workspaceId: string; projectRef?: string; revision: number; baseline: string; fileSha256: string; contentSha256: string }>(receiptPath),
    readPrivateJson<ReviewedMainDraftPlan>(planPath),
  ]);
  const fileSha256 = createHash("sha256").update(bytes).digest("hex");
  if (receipt?.workspaceId !== "main" || receipt.projectRef !== projectRef || backup?.projectRef !== projectRef ||
      receipt.fileSha256 !== fileSha256 || receipt.revision !== reviewed?.revision || receipt.baseline !== reviewed.baseline) {
    throw new Error("Backup file, captured project, receipt, or reviewed plan does not match.");
  }
  return { backup, projectRef, fileSha256, contentSha256: receipt.contentSha256, reviewed };
}

let sql: ReturnType<typeof postgres> | undefined;
try {
  const { values } = parseArgs({
    options: {
      batch: { type: "string" }, workspace: { type: "string" }, actor: { type: "string" },
      "apply-isolated": { type: "boolean" }, "apply-main-drafts": { type: "boolean" }, "rollback-main-drafts": { type: "boolean" },
      backup: { type: "string" }, "backup-receipt": { type: "string" }, "plan-receipt": { type: "string" },
      "project-ref": { type: "string" }, "expected-revision": { type: "string" },
    },
  });
  const {
    batch: batchPath, actor, workspace = "main", backup: backupPath,
    "apply-isolated": applyIsolated, "apply-main-drafts": applyMain, "rollback-main-drafts": rollbackMain,
    "backup-receipt": backupReceipt, "plan-receipt": planReceipt, "project-ref": projectRef, "expected-revision": expectedRevision,
  } = values;
  if (!batchPath || !actor?.trim()) throw new Error("Use --batch <private JSON file> --actor <responsible owner>. Default mode is dry-run.");
  if ([applyIsolated, applyMain, rollbackMain].filter(Boolean).length > 1) throw new Error("Choose one explicit write operation.");
  if (applyIsolated && !/^h01-import-[a-f0-9-]{36}$/.test(workspace)) throw new Error("Only an explicit isolated H01 workspace may be applied.");
  const mainWrite = applyMain || rollbackMain;
  if (mainWrite && (workspace !== "main" || !backupPath || !backupReceipt || !planReceipt || !projectRef)) {
    throw new Error("Main H06 writes require workspace main and --project-ref, --backup, --backup-receipt and --plan-receipt.");
  }
  if (!mainWrite && (backupPath || backupReceipt || planReceipt || projectRef)) throw new Error("Main H06 proof options require an explicit main draft write.");
  if (rollbackMain ? !expectedRevision || !/^[1-9]\d*$/.test(expectedRevision) || !Number.isSafeInteger(Number(expectedRevision)) : expectedRevision !== undefined) {
    throw new Error("--expected-revision is required only for main draft rollback.");
  }

  nextEnv.loadEnvConfig(process.cwd());
  const databaseUrl = process.env.SUPABASE_DB_URL;
  if (process.env.ICE_STORAGE !== "supabase" || process.env.ICE_STORAGE_SCOPE || process.env.ADMIN_DATA_DIR || !databaseUrl) {
    throw new Error("Use the configured Supabase backend without implicit storage overrides.");
  }
  if (mainWrite && handoffSupabaseProjectRef(databaseUrl) !== projectRef) {
    throw new Error("Configured Supabase target does not match --project-ref.");
  }
  const batch = mainWrite
    ? (await readPrivateJson<HandoffImport>(batchPath)).data
    : JSON.parse(await readFile(batchPath, "utf8")) as HandoffImport;
  const proof = mainWrite ? await readMainProof(backupPath!, backupReceipt!, planReceipt!, projectRef!) : undefined;
  sql = postgres(databaseUrl, {
    ssl: mainWrite ? { rejectUnauthorized: true } : "require", max: 1, prepare: false, connect_timeout: 15, onnotice: () => {},
  });
  if (rollbackMain) {
    const result = await rollbackHandoffImportMainDrafts(sql, batch, proof!, Number(expectedRevision));
    console.log(JSON.stringify({ mode: "main-draft-rollback", workspace, ...result }));
  } else {
    const { evidence, sources } = await loadHandoffEvidence();
    if (applyMain) {
      const result = await commitHandoffImportMainDrafts(sql, batch, proof!, evidence, sources, actor);
      console.log(JSON.stringify({ mode: "main-draft-apply", workspace, ...result }));
    } else {
      const prepared = await prepareHandoffImport(sql, workspace, batch, evidence, sources, actor);
      const result = applyIsolated ? await commitHandoffImportIsolated(sql, workspace, batch, prepared, evidence, sources, actor) : prepared;
      console.log(JSON.stringify({ mode: applyIsolated ? "isolated-apply" : "dry-run", workspace, ...result }));
    }
  }
} catch (error) {
  console.error(error instanceof Error && !/https?:|eyJ|sb_secret|postgres:/i.test(error.message) && !("query" in error) ? error.message : "Import failed; private database details suppressed.");
  process.exitCode = 1;
} finally {
  await sql?.end();
}
