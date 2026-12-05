import test from "node:test";
import assert from "node:assert/strict";
import { renderToStaticMarkup } from "react-dom/server";
import { ServiceCatalogue } from "../src/components/content/service-catalogue";
import type { Service } from "../src/types/content";
const services: Service[] = [{id:"zeta",slug:"zeta",name:"Zeta",category:"Home and moving",summary:"Zeta details"},{id:"alpha",slug:"alpha",name:"Alpha",category:"Home and moving",summary:"Alpha details"}];
test("catalogue renders authored order, grouping labels and empty state", () => {
  const settings = {limit:1,actionLabel:"Discover",emptyText:"No published matches",sort:"name" as const,groupByCategory:true,categoryLabels:[{category:"Home and moving",label:"For your home"}]};
  const html = renderToStaticMarkup(<ServiceCatalogue services={services} settings={settings} directory/>);
  assert.match(html,/For your home/); assert.match(html,/Discover.*Alpha/); assert.ok(!html.includes("Zeta details"));
  const flat = renderToStaticMarkup(<ServiceCatalogue services={services} settings={{...settings,limit:0,groupByCategory:false}} directory/>);
  assert.ok(!flat.includes("For your home")); assert.ok(flat.indexOf("Alpha details") < flat.indexOf("Zeta details"));
  assert.match(renderToStaticMarkup(<ServiceCatalogue services={[]} settings={settings} directory/>),/No published matches/);
});
