import type { ImportEvidence } from './handoff-evidence';
import type { ImportOperation } from './handoff-import';
import type { EvidenceEntry } from './evidence';

type ReadField = (f:ImportEvidence['fields'][number], sources:ReadonlyMap<string,Uint8Array>) => unknown;

/** Original review text is an import source, not proof of permission, date or publication. */
export function projectReviewCollection(itemId:string, type:string, evidence:ImportEvidence,
  sources:ReadonlyMap<string,Uint8Array>, read:ReadField) {
  if (!((type === 'B13' && ['page-050','page-053'].includes(itemId)) ||
        (type === 'B30' && itemId === 'page-050'))) return;
  const fields = evidence.fields.filter(f => f.itemId === itemId && f.block === type);
  const prefix = itemId + ':' + type + ':';
  const heading = fields.find(f=>f.id === prefix + 'Heading');
  if (!heading) throw new Error('Missing source review heading.');
  const bytes = sources.get(heading.source.path);
  if (!bytes) throw new Error('Missing original review source.');
  const holds = evidence.holds.filter(h=>h.itemId === itemId && h.block === type);
  if (itemId === 'page-050' && type === 'B13') {
    if (holds.length !== 1 || holds[0].fieldId !== prefix + 'Review source and date (each card)' ||
        holds[0].instruction !== 'DO NOT BUILD') throw new Error('Review source/date omission changed.');
  } else if (holds.length) throw new Error('Review source has additional holds.');

  const used = new Set<string>();
  function copy(label:string) {
    const f = fields.find(f=>f.id === prefix + label);
    if (!f || f.source.path !== heading!.source.path || f.source.sha256 !== heading!.source.sha256 ||
        holds.some(h=>h.fieldId === f.id)) throw new Error('Invalid review field source.');
    used.add(f.id);
    const value = read(f,sources);
    if (typeof value !== 'string') throw new Error('Expected original review copy.');
    return {value,field:f};
  }
  const id = 'source-' + itemId + '-' + type.toLowerCase() + '-special';
  const collection = {schema:1, collectionMethod:'', moderation:'', entries:[] as EvidenceEntry[]};
  const content:Record<string,unknown> = {id,type,title:copy('Heading').value,body:'',eyebrow:'',items:[],links:[],evidence:collection};
  const projections:ImportOperation['projections'] = [{pointer:'/title',fieldId:heading.id}];
  const anchor = type === 'B13' ? 'Review introduction' : 'Provenance summary';
  if (type === 'B30') collection.collectionMethod = copy(anchor).value;
  else {
    content.body = copy(anchor).value;
    projections.push({pointer:'/body',fieldId:prefix+anchor});
    const labels = fields.filter(f=>/:Review \d+ (?:text|quotation)$/.test(f.id));
    if (labels.length !== (itemId === 'page-050' ? 10 : 2)) throw new Error('Review inventory changed.');
    for (let n=1; n<=labels.length; n++) {
      const original = copy('Review ' + n + (itemId === 'page-050' ? ' text' : ' quotation'));
      const r = original.field.source;
      collection.entries.push({
        id:'evidence-source-review-' + n, title:itemId === 'page-050' ? copy('Review '+n+' name').value : '',
        text:original.value, sourceReference:`${r.path}#bytes=${r.start}-${r.end};sha256=${r.sha256}`,
        observedOn:'', permissionReference:'', reviewedBy:'', reviewedOn:'', sourceUrl:'', jobReference:'',
        serviceId:'', localityId:'', held:true,
      });
    }
  }
  projections.push({pointer:'/evidence',fieldId:prefix+anchor,transform:{kind:'held-review-collection-v1'}});
  const operation:ImportOperation = {kind:'blocks',id,itemId,version:null,content,projections,
    source:{...heading.source,start:0,end:bytes.length}};
  return {operation,usedFields:[...used]};
}
