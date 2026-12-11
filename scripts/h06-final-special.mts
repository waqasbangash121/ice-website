import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { projectLegalSource } from '../src/lib/blocks/legal-source';
import { sourceValue, type ImportEvidence } from '../src/lib/blocks/handoff-evidence';
import type { ImportOperation } from '../src/lib/blocks/handoff-import';

type Sources = ReadonlyMap<string, Uint8Array>;
type Field = ImportEvidence['fields'][number];
export type SentenceJoin = { item_id: string; block: string; field: string; row_id: string; anchor: string; destination: string };

/** Prepare source-backed draft operations only; revisions are resolved by a separate actual-backend dry-run. */
function sourceFields(evidence: ImportEvidence, sources: Sources) {
  const fields = new Map(evidence.fields.map(field => [field.id, field]));
  function field(item: string, type: string, label: string): Field {
    const result = fields.get(`${item}:${type}:${label}`);
    assert.ok(result, `Missing source field ${item}:${type}:${label}`);
    return result;
  }
  function text(f: Field) {
    const value = sourceValue(f, sources);
    assert.equal(typeof value, 'string');
    return value as string;
  }
  function block(itemId: string, type: string, titleLabel: string) {
    const title = field(itemId, type, titleLabel);
    const id = `source-${itemId}-${type.toLowerCase()}-special`;
    const op: ImportOperation = {
      kind: 'blocks', id, itemId, version: null,
      source: { ...title.source, start: 0, end: sources.get(title.source.path)!.length },
      content: { id, type, title: text(title), eyebrow: '', body: '', items: [], links: [] },
      projections: [{ pointer: '/title', fieldId: title.id }],
    };
    return op;
  }
  return {fields, field, text, block};
}

export function projectBrandStory(evidence: ImportEvidence, sources: Sources, sentences: SentenceJoin[], item: string) {
  assert.ok(['page-037', 'page-051', 'page-052'].includes(item));
  const {field, text, block} = sourceFields(evidence, sources);
  const op = block(item, 'B31', 'Heading');
  const paragraphs: string[] = [];
  const standards: { id: string; title: string; text: string }[] = [];
  const paths = new Map<string, string>();
  for (const f of evidence.fields.filter(f => f.itemId === item && f.block === 'B31')) {
    const label = f.id.slice(`${item}:B31:`.length);
    if (/^Brand story paragraph(?: \d+)?$/.test(label)) {
      const pointer = '/brandStory/paragraphs/' + paragraphs.length;
      paths.set(label, pointer);
      paragraphs.push(text(f));
      op.projections.push({ pointer, fieldId: f.id });
    }
    const match = /^Standard (\d+) (label|explanation)$/.exec(label);
    if (match) {
      const number = Number(match[1]), key = match[2] === 'label' ? 'title' : 'text';
      const entry = standards[number - 1] ??= { id: 'standard-' + number, title: '', text: '' };
      entry[key] = text(f);
      const pointer = `/brandStory/standards/${number - 1}/${key}`;
      paths.set(label, pointer);
      op.projections.push({ pointer, fieldId: f.id });
    }
  }
  op.content.brandStory = { schema: 1, paragraphs, standards, sourceReference: '', reviewedBy: '', reviewedOn: '' };
  const inlineLinks = [];
  for (const row of sentences.filter(row => row.item_id === item && row.block === 'B31')) {
    const source = field(item, 'B31', row.field);
    const pointer = paths.get(row.field);
    const start = text(source).indexOf(row.anchor);
    assert.ok(pointer && start >= 0, row.row_id);
    op.projections.push({
      pointer: '/inlineLinks/' + inlineLinks.length, fieldId: source.id,
      transform: { kind: 'inline-link-v1', field: pointer, start,
        anchorFieldId: field(item, 'B31', row.row_id + ':anchor').id,
        hrefFieldId: field(item, 'B31', row.row_id + ':href').id },
    });
    inlineLinks.push({ field: pointer, start, end: start + row.anchor.length, quote: row.anchor, href: row.destination });
  }
  op.content.inlineLinks = inlineLinks;
  return op;
}

export async function finalSpecialOperations(evidence: ImportEvidence, sources: Sources, sentences: SentenceJoin[]) {
  const {fields, field, text, block} = sourceFields(evidence, sources);
  const operations = ['page-051', 'page-052'].map(item => projectBrandStory(evidence, sources, sentences, item));
  // The H03 quote lifecycle supplies its own visible headings. Keep this draft's
  // internal block title source-backed too, instead of copying a private preview label.
  const quote = JSON.parse(await readFile('docs/h02-quote/source-verification.json', 'utf8')) as {
    checks: {type: string; projections: {pointer: string; fieldId: string}[]}[];
  };
  assert.deepEqual(quote.checks.map(check => check.type), ['B33', 'B34', 'B35']);
  const titles: Record<string, string> = { B33: 'Step 1 heading', B34: 'Heading', B35: 'Success state heading' };
  for (const check of quote.checks) {
    const op = block('page-053', check.type, titles[check.type]);
    for (const projection of check.projections) {
      const f = fields.get(projection.fieldId);
      assert.ok(f && f.itemId === 'page-053' && f.block === check.type);
      assert.match(projection.pointer, /^\/quote(?:Form|Summary|Recovery)\/[a-zA-Z0-9]+$/);
      const [, group, key] = projection.pointer.split('/');
      const copy = (op.content[group] ??= {}) as Record<string, string>;
      copy[key] = text(f);
      op.projections.push(projection);
    }
    operations.push(op);
  }
  for (const item of ['page-058', 'page-059']) {
    const op = block(item, 'B37', 'Editable document introduction');
    const owner = field(item, 'B37', 'Owner and effective date');
    const body = field(item, 'B37', 'legal-page-text');
    op.content.policy = { schema: 1, owner: text(owner), effectiveOn: '', reviewedOn: '', reviewedBy: '',
      version: '', contactHref: '', clauses: [], sourceDocument: projectLegalSource(text(body), item) };
    op.projections.push({pointer: '/policy/owner', fieldId: owner.id},
      {pointer: '/policy/sourceDocument', fieldId: body.id, transform: {kind: 'legal-source-v1'}});
    operations.push(op);
  }
  return operations;
}
