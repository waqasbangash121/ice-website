import { ButtonLink, PageIntro, Section } from "@/components/ui/primitives";
import { defaultRecovery as copy } from "@/lib/blocks/recovery";
export default function NotFound() {
  return <Section><PageIntro eyebrow={copy.label} title={copy.heading}><p>{copy.introduction}</p></PageIntro><form action="/search/" method="get"><label className="field" htmlFor="site-query">{copy.searchLabel}<input id="site-query" name="q" maxLength={120} placeholder={copy.searchPlaceholder}/></label><button className="button button-primary" type="submit">{copy.searchButton}</button></form><div className="actions"><ButtonLink href="/get-a-free-quote">{copy.quoteLabel}</ButtonLink><ButtonLink href="/" variant="secondary">Back to Home</ButtonLink></div><p>{copy.helpText}</p></Section>;
}
