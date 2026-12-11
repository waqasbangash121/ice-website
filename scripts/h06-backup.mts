/** Read-only H06 entry point. The backup belongs to the configured CMS workspace. */
import { createHash } from "node:crypto";
import { readFile, stat } from "node:fs/promises";
import nextEnv from "@next/env";
import postgres from "postgres";
import { importBaseline, importHash } from "../src/lib/blocks/handoff-import";
import { backupHandoffScope, handoffSupabaseProjectRef } from "../src/lib/blocks/handoff-storage";

async function main() {
  if (process.argv.length !== 2) throw new OperatorError("Usage: node --import tsx scripts/h06-backup.mts (no arguments).");
  nextEnv.loadEnvConfig(process.cwd());
  if (process.env.ICE_STORAGE !== "supabase" || !process.env.SUPABASE_DB_URL) {
    throw new OperatorError("Configure ICE_STORAGE=supabase and SUPABASE_DB_URL for the intended ICE backend.");
  }
  if (process.env.ICE_STORAGE_SCOPE || process.env.ADMIN_DATA_DIR) {
    throw new OperatorError("Remove storage overrides before capturing workspace main.");
  }

  const projectRef = handoffSupabaseProjectRef(process.env.SUPABASE_DB_URL);
  const db = postgres(process.env.SUPABASE_DB_URL, {
    ssl: projectRef ? { rejectUnauthorized: true } : "require", max: 1, prepare: false, connect_timeout: 15, onnotice: () => {},
  });
  try {
    const { backup, path, sha256 } = await backupHandoffScope(db, "main", projectRef);
    const bytes = await readFile(path);
    const info = await stat(path);
    if (process.platform !== "win32" && (info.mode & 0o077) !== 0) {
      throw new OperatorError("Backup permissions must restrict access to the file owner.");
    }
    if (importHash(JSON.parse(bytes.toString("utf8"))) !== sha256) {
      throw new OperatorError("Backup read-back digest mismatch.");
    }
    const { workspace, services } = backup.snapshot;
    console.log(JSON.stringify({
      workspaceId: backup.workspaceId, projectRef: backup.projectRef, revision: workspace.revision, capturedAt: backup.at,
      path, fileSha256: createHash("sha256").update(bytes).digest("hex"),
      contentSha256: sha256, baseline: importBaseline(workspace.payload, services),
      projectionCounts: backup.projectionCounts, serviceCount: services.length,
    }, null, 2));
  } finally {
    await db.end();
  }
}

class OperatorError extends Error {}
main().catch(error => {
  console.error(error instanceof OperatorError ? error.message :
    "H06 backup failed. Check the configured database connection, read permissions, projection consistency and private backup directory.");
  process.exitCode = 1;
});
