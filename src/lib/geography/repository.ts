import "server-only";
import { cache } from "react";
import { databaseEnabled, privateDatabase } from "@/lib/supabase/storage";
import { sydney } from "@/data/locations";
import type { CompositionStore } from "@/lib/blocks/schema";
import type { FinderLocality } from "./model";
export const registeredLocalities = cache(async () => {
  if (!databaseEnabled()) return [{id:sydney.id,name:sydney.name,slug:sydney.slug,state_id:sydney.stateId,postcodes:[...sydney.postcodes]}];
  const result = await privateDatabase().from("ice_localities").select("id,name,slug,state_id,ice_locality_postcodes(postcode)").order("id").limit(1000);
  if (result.error) throw new Error("Geography lookup unavailable.");
  return result.data.map(row => ({id:row.id as string,name:row.name as string,slug:row.slug as string,state_id:row.state_id as string,postcodes:row.ice_locality_postcodes.map(item => item.postcode as string)}));
});
export async function publishedLocalities(store: CompositionStore): Promise<FinderLocality[]> {
  const localities = await registeredLocalities();
  return localities.flatMap(locality => {
    const path = `/locations/${locality.state_id}/suburbs/${locality.slug}`;
    const page = Object.values(store.pages).find(record => record.publishedRevision > 0 && record.published.localityId === locality.id && record.published.path === path);
    if (!page) return [];
    return [{id:locality.id,name:locality.name,state:locality.state_id.toUpperCase(),postcodes:locality.postcodes,path,label:`${locality.name} ${locality.state_id.toUpperCase()} ${locality.postcodes.join(", ")}`.trim()}];
  });
}
export async function localityLabel(id?: string) {
  if (!id) return undefined;
  const entry = (await registeredLocalities()).find(locality => locality.id === id);
  return entry ? `${entry.name} ${entry.state_id.toUpperCase()} ${entry.postcodes.join(", ")}`.trim() : undefined;
}
