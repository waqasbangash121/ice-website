import { defaultListing, validateListing } from "./listing";
import type { ImportEvidence } from "./handoff-evidence";

type Field = ImportEvidence["fields"][number];

// Preserve supplier labels for display; IDs and search stems refer to the existing catalogue.
const topics = [
  {label:"End of lease and bond cleaning", serviceIds:["end-of-lease-cleaning"], keywords:["end of lease","end-of-lease","bond clean"]},
  {label:"Builders and construction cleans", serviceIds:["end-of-construction-cleaning"], keywords:["builder","construction clean"]},
  {label:"Carpet, pet urine and upholstery", serviceIds:["carpet-cleaning","pet-urine-removal","upholstery-cleaning"], keywords:["carpet","pet urine","upholstery"]},
  {label:"House cleaning and disinfection", serviceIds:["house-cleaning","disinfection-sanitisation"], keywords:["house clean","disinfection"]},
  {label:"Windows, glass, pressure washing", serviceIds:["window-cleaning","pressure-washing"], keywords:["window","glass","pressure wash"]},
  {label:"Tile, timber, commercial floors", serviceIds:["tile-grout-cleaning","hardwood-floor-cleaning","commercial-floor-cleaning"], keywords:["tile","timber","commercial floor"]},
  {label:"Moving in and moving out advice", serviceIds:[], keywords:["moving in","moving out","move-in","move-out","move in","move out","moving truck"]},
];

export function blogListingSource(fields: Field[], read: (field:Field) => string) {
  const source = (label:string) => {
    const f = fields.find(f => f.id === "page-046:B25:" + label);
    if (!f) throw new Error("Missing blog filter control: " + label);
    return read(f);
  };
  const filters = topics.map((topic, i) => {
    const label = source("Filter " + (i+1) + " label");
    if (topic.label !== label) throw new Error("Blog filter meaning changed; reconcile its catalogue mapping.");
    return {id:"source-filter-" + (i+1), label, serviceIds:topic.serviceIds, keywords:topic.keywords};
  });
  return validateListing({...defaultListing("blog"), searchPlaceholder:source("Search placeholder"), clearLabel:source("Reset label"), filters});
}
