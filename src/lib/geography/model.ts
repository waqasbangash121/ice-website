export interface FinderLocality { id: string; name: string; state: string; postcodes: string[]; path: string; label: string }
export interface FinderContent { label: string; placeholder: string; button: string; resultText: string; resultAction: string; emptyTitle: string; emptyText: string; emptyAction: string; errorText: string }
export const defaultFinder: FinderContent = { label: "Your Suburb or Postcode", placeholder: "For example, Sydney or 2000", button: "Find My Area", resultText: "Explore services for this locality. Appointment availability is confirmed separately.", resultAction: "Explore {name} Services", emptyTitle: "Tell Us Where You Need Cleaning", emptyText: "A missing directory result does not mean your area is unserved. Enter your locality in the quote draft.", emptyAction: "Prepare My Quote", errorText: "Location search is temporarily unavailable. Please try again or prepare a quote." };
export function validateFinder(input: unknown): FinderContent {
  if (!input || typeof input !== "object") throw new Error("Complete the finder fields.");
  return Object.fromEntries(Object.keys(defaultFinder).map(key => { const value = (input as Record<string,unknown>)[key]; if (typeof value !== "string" || !value.trim() || value.length > 1000) throw new Error("Complete finder text within 1,000 characters."); return [key,value.trim()]; })) as unknown as FinderContent;
}
export function findLocalities(entries: FinderLocality[], query: string) {
  const normalize = (s: string) => s.trim().toLowerCase().replace(/[,\s]+/g," ");
  const input = normalize(query); if (!input || input.length > 120) return [];
  return entries.filter(entry => {
    const aliases = [entry.name, `${entry.name} ${entry.state}`, ...entry.postcodes.flatMap(postcode => [postcode,`${entry.name} ${postcode}`,`${entry.name} ${entry.state} ${postcode}`])].map(normalize);
    return aliases.some(alias => alias === input || (!/^\d/.test(input) && input.length >= 2 && alias.startsWith(input)));
  }).sort((a,b) => a.label.localeCompare(b.label,"en-AU")).slice(0,10);
}
