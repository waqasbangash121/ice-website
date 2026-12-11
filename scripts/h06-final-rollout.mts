/** Offline draft inputs for H06 pages 049–061. No database or CMS client is used. */
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ComposedServicePage } from '../src/components/content/block-renderer';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { loadHandoffEvidence } from './handoff-evidence.mjs';
import { projectAuthoredBlocks } from './verify-authored-source.mjs';
import { projectSimpleSource, simpleTypes, type ButtonJoin, type SentenceJoin } from './h06-first-wave-blocks.mjs';
import { finalSpecialOperations } from './h06-final-special.mjs';
import { sourceOmissionDraft, sourceValue } from '../src/lib/blocks/handoff-evidence';
import { importHash, importBaseline, planHandoffImport, type HandoffImport } from '../src/lib/blocks/handoff-import';
import { projectReviewCollection } from '../src/lib/blocks/handoff-review-source';
import { visibleEvidence } from '../src/lib/blocks/evidence';
import { sourceLayout } from '../src/lib/blocks/handoff-layout';
import { validatePage, type PageComposition, type CompositionStore } from '../src/lib/blocks/schema';
import { policyContents, type PolicyDocument } from '../src/lib/blocks/policy';

const readJson = async <T,>(path: string): Promise<T> => JSON.parse(await readFile(path, 'utf8'));
const { evidence, sources } = await loadHandoffEvidence();
const index = await readJson<{item_id:string; path:string; source:string; sha256:string; template:string; source_blocks:string[]}[]>('docs/handoff-audit/pages.json');
const pages = index.filter(p => p.item_id >= 'page-049' && p.item_id <= 'page-061');
assert.equal(pages.length, 13);
const ids = new Set(pages.map(p => p.item_id));
type MediaCheck = {itemId:string;rowId:string;measured:{sha256:string}|null;placement:string;defaultHeld:boolean};
type Navigation = {originalSha256:string; sourceFiles:Record<string,string>; pages:Record<string,{
  path:string; unresolvedParents:string[]; patch:Pick<PageComposition, 'breadcrumbLabel'|'breadcrumbParents'>;
}>};
const [buttons, sentences, images, legalChecks, navigation, pilots, serviceCatalogue] = await Promise.all([
  readJson<ButtonJoin[]>('docs/handoff-conflicts/button-link-joins.json'),
  readJson<SentenceJoin[]>('docs/handoff-conflicts/sentence-link-joins.json'),
  readJson<{checks:MediaCheck[]}>('docs/h02-media/source-verification.json'),
  readJson<{checks:{itemId:string; textSha256:string; headings:number}[]}>('docs/h02-policy/source-verification.json'),
  readJson<Navigation>('.data/h06/navigation.json'),
  readJson<{pages:{itemId:string; id:string; placements:PageComposition['placements']}[]}>('docs/h03/assembly.json'),
  readJson<{id:string;published_slug:string}[]>('docs/handoff-inventory/services.json'),
]);
assert.equal(navigation.originalSha256, evidence.originalSha256);
const { operations } = await projectAuthoredBlocks(evidence, sources, ids);
operations.push(...await finalSpecialOperations(evidence, sources, sentences));
const reviewFieldIds = new Set<string>();
for (const p of pages) {
  for (const type of p.source_blocks) {
    const omission = sourceOmissionDraft(p.item_id,type,evidence,sources);
    if (omission) operations.push(omission);
    const review = projectReviewCollection(p.item_id,type,evidence,sources,sourceValue);
    if (review) {
      operations.push(review.operation);
      for (const id of review.usedFields) reviewFieldIds.add(id);
    }
  }
  for (const type of simpleTypes) {
    if (!p.source_blocks.includes(type) || evidence.holds.some(h => h.itemId === p.item_id && h.block === type)) continue;
    operations.push(projectSimpleSource(p.item_id, type, evidence, sources, buttons, sentences));
  }
}
const holdFingerprint = importHash(evidence.holds), bindingFingerprint = importHash(evidence.bindings);
assert.equal(evidence.holds.length, 90);
assert.equal(Object.keys(evidence.bindings).length, 20);

// An empty disposable target exercises command creation, lossless validation and
// replay. Its baseline is never included in an operator-facing active batch.
const disposable: CompositionStore = {schemaVersion:2, blocks:{}, pages:{}, templates:{}};
const batch: HandoffImport = {
  schema:1, key:'h06-final-source-preview', sourceVersion:'2026-12-05',
  evidenceHash:importHash(evidence), baseline:importBaseline(disposable, []), operations,
  futureTargets:Object.entries(evidence.routes).map(([itemId,path]) => ({itemId,path})),
};
const plan = planHandoffImport(disposable, batch, [], sources, 'H06 local draft verification', evidence);
assert.equal(plan.diff.length, operations.length);
assert.equal(Object.keys(disposable.blocks).length, 0);
for (const op of operations) {
  assert.deepEqual(plan.next.blocks[op.id].draft, op.content);
  assert.equal(plan.next.blocks[op.id].publishedRevision, 0);
  const block = plan.next.blocks[op.id].draft;
  if (block.evidence) assert.deepEqual(visibleEvidence(block.type,block.evidence,{serviceId:''}),[]);
}
assert.ok(planHandoffImport(plan.next, batch, [], sources, 'H06 local draft verification', evidence).replayed);
const prepared = new Set<string>(reviewFieldIds);
for (const op of operations) {
  for (const p of op.projections) {
    prepared.add(p.fieldId);
    if (p.transform?.kind === 'inline-link-v1') {
      prepared.add(p.transform.anchorFieldId);
      prepared.add(p.transform.hrefFieldId);
    }
    if (p.transform?.kind === 'source-inline-v1') prepared.add(p.transform.hrefFieldId);
  }
}
const manifests = pages.map(p => {
  const item = p.item_id, holds = evidence.holds.filter(h => h.itemId === item);
  const blocks = operations.filter(op => op.itemId === item);
  const media = images.checks.filter(row => row.itemId === item);
  assert.equal(evidence.routes[item], p.path);
  const bytes = sources.get(p.source);
  assert.ok(bytes);
  assert.equal(createHash('sha256').update(bytes).digest('hex'), p.sha256.toLowerCase());
  const fields = evidence.fields.filter(f => f.itemId === item).map(f => {
    // Recheck every span even when the associated field is intentionally private.
    const exact = sourceValue(f, sources);
    const hold = holds.find(h => h.fieldId === f.id);
    let disposition = 'awaiting-source-layout-projection';
    if (hold) disposition = hold.instruction;
    else if (reviewFieldIds.has(f.id)) disposition = 'private-review-source-unapproved';
    else if (prepared.has(f.id)) disposition = 'draft-block-projection';
    else if (f.block === 'META') disposition = 'page-metadata-input';
    else if (f.id.endsWith(':Photo caption')) disposition = 'caption-awaiting-media-review';
    else if (item === 'page-060' && f.block === 'B20') disposition = 'hide-contents-with-held-statement';
    else if (item === 'page-053' && f.block === 'B13') disposition = 'awaiting-proof-permission-and-review';
    else if (holds.some(h => h.block === f.block)) disposition = 'private-source-in-guarded-block';
    else if (['page-058','page-059'].includes(item) && f.id.endsWith(':B37:Policy text')) disposition = 'resolved-by-exact-policy-companion';
    return {fieldId:f.id,source:f.source,disposition,holdId:hold?.id ?? null,value:exact};
  });
  const projectionFor = (type: string) => blocks.find(op => op.content.type === type)?.id ?? null;
  const layout = sourceLayout(bytes, item, p.path);
  const nav = navigation.pages[item.slice(-3)];
  assert.equal(navigation.sourceFiles[p.source], p.sha256.toLowerCase());
  assert.equal(nav.path, p.path);
  assert.deepEqual(nav.unresolvedParents, []);
  assert.deepEqual(layout.placements.map(slot => slot.block), p.source_blocks.filter(t => t !== 'META'));
  const draftOrder = layout.placements.map(slot => ({
    type:slot.block, slot:slot.id, rule:slot.rule, blockId:projectionFor(slot.block),
    privateProof: ['B13','B30'].includes(slot.block),
    holdIds:holds.filter(h => h.block === slot.block).map(h => h.id),
  }));
  const value = (fieldId:string) => {
    const f = fields.find(f => f.fieldId === item + ':' + fieldId);
    assert.ok(f && typeof f.value === 'string');
    return f.value;
  };
  const pilot = pilots.pages.find(p => p.itemId === item);
  assert.ok(!evidence.bindings[item], item + ' now has a tracker binding; reconcile this item before reuse');
  const service = item === 'page-056' ? serviceCatalogue.find(s=>s.published_slug==='end-of-lease-cleaning') : undefined;
  if (item === 'page-056') assert.ok(service && p.path === '/services/' + service.published_slug + '/rectification/');
  const page: PageComposition = {
    id:pilot?.id ?? 'h06-' + item, path:p.path.replace(/\/$/,''), serviceId:service?.id ?? '',
    template:layout.id, title:value('META:SEO title'), description:value('META:Meta description'),
    intent:value('B01:H1'), ...nav.patch,
    placements:draftOrder.map(slot => ({slot:slot.slot,type:slot.type,ref:slot.privateProof ? '' : slot.blockId ?? '',
      enabled:!slot.privateProof && Boolean(slot.blockId) || slot.rule === 'R'})),
  };
  if (pilot) assert.deepEqual(page.placements, pilot.placements);
  // A required slot with an empty ref is legal only for a private, incomplete draft.
  const localLayout = {draft:layout, published:structuredClone(layout), version:1, publishedRevision:0,
    status:'draft' as const, owner:'H06 local draft verification', source:p.source, history:[]};
  assert.deepEqual(validatePage(page,page,plan.next.blocks,{[layout.id]:localLayout},false,true,Object.values(evidence.routes)),page);
  const policy = blocks.find(op => op.content.type === 'B37')?.content.policy as PolicyDocument | undefined;
  const contents = policy ? policyContents(policy).map(c => ({id:c.id, label:c.heading})) : [];
  if (policy) {
    const check = legalChecks.checks.find(row => row.itemId === item);
    assert.ok(check && policy.sourceDocument);
    assert.equal(createHash('sha256').update(policy.sourceDocument.text).digest('hex'), check.textSha256);
    assert.equal(contents.length, check.headings);
    assert.equal(new Set(contents.map(c => c.id)).size, contents.length);
    assert.equal(policy.reviewedOn + policy.effectiveOn + policy.reviewedBy + policy.version, '');
  }
  return {itemId:item, sourceFile:p.source, sha256:p.sha256, path:p.path, template:p.template,
    priorTrackerBinding:evidence.bindings[item] ?? null, page, fields, holds, draftOrder, contents,
    mediaRows:media.map(m => ({rowId:m.rowId,placement:m.placement,sha256:m.measured?.sha256 ?? null,sourceHold:m.defaultHeld})),
    buttonRows:buttons.filter(row => row.item_id === item).map(row => row.row_id),
    sentenceRows:sentences.filter(row => row.item_id === item).map(row => row.row_id)};
});
assert.equal(importHash(evidence.holds), holdFingerprint);
assert.equal(importHash(evidence.bindings), bindingFingerprint);
const summaries = manifests.map(page => ({
  itemId:page.itemId, pageId:page.page.id, layout:page.page.template, privatePageSchemaVerified:true, fields:page.fields.length, sourceFieldsInBlockOperations:page.fields.filter(f => prepared.has(f.fieldId)).length,
  blockOperations:page.draftOrder.filter(b => b.blockId).length, heldInstructions:page.holds.length,
  deferredBlockTypes:page.draftOrder.filter(b => !b.blockId || b.privateProof).map(b => b.type),
  policyContentsTargets:page.contents.length, mediaRows:page.mediaRows.length,
}));
const receipt = {schema:1, originalSha256:evidence.originalSha256, holdFingerprint,bindingFingerprint,
  privateInputs:'.data/h06/final-rollout-inputs.json', sourceFields:manifests.reduce((a,p) => a+p.fields.length,0),
  sourceBlockOperations:operations.length, commandRoundTrips:plan.diff.length, idempotentReplay:true,
  verificationTarget:'empty disposable workspace; original source evidence only',
  inputDigest:importHash({manifests,operations}), pages:summaries,stagingReady:false,activeApply:false,
  next:'Reconcile actual record IDs and versions after fresh main backup. Resolve deferred placements, map media and complete each page’s editor and rendered review.'};
await mkdir('.data/h06',{recursive:true,mode:0o700});
await mkdir('docs/h06',{recursive:true});
const renderedDir = '.data/h06/final-pages';
await mkdir(renderedDir,{recursive:true,mode:0o700});
for (const entry of manifests) {
  const blocks = entry.page.placements.filter(slot => slot.enabled && slot.ref).map(slot => plan.next.blocks[slot.ref].draft);
  const body = renderToStaticMarkup(createElement(ComposedServicePage,{
    page:entry.page, family:entry.template, blocks, publicPaths:Object.values(evidence.routes), draftPreview:true,
  }));
  await writeFile(renderedDir + '/' + entry.itemId + '.html',body,{mode:0o600});
}
await writeFile(receipt.privateInputs,JSON.stringify({schema:1,sourceVersion:batch.sourceVersion,
  evidenceHash:batch.evidenceHash,manifests,operations},null,2)+'\n',{mode:0o600});
await writeFile('docs/h06/final-rollout.json',JSON.stringify(receipt,null,2)+'\n');
console.log(JSON.stringify({pages:pages.length,fields:receipt.sourceFields,operations:operations.length,policyHeadings:manifests.reduce((a,p)=>a+p.contents.length,0),replay:true,activeApply:false}));
