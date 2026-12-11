import type { ImportEvidence } from './handoff-evidence';
import type { ImportOperation } from './handoff-import';

type Field = ImportEvidence['fields'][number];

/** Only these source shapes have a lossless, field-level omission contract.
 * Compare the entire draft on import so a caption, third criterion or authored
 * contents link cannot slip in through a different CMS field. */
export function omittedFieldDraft(
  item: string, type: string, evidence: ImportEvidence, sources: ReadonlyMap<string,Uint8Array>,
  original: (f: Field, sources: ReadonlyMap<string,Uint8Array>) => unknown,
  href: (raw: string,index: number) => string,
): ImportOperation | undefined {
  const holds = evidence.holds.filter(h => h.itemId === item && h.block === type);
  if (holds.length !== 1) return;
  const hold = holds[0], prefix = `${item}:${type}:`;
  const hero = ['page-058','page-059','page-060','page-061'].includes(item) && type === 'B01' &&
    hold.fieldId === prefix + 'Photo caption' && ['LEAVE BLANK','DO NOT BUILD'].includes(hold.instruction);
  const contents = ['page-058','page-059'].includes(item) && type === 'B20' &&
    hold.fieldId === prefix + 'Contents link 1 label' && hold.instruction === 'BUILD FROM THE POLICY TEXT';
  const partner = item === 'page-052' && type === 'B32' &&
    hold.fieldId === prefix + 'Criteria item 3' && hold.instruction === 'LEAVE BLANK';
  if (!hero && !contents && !partner) return;

  const fields = evidence.fields.filter(f => f.itemId === item && f.block === type);
  const title = fields.find(f => f.id === prefix + (hero ? 'H1' : 'Heading'));
  const bytes = title && sources.get(title.source.path);
  if (!title || !bytes) throw new Error('Missing original field-omission source.');
  const projections: ImportOperation['projections'] = [];
  function copy(suffix:string, pointer:string) {
    const f = fields.find(f => f.id === prefix + suffix);
    if (!f || f.id === hold.fieldId) throw new Error('Invalid field for the source omission.');
    const text = original(f,sources);
    if (typeof text !== 'string') throw new Error('Missing original field text.');
    projections.push({pointer,fieldId:f.id});
    return text;
  }
  const id = 'source-' + item + '-' + type.toLowerCase() + (hero ? '' : '-special');
  const content: Record<string,unknown> = {id,type,title:copy(hero ? 'H1' : 'Heading','/title'),body:'',eyebrow:'',items:[],links:[]};
  if (hero) {
    content.eyebrow = copy('Eyebrow','/eyebrow');
    content.body = copy('Lead paragraph','/body');
    const label = copy('CTA label','/actions/0/label');
    const targets = fields.filter(f => f.labelFieldId === prefix + 'CTA label');
    if (targets.length !== 1) throw new Error('Expected one exact hero action.');
    const destination = original(targets[0],sources);
    if (typeof destination !== 'string' || destination.includes(';')) throw new Error('Expected one original destination.');
    const url = href(destination,0);
    content.actions = [{label,href:url.startsWith('#') ? evidence.routes[item] + url : url,secondary:false}];
    projections.push({pointer:'/actions/0/href',fieldId:targets[0].id,transform:{kind:'source-href-v1',index:0}},
      {pointer:'/actions/0/secondary',fieldId:prefix+'CTA label',transform:{kind:'action-secondary-v1'}});
  }
  if (partner) {
    content.partner = {schema:1, proposition:copy('Partner proposition','/partner/proposition'),
      criteria:[copy('Criteria item 1','/partner/criteria/0'),copy('Criteria item 2','/partner/criteria/1')],
      enquiryHref:'', nextSteps:'', sourceReference:'', reviewedBy:'', reviewedOn:''};
  }
  return {kind:'blocks',id,itemId:item,version:null,source:{...title.source,start:0,end:bytes.length},content,projections};
}
