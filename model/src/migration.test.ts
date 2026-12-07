import type { PlRef } from "@platforma-sdk/model";
import { createPlDataTableStateV2 } from "@platforma-sdk/model";
import { describe, expect, test } from "vitest";
import type { BlockData } from "./index";
import { dataModel, deriveArgs } from "./index";
import { applyParams, deriveTemplateParams } from "./params";

const ref = (blockId: string, name: string): PlRef => ({ __isRef: true, blockId, name });

/** Data crosses a JSON boundary on its way in and out of storage, which drops undefined keys. */
const viaJson = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** A block created before the liability panel existed: no liability settings stored. */
function withoutLiabilitySettings(): BlockData {
  return {
    customBlockLabel: "",
    inputAnchor: ref("clonotyping", "clonotypes"),
    modality: "antibody",
    regions: ["CDR3"],
    tableState: createPlDataTableStateV2(),
  };
}

const migrate = (version: string, data: unknown): BlockData =>
  dataModel.migrate({ version, data: viaJson(data) }).data;

const storedVersions: [string, () => unknown][] = [
  ["v1", () => ({ ...withoutLiabilitySettings(), defaultBlockLabel: "CDR3" })],
  ["v2", withoutLiabilitySettings],
];

describe("migrating data without liability settings", () => {
  test.each(storedVersions)("from %s writes in the values the block ran with", (version, old) => {
    expect(migrate(version, old())).toEqual({
      ...viaJson(withoutLiabilitySettings()),
      usePredefinedLiabilities: true,
      disabledPredefinedLiabilities: [],
      customLiabilities: [],
    });
  });

  // The written values are what the workflow already read the absent fields as
  // (liability-config.lib.tengo: absent `usePredefinedLiabilities` is true, an
  // absent or empty list is no list), so the args spell out what they left
  // implicit and nothing else changes.
  test.each(storedVersions)("from %s changes the args only by those values", (version, old) => {
    const before = viaJson(deriveArgs(withoutLiabilitySettings()));
    const after = viaJson(deriveArgs(migrate(version, old())));
    expect(after).toEqual({
      ...before,
      usePredefinedLiabilities: true,
      disabledPredefinedLiabilities: [],
      customLiabilities: [],
    });
    expect(after.traceLabel).toBe(before.traceLabel);
  });

  test.each(storedVersions)(
    "from %s gives data that applyParams(d, templateParams(d)) returns unchanged",
    (version, old) => {
      const d = migrate(version, old());
      expect(applyParams(d, viaJson(deriveTemplateParams(d)))).toEqual(d);
    },
  );
});

describe("migrating data with liability settings", () => {
  const settings: [string, Partial<BlockData>][] = [
    [
      "all three",
      {
        usePredefinedLiabilities: false,
        disabledPredefinedLiabilities: ["Hydrolysis (NP)"],
        customLiabilities: [
          {
            name: "Free thiol",
            pattern: "C",
            riskLevel: "High",
            fixability: "hard_to_fix",
            regions: ["CDR3"],
          },
        ],
      },
    ],
    ["the predefined switch only", { usePredefinedLiabilities: false }],
    ["the disabled list only", { disabledPredefinedLiabilities: ["Integrin binding"] }],
  ];

  test.each(settings)("keeps %s as stored", (_, present) => {
    const migrated = migrate("v2", { ...withoutLiabilitySettings(), ...present });
    expect(migrated).toMatchObject(viaJson(present));
  });

  test("leaves data written by the current model as it is", () => {
    const current = viaJson(dataModel.getDefaultData().data);
    expect(migrate("v2", current)).toEqual(current);
  });
});
