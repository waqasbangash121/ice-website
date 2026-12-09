import data from "@/data/national-coverage.json";
import type {CoverageSelection} from "./coverage-model";
const rows:CoverageSelection[]=data.rows.map(r=>({id:r[8],suburb:r[0],postcode:r[1],state:r[2],result:r[6] as "Yes"|"Ask",city:r[5],cityPage:r[7],localityId:r[9]}));
const byId=new Map(rows.map(r=>[r.id,r]));
const normalize=(s:string)=>s.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim().replace(/[,\s]+/g," ");
export function coverageSelection(id:string){return byId.get(id)||null;}
export function coverageMatches(raw:string){if(raw.length>120||/[\u0000-\u001f\u007f]/.test(raw))return [];const q=normalize(raw);if(/^\d/.test(q)&&!/^\d{4}$/.test(q))return [];if(!/^\d{4}$/.test(q)&&q.replace(/[^a-z]/g,"").length<2)return [];
 const terms=q.split(" ");return rows.filter(r=>/^\d{4}$/.test(q)?r.postcode===q:terms.every(t=>normalize(r.suburb+" "+r.postcode+" "+r.state).split(" ").some(word=>word.startsWith(t)))).sort((a,b)=>a.suburb.localeCompare(b.suburb,"en-AU")||a.postcode.localeCompare(b.postcode)||a.state.localeCompare(b.state)).slice(0,10);}
export const coverageProvenance={sourceSha256:data.sourceSha256,csvSha256:data.csvSha256,rows:rows.length,yes:rows.filter(r=>r.result==="Yes").length,ask:rows.filter(r=>r.result==="Ask").length};

const byLabel=new Map(rows.map(r=>[normalize(r.suburb+", "+r.postcode+", "+r.state),r]));
export function coverageSelectionByLabel(label:string){return byLabel.get(normalize(label))||null;}
