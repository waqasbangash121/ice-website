import { isDeepStrictEqual } from "node:util";
import regionDrafts from "@/data/handoff-region-service-drafts.json";
import { sourceLayoutSignature } from "./handoff-layout";
import {invalidateMediaReview} from "./media-slots";
import {invalidateOrganisationReview}from "./organisation";
import {evidenceCollectionIssues,evidenceSourceConflicts,evidenceContextIssue,invalidateChangedEvidence}from "./evidence";
import {policyDependency,policyReferenceIssue}from "./policy";
import {richPageIssues,richLinkDependencies} from "./rich-publication";
import { canonicalPath } from "../canonical-url";
import { sydney } from "@/data/locations";
import { editorialPublicationIssues, handoffBlogBodyMatches, handoffBlogPageId, handoffBlogServiceId, handoffBlogTemplateId, isHandoffBlogBody, validateArticle } from "./editorial";
import { publishedScopeSources, resolveChecklist, scopeDependency } from "./scope";
import { CompositionInputError, isReservedLayout, isBlockType, knownLinks, slotsFor, templatePublicationIssues, supportsBlock, templateContracts, validateBlock, validatePage, validatePublicPath, validateTemplate, type BlockContent, type CompositionStore, type ManagedTemplate, type PageComposition, type Revision } from "./schema";
// These original A06 page identities can be reserved as private drafts before
// region membership is sourced. The canonical route is never a locality ID.
function sourceRegionDraft(id: string, path: string) {
  const canonical = canonicalPath(path);
  return regionDrafts.pages.find(page => "h06-" + page.itemId === id || page.path === canonical);
}
function pendingRegionDraft(id: string) {
  return regionDrafts.pages.some(page => "h06-" + page.itemId === id);
}
export type RecordKind = "blocks" | "pages" | "templates";
export function publicLinks(store: CompositionStore, additionalPaths: string[] = []) {
  const paths = [...new Set([...knownLinks, "/guides", "/blog", ...additionalPaths, ...Object.values(store.pages).filter((record) => record.publishedRevision > 0).map((record) => record.published.path)])];
  return [...new Set([...paths, ...paths.map(path => canonicalPath(path)).filter((path): path is string => !!path)])];
}
/** Reviewed source declarations are usable only by private saves and staff previews. */
export function privateLinks(store:CompositionStore,additionalPaths:string[]=[]){return publicLinks(store,[...additionalPaths,...Object.values(store.handoffImports||{}).flatMap(receipt=>(receipt.futureTargets||[]).map(target=>target.path))]);}
/** Resolve shell links against the workspace revision being saved or released. */
export function siteSettingsLinks(store: CompositionStore, action: string, publishedServicePaths: string[]) {
  return action === "publish" ? publicLinks(store, publishedServicePaths) : privateLinks(store, publishedServicePaths);
}
export function pageDependencies(page: PageComposition, store: CompositionStore) {
  const rich=richLinkDependencies(page,store);
  return JSON.stringify({ ...(rich.length?{rich}:{}), template: store.templates[page.template]?.publishedRevision || 0, blocks: page.placements.filter((p) => p.enabled).map((p) => { const block=store.blocks[p.ref]?.published,scope=block?scopeDependency(block,store):null; return [p.slot || p.type, p.ref, store.blocks[p.ref]?.publishedRevision,...(scope?[scope]:[]),...(block?.reassurance?[policyDependency(block,store)]:[])]; }) });
}
function checkDependencies(page: PageComposition, store: CompositionStore) {
  const collectionIssues=evidenceCollectionIssues(page.placements.filter(p=>p.enabled).map(p=>store.blocks[p.ref]?.published).filter((b):b is BlockContent=>!!b));if(collectionIssues.length)throw new CompositionInputError(collectionIssues.join(" "));
  if (Object.hasOwn(store.templates, page.template) && !store.templates[page.template].publishedRevision) throw new CompositionInputError("Publish the custom template first.");
  for (const placement of page.placements.filter((p) => p.enabled)) {
    if (!store.blocks[placement.ref]?.publishedRevision) throw new CompositionInputError(`Review, approve and publish the shared record ${placement.ref} first. Existing review-build content is not business approval.`);
    const block=store.blocks[placement.ref].published;
    const evidenceIssue=evidenceContextIssue(block.type,block.evidence,page);if(evidenceIssue)throw new CompositionInputError(evidenceIssue);
    const policyIssue=policyReferenceIssue(block,store);if(policyIssue)throw new CompositionInputError(policyIssue);
    if(block.type === "B19" && !resolveChecklist(block,publishedScopeSources(store),page.serviceId)) throw new CompositionInputError("Checklist scope revision or service context changed. Review the correct published scope first.");
    if(block.scope && block.scope.serviceId !== page.serviceId) throw new CompositionInputError("Shared scope must match this page's service context.");
  }
}
export function usageOf(id: string, store: CompositionStore) {
  return Object.values(store.pages).filter((page) => (["draft","published"] as const).some(snapshot => page[snapshot].placements.some(p=>p.enabled && (p.ref===id || store.blocks[p.ref]?.[snapshot].checklist?.scopeId===id || store.blocks[p.ref]?.[snapshot].reassurance?.policyId===id))));
}
function required(value: unknown, label: string, max = 1000): string {
  if (typeof value !== "string" || !value.trim() || value.length > max) throw new CompositionInputError(`Enter ${label} (maximum ${max} characters).`);
  return value.trim();
}
function inputFrom(form: FormData): Record<string, unknown> {
  try {
    const value = JSON.parse(String(form.get("content")));
    if (!value || typeof value !== "object" || Array.isArray(value)) throw new Error();
    return value;
  } catch { throw new CompositionInputError("Invalid content payload."); }
}
function revision<T>(draft: T, actor: string): Revision<T> {
  return { draft, published: structuredClone(draft), publishedRevision: 0, status: "draft", version: 0, owner: actor, source: "", history: [] };
}
export function applyCompositionCommand(store: CompositionStore, kind: RecordKind, id: string, form: FormData, actor: string, services: { draft: { id: string; slug?: string }; published?: { id: string; slug?: string } }[], additionalPaths: string[] = []) {
    let creatingPage = false;
    if (id === "new") {
      const nextId = form.get("newId");
      if (form.get("action") !== "create" || typeof nextId !== "string" || nextId.length > 80 || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(nextId) || nextId === "new" || Object.hasOwn(store[kind], nextId)) throw new CompositionInputError("Choose a unique lowercase ID using letters, digits and single hyphens (up to 80 characters).");
      if (Object.keys(store[kind]).length >= 1000) throw new CompositionInputError("The local review workspace supports at most 1,000 records per collection.");
      if (kind === "blocks") {
        const copyFrom = form.get("copyFrom");
        if (typeof copyFrom === "string" && Object.hasOwn(store.blocks, copyFrom)) {
          const original = store.blocks[copyFrom];
          const draft = { ...structuredClone(original.draft), id: nextId };
          invalidateChangedEvidence(undefined,draft.evidence);
          invalidateOrganisationReview(undefined,draft);invalidateMediaReview(undefined,draft.mediaSlots);
          store.blocks[nextId] = revision(draft, actor);
          form.set("content", JSON.stringify(draft));
          form.set("owner", actor);
          form.set("source", original.source);
        } else {
          if (copyFrom) throw new CompositionInputError("Choose an existing block to create a variant.");
          const input = inputFrom(form);
          if (input.id !== nextId || !isBlockType(input.type)) throw new CompositionInputError("Choose a registered block type.");
          const draft = validateBlock(input, input as unknown as BlockContent, privateLinks(store, additionalPaths), true);
          invalidateChangedEvidence(undefined,draft.evidence);
          invalidateOrganisationReview(undefined,draft);invalidateMediaReview(undefined,draft.mediaSlots);
          store.blocks[nextId] = revision(draft, actor);
          form.set("content",JSON.stringify(draft));
        }
      } else if (kind === "templates") {
        const input = inputFrom(form);
        if (input.id !== nextId || templateContracts.some((template) => template.id === nextId)) throw new CompositionInputError("Choose a new template ID.");
        const draft = validateTemplate(input, input as unknown as ManagedTemplate);
        store.templates[nextId] = revision(draft, actor);
      } else {
        const input = inputFrom(form);
        const template = required(input.template, "a template", 80);
        if (isReservedLayout(template)) throw new CompositionInputError("This existing-page layout is reserved. Edit its page from Pages.");
        if (!templateContracts.some(t=>t.id===template) && !Object.hasOwn(store.templates,template)) throw new CompositionInputError("Choose a registered page family or saved template.");
        const selectedFamily=store.templates[template]?.draft.referenceId||template;
        const publicPath=selectedFamily==="A17"&&input.path==="/get-a-free-quote"?input.path:validatePublicPath(input.path);
        if (Object.values(store.pages).some((page) => canonicalPath(page.draft.path) === canonicalPath(publicPath) || canonicalPath(page.published.path) === canonicalPath(publicPath))) throw new CompositionInputError("This public URL is already reserved by another page.");
        const serviceId = typeof input.serviceId === "string" ? input.serviceId : "";
        const localityId = typeof input.localityId === "string" ? input.localityId : "";
        const article = input.article ? validateArticle(input.article) : undefined;
        const importedBlog = template === handoffBlogTemplateId;
        if (importedBlog ? !article?.handoff || nextId !== handoffBlogPageId(article.handoff.postId) ||
          handoffBlogServiceId(article.handoff.mainServicePath, services) !== serviceId : !!article?.handoff) {
          throw new CompositionInputError("Bind the imported article to its exact handoff identity and main service destination.");
        }
        if (serviceId && !services.some((service) => service.draft.id === serviceId)) throw new CompositionInputError("Choose an existing service.");
        if (localityId && localityId !== sydney.id) throw new CompositionInputError("Choose an existing locality.");
        const family = store.templates[template]?.draft.referenceId || template;
        if(family==="A17"&&publicPath!=="/get-a-free-quote")throw new CompositionInputError("Use the reserved quote entry for the quote layout.");
        if (["A03", "A06", "A08"].includes(family) && !serviceId) throw new CompositionInputError(`${family} needs a service context.`);
        if (["A10", "A12"].includes(family) && ((!importedBlog && !serviceId) || localityId)) throw new CompositionInputError("Editorial articles need their source service context and no locality in this release.");
        const regionSource = sourceRegionDraft(nextId, publicPath);
        if (regionSource) {
          const layout = store.templates[template]?.draft;
          if ("h06-" + regionSource.itemId !== nextId || regionSource.path !== publicPath + "/"
              || serviceId !== regionSource.serviceId || localityId || family !== "A06" || !layout
              || layout.id !== regionDrafts.layoutId || template !== regionDrafts.layoutId
              || "handoff-layout-a06-" + sourceLayoutSignature("A06", layout.placements) !== regionDrafts.layoutId) {
            throw new CompositionInputError("Use the supplied A06 draft identity, region route, service and exact layout. Leave the locality unassigned.");
          }
        } else if (family === "A06" && !localityId) throw new CompositionInputError("A06 needs a locality context.");
        if (family === "A03" && localityId) throw new CompositionInputError("A03 is a national service family. Choose A06 for a local service page.");
        if ((family === "A10" && !publicPath.startsWith(`/guides/${serviceId}/`)) || (family === "A12" && !/^\/blog\/[^/]+$/.test(publicPath))) throw new CompositionInputError("Use /guides/{service}/{article} or /blog/{article} for editorial pages.");
        const draft: PageComposition = { id: nextId, template, path: publicPath, serviceId, ...(localityId ? { localityId } : {}), title: required(input.title, "a page title", 150), description: required(input.description, "a meta description", 320), intent: required(input.intent, "the canonical intent", 500), ...(article ? { article } : ["A10", "A12"].includes(family) ? { article: { kind: family === "A10" ? "guide" as const : "blog" as const, focusKeyword: String(input.title), publishedOn: "", updatedOn: "" } } : {}), placements: slotsFor(template, store.templates, false).map((slot) => ({ slot: slot.id, type: slot.block, ref: "", enabled: slot.rule === "R" })) };
        store.pages[nextId] = revision(draft, actor);
        form.set("content", JSON.stringify(draft));
        creatingPage = true;
      }
      id = nextId;
      form.set("action", "save");
      form.set("version", "0");
    }
    if (!Object.hasOwn(store[kind], id)) throw new CompositionInputError("Unknown content record.");
    const record: Revision<BlockContent | PageComposition | ManagedTemplate> = store[kind][id];
    if (!/^\d+$/.test(String(form.get("version"))) || Number(form.get("version")) !== record.version) throw new CompositionInputError("This record changed in another tab. Reload before editing.");
    const action = form.get("action");
    const validate = (input: unknown, publishedTemplate = false, allowIncomplete = false) => {
      if (kind === "blocks") {
        const previous = store.blocks[id].draft;
        const sourceArticle = isHandoffBlogBody(id);
        const privateArticleReview = action === "review" && sourceArticle;
        const valid=validateBlock(input, previous, (allowIncomplete || privateArticleReview ? privateLinks : publicLinks)(store, additionalPaths), allowIncomplete);
        if (sourceArticle && previous.richBody) {
          if (valid.title !== previous.title || !valid.richBody || valid.richBody.headingOffset !== 0 ||
              !handoffBlogBodyMatches(valid.richBody.markdown, previous.title) || !valid.authorReview ||
              valid.authorReview.author !== previous.authorReview?.author || valid.authorReview.authorRole !== previous.authorReview?.authorRole) {
            throw new CompositionInputError("Keep the original article headline and byline.");
          }
          if (valid.richBody.markdown !== previous.richBody.markdown) {
            Object.assign(valid.authorReview, { reviewer: "", reviewerRole: "", reviewedOn: "" });
            for (const source of valid.sources ?? []) source.reviewed = false;
          }
        }
        if(allowIncomplete){invalidateChangedEvidence(store.blocks[id].draft.evidence,valid.evidence);invalidateOrganisationReview(store.blocks[id].draft,valid);invalidateMediaReview(store.blocks[id].draft.mediaSlots,valid.mediaSlots);}
        for(const group of valid.authored?.groups||[])for(const item of group.items)if(item.serviceId&&!services.some(s=>s.draft.id===item.serviceId))throw new CompositionInputError("Choose an existing service for authored cards.");
        for(const filter of valid.listing?.filters||[])for(const serviceId of filter.serviceIds)if(!services.some(s=>s.draft.id===serviceId))throw new CompositionInputError("Choose existing service IDs for filters.");
        for(const entry of valid.evidence?.entries||[]){if(entry.serviceId&&!services.some(s=>s.draft.id===entry.serviceId))throw new CompositionInputError('Choose an existing service for evidence.');if(entry.localityId&&entry.localityId!==sydney.id)throw new CompositionInputError('Choose an existing evidenced locality; do not infer location from copy.');}
        if(valid.scope?.serviceId && !services.some(s=>s.draft.id===valid.scope!.serviceId)) throw new CompositionInputError("Choose an existing scope service.");
        const published=store.blocks[id].published.scope;
        if(store.blocks[id].publishedRevision && published && valid.scope?.serviceId !== published.serviceId) throw new CompositionInputError("A published scope's service identity cannot change; create a new variant.");
        return valid;
      }
      if (kind === "pages") {
        const page = store.pages[id].draft;
        const privateArticleReview = action === "review" && page.template === handoffBlogTemplateId;
        return validatePage(input, page, store.blocks, store.templates, publishedTemplate, allowIncomplete, (allowIncomplete || privateArticleReview ? privateLinks : publicLinks)(store, additionalPaths), action === "review");
      }
      const template = validateTemplate(input, store.templates[id].draft);
      const inUse = Object.values(store.pages).some((page) => page.draft.template === id || page.published.template === id);
      if (inUse && !isDeepStrictEqual(template.placements, store.templates[id].published.placements)) throw new CompositionInputError("Pages use this template. Create a new template for structural changes; its name and description remain editable.");
      return template;
    };
    if(action==="change-template"){
      if(kind!=="pages")throw new CompositionInputError("Layout changes belong to pages.");
      const target=String(form.get("template")||"");
      if(!templateContracts.some(t=>t.id===target)&&!Object.hasOwn(store.templates,target))throw new CompositionInputError("Choose a registered page family or saved template.");
      const previous=store.pages[id].draft;
      if (previous.template === handoffBlogTemplateId || target === handoffBlogTemplateId) throw new CompositionInputError("Keep imported Markdown in its source-bound layout.");
      if (pendingRegionDraft(previous.id)) {
        throw new CompositionInputError("Retain the source layout while the region relationship is pending.");
      }
      if(isReservedLayout(target))throw new CompositionInputError("Choose a saved variant instead of a reserved layout.");
      if(target===previous.template)throw new CompositionInputError("Choose a different layout.");
      const family=store.templates[target]?.draft.referenceId||target;
      if((["A03","A06","A08","A10","A12"].includes(family)&&!previous.serviceId)||(family==="A06"&&!previous.localityId)||(family==="A03"&&previous.localityId)||(["A10","A12"].includes(family)&&previous.localityId))throw new CompositionInputError("The new layout must match the existing service and locality context.");
      if(family==="A17"&&previous.path!=="/get-a-free-quote")throw new CompositionInputError("The quote layout belongs to the reserved quote entry.");
      if((family==="A10"&&!previous.path.startsWith("/guides/"+previous.serviceId+"/"))||(family==="A12"&&!/^\/blog\/[^/]+$/.test(previous.path)))throw new CompositionInputError("The editorial layout must match the existing article route.");
      const used=new Set<number>();
      const placements=slotsFor(target,store.templates).map(slot=>{
        let index=previous.placements.findIndex((p,i)=>!used.has(i)&&(p.slot||p.type)===slot.id&&p.type===slot.block);
        if(index<0)index=previous.placements.findIndex((p,i)=>!used.has(i)&&p.type===slot.block);
        if(index>=0)used.add(index);
        const old=index>=0?previous.placements[index]:undefined;
        return {slot:slot.id,type:slot.block,ref:old?.ref||"",enabled:slot.rule==="R"||!!old?.enabled};
      });
      const next={...previous,template:target,placements};
      record.draft=validatePage(next,{...previous,template:target},store.blocks,store.templates,false,true,privateLinks(store,additionalPaths));
      record.owner=required(form.get("owner")||record.owner,"a responsible owner",100);
      record.source=required(form.get("source")||record.source,"a source reference");
      record.status="draft";delete record.approvedDependencies;
    } else if (action === "save") {
      if (!creatingPage) record.draft = validate(inputFrom(form), false, kind === "pages" || kind === "blocks");
      record.owner = required(form.get("owner"), "a responsible owner", 100);
      record.source = required(form.get("source"), "a source reference");
      record.status = "draft";
      delete record.approvedDependencies;
    } else {
      const transitions = { review: ["draft", "review"], approve: ["review", "approved"], publish: ["approved", "published"] } as const;
      if (typeof action !== "string" || !Object.hasOwn(transitions, action)) throw new CompositionInputError("Unknown workflow action.");
      const transition = transitions[action as keyof typeof transitions];
      if (record.status !== transition[0]) throw new CompositionInputError("Invalid workflow transition.");
      if (!record.owner || !record.source || !record.version) throw new CompositionInputError("Save an owner, source and content before requesting review.");
      if (kind === "pages" && (action === "approve" || action === "publish")) {
        const page = store.pages[id].draft;
        if (pendingRegionDraft(page.id)) {
          throw new CompositionInputError("Verify and bind the actual region relationship before approving or publishing this service page.");
        }
        if (page.article?.handoff && !publicLinks(store, additionalPaths).includes(page.article.handoff.mainServicePath)) {
          throw new CompositionInputError("Publish the article's exact supplied main destination first.");
        }
      }
      validate(record.draft, action === "approve" || action === "publish");
      if (kind === "templates" && (action === "approve" || action === "publish")) {
        const issues = templatePublicationIssues(store.templates[id].draft);
        if (issues.length) throw new CompositionInputError(issues.join(" ") + " Save the layout as a draft while these capabilities are implemented.");
      }
      if (kind === "blocks" && (action === "approve" || action === "publish")) {
        const block=store.blocks[id].draft;
        if(block.evidence&&evidenceSourceConflicts(block,Object.entries(store.blocks).filter(([other,r])=>other!==id&&r.publishedRevision>0).map(([,r])=>r.published)))throw new CompositionInputError("Evidence source conflicts with an already published record; reconcile the original source before publication.");
        if(block.reassurance){const issue=policyReferenceIssue(block,store);if(issue)throw new CompositionInputError(issue);const deps=JSON.stringify(policyDependency(block,store));if(action==='approve')record.approvedDependencies=deps;if(action==='publish'&&record.approvedDependencies!==deps)throw new CompositionInputError('Policy changed after approval; save and review again.');}
        if(block.reassurance&&action==='publish'&&store.blocks[id].publishedRevision>0){
          const previous=store.blocks[id].published.reassurance;
          if(previous&&(previous.policyId!==block.reassurance.policyId||previous.policyRevision!==block.reassurance.policyRevision||previous.policyHref!==block.reassurance.policyHref)&&Object.values(store.pages).some(p=>p.publishedRevision>0&&p.published.placements.some(s=>s.enabled&&s.ref===id)))throw new CompositionInputError('Published pages use this policy reference. Create a new reassurance variant and reapprove the pages.');
        }
        if(block.policy&&action==='publish'&&Object.values(store.blocks).some(r=>r.publishedRevision>0&&r.published.reassurance?.policyId===id))throw new CompositionInputError('Published reassurance pins this policy. Create a policy variant and reapprove dependents.');

        if(block.scope && !services.some(s=>s.published?.id===block.scope!.serviceId)) throw new CompositionInputError("Publish the scope's service before approving this shared scope.");
        if(block.checklist) {
          const serviceId=store.blocks[block.checklist.scopeId]?.published.scope?.serviceId || "";
          if(!serviceId || !resolveChecklist(block,publishedScopeSources(store),serviceId)) throw new CompositionInputError("Publish the exact referenced B06 scope revision first.");
          const dependencies=JSON.stringify(scopeDependency(block,store));
          if(action === "approve") record.approvedDependencies=dependencies;
          if(action === "publish" && record.approvedDependencies!==dependencies) throw new CompositionInputError("Scope changed after checklist approval; save and review again.");
          const previous=store.blocks[id].published.checklist;
          if(action === "publish" && store.blocks[id].publishedRevision>0 && previous && (previous.scopeId!==block.checklist.scopeId || previous.scopeRevision!==block.checklist.scopeRevision) && Object.values(store.pages).some(p=>p.publishedRevision>0 && p.published.placements.some(slot=>slot.enabled&&slot.ref===id))) throw new CompositionInputError("Published pages use this checklist scope. Create a new B19 variant and reapprove those pages for a scope change.");
        }
        if(block.scope && action === "publish") {
          if(Object.values(store.blocks).some(r=>r.publishedRevision>0 && r.published.type === "B19" && r.published.checklist?.scopeId===id)) throw new CompositionInputError("A published checklist pins this scope. Create a new B06 scope variant and reapprove its checklist/pages.");
          if(Object.entries(store.blocks).some(([other,r])=>other!==id && r.publishedRevision>0 && r.published.scope?.serviceId===block.scope!.serviceId && r.published.scope.version===block.scope!.version)) throw new CompositionInputError("Use a unique published scope version for this service.");
        }
        // Validate all affected rich compositions, including incoming fragment links.
        const candidate=structuredClone(store);candidate.blocks[id].published=structuredClone(block);
        const candidatePublicPaths = publicLinks(candidate, additionalPaths);
        for(const r of Object.values(candidate.pages).filter(r=>r.publishedRevision>0)){
          const bs=r.published.placements.filter(p=>p.enabled).map(p=>candidate.blocks[p.ref].published);
          const problems=richPageIssues(r.published,bs,candidate,candidatePublicPaths);
          if(problems.length)throw new CompositionInputError(`Shared edit invalidates ${r.published.path}: ${problems.join(' ')}`);
        }
        if (!supportsBlock(store.blocks[id].draft.type)) throw new CompositionInputError("This block has an editable draft, but its renderer is not connected to the page composer. Publication remains unavailable.");
        for (const pageRecord of Object.values(store.pages).filter(page => page.publishedRevision > 0 && page.published.placements.some(p => p.enabled && p.ref === id))) {
          const page = pageRecord.published;
          const collectionIssues=evidenceCollectionIssues(page.placements.filter(p=>p.enabled).map(p=>p.ref===id?block:store.blocks[p.ref].published));if(collectionIssues.length)throw new CompositionInputError(collectionIssues.join(" "));
          const family = store.templates[page.template]?.published.referenceId || page.template;
          const evidenceIssue=evidenceContextIssue(block.type,block.evidence,page);if(evidenceIssue)throw new CompositionInputError(evidenceIssue);
          if(block.checklist && !resolveChecklist(block,publishedScopeSources(store),page.serviceId)) throw new CompositionInputError("This shared checklist would change a published page's service context.");
          if(block.scope && block.scope.serviceId!==page.serviceId) throw new CompositionInputError("This shared scope would change a published page's service context.");
          const issues = editorialPublicationIssues(page, page.placements.filter(p => p.enabled).map(p => p.ref === id ? store.blocks[id].draft : store.blocks[p.ref].published), family);
          if (issues.length) throw new CompositionInputError(`This shared edit would invalidate ${page.path}: ${issues.join(" ")}`);
        }
      }
      if (kind === "pages") {
        const page = store.pages[id].draft;
        if (action === "approve" || action === "publish") checkDependencies(page, store);
        if (action === "approve" || action === "publish") {
          const family = store.templates[page.template]?.published.referenceId || page.template;
          const publishedBlocks=page.placements.filter(p=>p.enabled).map(p=>store.blocks[p.ref].published);
          const issues = [...editorialPublicationIssues(page,publishedBlocks,family),...richPageIssues(page,publishedBlocks,store,publicLinks(store, additionalPaths))];
          if (issues.length) throw new CompositionInputError(issues.join(" "));
          const candidate=structuredClone(store);candidate.pages[id].published=structuredClone(page);candidate.pages[id].publishedRevision=record.version+1;
          for(const r of Object.values(candidate.blocks).filter(r=>r.publishedRevision>0&&r.published.reassurance)){
            const issue=policyReferenceIssue(r.published,candidate);if(issue)throw new CompositionInputError('Page edit would orphan a published policy reference.');
          }
          const candidatePublicPaths = publicLinks(candidate, additionalPaths);
          for(const incoming of Object.values(candidate.pages).filter(r=>r.publishedRevision>0)){
            const bs=incoming.published.placements.filter(p=>p.enabled).map(p=>candidate.blocks[p.ref].published);
            const problems=richPageIssues(incoming.published,bs,candidate,candidatePublicPaths);
            if(problems.length)throw new CompositionInputError(`Page edit invalidates ${incoming.published.path}: ${problems.join(' ')}`);
          }
        }
        if (action === "approve") record.approvedDependencies = pageDependencies(page, store);
        if (action === "publish" && record.approvedDependencies !== pageDependencies(page, store)) throw new CompositionInputError("A shared block or template changed after approval. Save this page and request review again.");
      }
      if (action === "publish") {
        record.published = structuredClone(record.draft);
        record.publishedRevision = record.version + 1;
      }
      record.status = transition[1];
    }
    record.version++;
    record.history.push({ action: String(action), actor, at: new Date().toISOString(), version: record.version });
    return record;
}
