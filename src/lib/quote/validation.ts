import {serviceDate} from "./service-date";
import { services } from "../../data/services";
import {
  conditionOptions, emptyDetails, extraOptions, furnishingOptions,
  propertyTypes, type QuoteDetails, type QuoteErrors,
} from "./schema";

export function validateDetails(input: unknown, complete = false, catalogue: readonly { id: string }[] = services, now=new Date()) {
  const errors: QuoteErrors = {};
  const details: QuoteDetails = { ...emptyDetails, extras: [] };
  if (!input || typeof input !== "object" || Array.isArray(input)) {
    return { details, errors: { serviceId: "Enter your cleaning details." } as QuoteErrors };
  }
  const value = input as Record<string, unknown>;
  for (const key of ["serviceId","location","property","bedrooms","bathrooms","furnished","condition","preferredDate","otherDescription","requirements"] as const) {
    const limit = key === "requirements" || key === "otherDescription" ? 500 : key === "location" ? 120 : 64;
    if (typeof value[key] !== "string" || value[key].length > limit) {
      errors[key] = `Enter a valid value of no more than ${limit} characters.`;
    } else {
      details[key] = key==="requirements"||key==="otherDescription"?value[key].replace(/\r\n?/g,"\n").replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g,""):value[key].trim().replace(/[\u0000-\u001f\u007f]/g, " ");
    }
  }
  if (value.frequency !== undefined) {
    if (typeof value.frequency !== "string" || !["", "one-off", "weekly", "fortnightly", "monthly"].includes(value.frequency)) errors.frequency = "Choose a listed cleaning frequency.";
    else details.frequency = details.serviceId === "end-of-lease-cleaning" ? "one-off" : value.frequency;
  }
  if (!Array.isArray(value.extras) || value.extras.length > extraOptions.length ||
      value.extras.some((item) => !extraOptions.some((option) => option.value === item))) {
    errors.extras = "Choose from the listed additional requirements.";
  } else {
    details.extras = [...new Set(value.extras)] as string[];
  }
  for(const key of ["kitchens","livingAreas"] as const)if(value[key]!==undefined){if(typeof value[key]!=="string"||!(key==="livingAreas"?/^[0-3]$/:/^[1-3]$/).test(value[key] as string))errors[key]="Choose a listed room count.";else details[key]=value[key] as string;}
  if(details.livingAreas==="0"&&details.property!=="studio"&&details.bedrooms!=="0")errors.livingAreas="Choose separate living areas, or choose Studio.";
  if(value.extraQuantities!==undefined){const q=value.extraQuantities;if(!q||typeof q!=="object"||Array.isArray(q)||Object.keys(q).length>7)errors.extraQuantities="Use the listed extra-service quantities.";else{details.extraQuantities={};for(const [key,n]of Object.entries(q)){if(!extraOptions.some(e=>e.value===key&&e.quantity)||!details.extras.includes(key)||!Number.isInteger(n)||typeof n!=="number"||n<1||n>30)errors.extraQuantities="Choose whole quantities from 1 to 30 for selected services.";else details.extraQuantities[key]=n;}}}
  if (details.serviceId && !catalogue.some((service) => service.id === details.serviceId)) errors.serviceId = "Choose a listed service.";
  if (details.property && !propertyTypes.some((item) => item === details.property)) errors.property = "Choose a listed property type.";
  if (details.furnished && !furnishingOptions.some((item) => item === details.furnished)) errors.furnished = "Choose a furnishing option.";
  if (details.condition && !conditionOptions.some((item) => item === details.condition)) errors.condition = "Choose a property condition.";
  if (details.bedrooms && !/^[0-8]$/.test(details.bedrooms)) errors.bedrooms = "Choose between 0 and 8 bedrooms.";
  if (details.bathrooms && !/^[1-6]$/.test(details.bathrooms)) errors.bathrooms = "Choose between 1 and 6 bathrooms.";
  if (details.preferredDate) {
    const date = new Date(details.preferredDate + "T00:00:00Z");
    const today=serviceDate(now,details.location);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(details.preferredDate) ||
        !Number.isFinite(date.getTime()) ||
        date.toISOString().slice(0, 10) !== details.preferredDate ||
        details.preferredDate < today) errors.preferredDate = "Choose a valid upcoming date.";
  }
  if (details.serviceId !== "end-of-lease-cleaning") {
    details.bedrooms = ""; details.bathrooms = ""; details.furnished = "";
    details.condition = ""; details.extras = []; details.otherDescription = "";
    delete details.kitchens;delete details.livingAreas;delete details.extraQuantities;delete errors.kitchens;delete errors.livingAreas;delete errors.extraQuantities;
    delete errors.bedrooms; delete errors.bathrooms; delete errors.furnished;
    delete errors.condition; delete errors.extras; delete errors.otherDescription;
  } else if (details.property === "studio") {
    details.bedrooms = "0";
    if(details.livingAreas!==undefined)details.livingAreas="0";
    delete errors.bedrooms;
  }
  if (!details.extras.includes("other")) details.otherDescription = "";
  if (complete) {
    if (!details.serviceId) errors.serviceId = "Choose a cleaning service.";
    if (details.location.length < 2) errors.location = "Enter your suburb or postcode.";
    if (!details.property) errors.property = "Choose a property type.";
    if (details.serviceId === "end-of-lease-cleaning") {
      if (!details.bedrooms) errors.bedrooms = "Choose the number of bedrooms.";
      if (!details.bathrooms) errors.bathrooms = "Choose the number of bathrooms.";
      if (!details.furnished) errors.furnished = "Choose a furnishing option.";
      if (!details.condition) errors.condition = "Choose a property condition.";
      if (details.extras.includes("other") && !details.otherDescription.trim()) errors.otherDescription = "Describe your other requirements.";
    }
  }
  return { details, errors };
}
