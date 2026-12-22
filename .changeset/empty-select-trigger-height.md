---
'@kungal/ui-vue': patch
---

A KunSelect with no value and no `placeholder` keeps its normal height. Before, the trigger shrank and the `role="combobox"` element inside it was 0px tall. No API change.

- **What you saw.** At `size="md"` the empty trigger measured 32px next to a 38px KunInput, so a row of fields did not line up. The gap ran from 4px at `xs` to 10px at `xl`. Because the combobox had no height, Playwright reported it as not visible and a click on it timed out.
- **Width.** With `:full-width="false"` the empty combobox was also 0px wide. It now keeps the width of one digit, so that trigger is about 8px wider than before. Selects that show text keep their size.
- **Also covered.** `multiple` with nothing selected, a selected option whose `label` is empty, and a `clearable` select without a placeholder, which used to shrink the moment you cleared it. KunDatePicker had the same problem with `placeholder=""`.
- **Workarounds.** If you added a `placeholder` or a `min-height` only to hold the height, you can remove it. A placeholder is still worth having when it tells the reader what to pick.
