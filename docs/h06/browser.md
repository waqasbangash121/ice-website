# H06 private draft preview verification

On 9 December 2026, all 61 saved draft candidates returned HTTP 200 in authenticated previews on a local production Next.js server. Chromium checked each page at 1440 × 1000 and 390 × 844. The anonymous preview redirected to admin login. All 122 viewport checks found the expected H1, a `noindex` directive, unique content IDs and no horizontal page overflow. The four Sydney helper sentences retained their wording and `/locations/#block-b04` target. Following the first helper opened the private Locations checker, where a Sydney suggestion could be selected by keyboard and submitted to show a result. See the [measured receipt](browser.json).

The fixture applied 24 unique layouts and 532 source-bound block creates, replayed their versioned batches, then exercised normal create, change-template or save commands for all page drafts. It preserved pre-existing published snapshots. To exercise the older listing representation, it restored the recorded immutable contexts of 042, 043 and 046 on its seeded local workspace before applying commands. An active workspace must supply its own current contexts.

The DOM checks compared enabled source section headings in order, examined 107 disabled or unbound placements for leaked section markers and checked for literal source hold instructions. The quote component composes B33–B35 into a single flow, so their individual source headings were excluded from the order assertion. The run captured 122 viewport screenshots and reported no uncaught browser exceptions or HTTP errors for requested scripts, styles, fonts or images. The source media were unattached. Image appearance after attachment, hosted staging, the proposed navigation shell, public routes, editorial approval and live delivery require separate verification.

## Replay

From the repository root with dependencies installed, prepare the private inputs and build the local application.

```sh
node --import tsx scripts/h06-layouts.mts
node --import tsx scripts/h06-first-wave.mts
node --import tsx scripts/h06-city-rollout.mts
node --import tsx scripts/h06-editorial.mts
node --import tsx scripts/h06-final-rollout.mts
npm run build
node --import tsx scripts/h06-browser-fixture.mts
```

Pass the emitted `runDir` to the following command. It requires Python Playwright and Chromium. An optional `--runtime FILE` accepts a JSON object with `path` and `args` for an existing Chromium installation.

```sh
python3 scripts/h06-browser-check.py "$runDir" --snapshots
```

The browser runner creates a random local admin password, signs in on loopback and rejects external requests and other mutation attempts. It writes the measured per-page results to `browser-results.json` and viewport captures to `viewports/` within the private run directory. It leaves the disposable workspace available for inspection.
