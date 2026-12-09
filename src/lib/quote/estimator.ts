import raw from "@/data/estimator-pricing.json";
import {validateDetails} from "./validation";
import {serviceDate} from "./service-date";
import type {QuoteDetails} from "./schema";
export const wireExtras:Record<string,string>={carpets:"carpet_steam",windows:"external_windows",blinds:"blinds",walls:"full_wall_washing",balcony:"balcony_veranda",dishwasher:"dishwasher",fridge:"fridge",garage:"garage",microwave:"microwave",flea_treatment:"flea_treatment",special_access:"special_access",other:"other"};
export interface PriceLine {label:string;quantity:number;unit?:string;min_cents:number;max_cents:number}
export interface Estimate {tailored:boolean;min_cents:number|null;max_cents:number|null;lines:PriceLine[];separately_quoted:string[];priority:boolean;version:string}
export interface PricingData {schema:number;complete:boolean;version:string;matrix:Record<string,Omit<Estimate,"version">>;extras:Record<string,Record<string,{min_cents:number;max_cents:number;lines:PriceLine[];separately_quoted?:string[]}>>;separate:Record<string,string[]>;branches:Record<string,Omit<Estimate,"version">>;priority:{min_cents:number;max_cents:number;lines:PriceLine[]}|null}
export const pricing=raw as unknown as PricingData;
export function estimatorDetails(input:QuoteDetails,now=new Date()){const {details,errors}=validateDetails({...input,serviceId:"end-of-lease-cleaning",location:input.location||"Estimator"},true,undefined,now);delete errors.location;
 if(!["apartment","house","townhouse","studio","other"].includes(details.property))errors.property="Choose a listed property type.";
 if(!/^[0-7]$/.test(details.bedrooms)||details.bedrooms==="0"&&details.property!=="studio")errors.bedrooms="Choose Studio or a listed bedroom count.";
 if(!/^[1-5]$/.test(details.bathrooms))errors.bathrooms="Choose a listed bathroom count.";
 if(!["unfurnished","furnished","partly-furnished"].includes(details.furnished))errors.furnished="Choose a listed furnishing option.";
 if(!details.kitchens||!details.livingAreas)errors.kitchens="Choose the kitchen and living area counts.";
 for(const e of details.extras)if(wireExtras[e]&&["carpets","windows","blinds","walls","balcony","dishwasher","fridge"].includes(e)&&!details.extraQuantities?.[e])errors.extraQuantities="Enter quantities for selected services.";
 if(Object.keys(errors).length)throw Error(Object.values(errors)[0]);details.location=input.location;return details;}
export function referenceInput(details:QuoteDetails){return {bedrooms:details.bedrooms,bathrooms:details.bathrooms,property_type:details.property,condition:({"mostly-clean":"well_maintained",standard:"standard","needs-attention":"heavily_soiled",unsure:"unsure"} as Record<string,string>)[details.condition],furnished:({unfurnished:"no",furnished:"yes","partly-furnished":"partial"} as Record<string,string>)[details.furnished],kitchens:details.kitchens||"1",lounges:details.livingAreas||"1"};}
export function calculateEstimate(input:QuoteDetails,now=new Date(),rules:PricingData=pricing):Estimate{
 if(!rules.complete)throw Error("Estimates are temporarily unavailable. Ask our team for a confirmed quote.");
 const d=estimatorDetails(input,now),i=referenceInput(d),key=[i.bedrooms,i.bathrooms,i.property_type,i.condition].join("|");
 const base=rules.matrix[key]||(["heavily_soiled","unsure"].includes(i.condition)?rules.matrix[[i.bedrooms,i.bathrooms,i.property_type,"standard"].join("|")]:undefined);if(!base)throw Error("This property needs a confirmed quote from our team.");
 let result:Estimate={...structuredClone(base),version:rules.version};
 for(const field of ["furnished","condition","kitchens","lounges"] as const){const branch=rules.branches[[i.property_type,field,i[field]].join("|")];if(branch?.tailored){result={...structuredClone(branch),version:rules.version};break;}}
 for(const code of d.extras){const wire=wireExtras[code],q=d.extraQuantities?.[code]||1;const extra=rules.extras[wire]?.[String(q)];
  if(extra){result.lines.push(...structuredClone(extra.lines));result.separately_quoted.push(...(extra.separately_quoted||[]));if(!result.tailored){result.min_cents!+=extra.min_cents;result.max_cents!+=extra.max_cents;}}
  else{const labels=rules.separate[wire];if(!labels)throw Error("Ask our team to confirm this additional service.");result.separately_quoted.push(...labels);}
 }
 const today=serviceDate(now,d.location),tomorrow=new Date(today+"T00:00:00Z");tomorrow.setUTCDate(tomorrow.getUTCDate()+1);
 if(d.preferredDate&&(d.preferredDate===today||d.preferredDate===tomorrow.toISOString().slice(0,10))&&rules.priority){result.priority=true;result.lines.push(...structuredClone(rules.priority.lines));if(!result.tailored){result.min_cents!+=rules.priority.min_cents;result.max_cents!+=rules.priority.max_cents;}}
 result.separately_quoted=[...new Set(result.separately_quoted)];return result;
}
export const estimateMoney=(cents:number)=>new Intl.NumberFormat("en-AU",{style:"currency",currency:"AUD",maximumFractionDigits:2,minimumFractionDigits:0}).format(cents/100);
