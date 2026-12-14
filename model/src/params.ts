import type { BlockParams } from "@platforma-open/milaboratories.antibody-sequence-liabilities.kind";
import type { BlockData } from "./index";
import { defaultDisabled } from "./liabilities";

/**
 * Projects block data onto the kind's params, for a project exported as a
 * template — the inverse of {@link applyParams}: the dataset and the liability
 * panel, so a template re-applied comes back scanning the dataset it went out
 * with, with the same rules and region scope.
 */
export function deriveTemplateParams(data: BlockData): BlockParams {
  return {
    inputAnchor: data.inputAnchor,
    filterRef: data.filterRef,
    usePredefinedLiabilities: data.usePredefinedLiabilities,
    disabledPredefinedLiabilities: data.disabledPredefinedLiabilities,
    customLiabilities: data.customLiabilities,
    regions: data.regions,
  };
}

/** What the liability panel holds until params or the user say otherwise. */
export const DEFAULT_USE_PREDEFINED_LIABILITIES = true;

/**
 * Puts params onto block data — the inverse of {@link deriveTemplateParams}.
 *
 * Every field the params describe is written from them, and one they leave out
 * takes the value a new block starts with: params are the whole configuration,
 * not a patch. The custom rules are a list with nothing per rule outside the
 * params, so the params' list replaces the data's.
 *
 * The rest is kept: the uploaded rules file, the label, the memory override,
 * the table's view state, and `modality`, which the UI keeps in step with the
 * dataset's output.
 */
export function applyParams(data: BlockData, params: BlockParams): BlockData {
  return {
    ...data,
    inputAnchor: params.inputAnchor,
    filterRef: params.filterRef,
    usePredefinedLiabilities: params.usePredefinedLiabilities ?? DEFAULT_USE_PREDEFINED_LIABILITIES,
    disabledPredefinedLiabilities: params.disabledPredefinedLiabilities ?? defaultDisabled,
    customLiabilities: params.customLiabilities ?? [],
    // Undefined = scan every region.
    regions: params.regions,
  };
}
