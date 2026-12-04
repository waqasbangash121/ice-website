import { BuilderIcon, type BuilderIconName } from "./builder-icon";

export function OpsMetric({ label, value, note, icon }: { label: string; value: number; note: string; icon: BuilderIconName }) {
  return <article className="ops-metric"><div className="ops-metric-top"><span>{label}</span><span className="ops-icon"><BuilderIcon name={icon}/></span></div><strong>{value.toLocaleString("en-AU")}</strong><p>{note}</p></article>;
}
export function OpsEmpty({ title, children, icon = "layers" }: { title: string; children: React.ReactNode; icon?: BuilderIconName }) {
  return <div className="ops-empty"><span className="ops-empty-icon"><BuilderIcon name={icon}/></span><h3>{title}</h3><div>{children}</div></div>;
}
export function OpsLoading({ name }: { name: string }) {
  return <div className="content-ops ops-loading" role="status" aria-label={`Loading ${name}`}><div className="ops-skeleton ops-skeleton-title"/><div className="ops-skeleton ops-skeleton-subtitle"/><div className="ops-metrics">{[0,1,2,3].map(n => <div key={n} className="ops-skeleton ops-skeleton-card"/>)}</div><div className="ops-skeleton ops-skeleton-panel"/><span className="sr-only">Loading {name}…</span></div>;
}
