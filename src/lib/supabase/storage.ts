import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseEnvironment } from "./server";

export const databaseEnabled = () => process.env.ICE_STORAGE === "supabase";
const scopedId = (id: string) => (process.env.ICE_STORAGE_SCOPE || "") + id;
export class StorageConflict extends Error {}
export async function listDocuments<T>(namespace: string): Promise<{ id: string; payload: T }[]> {
  const scope = process.env.ICE_STORAGE_SCOPE || "";
  const rows: { id: string; payload: T }[] = [];
  for (let offset = 0; ; offset += 500) {
    let query = privateDatabase().from("ice_documents").select("id,payload").eq("namespace", namespace).order("id").range(offset, offset + 499);
    if (scope) query = query.like("id", scope.replace(/[\\%_]/g, "\\$&") + "%");
    const { data, error } = await query;
    if (error) throw new Error("Private database listing failed.");
    rows.push(...data.map(row => ({ id: row.id, payload: row.payload as T })));
    if (data.length < 500) return rows;
  }
}
export function privateDatabase() {
  const { url } = supabaseEnvironment();
  const key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("Supabase server credentials are required.");
  return createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false }, global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store", signal: AbortSignal.timeout(15000) }) } });
}
export async function readDocument<T>(namespace: string, id: string): Promise<{ payload: T; revision: number } | null> {
  const { data, error, status } = await privateDatabase().from("ice_documents").select("payload,revision").eq("namespace", namespace).eq("id", scopedId(id)).maybeSingle();
  // Include only the transport status: upstream messages can contain private data.
  if (error) throw new Error(status === 0
    ? "Private database read failed: network request failed. Check server connectivity to Supabase."
    : `Private database read failed (HTTP ${status}). Check Supabase project availability and API configuration.`);
  return data as { payload: T; revision: number } | null;
}
export async function writeDocument(namespace: string, id: string, payload: unknown, revision: number, expiresAt?: string) {
  const db = privateDatabase();
  const row = { namespace, id: scopedId(id), payload, revision: revision + 1, expires_at: expiresAt || null };
  const result = revision === 0
    ? await db.from("ice_documents").insert(row).select("revision").single()
    : await db.from("ice_documents").update(row).eq("namespace", namespace).eq("id", scopedId(id)).eq("revision", revision).select("revision").maybeSingle();
  if (result.error?.code === "23505" || (!result.error && !result.data)) throw new StorageConflict("This record changed. Reload before editing.");
  if (result.error) throw new Error("Private database write failed.");
}
export async function deleteDocument(namespace: string, id: string, revision?: number) {
  let query = privateDatabase().from("ice_documents").delete().eq("namespace", namespace).eq("id", scopedId(id));
  if (revision !== undefined) query = query.eq("revision", revision);
  const { error } = await query;
  if (error) throw new Error("Private database delete failed.");
}
export async function cleanExpiredDocuments(namespace: string) {
  const { error } = await privateDatabase().from("ice_documents").delete().eq("namespace", namespace).like("id", (process.env.ICE_STORAGE_SCOPE || "") + "%").lte("expires_at", new Date().toISOString());
  if (error) throw new Error("Private database cleanup failed.");
}
