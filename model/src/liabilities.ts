/** Which kind of sequence the input holds; it picks the liability rule set. */
export type Modality = "antibody" | "peptide" | "amplicon";

export const liabilityTypes: {
  value: string;
  label: string;
  pattern: string;
  riskLevel: "Low" | "Medium" | "High";
  fixability: "easily_fixable" | "fixable" | "hard_to_fix" | "structural";
  enabledByDefault: boolean;
  /** Modalities for which this rule is offered. */
  applicableTo: Modality[];
}[] = [
  {
    value: "Deamidation (N[GS])",
    label: "Deamidation (N[GS])",
    pattern: "N[GS]",
    riskLevel: "High",
    fixability: "fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Fragmentation (DP)",
    label: "Fragmentation (DP)",
    pattern: "DP",
    riskLevel: "High",
    fixability: "fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Isomerization (D[DGHST])",
    label: "Isomerization (D[DGHST])",
    pattern: "D[DGHST]",
    riskLevel: "High",
    fixability: "fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "N-linked Glycosylation (N[^P][ST])",
    label: "N-linked Glycosylation (N[^P][ST])",
    pattern: "N[^P][ST]",
    riskLevel: "High",
    fixability: "fixable",
    enabledByDefault: true,
    applicableTo: ["antibody"],
  },
  {
    value: "Deamidation (N[AHNT])",
    label: "Deamidation (N[AHNT])",
    pattern: "N[AHNT]",
    riskLevel: "Medium",
    fixability: "easily_fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Hydrolysis (NP)",
    label: "Hydrolysis (NP)",
    pattern: "NP",
    riskLevel: "Medium",
    fixability: "fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Fragmentation (TS)",
    label: "Fragmentation (TS)",
    pattern: "TS",
    riskLevel: "Medium",
    fixability: "fixable",
    enabledByDefault: true,
    applicableTo: ["antibody"],
  },
  {
    value: "Tryptophan Oxidation (W)",
    label: "Tryptophan Oxidation (W)",
    pattern: "W",
    riskLevel: "Medium",
    fixability: "easily_fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Methionine Oxidation (M)",
    label: "Methionine Oxidation (M)",
    pattern: "M",
    riskLevel: "Medium",
    fixability: "easily_fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Deamidation ([STK]N)",
    label: "Deamidation ([STK]N)",
    pattern: "[STK]N",
    riskLevel: "Low",
    fixability: "easily_fixable",
    enabledByDefault: true,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Integrin binding",
    label: "Integrin binding",
    pattern: "RGD|RYD|KGD|NGR|LDV|DGE|GPR",
    riskLevel: "Low",
    fixability: "easily_fixable",
    enabledByDefault: false,
    applicableTo: ["antibody", "peptide"],
  },
  {
    value: "Missing Cysteines",
    label: "Missing Cysteines",
    pattern: "—",
    riskLevel: "High",
    fixability: "structural",
    enabledByDefault: true,
    applicableTo: ["antibody"],
  },
  {
    value: "Extra Cysteines",
    label: "Extra Cysteines",
    pattern: "—",
    riskLevel: "High",
    fixability: "hard_to_fix",
    enabledByDefault: true,
    applicableTo: ["antibody"],
  },
];

export const defaultDisabled = liabilityTypes
  .filter((l) => !l.enabledByDefault)
  .map((l) => l.value);
export const allLiabilityTypeValues = liabilityTypes.map((l) => l.value);
export const predefinedLiabilityNames = new Set(allLiabilityTypeValues);
