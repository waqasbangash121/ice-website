/** Stand-off heading ranges preserve supplied legal text, whitespace and characters. */
export interface LegalSourceDocument {schema:1;text:string;headings:{id:string;start:number;end:number;level:3|4|5}[]}
export function sameLegalSource(original: LegalSourceDocument, candidate?: LegalSourceDocument) {
  return !!candidate && original.schema === candidate.schema && original.text === candidate.text &&
    original.headings.length === candidate.headings.length && original.headings.every((heading, index) => {
      const other = candidate.headings[index];
      return heading.id === other.id && heading.start === other.start && heading.end === other.end && heading.level === other.level;
    });
}
const terms=new Set(['Terms and Conditions','Interpretation','Inappropriate Behaviour','Pricing','Access','Job Postponements','Cancellations / Refunds','Payment','Bond Return Guarantee','Claims','Complaints']);
export function projectLegalSource(text:string,itemId:string):LegalSourceDocument{
 if(!['page-058','page-059'].includes(itemId))throw new Error('No approved legal source mapping for this identity.');
 const headings:LegalSourceDocument['headings']=[];
 for(const match of text.matchAll(/[^\r\n]+/g)){const label=match[0];const isHeading=itemId==='page-058'?/^(PURPOSE|SCOPE|RESPONSIBILITY|\d+(?:\.\d+)?\.? [A-Z][^\r\n]*)$/.test(label):terms.has(label);if(isHeading)headings.push({id:`policy-${itemId.slice(5)}-${headings.length+1}`,start:match.index!,end:match.index!+label.length,level:itemId==='page-058'&&/^\d+\.\d/.test(label)?5:itemId==='page-058'&&/^\d/.test(label)?4:3});}
 if(!headings.length)throw new Error('Source contains no mapped policy headings.');return{schema:1,text,headings};
}
export function validateLegalSource(value:LegalSourceDocument){if(!value||value.schema!==1||typeof value.text!=='string'||!value.text.trim()||value.text.length>100000||!Array.isArray(value.headings)||!value.headings.length||value.headings.length>80)throw new Error('Invalid source-backed legal document.');let end=0;const ids=new Set<string>();for(const h of value.headings){if(!h||!/^policy-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(h.id)||ids.has(h.id)||!Number.isInteger(h.start)||!Number.isInteger(h.end)||h.start<end||h.end<=h.start||h.end>value.text.length||![3,4,5].includes(h.level)||/[\r\n]/.test(value.text.slice(h.start,h.end)))throw new Error('Invalid legal heading range.');ids.add(h.id);end=h.end;}return value;}
