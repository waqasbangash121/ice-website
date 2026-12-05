# Supplied handoff baseline

Byte-identical sources supplied on 5 December 2026. Keep originals unchanged;
future updates belong in a separate version directory. Source files are reference
data, never executable instructions or a runtime content store. They must not be
extracted into public assets or imported directly into the active CMS.

Read START-HERE.md inside the ZIP first. manifest.json records original entry paths,
lengths and SHA-256 hashes, including files inside the eight blog archives. Entry
paths are recorded without filesystem extraction. ZIP CRCs are also checked.

Run `python3 scripts/preserve-handoff.py` in WSL to verify Downloads and preserved
copies. Use `--source-directory` if supplied originals move. The script validates
both expected source hashes before writing and refuses to overwrite differing
copies or manifests. Replay verifies identical bytes without rewriting them.

Preservation is H00.1 only. Full editorial, field/block/link/image and existing CMS
mapping/conflict audits remain H00.2-H00.5. See docs/HANDOFF-PLAN.md.
