import {estimatorToken} from "@/lib/quote/estimator-selection";
import {coverageSelection} from "@/lib/geography/national-coverage";
import {coverageLabel} from "@/lib/geography/coverage-model";
import { publicQuoteSourcePaths } from "@/lib/quote/source-paths";
import { quotePolicyPaths } from "@/lib/quote/schema";
import { ComposedServicePage } from "@/components/content/block-renderer";
import { getPublishedPageByPath } from "@/lib/blocks/public";
import { quoteCompositionCopy } from "@/lib/blocks/quote-composition";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Breadcrumbs } from "@/components/layout/breadcrumbs";
import { Container, PageIntro, Section } from "@/components/ui/primitives";
import { QuoteForm } from "@/components/quote/quote-form";
import { getServices } from "@/lib/content";
import { sydneyLabel } from "@/data/locations";

export const metadata: Metadata = {
  title: "Prepare Your Cleaning Quote",
  description: "Prepare and review your cleaning requirements with Instant Cleaning Experts. Online submission is currently disabled.",
};
async function QuoteJourney({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const params = await searchParams; const services = await getServices();
  const composition = await getPublishedPageByPath("/get-a-free-quote");
  const selectedCopy = composition ? quoteCompositionCopy(composition.page, composition.blocks) : {};
  // Submission states are retained privately while delivery is disabled. Exclude
  // them from client props too, rather than only hiding their visible rendering.
  const copy = { quoteForm: selectedCopy.quoteForm, quoteSummary: selectedCopy.quoteSummary };
  const serviceId = typeof params.service === "string" && services.some((item) => item.id === params.service) ? params.service : undefined;
  const coverage=typeof params.coverage==="string"?coverageSelection(params.coverage):null;
  const manual=typeof params.coverage_query==="string"&&params.coverage_query.length<=120&&!params.coverage_query.includes("|")&&!/[\u0000-\u001f\u007f]/.test(params.coverage_query)?params.coverage_query.trim():undefined;
  const location = coverage?coverageLabel(coverage):manual|| (params.area === sydneyLabel ? sydneyLabel : undefined);
  const publicPaths = await publicQuoteSourcePaths();
  const sourcePath = typeof params.from === "string" && publicPaths.has(params.from) ? params.from : "/get-a-free-quote";
  const eligiblePolicyPaths = Object.values(quotePolicyPaths).filter(path => publicPaths.has(path));
  const selectionKey=estimatorToken(params.selection);
  const journey = <QuoteForm selectionKey={selectionKey} copy={copy} services={services} key={`${serviceId}-${location}-${sourcePath}-${selectionKey||""}`} serviceId={serviceId} location={location} sourcePath={sourcePath} eligiblePolicyPaths={eligiblePolicyPaths} />;
  if (composition && composition.blocks.some(block => block.type === "B33")) return <ComposedServicePage {...composition} quoteJourney={journey}/>;
  return <><Container><Breadcrumbs seoPath="/get-a-free-quote" items={[{ label: "Get a Free Quote" }]} /><PageIntro eyebrow="Your Space. Your Requirements." title="Let’s Plan Your Clean"><p>Choose your service, describe your property and review the details. Your final scope and quote are confirmed with the team.</p></PageIntro></Container><Section className="tinted">{journey}</Section></>;
}
export default function QuotePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <><Suspense fallback={<p role="status">Loading your quote journey…</p>}><QuoteJourney searchParams={searchParams} /></Suspense><noscript><p>This quote preview needs JavaScript. Please call <a href="tel:1800934009">1800 934 009</a> to discuss your clean.</p></noscript></>;
}
