"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { lookupPaths } from "@/lib/canonical-url";
import { usePathname } from "next/navigation";
import type { AnalyticsEventName } from "@/lib/content-analytics/model";
const key = "ice-analytics-choice-v1";
const event = "ice-analytics-choice";
function choice() { try { const stored = JSON.parse(localStorage.getItem(key) || "null"); return stored?.expires > Date.now() && ["yes", "no"].includes(stored.value) ? stored.value as string : ""; } catch { return ""; } }
function subscribe(listener: () => void) { window.addEventListener("storage", listener); window.addEventListener(event, listener); return () => { window.removeEventListener("storage", listener); window.removeEventListener(event, listener); }; }
function cookie(name: string, value: string, age: number) { document.cookie = `${name}=${encodeURIComponent(value)}; Path=/; Max-Age=${age}; SameSite=Lax${location.protocol === "https:" ? "; Secure" : ""}`; }
function storedId(name: string, seconds: number) {
  const match = document.cookie.split(";").map(c => c.trim()).find(c => c.startsWith(`${name}=`))?.split("=")[1];
  const id = match && /^[a-f0-9-]{36}$/.test(match) ? match : crypto.randomUUID(); cookie(name, id, seconds); return id;
}
export function analyticsAction(eventName: "quote_started" | "quote_review_reached", sourcePath?: string) { window.dispatchEvent(new CustomEvent("ice-analytics-action", { detail: { eventName, sourcePath } })); }
export function AnalyticsConsent() {
  const pathname = usePathname(); const selected = useSyncExternalStore(subscribe, choice, () => "");
  const [editing, setEditing] = useState(false);
  const navigation = useRef<{ path: string; id: string; viewed: boolean } | null>(null);
  function select(value: "yes" | "no") {
    try { localStorage.setItem(key, JSON.stringify({ value, expires: Date.now() + 31536000000 })); } catch { /* Consent remains off when persistence is unavailable. */ }
    cookie("ice_analytics_consent", value === "yes" ? "1" : "", value === "yes" ? 31536000 : 0);
    if (value === "no") { cookie("ice_analytics_visitor", "", 0); cookie("ice_analytics_session", "", 0); }
    navigation.current = null;
    window.dispatchEvent(new Event(event)); setEditing(false);
  }
  useEffect(() => {
    if (selected !== "yes" || pathname.startsWith("/admin")) return;
    cookie("ice_analytics_consent", "1", 31536000);
    const visitorId = storedId("ice_analytics_visitor", 31536000);
    if (navigation.current?.path !== pathname) navigation.current = { path: pathname, id: crypto.randomUUID(), viewed: false };
    const currentNavigation = navigation.current; const navigationId = currentNavigation.id;
    const requests = new Set<AbortController>();
    function send(eventName: AnalyticsEventName, details: { targetPath?: string; sourcePath?: string } = {}) {
      if (choice() !== "yes") return;
      const sessionId = storedId("ice_analytics_session", 1800); const controller = new AbortController(); requests.add(controller);
      const contentStamp = document.querySelector<HTMLElement>("[data-content-stamp]")?.dataset.contentStamp;
      void fetch("/api/content-analytics", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ eventId: crypto.randomUUID(), navigationId, eventName, visitorId, sessionId, path: lookupPaths(pathname).at(-1) || pathname, consentVersion: "1", ...(contentStamp ? { contentStamp } : {}), ...details }), keepalive: true, signal: controller.signal }).catch(() => {}).finally(() => requests.delete(controller));
    }
    if (!currentNavigation.viewed) { currentNavigation.viewed = true; send("content_view"); }
    function click(event: MouseEvent) {
      const link = event.target instanceof Element ? event.target.closest("a") : null; if (!link) return;
      if (link.getAttribute("href")?.startsWith("tel:")) { send("phone_cta_click"); return; }
      const target = new URL(link.href, location.href); if (target.origin !== location.origin || target.pathname.startsWith("/admin")) return;
      if (lookupPaths(target.pathname).includes("/get-a-free-quote")) send("quote_cta_click");
      else if (target.pathname !== pathname) send("internal_link_click", { targetPath: lookupPaths(target.pathname).at(-1) || target.pathname });
    }
    function action(event: Event) { const detail = (event as CustomEvent).detail; if (["quote_started", "quote_review_reached"].includes(detail?.eventName)) send(detail.eventName, detail.sourcePath ? { sourcePath: lookupPaths(detail.sourcePath).at(-1) || detail.sourcePath } : {}); }
    document.addEventListener("click", click, true); window.addEventListener("ice-analytics-action", action);
    return () => { document.removeEventListener("click", click, true); window.removeEventListener("ice-analytics-action", action); if (choice() !== "yes") for (const controller of requests) controller.abort(); };
  }, [selected, pathname]);
  return <div className="analytics-consent"><button type="button" className="text-button" onClick={() => setEditing(true)}>Analytics preferences</button>{(!selected || editing) && <section className="analytics-consent-panel" aria-label="Optional analytics preferences"><h2>Help us improve our content</h2><p>Optional analytics measures page views and useful actions using pseudonymous browser IDs. It does not collect your quote answers or contact details. Raw events are retained for up to 90 days. Your quote preview works with analytics off.</p><div className="actions"><button className="button button-secondary" type="button" onClick={() => select("no")}>Keep analytics off</button><button className="button button-primary" type="button" onClick={() => select("yes")}>Allow analytics</button></div></section>}</div>;
}
