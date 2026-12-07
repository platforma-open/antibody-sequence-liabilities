import type { BlockParams } from "@platforma-open/milaboratories.antibody-sequence-liabilities.kind";
import type { ImportFileHandle, PlDataTableStateV2, PlRef } from "@platforma-sdk/model";
import { createPlDataTableStateV2 } from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import type { BlockData } from "./index";
import { dataModel } from "./index";
import { defaultDisabled } from "./liabilities";
import { applyParams, deriveTemplateParams } from "./params";

const ref = (blockId: string, name: string): PlRef => ({ __isRef: true, blockId, name });

const defaults = (): BlockData => dataModel.getDefaultData().data;

/** Params as the block receives them: they cross a JSON boundary, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** Every field of the panel set away from its default. */
function filledParams(): BlockParams {
  return {
    inputAnchor: ref("clonotyping", "clonotypes"),
    filterRef: ref("labeling", "binders"),
    usePredefinedLiabilities: false,
    disabledPredefinedLiabilities: ["Hydrolysis (NP)", "Tryptophan Oxidation (W)"],
    customLiabilities: [
      {
        name: "Acid cleavage",
        pattern: "D[PG]",
        riskLevel: "Medium",
        fixability: "fixable",
        regions: ["CDR2", "CDR3"],
      },
      {
        name: "Free thiol",
        pattern: "C",
        riskLevel: "High",
        fixability: "hard_to_fix",
        regions: ["CDR3"],
      },
    ],
    regions: ["CDR1", "CDR2", "CDR3"],
  };
}

/** A block in use: configured, run, its table touched, a rules file uploaded. */
function inUse(): BlockData {
  const tableState: PlDataTableStateV2 = {
    ...createPlDataTableStateV2(),
    stateCache: [
      {
        sourceId: "liabilities-table",
        gridState: {},
        sheetsState: [],
        filtersState: null,
        defaultFiltersState: null,
        searchString: "NG",
      },
    ],
  };
  return {
    ...applyParams(defaults(), filledParams()),
    customBlockLabel: "CDR scan",
    modality: "antibody",
    importFileHandle: "upload://upload/local/rules.json" as ImportFileHandle,
    mem: 16,
    tableState,
  };
}

/** What the block's `init` did with params before the block declared `applyParams`. */
function initWithParams(params: BlockParams | undefined): BlockData {
  return {
    inputAnchor: params?.inputAnchor,
    filterRef: params?.filterRef,
    usePredefinedLiabilities: params?.usePredefinedLiabilities ?? true,
    disabledPredefinedLiabilities: params?.disabledPredefinedLiabilities ?? defaultDisabled,
    customLiabilities: params?.customLiabilities ?? [],
    regions: params?.regions,
    customBlockLabel: "",
    tableState: createPlDataTableStateV2(),
  };
}

const paramsCases: [string, BlockParams][] = [
  ["empty", {}],
  ["a dataset only", { inputAnchor: ref("clonotyping", "clonotypes") }],
  [
    "the panel without a dataset",
    { ...filledParams(), inputAnchor: undefined, filterRef: undefined },
  ],
  ["every field", filledParams()],
];

const dataCases: [string, () => BlockData][] = [
  ["defaults", defaults],
  ["filled from params", () => applyParams(defaults(), filledParams())],
  ["in use", inUse],
];

describe("applyParams", () => {
  test.each(paramsCases)("on defaults reproduces what init built from %s params", (_, params) => {
    expect(applyParams(defaults(), viaJson(params))).toEqual(initWithParams(viaJson(params)));
  });

  test("without params, defaults are what init built", () => {
    expect(defaults()).toEqual(initWithParams(undefined));
  });

  test("keeps what params do not describe", () => {
    const data = inUse();
    const result = applyParams(data, viaJson({ inputAnchor: ref("other", "variants") }));
    expect(result.customBlockLabel).toBe(data.customBlockLabel);
    expect(result.modality).toBe(data.modality);
    expect(result.importFileHandle).toBe(data.importFileHandle);
    expect(result.mem).toBe(data.mem);
    expect(result.tableState).toEqual(data.tableState);
  });

  test("a field absent from params goes back to its default", () => {
    const result = applyParams(inUse(), viaJson({}));
    expect(result).toEqual({
      ...inUse(),
      inputAnchor: undefined,
      filterRef: undefined,
      usePredefinedLiabilities: true,
      disabledPredefinedLiabilities: defaultDisabled,
      customLiabilities: [],
      regions: undefined,
    });
  });
});

describe("laws", () => {
  for (const [dataName, data] of dataCases) {
    test.each(paramsCases)(
      `templateParams(applyParams(${dataName}, %s params)) does not depend on the data`,
      (_, params) => {
        const p = viaJson(params);
        expect(viaJson(deriveTemplateParams(applyParams(data(), p)))).toEqual(
          viaJson(deriveTemplateParams(applyParams(defaults(), p))),
        );
      },
    );

    test(`applyParams(${dataName}, templateParams(${dataName})) is the data`, () => {
      const d = data();
      expect(applyParams(d, viaJson(deriveTemplateParams(d)))).toEqual(d);
    });
  }
});
