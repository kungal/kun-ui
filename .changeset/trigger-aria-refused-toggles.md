---
'@kungal/ui-vue': minor
---

Triggers, toggles and tabs now tell a screen reader what is on screen. Nothing to change on your side.

**A toggle that is turned down stays where it is.** When a parent refused a change, or waited for a confirm dialog, KunSwitch and KunCheckBox looked right but the native input kept the click. The next click then asked for the opposite of what the user wanted, so after cancelling a dialog the switch did nothing. A KunCheckBox also lost its `indeterminate` state this way. KunReaction had the same problem in another form: a refused like (a visitor who is not signed in) left the count one too high and still played the burst. The count now goes back and the burst waits until the like is accepted.

**KunPopover and KunTooltip put their ARIA on the control in the trigger slot**, not on the `<div>` around it, where `aria-expanded` is not allowed and a screen reader on the button never read it. The control is found through a KunTooltip too, so both can share one button. If a stylesheet or a test of yours matches the wrapper by `aria-haspopup` or `aria-expanded`, point it at the button.

- A KunPopover trigger with nothing focusable in it (text, an image) could only be opened with a mouse. It is now a button that Tab, Enter and Space work on.
- A KunPopover without `aria-label` was announced as "popover" in every language. It is now named after its trigger.
- Focus returns to the trigger when the popover closes, also in Safari, which does not focus a button on click.

**KunTab points `aria-controls` only at panels that exist.** A strip that filters a list has none, and with `mount="lazy"` or `"unmount"` most are missing.

Also fixed: the selected day in KunDatePicker is marked on its grid cell, where ARIA allows it, and today has `aria-current="date"`. Options of the classic KunCheckBoxGroup and KunRadioGroup are no longer `<label>` elements, which cannot take those roles. A KunSteps button includes its visible number in its name. KunProgress warns in development when it has no `aria-label`.
