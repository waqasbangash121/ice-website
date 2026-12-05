"use client";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { SiteShell } from "@/components/layout/site-shell";
import type { SiteSettings } from "@/lib/site-settings/schema";
import { BuilderIcon } from "./builder-icon";
const documentHtml = '<!doctype html><html lang="en-AU"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"></head><body></body></html>';
export function SiteSettingsPreview({ settings }: { settings: SiteSettings }) {
  const [mode, setMode] = useState<"desktop" | "mobile">("desktop");
  const [target, setTarget] = useState<HTMLElement | null>(null);
  const [available, setAvailable] = useState(0);
  const [height, setHeight] = useState(700);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => setAvailable(entry.contentRect.width));
    if (stage.current) observer.observe(stage.current);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (!target) return;
    const measure = () => setHeight(Math.max(400, Math.ceil(target.getBoundingClientRect().height)));
    const observer = new ResizeObserver(measure); observer.observe(target); measure();
    return () => observer.disconnect();
  }, [target]);
  function initialize() {
    const doc = frame.current?.contentDocument;
    if (!doc) return;
    doc.documentElement.className = document.documentElement.className;
    doc.body.className = document.body.className;
    document.querySelectorAll('link[rel="stylesheet"], style').forEach(style => doc.head.appendChild(style.cloneNode(true)));
    const style = doc.createElement("style");
    style.textContent = 'html,body{margin:0;min-height:0}body{overflow-x:hidden}.shell-content-gap{height:112px;display:grid;place-items:center;background:#f5f7fa;border-block:1px dashed #dbe3ec;color:#94a1af;font:12px Arial,sans-serif;letter-spacing:.02em}.site-footer{padding-block:40px}.site-footer .footer-bottom{margin-top:24px}';
    doc.head.appendChild(style);
    setTarget(doc.body);
  }
  const width = mode === "desktop" ? 1280 : 390;
  const scale = available ? Math.min(1, Math.max(.1, (available - 32) / width)) : .5;
  return <section className="website-settings-preview" aria-label="Live header and footer preview">
    <div className="shell-preview-toolbar"><div><span className="shell-preview-live"/> <strong>Live preview</strong><span className="shell-preview-draft">Draft</span></div><div className="shell-preview-devices" role="group" aria-label="Preview device"><button type="button" aria-label="Desktop preview" aria-pressed={mode === "desktop"} onClick={() => setMode("desktop")}><BuilderIcon name="monitor"/></button><button type="button" aria-label="Mobile preview" aria-pressed={mode === "mobile"} onClick={() => setMode("mobile")}><BuilderIcon name="phone"/></button></div></div>
    <div className="shell-preview-stage" ref={stage}><div className={`shell-preview-paper ${mode}`} style={{ width: width * scale, height: height * scale }}><iframe ref={frame} title="Live header and footer draft" srcDoc={documentHtml} onLoad={initialize} style={{ width, height, transform: `scale(${scale})`, transformOrigin: "top left" }}/></div></div>
    <div className="shell-preview-footer"><span>Unsaved edits appear here</span><span>{mode === "desktop" ? "Desktop" : "Mobile"} · {width}px</span></div>
    {target && createPortal(<div onClick={event => { if ((event.target as HTMLElement).closest("a")) event.preventDefault(); }}><SiteShell settings={settings} preview><div className="shell-content-gap">Page content</div></SiteShell></div>, target)}
  </section>;
}
