---
'@platforma-open/milaboratories.antibody-sequence-liabilities.model': patch
'@platforma-open/milaboratories.antibody-sequence-liabilities': patch
---

Blocks created before the liability panel existed now store the liability settings they ran with (every predefined rule on, no custom rules), so params taken from such a block keep those rules on when applied.
