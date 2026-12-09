"use client";
import {privatePreviewHref} from "@/lib/blocks/private-preview";
import {QuoteForm} from "@/components/quote/quote-form";
import {quoteCompositionCopy} from "@/lib/blocks/quote-composition";
import type { ScopeSources } from "@/lib/blocks/scope";
import type { SiteSettings } from "@/lib/site-settings/schema";
import type { ArticleCard } from "@/components/content/article-results";
import { validateArticle } from "@/lib/blocks/editorial";
import type { Service } from "@/types/content";

import { useEffect, useState } from "react";
import { SiteShell } from "@/components/layout/site-shell";
import { ComposedServicePage } from "@/components/content/block-renderer";
import { knownLinks, supportsDraftBlock, validateBlock, type BlockContent, type PageComposition } from "@/lib/blocks/schema";
import { slotKey, type BuilderBlock, type BuilderCommand } from "@/lib/blocks/builder-model";

export function PreviewCanvas({ previewLinks={},previewEntry,scopeSources = {}, initialPage, blocks, embedded, destinations = knownLinks, records = [], services = [], articles = [], family, siteSettings, locationLabel }: { previewLinks?:Record<string,string>;previewEntry?:{serviceId?:string;location?:string;selectionKey?:string};scopeSources?: ScopeSources; locationLabel?: string; siteSettings?: SiteSettings; articles?: ArticleCard[]; family?: string; services?: Service[]; initialPage: PageComposition; blocks: BlockContent[]; embedded: boolean; destinations?: string[]; records?: BuilderBlock[] }) {
  const [page, setPage] = useState(initialPage);
  useEffect(()=>{const handoff=(event:Event)=>{const e=event as CustomEvent<{href:string}>;if(!e.detail?.href)return;const href=privatePreviewHref(e.detail.href,initialPage.path,previewLinks,window.location.origin);if(embedded||href){e.preventDefault();if(!embedded&&href)window.location.assign(href);}};window.addEventListener("ice-estimator-handoff",handoff);return()=>window.removeEventListener("ice-estimator-handoff",handoff);},[embedded,initialPage.path,previewLinks]);

  const [drafts, setDrafts] = useState(blocks);
  const [selected, setSelected] = useState("");
  useEffect(() => {
    if (!embedded) return;
    function receive(event: MessageEvent) {
      if (event.origin !== window.location.origin || event.source !== window.parent || event.data?.type !== "ice-page-preview") return;
      const candidate = event.data.page as PageComposition | undefined;
      // Only composition order/record selection is live. Identity/context comes from the authenticated server.
      if (!candidate || candidate.id !== initialPage.id || !Array.isArray(candidate.placements) || candidate.placements.length > 40) return;
      const seen = new Set<string>();
      const placements = candidate.placements.filter((placement) => {
        const slotId = placement?.slot || placement?.type;
        if (!placement || typeof placement.type !== "string" || typeof placement.ref !== "string" || typeof placement.enabled !== "boolean" || seen.has(slotId)) return false;
        seen.add(slotId);
        return initialPage.placements.some((slot) => (slot.slot || slot.type) === slotId && slot.type === placement.type) && (!placement.enabled || (supportsDraftBlock(placement.type) && blocks.some((block) => block.id === placement.ref && block.type === placement.type)));
      });
      let article = initialPage.article;
      try { if (candidate.article) article = validateArticle(candidate.article); } catch { /* Keep last valid metadata while a field is incomplete. */ }
      setPage({ ...initialPage, placements, ...(article ? { article } : {}) });
      if (typeof event.data.selected === "string") setSelected(event.data.selected);
      if (Array.isArray(event.data.blocks) && event.data.blocks.length <= 1000) {
        setDrafts(blocks.map((original) => {
          const candidate = event.data.blocks.find((block: BlockContent) => block?.id === original.id && block?.type === original.type);
          if (!candidate) return original;
          try {
            return validateBlock({ ...candidate, title: candidate.title || "Untitled section" }, original, [...destinations, ...original.links.map((link) => link.href)], true);
          } catch { return original; }
        }));
      }
    }
    window.addEventListener("message", receive);
    window.parent.postMessage({ type: "ice-preview-ready", records }, window.location.origin);
    return () => window.removeEventListener("message", receive);
  }, [blocks, embedded, initialPage, destinations, records]);
  const visiblePlacements = page.placements.filter((placement) => placement.enabled && drafts.some((block) => block.id === placement.ref && block.type === placement.type));
  const visible = visiblePlacements.map((placement) => drafts.find((block) => block.id === placement.ref)!);
  function command(command: BuilderCommand) { window.parent.postMessage({ type: "ice-preview-action", command }, window.location.origin); }
  return <div onClickCapture={(event) => {
    const link = (event.target as Element).closest("a");
    if(embedded){if(link&&!link.getAttribute("href")?.startsWith("#"))event.preventDefault();return;}
    if(!link||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;const href=privatePreviewHref(link.getAttribute("href")||"",page.path,previewLinks,window.location.origin);if(href){event.preventDefault();if(href.startsWith("#"))window.location.hash=href;else window.location.assign(href);}
  }}><SiteShell settings={siteSettings}><ComposedServicePage quoteJourney={page.path.replace(/\/$/,"")==="/get-a-free-quote"&&visible.some(b=>b.type==="B33")?<QuoteForm preview selectionKey={previewEntry?.selectionKey} services={services} serviceId={previewEntry?.serviceId} location={previewEntry?.location} sourcePath={page.path} copy={quoteCompositionCopy(page,visible)}/>:undefined} draftPreview scopeSources={scopeSources} locationLabel={locationLabel} publicPaths={destinations} family={family} articles={articles} services={services} page={page} blocks={visible} editor={embedded ? { slots: visiblePlacements.map(slotKey), selected, onCommand: command } : undefined} /></SiteShell></div>;
}
