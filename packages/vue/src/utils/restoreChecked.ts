import { nextTick } from 'vue'

// When a parent turns a change down, or decides later (a confirm dialog), its value
// never moves, so Vue has nothing to patch and the native checkbox keeps the click.
// Track and thumb said "off" while the input was checked, and the next click asked
// to turn it off again. React resets the element after the event for the same
// reason (restoreControlledState).
export const restoreChecked = (
  input: HTMLInputElement,
  state: () => { checked: boolean; indeterminate?: boolean }
) =>
  nextTick(() => {
    const { checked, indeterminate = false } = state()
    input.checked = checked
    input.indeterminate = indeterminate
  })
