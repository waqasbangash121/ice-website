import {validateDetails} from "./validation";
import {extraOptions,type QuoteDetails} from "./schema";
export function estimatorSelection(raw:unknown):QuoteDetails|undefined{
 if(typeof raw!=="string"||raw.length>4000)return;
 try{const value=JSON.parse(raw);if(!value||value.serviceId!=="end-of-lease-cleaning")return;
 const {details,errors}=validateDetails({...value,location:"Estimator entry"},true);delete errors.location;
 if(Object.keys(errors).length||!["apartment","house","townhouse","studio","other"].includes(details.property))return;
 if(details.bedrooms==="0"&&details.property!=="studio")return;
 if(!details.kitchens||!details.livingAreas||!/^[0-7]$/.test(details.bedrooms)||!/^[1-5]$/.test(details.bathrooms)||!["unfurnished","furnished","partly-furnished"].includes(details.furnished)||extraOptions.some(e=>e.quantity&&details.extras.includes(e.value)&&!details.extraQuantities?.[e.value]))return;
 details.location="";details.requirements="";details.frequency="one-off";return details;
 }catch{return;}
}
export function estimatorToken(raw:unknown){return typeof raw==="string"&&/^[a-f0-9]{64}$/.test(raw)?raw:undefined;}
export function storedEstimatorSelection(key:string|undefined){if(!key||!estimatorToken(key))return;try{const item=JSON.parse(sessionStorage.getItem("ice-estimator-"+key)||"null");if(!item||typeof item.createdAt!=="number"||Date.now()-item.createdAt>86400000||item.createdAt>Date.now())return;return estimatorSelection(JSON.stringify(item.details));}catch{return;}}
