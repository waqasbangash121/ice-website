import { blockContracts, isBlockType, supportsBlock, type CompositionStore, type BlockContent, type Revision } from "./schema";

export function blockCatalogue(store: CompositionStore) {
  return blockContracts.map(contract => ({
    ...contract,
    capability: supportsBlock(contract.id) ? "Composer ready" : contract.id.startsWith("G") ? "Shared layout" : "Renderer pending",
    records: Object.values(store.blocks).filter(record => record.draft.type === contract.id)
      .sort((a, b) => b.publishedRevision - a.publishedRevision || a.draft.id.localeCompare(b.draft.id)),
  }));
}

/** Additive and replay-safe: never edits an existing record or public snapshot. */
export function ensureArchitectureBlocks(store: CompositionStore, owner: string, at = new Date().toISOString()) {
  const added: string[] = [];
  for (const contract of blockContracts) {
    if (!isBlockType(contract.id)) throw new Error("Unregistered architecture block.");
    if (Object.values(store.blocks).some(record => record.draft.type === contract.id)) continue;
    const prefix = `architecture-${contract.id.toLowerCase()}`;
    let id = prefix;
    for (let n = 2; Object.hasOwn(store.blocks, id); n++) id = `${prefix}-${n}`;
    const draft: BlockContent = { id, type: contract.id, title: contract.name, eyebrow: "", body: "", items: [], links: [] };
    const record: Revision<BlockContent> = {
      draft, published: structuredClone(draft), publishedRevision: 0, status: "draft", version: 1,
      owner, source: `Architecture revision 3 · ${contract.id}. Empty private starter; business content and approval required.`,
      history: [{ action: "create-architecture-draft", actor: owner, at, version: 1 }],
    };
    store.blocks[id] = record;
    added.push(id);
  }
  return added;
}
