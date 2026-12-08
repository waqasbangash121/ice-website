import { ensureEditorialListings } from "./editorial-listing-seed";
import { ensureLocationPages } from "./location-seed";
import { ensureServicesDirectory } from "./services-directory-seed";
import { databaseEnabled, readDocument, writeDocument, StorageConflict } from "@/lib/supabase/storage";
import "server-only";
import { mkdir, readFile, writeFile, rename, rm } from "node:fs/promises";
import { randomBytes } from "node:crypto";
import path from "node:path";
import { seedCompositions } from "./seeds";
import { listManagedServices, publicServices } from "@/lib/admin/content-store";
import { CompositionInputError, type CompositionStore } from "./schema";
import { applyCompositionCommand, privateLinks as privateLinkInventory, type RecordKind } from "./commands";
export { publicLinks, pageDependencies, usageOf } from "./commands";
export type { RecordKind } from "./commands";
const directory = (dataRoot?: string) => path.join(dataRoot || process.env.ADMIN_DATA_DIR || path.join(process.cwd(), ".data", "admin"), "composition");
const file = (dataRoot?: string) => path.join(directory(dataRoot), "workspace.json");
export async function readCompositions(dataRoot?: string): Promise<CompositionStore> {
  try {
    const store = databaseEnabled() && !dataRoot
      ? (await readDocument<CompositionStore>("workspace", "main"))?.payload
      : JSON.parse(await readFile(file(dataRoot), "utf8"));
    if (!store) throw new Error("Database workspace missing. Run migration before activation.");
    if (store.schemaVersion === 1) return ensureEditorialListings(ensureLocationPages(ensureServicesDirectory({ ...store, schemaVersion: 2, templates: ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(seedCompositions())), await publicServices()).templates })), await publicServices());
    if (store.schemaVersion !== 2) throw new Error("Unsupported composition storage version.");
    return ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(store)), await publicServices());
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(seedCompositions())), await publicServices());
  }
}
export async function updateCompositions<T>(command: (store: CompositionStore) => T): Promise<T> {
  const remote = databaseEnabled();
  const snapshot = remote ? await readDocument<CompositionStore>("workspace", "main") : null;
  if (remote && !snapshot) throw new Error("Database workspace missing.");
  if (!remote) await mkdir(directory(), { recursive: true, mode: 0o700 });
  const lock = path.join(directory(), "workspace.lock");
  try { if (!remote) await mkdir(lock); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "EEXIST") throw new CompositionInputError("The workspace is being updated. Try again. An operator must clear the lock after a stopped writer.");
    throw error;
  }
  try {
    const store = ensureEditorialListings(ensureLocationPages(ensureServicesDirectory(snapshot?.payload ?? await readCompositions())), await publicServices());
    const result = command(store);
    if (remote) {
      try { await writeDocument("workspace", "main", store, snapshot!.revision); }
      catch (error) { if (error instanceof StorageConflict) throw new CompositionInputError(error.message); throw error; }
      return result;
    }
    const temporary = file() + "." + randomBytes(8).toString("hex") + ".tmp";
    try {
      await writeFile(temporary, JSON.stringify(store), { flag: "wx", mode: 0o600 });
      await rename(temporary, file());
    } finally { await rm(temporary, { force: true }); }
    return result;
  } finally { if (!remote) await rm(lock, { recursive: true, force: true }); }
}

export async function mutateComposition(kind: RecordKind, id: string, form: FormData, actor: string) {
  const [services, published] = await Promise.all([listManagedServices(), publicServices()]);
  return updateCompositions(store => applyCompositionCommand(store, kind, id, form, actor, services, published.map(s => `/services/${s.slug}`)));
}
export async function studioPublicLinks(store: CompositionStore) { return privateLinkInventory(store, (await publicServices()).map(service => `/services/${service.slug}`)); }
