import { validDate } from "@/lib/blocks/editorial";
export function localDayStart(day: string, timezone: string) {
  if (!validDate(day)) throw new Error("Choose valid dates.");
  const target = Date.parse(day + "T00:00:00Z"); let estimate = target;
  const format = new Intl.DateTimeFormat("en-CA", { timeZone: timezone, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" });
  for (let i = 0; i < 3; i++) { const parts = Object.fromEntries(format.formatToParts(estimate).map(p => [p.type, p.value])); const local = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute), Number(parts.second)); estimate -= local - target; }
  return new Date(estimate).toISOString();
}
export function reportRange(start: string, end: string, timezone: string) {
  if (!validDate(start) || !validDate(end)) throw new Error("Choose valid dates.");
  const next = new Date(Date.parse(end) + 86400000).toISOString().slice(0, 10);
  const from = localDayStart(start, timezone); const until = localDayStart(next, timezone);
  if (from >= until || Date.parse(until) - Date.parse(from) > 90 * 86400000) throw new Error("Choose a reporting period of at most 89 days.");
  return { start: from, end: until };
}
