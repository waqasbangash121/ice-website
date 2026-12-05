import Link from "@/components/ui/public-link";
import type { ReactNode } from "react";
import { defaultSiteSettings, type SiteSettings } from "@/lib/site-settings/schema";
import { Brand } from "./brand";
import { MobileNavigation } from "./mobile-navigation";
import { ButtonLink, Container } from "@/components/ui/primitives";
export function SiteShell({ children, settings = defaultSiteSettings, preview = false }: { children: ReactNode; settings?: SiteSettings; preview?: boolean }) {
  const s = settings;
  const Content = preview ? "div" : "main";
  return <>
    <a className="skip-link" href="#main-content">{s.skipLabel}</a>
    <div className="utility-bar"><Container><span>{s.utilityText}</span><a href={s.phoneHref}>{s.utilityContactLabel} · {s.phone}</a></Container></div>
    <header className="site-header"><Container className="header-inner"><Brand settings={s}/><nav className="desktop-nav" aria-label={s.navigationLabel}>{s.navigation.map((item, index) => <Link key={index} href={item.href}>{item.label}</Link>)}</nav><ButtonLink href={s.headerAction.href} className="header-quote">{s.headerAction.label}</ButtonLink><MobileNavigation settings={s}/></Container></header>
    <Content id="main-content" tabIndex={-1}>{children}</Content>
    <footer className="site-footer"><Container><div className="footer-grid"><div><Brand settings={s}/><p>{s.footerDescription}</p></div><div><h2>{s.footerLinksTitle}</h2>{s.footerLinks.map((link,index) => <Link key={index} href={link.href}>{link.label}</Link>)}</div><div><h2>{s.footerContactTitle}</h2><Link href={s.footerAction.href}>{s.footerAction.label}</Link><a href={s.phoneHref}>{s.phone}</a><p>{s.footerNote}</p></div></div><div className="footer-bottom"><span>{s.copyright}</span><span>{s.tagline}</span></div></Container></footer>
  </>;
}
