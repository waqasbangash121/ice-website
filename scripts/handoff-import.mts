/** H01.4 operator entry: dry-run by default; only explicit isolated workspaces can write. */
import nextEnv from "@next/env";
import postgres from "postgres";
import { readFile } from "node:fs/promises";
import { loadHandoffEvidence } from "./handoff-evidence.mjs";
import type { HandoffImport } from "../src/lib/blocks/handoff-import";
import { prepareHandoffImport, commitHandoffImportIsolated } from "../src/lib/blocks/handoff-storage";
nextEnv.loadEnvConfig(process.cwd());
const args = process.argv.slice(2);
const value = (flag: string) => args[args.indexOf(flag) + 1];
let sql: ReturnType<typeof postgres> | undefined;
try {
  for (let i = 0; i < args.length; i++) {
    if (["--batch", "--workspace", "--actor"].includes(args[i])) { if (!args[++i]) throw new Error("Missing argument."); }
    else if (args[i] !== "--apply-isolated") throw new Error("Unknown argument; active --apply is not available.");
  }
  if (!args.includes("--batch") || !args.includes("--actor")) throw new Error("Use --batch <private JSON file> --actor <responsible owner> [--workspace <id>] [--apply-isolated]. Default mode is dry-run.");
  if (process.env.ICE_STORAGE !== "supabase" || process.env.ICE_STORAGE_SCOPE || process.env.ADMIN_DATA_DIR || !process.env.SUPABASE_DB_URL) throw new Error("Use the configured Supabase backend without implicit storage overrides.");
  const workspace = args.includes("--workspace") ? value("--workspace") : "main";
  if (args.includes("--apply-isolated") && !/^h01-import-[a-f0-9-]{36}$/.test(workspace)) throw new Error("Only an explicit isolated H01 workspace may be applied.");
  const batch = JSON.parse(await readFile(value("--batch"), "utf8")) as HandoffImport;
  const { evidence, sources } = await loadHandoffEvidence();
  sql = postgres(process.env.SUPABASE_DB_URL, { ssl: "require", max: 1, prepare: false, connect_timeout: 15, onnotice: () => {} });
  const prepared = await prepareHandoffImport(sql, workspace, batch, evidence, sources, value("--actor"));
  const result = args.includes("--apply-isolated") ? await commitHandoffImportIsolated(sql, workspace, batch, prepared, evidence, sources, value("--actor")) : prepared;
  console.log(JSON.stringify({ mode: args.includes("--apply-isolated") ? "isolated-apply" : "dry-run", workspace, ...result }));
} catch (error) {
  console.error(error instanceof Error && !/https?:|eyJ|sb_secret|postgres:/.test(error.message) && !('query' in error) ? error.message : "Import failed; private database details suppressed."); process.exitCode = 1;
} finally { await sql?.end(); }
