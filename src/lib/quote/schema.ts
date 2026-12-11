export const propertyTypes = ["house", "apartment", "townhouse", "studio", "commercial", "other"] as const;
export const furnishingOptions = ["unfurnished", "furnished", "partly-furnished", "unsure"] as const;
export const conditionOptions = ["mostly-clean","standard", "needs-attention", "unsure"] as const;
export const extraOptions = [
 {value:"carpets",label:"Carpet steam cleaning (rooms)",quantity:true},
 {value:"windows",label:"Accessible external windows up to 1.5 m (windows)",quantity:true},
 {value:"blinds",label:"Blinds wet wipe (blinds)",quantity:true},
 {value:"walls",label:"Standard wall washing (walls)",quantity:true},
 {value:"balcony",label:"Standard balcony or veranda (balconies)",quantity:true},
 {value:"dishwasher",label:"Dishwasher cleaning",quantity:true},
 {value:"fridge",label:"Inside small or standard fridge",quantity:true},
 {value:"garage",label:"Garage or external areas",quantity:false},
 {value:"microwave",label:"Microwave cleaning",quantity:false},
 {value:"flea_treatment",label:"Flea treatment",quantity:false},
 {value:"special_access",label:"High or inaccessible windows or unusual balcony",quantity:false},
 {value:"other",label:"Other service",quantity:false},
] as const;

export interface QuoteDetails {
  frequency?: string;
  kitchens?:string;
  livingAreas?:string;
  extraQuantities?:Record<string,number>;
  serviceId: string;
  location: string;
  property: string;
  bedrooms: string;
  bathrooms: string;
  furnished: string;
  condition: string;
  preferredDate: string;
  extras: string[];
  otherDescription: string;
  requirements: string;
}
export type QuoteErrors = Partial<Record<keyof QuoteDetails, string>>;
export interface SavedQuote {
  details: QuoteDetails;
  version: number;
  expiresAt: string;
  sourcePath: string;
  entryKey: string;
  localityId?: string;
}
export const emptyDetails: QuoteDetails = {
  serviceId: "", location: "", property: "", bedrooms: "", bathrooms: "",
  furnished: "", condition: "", preferredDate: "", extras: [],
  otherDescription: "", requirements: "",
};
export const draftLifetimeMs = 24 * 60 * 60 * 1000;

export const quoteSourcePaths = [
  "/", "/services", "/services/end-of-lease-cleaning", "/locations", "/locations/nsw",
  "/locations/nsw/suburbs/sydney", "/locations/nsw/suburbs/sydney/end-of-lease-cleaning",
  "/get-a-free-quote",
] as const;

/** Editable defaults for older drafts; raw API payload compatibility stays unchanged. */
export function editableQuoteDetails(details:QuoteDetails):QuoteDetails {
 const next={...details,extras:[...details.extras],...(details.extraQuantities?{extraQuantities:{...details.extraQuantities}}:{})};
 if(next.serviceId==="end-of-lease-cleaning"){
  if(next.property==="studio"){next.bedrooms="0";next.livingAreas="0";}
  next.kitchens??="1";next.livingAreas??=next.property==="studio"||next.bedrooms==="0"?"0":"1";
  const quantities={...next.extraQuantities};for(const option of extraOptions)if(option.quantity&&next.extras.includes(option.value))quantities[option.value]??=1;
  if(Object.keys(quantities).length)next.extraQuantities=quantities;
 }
 return next;
}
export const quotePolicyPaths = {
  terms: "/terms-and-conditions/",
  privacy: "/privacy-policy/",
  conditions: "/services/end-of-lease-cleaning/checklist/",
} as const;
