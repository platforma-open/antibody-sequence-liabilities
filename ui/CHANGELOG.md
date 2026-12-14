# @platforma-open/milaboratories.antibody-sequence-liabilities.ui

## 6.8.0

### Patch Changes

- 177b1ca: Update the block SDK (model, UI, test) to 1.97.
- Updated dependencies [f04e612]
- Updated dependencies [177b1ca]
- Updated dependencies [47fcf5b]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.8.0

## 6.7.7

### Patch Changes

- @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.7.7

## 6.7.6

### Patch Changes

- 92c5966: - Large inputs no longer run out of memory: the clonotype calculation, table export and imports are sized from the input, and peptide mode processes its table in batches with a small fixed request.
  - The Memory setting is now a minimum: it can raise the computed request but not lower it.
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.7.6

## 6.7.5

### Patch Changes

- Updated dependencies [1a61876]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.7.5

## 6.7.4

### Patch Changes

- @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.7.4

## 6.7.3

### Patch Changes

- @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.7.3

## 6.7.2

### Patch Changes

- @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.7.2

## 6.3.3

### Patch Changes

- 94f1c1a: Compute the block label without the UI

  The trace label and the subtitle are now built by the model from the liability
  settings, so opening the block no longer changes its arguments and a block that was
  never opened gets the same label. The trace label now names the block, e.g.
  "Sequence Liabilities (All Predefined)". Existing blocks show as stale once after the
  update because the arguments change shape.

- Updated dependencies [94f1c1a]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.4.1

## 6.3.2

### Patch Changes

- Updated dependencies [d4d6ac7]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.4.0

## 6.3.1

### Patch Changes

- ed87da6: Release every package through npm trusted publishing (OIDC) so each package's trusted publisher is used before it expires.
- Updated dependencies [ed87da6]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.3.1

## 6.3.0

### Minor Changes

- 2616dda: Allow selection of filtered inputs

### Patch Changes

- Updated dependencies [2616dda]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.3.0

## 6.2.0

### Minor Changes

- 00a16a4: Correctly handle non-canonical regions (with sub-regions)

  A region partition may split a region one level deep, so a span named for a canonical region —
  CDR2, say — can be a container holding a designed insert plus its flanks. The cysteine rules
  assume a canonical immunoglobulin region and read the insert's own disulfide architecture as a
  defect: on a KnotBody-style graft every variant came back `Extra Cysteines`, High and
  `hard_to_fix`, carrying Developability risk to Very High and excluding it from lead selection by
  default. The verdict was inverted too — an intact knot, a partly broken knot and a badly broken
  knot all flagged identically, while a knot with every cysteine destroyed scored clean.

  Regions holding a sub-region partition are now scanned with the peptide rule set plus N-linked
  glycosylation. That withholds `Missing Cysteines`, `Extra Cysteines` and `Fragmentation (TS)` from
  those regions and nothing else; every other liability, the disqualifying patterns and any custom
  rules still apply there. N-linked glycosylation is kept because the peptide path drops it on the
  grounds that a synthetic peptide never passes through an ER, whereas a grafted scaffold is secreted
  from a mammalian line and the sequon is real.

  A subdivided **framework** region gets less than that, deliberately. The predefined motif set has
  always been CDR-scoped: a canonical FR region receives the cysteine checks, the disqualifying
  patterns and any custom rules, but never the motif rules. Withholding its cysteine checks therefore
  leaves a subdivided FR region with the disqualifying patterns and custom rules alone.

  Which regions those are is resolved per variant rather than per run. The fact is a property of the
  parent reference and two scaffolds in one run can graft into different regions, so a single shared
  `aaSeqCDR2` column holds a graft for one parent and a genuine CDR2 for another. It is read from
  `synthetic-repertoire-profiler`'s `pl7.app/repertoire/subdividedRegions` and joined onto each
  variant through the existing `pl7.app/repertoire/parentLink` linker; a run-wide flag would have
  switched the cysteine checks off on real antibody regions belonging to non-subdividing parents.

  The main page carries a notice naming the affected regions and the checks that were withheld. It
  appears only when a scanned region actually holds a sub-region partition and at least one of those
  checks was enabled, so narrowing the region scope past the container, or disabling those checks,
  leaves it hidden.

  Whole-molecule verdict columns are unchanged: with the cysteine rules out of the graft region
  nothing can trigger the structural overrides, so the verdict settles on its own.

  Inputs without sub-regions are untouched and take the same code path as before — bulk and
  single-cell MiXCR runs produce byte-identical output.

### Patch Changes

- Updated dependencies [00a16a4]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.2.0

## 6.1.1

### Patch Changes

- c482558: Add the mandatory kind component and upgrade the SDK

  block-tools 2.14 makes a `kind/` package a mandatory fourth block component
  alongside model, workflow and ui. The kind carries the block's identity and its
  init-params contract — what a creator or a project template supplies to seed a new
  instance.

  This block's contract is the liability panel: `usePredefinedLiabilities`,
  `disabledPredefinedLiabilities`, `customLiabilities` and `regions`. A team with a
  house panel can pin it in a template and only pick the dataset afterwards. Left
  out: the input ref and the uploaded rules file (both project-local), the modality
  (a fact about the picked dataset), the derived default label, the table state, and
  the memory override.

  The model now declares its kind (`new DataModelBuilder({ kind })`,
  `BlockModelV3.create({ dataModel, kind })`), consumes the contract in `init`, and
  projects the same fields back out through `.templateParams(...)`. The
  custom-liability type moves to the kind, which the contract needs, and the model
  re-exports it so the UI is unaffected.

- 9d06317: Migrate onto the structurer template

  `block-tools structure` now owns the block's layout: tsconfig, oxlint/oxfmt, turbo,
  the block index, the CI workflows and `package.json` across every package. Config
  that used to be maintained by hand is now refreshable tool output, so the next SDK
  upgrade is a single `pnpm run upgrade-sdk`.

  What this changes for a developer:

  - **Linting and formatting move from eslint to oxlint + oxfmt.** The per-package
    `eslint.config.mjs` files and the `eslint` dependency are gone. `pnpm check` runs
    type-check, lint and format-check together; `pnpm fmt` applies fixes.
  - **The build scripts are renamed.** `pnpm build:dev` becomes `pnpm build:dev-local`,
    and `build:dev-no-software`, `build:dev-binary-existing` and `build:release` join it.
  - **`block/` is now a slim facade** with no runtime dependencies: the whole block is
    bundled into its `dist/` and `block-pack/`, and it is the only package that
    publishes.

  - **CI runs the test lane again.** It had been off (`test: false`); the scaffold turns
    it on. The block has no tests, so the dead `test` scripts and vitest configs in
    `model/` and `ui/` were removed — `pnpm test` now builds and passes with no test
    tasks.

  Sources were reformatted by oxfmt. The changes are quote style, line wrapping and
  self-closing void tags; no logic was touched.

- Updated dependencies [c482558]
- Updated dependencies [9d06317]
- Updated dependencies [c482558]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.1.1

## 6.1.0

### Minor Changes

- adb3cb8: Add a "Regions to scan" selector that restricts liability detection to chosen regions

  Candidates whose parental scaffold carries known-good liabilities were all scoring High on
  Developability risk, leaving no way to rank them by the region actually being engineered.
  Selecting regions (e.g. CDR3, or the CDRs) now scans only those: their per-region columns are
  the only ones emitted, and Developability risk and cost are computed from them alone.

  The scope reaches the exported sequence annotation too: liabilities found in regions left out
  are no longer highlighted in the sequence viewer or passed to downstream blocks, so the
  highlighted positions always match what the results table reports.

  Leaving the selector empty scans every region, which is the previous behaviour — existing
  projects are unaffected and their cached results still match.

  A selection left in place while switching to a dataset that has none of those regions also
  falls back to scanning everything, rather than being honoured as "restricted to nothing" —
  that would exclude every analysis column, disabling liability calculation and leaving
  Is Productive, Structural liabilities and Developability risk/cost empty. The UI warns when
  the selection cannot be applied. A selection that is only partly present still narrows the
  scan to the regions that are there.

  Is Productive remains whole-molecule: stop-codon and out-of-frame detection still covers
  regions left out of the scope.

  Regions are now ordered biologically (FR1, CDR1, FR2, CDR2, FR3, CDR3, FR4), changing the
  per-region table column order and the segment order inside `Sequence liabilities summary`.

  The results table moved from createPlDataTableV2 to V3 to ensure stale sorts are dropped.

### Patch Changes

- 76f2c1a: Hide "Regions to scan" until an antibody input is selected

  The selector was shown for every non-peptide input, including before any dataset was chosen,
  where it appeared greyed out. It is now shown only once the input is known to be antibody data.
  The same gate applies to the per-region picker on a custom liability.

- Updated dependencies [258ffde]
- Updated dependencies [adb3cb8]
- Updated dependencies [7bf8c3a]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.1.0

## 6.0.5

### Patch Changes

- Updated dependencies [f42a57c]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.0.4

## 6.0.4

### Patch Changes

- 187cc98: Support `synthetic-repertoire-profiler` (amplicon) variant datasets:

  - New `"amplicon"` modality. The model recognizes the profiler's `pl7.app/variantKey` axis (axis domain `pl7.app/repertoire/extractionRunId`) as amplicon, distinct from peptide-extraction's `pl7.app/peptide/extractionRunId`. Previously such inputs entered the peptide branch and panicked (no `feature: "peptide"` sequence column found).
  - Amplicon runs the same whole-sequence flat liability scan as peptide mode, reading the whole-variant amino-acid sequence (`pl7.app/feature: "amplicon-sequence"`).
  - The echoed sequence output column is labeled with the `amplicon-sequence` feature (label "Sequence aa") instead of `peptide` / "Peptide aa", so it attaches to the correct entity.
  - The UI treats amplicon as a whole-sequence mode: it hides the per-region selector for custom liabilities and shares the peptide predefined rule set.

  Per-region liabilities for amplicon (using the profiler's region subsequence columns) are out of scope here — whole-sequence descriptors only.

- Updated dependencies [187cc98]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.0.3

## 6.0.3

### Patch Changes

- 9b881d8: update dependencies
- Updated dependencies [9b881d8]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.0.2

## 6.0.2

### Patch Changes

- 169fc9c: migrate to block model v3
- Updated dependencies [169fc9c]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.0.1

## 6.0.1

### Patch Changes

- 9e17876: Include peptides in documentation

## 6.0.0

### Major Changes

- 853c958: Support peptides

### Patch Changes

- Updated dependencies [853c958]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@6.0.0

## 5.1.0

### Minor Changes

- b4901a2: Improved performance on large datasets

### Patch Changes

- Updated dependencies [b4901a2]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@5.1.0

## 5.0.1

### Patch Changes

- 32c76f3: Add docs link to import tooltip

## 5.0.0

### Major Changes

- 5dff4dc: Replace "Liabilities risk" column with fixability-aware scoring

  **Breaking change:** The global `pl7.app/vdj/liabilitiesRisk` PColumn (no domain) is removed. Existing projects that wired this column into Lead Selection will need to reconfigure their filters to use the new columns.

  Four new output columns replace the old single risk column:

  - **Is Productive** (`Pass`/`Fail`) — fails only on disqualifying sequence errors (stop codons, frameshifts). Default Lead Selection filter: `["Pass"]`.
  - **Structural liabilities** (`None`/`Present`) — present when missing or extra cysteines are found. Default Lead Selection filter: `["None"]`.
  - **Developability risk** (`None`/`Low`/`Medium`/`High`) — maximum risk across fixable and easily-fixable liabilities only. Default Lead Selection filter: `["None","Low","Medium"]`.
  - **Developability score** (continuous float) — engineering burden score (`Σ fixability_weight × region_weight`); lower is easier to fix. Exposed as a ranking criterion only (increasing order).

  Per-region risk columns now reflect fixable liabilities only (structural and disqualifying liabilities surface in the global columns). Per-region risk columns gain `pl7.app/isScore: "true"` making them discoverable as optional Lead Selection filters.

  Custom liabilities can be defined in the settings panel: name, regex pattern, risk level, fixability class (Easy fix / Fixable / Hard to fix), and regions. Custom entries can be exported and imported as JSON. A "Use predefined liabilities" checkbox allows running custom-only detection.

  "Integrin binding" is now disabled by default.

### Patch Changes

- Updated dependencies [5dff4dc]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@5.0.0

## 4.3.1

### Patch Changes

- Updated dependencies [b9600e4]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@4.3.1

## 4.3.0

### Minor Changes

- 04076d8: adjusted coordinates for numbering schemes, dependencies updates

### Patch Changes

- Updated dependencies [04076d8]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@4.3.0

## 4.2.0

### Minor Changes

- 8d24e52: Expected cysteins position in light chain is corrected, dependencies updates

### Patch Changes

- Updated dependencies [8d24e52]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@4.2.0

## 4.1.1

### Patch Changes

- 6579b7d: Labels migration

## 4.1.0

### Minor Changes

- ee5a48c: Support custom block title

### Patch Changes

- Updated dependencies [ee5a48c]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@4.1.0

## 4.0.0

### Major Changes

- 4a02933: Show running state for tables and graphs, migrate to new project template

### Patch Changes

- Updated dependencies [4a02933]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@4.0.0

## 3.1.3

### Patch Changes

- 9c55f5a: technical release
- 3766c4a: technical release
- 1c704a8: technical release
- 061677e: technical release
- Updated dependencies [9c55f5a]
- Updated dependencies [3766c4a]
- Updated dependencies [1c704a8]
- Updated dependencies [061677e]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@3.1.2

## 3.1.2

### Patch Changes

- 65d4d91: Fix settings button

## 3.1.1

### Patch Changes

- Updated dependencies [9d7983b]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@3.1.1

## 3.1.0

### Minor Changes

- fda18c5: support empty input

### Patch Changes

- Updated dependencies [fda18c5]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@3.1.0

## 3.0.3

### Patch Changes

- d5abe27: Migrate to use updated PlAgDataTableV2
- Updated dependencies [d5abe27]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@3.0.3

## 3.0.2

### Patch Changes

- 0db0703: SDK Upgrade & Code migration
- Updated dependencies [0db0703]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@3.0.2

## 3.0.1

### Patch Changes

- 47fe485: Add columns manager and filters
- Updated dependencies [47fe485]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@3.0.1

## 3.0.0

### Major Changes

- c96e10a: fragments extraction from assemblingFeature, annotations added

### Minor Changes

- 8528363: Allow liability selection

### Patch Changes

- Updated dependencies [c96e10a]
- Updated dependencies [8528363]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@3.0.0

## 2.1.0

### Minor Changes

- 1b7c43f: query all available frameworks and cdrs

### Patch Changes

- Updated dependencies [1b7c43f]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@2.1.0

## 2.0.0

### Major Changes

- 5158f1f: Antibody Liabilities Block

### Patch Changes

- Updated dependencies [5158f1f]
  - @platforma-open/milaboratories.antibody-sequence-liabilities.model@2.0.0
