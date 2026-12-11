import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import regionDrafts from "../src/data/handoff-region-service-drafts.json";
import { applyCompositionCommand } from "../src/lib/blocks/commands";
import { seedCompositions } from "../src/lib/blocks/seeds";
import { sourceLayout } from "../src/lib/blocks/handoff-layout";
import type { CompositionStore, ManagedTemplate, PageComposition } from "../src/lib/blocks/schema";

const sourceArchive = "source-data/handoff/2026-12-05/Instant_Cleaning_Experts_developer_handoff (1).zip";
const readArchive = `
import base64, hashlib, json, re, sys, zipfile
with open(sys.argv[1], "rb") as f: digest = hashlib.sha256(f.read()).hexdigest()
with zipfile.ZipFile(sys.argv[1]) as archive:
    pages = {}
    for name in archive.namelist():
        match = re.search(r"/1-pages/(\\d{3})_.*\\.md$", name)
        if not match: continue
        data = archive.read(name)
        if re.search(rb"(?m)^- \\*\\*Template:\\*\\* A06 ", data) and match[1] != "018":
            pages["page-" + match[1]] = base64.b64encode(data).decode()
print(json.dumps({"digest": digest, "pages": pages}))
`;
const originals: {digest: string; pages: Record<string,string>} = JSON.parse(
  execFileSync("python3", ["-c", readArchive, sourceArchive], {encoding:"utf8",maxBuffer:2_000_000}));
const services = [{draft:{id:"carpet-cleaning"}},{draft:{id:"end-of-lease-cleaning"}}];
const first = regionDrafts.pages[0];
const template = sourceLayout(Buffer.from(originals.pages[first.itemId], "base64"), first.itemId, first.path);

function create(store: CompositionStore, id: string, kind: "pages" | "templates", content: Partial<PageComposition> | ManagedTemplate) {
  const form = new FormData();
  for (const [key, value] of Object.entries({newId:id, action:"create", owner:"Test", source:"H06 draft test", content:JSON.stringify({...content,id})})) form.set(key,value);
  applyCompositionCommand(store,kind,"new",form,"Test",services);
}

function candidate() {
  return { id:"h06-" + first.itemId, template:template.id, path:first.path.slice(0,-1),
    serviceId:first.serviceId, title:"Test", description:"Test", intent:"Test"};
}

test("A06 reservations match every supplied unbound regional service page and its actual layout", () => {
  assert.equal(originals.digest, regionDrafts.originalSha256);
  assert.deepEqual(Object.keys(originals.pages).sort(),regionDrafts.pages.map(page=>page.itemId).sort());
  const store = seedCompositions();
  create(store, template.id, "templates", template);
  for (const source of regionDrafts.pages) {
    const bytes = Buffer.from(originals.pages[source.itemId], "base64");
    assert.equal(createHash("sha256").update(bytes).digest("hex"),source.sha256);
    const exact = sourceLayout(bytes, source.itemId, source.path);
    assert.equal(exact.referenceId, "A06");
    assert.equal(exact.id, regionDrafts.layoutId);
    assert.equal(source.serviceId,source.path.split("/").at(-2));
    const page = {...candidate(), id:"h06-" + source.itemId, path:source.path.slice(0,-1), serviceId:source.serviceId};
    create(store,page.id,"pages",page);
    assert.equal(store.pages[page.id].publishedRevision,0);
    assert.equal(store.pages[page.id].draft.localityId,undefined);
  }
  assert.equal(store.pages["lease-sydney"].draft.localityId,"planning-sydney-nsw");
});

test("A06 source draft rejects changed city, service, locality, record ID, template and slot contract", () => {
  const store = seedCompositions();
  create(store,template.id,"templates",template);
  const base = candidate();
  const cases = [{path:regionDrafts.pages[1].path.slice(0,-1)}, {serviceId:"end-of-lease-cleaning"},
    {serviceId:"unknown"}, {localityId:"planning-sydney-nsw"}, {template:"A03"}, {template:"A06"},
    {id:"different-page"}, {path:"/locations/wa/regions/unlisted/carpet-cleaning",id:"generic-a06"}];
  for (const patch of cases) {
    const page = {...base,...patch};
    assert.throws(()=>create(store,page.id,"pages",page), /A06|existing service/);
    assert.equal(store.pages[page.id],undefined);
  }
  store.templates[template.id].draft.placements[1].contract += " changed";
  assert.throws(()=>create(store,base.id,"pages",base), /exact layout/);
});

test("A06 region drafts retain source family and cannot be approved or published without geographic reconciliation", () => {
  const store = seedCompositions();
  create(store,template.id,"templates",template);
  const page = candidate();
  create(store,page.id,"pages",page);
  const record = store.pages[page.id];
  for (const action of ["change-template","approve","publish"] as const) {
    // Isolate the geography guard, independently of template/block publication.
    record.status = action==="publish" ? "approved" : action==="approve" ? "review" : "draft";
    const form = new FormData();
    form.set("action",action);form.set("version",String(record.version));form.set("template","A03");
    assert.throws(()=>applyCompositionCommand(store,"pages",page.id,form,"Test",services),/region relationship/);
    assert.equal(record.publishedRevision,0);
  }
});
