import { canonicalPath } from '../canonical-url';
import type { CompositionStore } from './schema';

export interface RecoveryCopy {
  tabTitle:string; label:string; heading:string; introduction:string;
  searchLabel:string; searchPlaceholder:string; searchButton:string;
  linksHeading:string; helpText:string; quoteLabel:string;
  resultsHeading:string; noResults:string;
  links:{label:string;href:string}[];
}
export interface RecoveryFields { recovery?:RecoveryCopy }
export const defaultRecovery:RecoveryCopy={
  tabTitle:'Page Not Found | Instant Cleaning Experts',label:'PAGE NOT FOUND',
  heading:'That Page Has Moved Out. Let Us Find You the Right One.',
  introduction:'The link is broken or the page has gone. Nothing you did. Search the site below, or pick one of the pages most people come for.',
  searchLabel:'Search Instant Cleaning Experts',searchPlaceholder:'Try bond cleaning, carpet or your suburb',searchButton:'Search the Site',
  linksHeading:'Most Visited Pages',helpText:'Rather talk to a person? Call 1800 934 009.',quoteLabel:'Get My Free Cleaning Quote',
  resultsHeading:'Results for "{words searched}"',noResults:'Nothing matched "{words searched}". Try one shorter word, such as oven or carpet, or call 1800 934 009.',
  links:[
    {href:'/services/end-of-lease-cleaning/',label:'End of lease cleaning: scope, extras and the Bond Back Guarantee*'},
    {href:'/services/end-of-construction-cleaning/',label:'End of construction cleaning, for after the builders leave'},
    {href:'/services/carpet-cleaning/',label:'Carpet cleaning by hot water extraction'},
    {href:'/services/house-cleaning/',label:'House cleaning, weekly or fortnightly'},
    {href:'/locations/',label:'Locations: Sydney, Brisbane, Gold Coast and more'},
    {href:'/pricing/',label:'Cleaning prices and estimates'},
  ],
};
export function validateRecovery(type:string,input:Record<string,unknown>):RecoveryFields {
  if(input.recovery===undefined)return {};
  if(type!=='B39'||!input.recovery||typeof input.recovery!=='object'||Array.isArray(input.recovery))throw new Error('Recovery copy belongs in B39.');
  const raw=input.recovery as Record<string,unknown>,copy:Record<string,unknown>={};
  for(const key of Object.keys(defaultRecovery).filter(key=>key!=='links')){
    const value=raw[key];if(typeof value!=='string'||value.length>5000)throw new Error('Recovery copy must preserve text within its limits.');copy[key]=value;
  }
  if(!Array.isArray(raw.links)||raw.links.length>12)throw new Error('Use at most 12 recovery destinations.');
  copy.links=raw.links.map(link=>{
    if(!link||typeof link.label!=='string'||link.label.length>500||typeof link.href!=='string'||link.href.length>200||!canonicalPath(link.href)||/^\/(?:404|search)(?:\/|$)/.test(link.href))throw new Error('Choose a safe internal recovery destination.');
    return {label:link.label,href:link.href};
  });
  return {recovery:copy as unknown as RecoveryCopy};
}

// A future approved system composition owns B39. Never select an unattached
// published block or any private draft; source imports remain a separate gate.
export function publishedRecovery(store:CompositionStore):RecoveryCopy {
  const pages=Object.values(store.pages).filter(r=>r.publishedRevision>0&&r.published.path==='/404');
  if(pages.length!==1)return defaultRecovery;
  for(const slot of pages[0].published.placements){
    const record=store.blocks[slot.ref];
    if(slot.enabled&&slot.type==='B39'&&record?.publishedRevision>0&&record.published.type==='B39'&&record.published.recovery)return record.published.recovery;
  }
  return defaultRecovery;
}
