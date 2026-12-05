"use client";
import Link from "@/components/ui/public-link";
import { useEffect, useRef, useState } from "react";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings/schema";
export function MobileNavigation({ settings = defaultSiteSettings }: { settings?: SiteSettings }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") { setOpen(false); trigger.current?.focus(); }
    }
    const ownerDocument = trigger.current?.ownerDocument || document;
    ownerDocument.addEventListener("keydown", dismiss);
    return () => ownerDocument.removeEventListener("keydown", dismiss);
  }, [open]);
  return <div className="mobile-navigation" onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false); }}>
    <button ref={trigger} type="button" className="menu-trigger" aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>{open ? settings.closeLabel : settings.menuLabel}<span aria-hidden="true">{open ? "−" : "+"}</span></button>
    <div id="mobile-menu" className="mobile-panel" hidden={!open}>
      <nav aria-label={settings.mobileNavigationLabel}>{settings.navigation.map((item, index) => <Link key={index} href={item.href} onClick={() => setOpen(false)}>{item.label}</Link>)}<Link href={settings.headerAction.href} className="button button-primary" onClick={() => setOpen(false)}>{settings.headerAction.label}</Link><a href={settings.phoneHref}>{settings.mobilePhoneLabel} {settings.phone}</a></nav>
    </div>
  </div>;
}
