export interface EstimatorCopy {schema:1;inputHelper1:string;inputHelper2:string;inputHelper3:string;extraDescription1:string;extraDescription2:string;resultExplanation:string;changedNotice:string;actionLabel:string}
export function validateEstimatorCopy(input:unknown,allowIncomplete=false):EstimatorCopy {
 if(!input||typeof input!=="object"||(input as EstimatorCopy).schema!==1)throw Error("Use versioned estimator copy.");
 const result:Record<string,unknown>={schema:1},v=input as Record<string,unknown>;
 for(const key of ["inputHelper1","inputHelper2","inputHelper3","extraDescription1","extraDescription2","resultExplanation","changedNotice","actionLabel"]){if(typeof v[key]!=="string"||(!allowIncomplete&&!v[key].trim())||v[key].length>2000)throw Error("Complete every estimator copy field within 2,000 characters.");result[key]=v[key];}
 return result as unknown as EstimatorCopy;
}
