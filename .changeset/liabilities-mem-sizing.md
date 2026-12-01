---
'@platforma-open/milaboratories.antibody-sequence-liabilities.workflow': patch
'@platforma-open/milaboratories.antibody-sequence-liabilities.ui': patch
'@platforma-open/milaboratories.antibody-sequence-liabilities.liabilities-calc-script': patch
'@platforma-open/milaboratories.antibody-sequence-liabilities': patch
---

- Large inputs no longer run out of memory: the clonotype calculation, table export and imports are sized from the input, and peptide mode processes its table in batches with a small fixed request.
- The Memory setting is now a minimum: it can raise the computed request but not lower it.
