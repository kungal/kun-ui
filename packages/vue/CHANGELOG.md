# @kungal/ui-vue

## 2.71.0

### Minor Changes

- 674ebac: **KunModal: the phone sheet reaches the edges of the screen.** Below `md` an
  `auto` modal stood 4px from every edge, and above the home indicator, so the
  page showed through under it. It now spans the width and runs to the bottom:
  only its top corners are rounded, and the safe area is padding inside the
  panel. Pulled up, it stretches instead of leaving the edge. A modal with
  `:with-container="false"` keeps its old inset.

  **KunNavItem `stacked`: a pill behind the icon marks the current item.** The
  whole item used to be filled, a block that touched the edge of a phone's
  screen. The label takes the colour and has the full width of the item, so a
  long one is no longer cut by the button's padding. Inline items are unchanged.

### Patch Changes

- @kungal/ui-core@2.71.0

## 2.70.0

### Minor Changes

- b1c4507: The KunChat components move and answer the way Telegram does. Nothing is required of a site: every new prop is optional, and an existing chat gets the new motion as it is. All of it runs on transforms and opacity, except the composer bar's height, and none of it under `prefers-reduced-motion`.

  **Message list**

  - A message you send rises out of the composer, others' slide in from their side, a deleted one shrinks away, and the rows around them move along. Only messages that come or go while the conversation is open animate; the first load, older pages and jumps never do. A pending message keeps its row when it is confirmed, provided both copies carry the same `client_message_id`.
  - Swiping to reply follows the finger, drags behind it past the threshold, ticks the phone once and springs back. Two fingers on a trackpad do the same. Starting at either screen edge is left to the system's back gesture.
  - `doubleClickAction` (`reply` by default): a double click on the empty area beside a message replies to it. `react` sets `quickReaction`, on a double tap too; `none` turns it off. **Swiping and double-clicking now follow `actions`**: a message whose actions leave out `reply` cannot be replied to that way.
  - `selecting` and `v-model:selected`: a selection mode with round checkboxes, whole-row toggling and range selection by dragging. The new `KunChatSelectionBar` slides over the composer or the header it wraps.
  - In a group, senders' names take a colour from their id, and `senderTags` (or a message's own `sender_role` / `sender_tag`) puts a label beside the name.
  - A message with `forward_from` shows whom it is from and emits `forward-click`.
  - A message with `poll` is a poll: circles, or checkboxes and a button when several answers are allowed, then percentages and bars that grow in. It emits `vote` (an empty list takes the answer back) and, unless the poll is anonymous, `poll-voters`. A group push always carries an empty `chosen`: keep the one you know. Preview lines mark a poll with a chart icon.
  - A message with `expires_at` carries a small timer beside its time.
  - The clock and ticks of an own message are drawn from one to the next in a box of fixed size, so the time beside them no longer shifts.

  **Message menu**

  - The reactions float on a pill of their own above the actions. A long press lifts the message over the dimmed page and opens the menu around it.
  - New built-in actions `replies` (also `{ key: 'replies', count }`), `copy-link`, `forward` and `select`. They arrive through the list's `action` event; only `copy` is done for you.
  - `seen` adds a last row with who has read the message. Fetch it on the list's new `menu-open` event; the row holds its height while `loading`.
  - Opened with the mouse, the menu no longer marks its first action as if it were chosen.

  **Reactions**

  - `KunChatReactionOption` takes `category`, `still_url` and `keywords`. With categories the picker has tabs, search and a recent section (`recentReactions`), and keeps only the rows near its viewport in the DOM, so the full emoji set of some 640 opens at once. With `still_url`, what is in view shows its still at once and loops when scrolling rests; under `prefers-reduced-motion` or data saving it plays only under the pointer.
  - `quickReactions` accepts a list of keys, and the list has it too.
  - A reaction key that no option has is drawn as text, so a key that is itself an emoji shows as that emoji.
  - Chips pop in and out, their counts roll, and your own reaction plays once, enlarged. A reaction with `reactors` shows up to three avatars in place of its number. Right-clicking or long-pressing a chip emits `reaction-click`.

  **Conversation row, composer, header**

  - A group's row has an icon before its title. `markedUnread` is a small dot instead of an empty badge. The row emits `contextmenu` for a right click or a long press; it is now a declared event, and the browser's own menu is suppressed while you listen.
  - The send button fills in once there is something to send, and emits `send-menu` when right-clicked or long-pressed. The reply and edit bars slide in and out.

### Patch Changes

- Updated dependencies [b1c4507]
  - @kungal/ui-core@2.70.0

## 2.69.0

### Minor Changes

- f6bb2b1: Triggers, toggles and tabs now tell a screen reader what is on screen. Nothing to change on your side.

  **A toggle that is turned down stays where it is.** When a parent refused a change, or waited for a confirm dialog, KunSwitch and KunCheckBox looked right but the native input kept the click. The next click then asked for the opposite of what the user wanted, so after cancelling a dialog the switch did nothing. A KunCheckBox also lost its `indeterminate` state this way. KunReaction had the same problem in another form: a refused like (a visitor who is not signed in) left the count one too high and still played the burst. The count now goes back and the burst waits until the like is accepted.

  **KunPopover and KunTooltip put their ARIA on the control in the trigger slot**, not on the `<div>` around it, where `aria-expanded` is not allowed and a screen reader on the button never read it. The control is found through a KunTooltip too, so both can share one button. If a stylesheet or a test of yours matches the wrapper by `aria-haspopup` or `aria-expanded`, point it at the button.

  - A KunPopover trigger with nothing focusable in it (text, an image) could only be opened with a mouse. It is now a button that Tab, Enter and Space work on.
  - A KunPopover without `aria-label` was announced as "popover" in every language. It is now named after its trigger.
  - Focus returns to the trigger when the popover closes, also in Safari, which does not focus a button on click.

  **KunTab points `aria-controls` only at panels that exist.** A strip that filters a list has none, and with `mount="lazy"` or `"unmount"` most are missing.

  Also fixed: the selected day in KunDatePicker is marked on its grid cell, where ARIA allows it, and today has `aria-current="date"`. Options of the classic KunCheckBoxGroup and KunRadioGroup are no longer `<label>` elements, which cannot take those roles. A KunSteps button includes its visible number in its name. KunProgress warns in development when it has no `aria-label`.

### Patch Changes

- @kungal/ui-core@2.69.0

## 2.68.0

### Minor Changes

- ae7d6ac: KunPagination has a layout for narrow containers. On a phone it used to be wider than the screen: page 10 of 20 inside a card gave a 390px page 25px of sideways scroll, and page 120 of 1280 gave it 72px. Nothing to change on your side, but every pagination on a phone will look different.

  **Below 30rem of container width it is one bordered bar**: previous and next at the ends, `120 / 1280` between them. The whole middle opens a panel with a page field, a slider, and buttons for the first and last page. It is a bottom drawer on phones and a popover in a narrow desktop sidebar. With 5 pages or fewer the numbers stay, since each is one tap away.

  **The width that counts is the container's, not the viewport's**, so a pagination in a sidebar gets the narrow layout on a wide screen too. The switch is a CSS container query, so the server-rendered HTML is already right. That makes the pagination take its width from its parent: inside a parent sized by its content (`w-fit`, `inline-flex`), it collapses. Give such a parent a width.

  **`page-href` links stay in the HTML** in the narrow layout, hidden with CSS.

  In wider containers, the arrow-key hint shows only from 58rem, where it fits on the same line as the page field. It used to push the field onto a second line. When the field still has to wrap, both lines are centred.

  New locale keys: `pagination.jumpOpen`, `pagination.first`, `pagination.last`. A full custom catalog has to add them.

### Patch Changes

- Updated dependencies [ae7d6ac]
  - @kungal/ui-core@2.68.0

## 2.67.0

### Minor Changes

- 8ac2910: KunChat gets what group chats need (NextMoe chat spec 1.3.0 and 1.3.1): completing `@` in the composer, replies whose target the server left out, and a button to the messages that mention you. Completion and the button are off until you pass their props.

  **KunChatComposer completes mentions.** Pass `mentionItems` (`KunChatUser[]`), even empty, and typing `@` opens a list above the composer.

  - `mention-query: [query: string | null]` carries what follows the `@`: an empty string right after it, then the text as it is typed, then `null` once no mention is being typed. Answer by setting `mentionItems`; they are shown as given, not filtered again, except that a repeated id is dropped, so the senders on screen and the server's answer can simply be joined. The event is not debounced, so that senders already on screen can answer at once: debounce the request to the server yourself, and set `mentionLoading` while it runs.
  - ↑ and ↓ move, Enter and Tab insert, Esc closes the list and keeps it closed for that `@`. While the list is open, Enter never sends and Esc never cancels the reply. Nothing is queried or inserted while an IME is composing, except on touch screens, where the keyboard composes plain Latin words too.
  - The `@` needs no space before it, because Chinese has none; after an ASCII letter or digit it is an email address and does nothing. A name with a space in it is found by its first word.

  **A mention shows as `@name` in the input**, tinted, instead of `[@name](mention:42)`. The `v-model` value is still the markdown, so `parseKunChatMarkdown` / `formatKunChatMarkdown` drafts and `editing` round-trip without a change on your side, brackets and backslashes in names included. Changing any character of the name turns it back into plain text. This applies to every composer, with or without `mentionItems`: a message with a mention no longer opens for editing as raw syntax. The one thing to check is code that reads the `<textarea>` itself, or uses its selection as an index into the `v-model` value: the two texts differ once there is a mention in them. `insertText()` accounts for it.

  **`KunChatReplyTo` has `omitted?: boolean`**, for a target older than some member may see. KunChatBubble shows "较早的消息" / "Earlier message" under the sender's name, and a click still emits `reply-click` (`jump` from the list). If `resolveMessage` finds the target, its text is shown instead; KunChatMessageList does that with the messages it has loaded.

  **KunChatMessageList has `mentionCount` and `jump-mention`.** Above 0, an @ button with the count sits over the scroll-down button, or in its place while that one is hidden. Which message comes next is yours to decide: call `scrollToSeq(seq)`.

  **`KunChatServiceAction` has `member_joined`**, for someone who joined from the public directory or accepted an invitation: "某某 加入了群组" / "… joined the group", from the existing `chatService.memberJoined`. `joined_by_link` now only stands for an invite link. A `switch` of your own over `service_action.type` needs the new case.

  New locale keys: `chat.omittedMessage`, `chat.jumpToMention`, `chatComposer.mentions`. A full custom catalog has to add them.

  `@kungal/ui-core` exports the algorithms behind the input, for other render layers: `collapseKunChatMentions`, `expandKunChatMentions`, `trackKunChatInput`, `editKunChatInput`, `kunChatMentionQuery` and `insertKunChatMention`.

### Patch Changes

- Updated dependencies [8ac2910]
  - @kungal/ui-core@2.67.0

## 2.66.2

### Patch Changes

- 2c1e501: A KunSelect with no value and no `placeholder` keeps its normal height. Before, the trigger shrank and the `role="combobox"` element inside it was 0px tall. No API change.

  - **What you saw.** At `size="md"` the empty trigger measured 32px next to a 38px KunInput, so a row of fields did not line up. The gap ran from 4px at `xs` to 10px at `xl`. Because the combobox had no height, Playwright reported it as not visible and a click on it timed out.
  - **Width.** With `:full-width="false"` the empty combobox was also 0px wide. It now keeps the width of one digit, so that trigger is about 8px wider than before. Selects that show text keep their size.
  - **Also covered.** `multiple` with nothing selected, a selected option whose `label` is empty, and a `clearable` select without a placeholder, which used to shrink the moment you cleared it. KunDatePicker had the same problem with `placeholder=""`.
  - **Workarounds.** If you added a `placeholder` or a `min-height` only to hold the height, you can remove it. A placeholder is still worth having when it tells the reader what to pick.
  - @kungal/ui-core@2.66.2

## 2.66.1

### Patch Changes

- 933908c: Escape in a KunLightbox opened from inside a KunDrawer or KunModal now closes only the viewer. Before, one press closed the viewer and the drawer or modal under it. A second Escape closes the outer layer. No API change, and nothing to do on your side.

  - **Cause.** KunLightbox is a native `<dialog>` in the browser's top layer, and it was not part of the stack that tells KunDrawer and KunModal which overlay is on top. The one underneath still counted itself as topmost and answered the key first. The viewer now takes a place in that stack from the moment it opens until the dialog's `close` event.
  - **Affected.** KunLightbox, KunLightboxGallery and the image viewer in KunContent, on desktop Chromium and Firefox. The viewer's close button was not affected.
  - **`useKunOverlayZIndex`.** If you build your own overlay on this composable, its `isTopmost` is now `false` while a KunLightbox is open above it.
  - @kungal/ui-core@2.66.1

## 2.66.0

### Minor Changes

- b56608c: Form fields now pass their ARIA attributes to the control that has the role, and link their error and description text to it. KunButton no longer copies its text into `aria-label`, and `prose.css` can be overridden with utilities. All numbers below are from Chromium's accessibility tree.

  - **KunTextarea** passes your attributes to the `<textarea>`. Before this change, `aria-label`, `aria-describedby`, `autocomplete`, `spellcheck`, `enterkeyhint`, `id`, `data-*` and listeners all landed on the wrapper `<div>`, so a textarea without a visible label had no accessible name. Every `aria-label="…"` you had written on one did nothing. Now only `class` and `style` stay on the wrapper, so `class="[&_textarea]:border-0"` and `class="flex-1"` keep working. Everything else goes to the textarea. Listeners now fire on the textarea: bubbling events behave as before, but `event.currentTarget` is the `<textarea>` rather than the `<div>`. A passed `id` becomes the textarea's id, and the `label` follows it. The new `ariaLabel` prop (the same prop as `aria-label`) names a textarea that has no `label`. When `error` is set the textarea is `aria-invalid="true"`, and the error or `description` is linked by `aria-describedby`. Before, it was announced as valid and the message was never read.
  - **Error and description text is linked on every field.** It was announced on KunInput, KunCheckBox, KunSwitch and KunTagInput only. KunNumberInput, KunAutocomplete, KunSelect, KunSlider, KunDatePicker, KunRadioGroup, KunCheckBoxGroup and KunFileInput now link it with `aria-describedby`. KunCheckBox, KunSwitch, KunSelect, KunSlider, KunDatePicker and KunRadioGroup now also set `aria-invalid` when `error` is set. KunCheckBoxGroup is the exception: its `role="group"` does not take `aria-invalid` in ARIA 1.3.
  - **`aria-*` attributes reach the control.** On KunCheckBox, KunSwitch, KunSelect, KunTagInput, KunSlider, KunDatePicker, KunRadioGroup and KunCheckBoxGroup, an `aria-describedby` or `aria-labelledby` you passed landed on a generic wrapper `<div>`, where it names and describes nothing. It now lands on the input, combobox, slider or group. Every other attribute, `class` and `style` included, stays where it was.
  - **Your `aria-describedby` is merged with the field's own instead of replacing it**, the way React Aria's `useField` joins them. KunInput, KunNumberInput and KunAutocomplete were dropping yours whenever they showed a message. Passing `id` to one of them no longer disconnects its `label`: KunInput with `id` and `label="Email"` computed an empty name, because the label still pointed at the internal id.
  - **No more English placeholder names.** Unnamed controls used to fall back to `aria-label`s that repeated the role: KunButton `isIconOnly` → "button", KunSelect → "select", KunSlider → "slider", KunRadioGroup → "radio group", KunCheckBoxGroup → "checkbox group", KunNumberInput → "number input", KunAutocomplete → "autocomplete", KunTagInput → "tag input". These added nothing to what a screen reader already says, and they kept axe and Lighthouse from reporting the missing name. On KunButton they also overrode a real name: an icon-only button with sr-only "Close" text computed as "button". Those names are gone. Each of these components now warns in development when it renders with no accessible name; the warning is the same idea as React Aria's `useLabel` warning. Give it a `label`, or `aria-label` / `aria-labelledby`.
  - **KunButton** renders `aria-label` only when you pass `ariaLabel`, and otherwise the visible text is the name. The old label was copied from the slot inside a `computed`, which cannot see the slot re-render. A row button in a refetched list showed "解除封禁" on screen while a screen reader still read "封禁".
  - **`@kungal/ui-vue/prose.css` is in `@layer components`**, which is where Tailwind's docs put component classes that utilities should be able to override. `class-name="max-w-none"` on KunContent now lifts the 40rem measure. Before, it measured 640px, because unlayered CSS beats every layer, utilities included. The file also declares `@layer theme, base, components, utilities;`, the same order as Tailwind's, so importing it before Tailwind still places it above preflight. Computed styles of a full sample document are unchanged, with the file imported both after and before Tailwind (33 of 33 elements identical). One side effect: your own unlayered CSS now wins over a `.kun-prose` rule regardless of specificity. Overrides written for the old file still win.

### Patch Changes

- @kungal/ui-core@2.66.0

## 2.65.1

### Patch Changes

- 6c83736: KunPagination keeps keyboard focus while a page loads, and KunLoading's overlay indicator stays in view over a list taller than the viewport.

  - **KunPagination**: while `isLoading` is set, and at the first or last page, the page buttons, prev / next and the jump button are now `aria-disabled="true"` rather than natively `disabled`, and the jump field is `readonly` instead of `disabled`. Clicks, Enter and the arrow keys are still ignored while loading. The reason is Firefox: when a focused control becomes natively disabled, Firefox 155 moves focus to `<body>`, so a keyboard or screen-reader user who pressed "2" lost their place as soon as the load started. Chrome 153 keeps focus either way. The change follows eBay's pagination accessibility guidance: the page and prev / next controls stay focusable at all times, even when visually disabled, and focus stays on the activated control during client-side paging. The visuals are unchanged. If your CSS targets `:disabled` on these controls, switch it to `[aria-disabled="true"]`.
  - **KunButton** gains `focusableWhenDisabled` (default `false`), the same idea as Base UI's prop of that name. When it is set, a `disabled` or `loading` button is marked `aria-disabled="true"` instead of the native `disabled`, so it keeps focus, and its click handler still blocks the click. A `disabled` or `loading` button in link mode (`href`) now also carries `aria-disabled="true"`. It was previously announced as a working link.
  - **KunLoading** in wrapper mode: if the wrapped box is at least as tall as the viewport, the image or spinner and the text now stick near the middle of the scrollport instead of the middle of the box, and they never leave the box. Before this change, starting a load from the bottom of a long list (for example by clicking the pagination under it) put the indicator far above the viewport. A shorter box keeps the box-centred indicator exactly as before. The overlay is now a size container named `kun-loading`. The limit: an ancestor with `overflow: hidden`, `auto` or `scroll` becomes the scrollport, and the indicator centres on that ancestor instead of the viewport. `overflow: clip` does not have this effect.

  KunPagination still does not scroll the page when the page changes. The component cannot know where the list starts, when the new data has rendered, how tall a sticky header is, or whether this particular change should jump at all. Under Nuxt, a `page-href` navigation that only changes the query (`?page=2`) also keeps the scroll position by default. The pagination docs now include a "列表内换页" (in-place paging) section with the recommended recipe. Once the new page has rendered, and only if the list's heading has scrolled out of view, move focus to that heading (`tabindex="-1"`, `focus({ preventScroll: true })`), then call `scrollIntoView`. Use `scroll-margin-top` to clear the sticky header, and skip smooth scrolling under `prefers-reduced-motion`.

  - @kungal/ui-core@2.65.1

## 2.65.0

### Minor Changes

- 356c107: Chat messages can carry a sticker (NextMoe chat spec 1.2.0). `KunChatMedia` is now `KunChatPhoto | KunChatSticker`, where `KunChatSticker` is `{ type: 'sticker', image_hash, width, height, thumbhash?, url? }`, the same fields as a photo under a different `type`. The server sends `url` as a 320 px variant, and `width` / `height` as the original image's size, so KunUI uses them only for the ratio. A sticker message never carries text, a `media_group_id`, a context card or an edit, because the server rejects all four. A legacy sticker imported with text or as part of an album arrives typed `photo` and renders as a photo. `KunChatSticker` and `KunChatMediaType` are exported from both packages.

  How each component handles a sticker:

  - **KunChatBubble** draws a sticker the way Telegram does. There is no bubble and no tail. The sticker's long side is 160 px, the other side follows its `width` / `height` ratio, and the image is never cropped. Its `thumbhash` shows while it loads. The time and delivery status sit on a small pill on the sticker's corner. Reactions go below the sticker. The sender name and the reply preview go on a small card of their own above it, and a context card goes on a card below it. Clicking a sticker does nothing: it does not open the lightbox and does not emit `photo-click`.
  - **KunChatMessageList** never groups a sticker into an album, even if it shares a `media_group_id` with other messages. Only photos form albums now. The list's lightbox skips stickers. The message menu never offers `edit`, `quote` or `copy` for a sticker, even when your `actions` callback returns them.
  - **Reply previews, KunChatComposer's reply bar, KunChatPinnedBar and KunChatConversationItem** label a sticker "贴纸" / "Sticker", using the new `chat.sticker` locale key. Reply previews and the conversation preview show the new bundled `lucide:sticker` icon in place of `lucide:image`. The pinned bar shows a sticker thumbnail uncropped.

  What this costs you: if your code narrows `message.media` by assuming it is a photo, it now has to check `media.type === 'photo'` first. A `resolveMediaUrl` you pass now receives stickers too. A sticker only ever asks for the `'preview'` variant.

### Patch Changes

- Updated dependencies [356c107]
  - @kungal/ui-core@2.65.0

## 2.64.1

### Patch Changes

- a9fdc53: **KunDrawer: a left, right or top drawer no longer leaves its edge when dragged past open.** In 2.64.0, you could start a dismissing swipe and then drag back past the starting point. The panel kept following for up to 32px of rubber band, which pulled it off the screen edge it is anchored to and opened a gap behind it. These drawers now stop at their open position, the way AndroidX `DrawerLayout` clamps its drawers. The bottom sheet, in both KunModal and KunDrawer, keeps its rubber-band stretch. `KunSwipeDismissPhysics` in kun_ui_tokens documents the split for the Flutter port. Its values are unchanged.
  - @kungal/ui-core@2.64.1

## 2.64.0

### Minor Changes

- 91067e4: **KunChatConversationItem: `variant="compact"`, `busy`, and an `actions` slot.** These cover a list of conversation titles, such as an AI assistant's history sidebar, which the direct-message layout could not render.

  - **`variant="compact"`** gives one line per row: a regular-weight title that truncates, at `text-sm`. There is no avatar, time, preview, delivery status or badge. The selected row uses a light `bg-default-100` instead of the primary fill. At rest the row is see-through, so it sits on your sidebar's own background. While it is being swiped it turns opaque, so the swipe actions behind it don't show through. Swipe actions and `href` work unchanged.
  - **`busy`** shows a spinner after the title, in both variants. Screen readers announce it as "Replying" (`chat.replying`, a new message in both catalogs), so a row reads "<title> Replying".
  - **The `actions` slot** lays buttons, typically a menu trigger, over the row's right end. They sit outside the row's own link or button, so they never nest inside it, and the row reserves space so they don't cover the title. On a device that can hover, they appear on hover, on keyboard focus, and while a menu they opened is expanded (anything inside with `aria-expanded="true"`). On a touch screen they stay visible, unless the row has swipe actions, in which case swiping replaces them.

  **KunAccordion: `size`.** `size="sm"` gives every item a 32px header (`px-2 py-1.5 text-sm`, 16px icons) and a `px-2 pb-2` panel. It fits a list of one-line steps nested in another accordion's panel, where the default 56px header made one line of text three lines tall. `md` is the default and is unchanged.

  Nothing changes for existing usage: every new prop defaults to today's rendering.

- 91067e4: **KunDrawer: swipe toward its own edge to dismiss, on every placement.** Until now only a drawer on the bottom edge could be dragged shut. On a touch-primary pointer, a `left` drawer now closes on a leftward swipe, a `right` drawer on a rightward one, and a `top` drawer on an upward one. The physics are the bottom sheet's: release past 25% of the panel's width (or height), or flick faster than 0.4 px/ms. Anything less springs back, and the backdrop dims in step with the finger. Material's modal navigation drawer and vaul's `direction` behave the same way.

  The gesture shares the finger with the content the way the bottom sheet already does, judged on the swipe's own axis:

  - A move mostly across the axis is left alone, so the vertical list in a side drawer still scrolls natively.
  - Content that can still scroll the way the finger is going keeps the swipe. In a left drawer, a horizontal tag strip takes leftward swipes until it reaches its end. RTL scrollers are handled. Vertical scroll position never blocks a horizontal swipe.
  - New for every placement: an element whose `touch-action` withholds panning on the swipe's axis keeps the swipe. KunChatConversationItem's swipe actions declare `pan-y`, so in a left drawer a leftward swipe on such a row opens the row's actions instead of also closing the drawer. A bottom sheet still drags down from that row. An element with `touch-action: none` no longer starts a sheet drag in any direction.

  **Every swipe-to-dismiss sheet: a flick back toward open now keeps it open.** This applies to KunModal's phone sheet and to KunDrawer on any edge. Previously, a sheet dragged past 25% closed on release even when the finger flicked back first. Now a release faster than 0.4 px/ms decides on its own: a flick toward the edge dismisses, a flick back keeps the sheet open, and only a slower release falls back to the 25% distance rule. This is how AndroidX `DrawerLayout` and iOS sheets behave. vaul and MUI's `SwipeableDrawer` don't do this, which is how this case slipped through. `KunSwipeDismissPhysics` in kun_ui_tokens documents the new rule for the Flutter port. Its values are unchanged.

  Only the bottom sheet draws a drag handle. `isSwipeDismissable={false}` turns the gesture off, as before. Desktop and mouse input are unaffected.

  `useKunSwipeDismiss` takes a new `direction` option (`'down'` by default) and exports the `KunSwipeDismissDirection` type, so an app's own panel can use the gesture on any edge.

  `withContainer` now has JSDoc. For a navigation or history list that runs edge to edge, set it to `false` and give your own scroller `flex-1 overflow-y-auto`.

### Patch Changes

- Updated dependencies [91067e4]
  - @kungal/ui-core@2.64.0

## 2.63.0

### Minor Changes

- d210ceb: **KunDropdown: the trigger no longer nests a button inside a button.** Until now the `#trigger` slot was always wrapped in a focusable `<div role="button">`, so the usual `<KunButton>` trigger, which is how every docs example writes it, became a button inside a button. That meant two Tab stops, invalid HTML, and a screen reader announcing the outer element. Now, when the slot's single root is a `KunButton`, a `<button>` or an `<a>`, that element _is_ the menu button. It receives `aria-haspopup`, `aria-expanded`, `aria-controls`, the click and arrow/Enter/Space handlers, `triggerClass`, and `disabled`, and no wrapper is rendered. Other content (text, an avatar, an icon) keeps the wrapper exactly as before. The decision is made at render time from the slot's vnodes, so the server HTML is already correct.

  For your own button component, pass the new `as-child` prop: the slot's root receives the trigger attributes and `ref`, so the component must forward attrs to one focusable root element. `:as-child="false"` forces the old wrapper. In development, a wrapper that ends up containing a focusable element logs a warning that points at `as-child`.

  What it costs you: nothing in the common case, because existing `<KunButton>` triggers convert automatically. If you styled or queried the wrapper `div[role=button]` around a KunButton trigger, that element is gone; `triggerClass` now lands on the button itself.

  **KunSwitch: new `ariaLabel` prop, and the switch can be clicked by role.** A switch with no visible `label`, typically in a table row whose column header names it, previously had no accessible name, and a fallthrough `aria-label` landed on the outer `<div>`. `ariaLabel` now names the input itself. A visible `label` still wins and was already associated, because the `<label>` wraps the input. The hidden input also moved from `sr-only` to an invisible layer over the track. An `sr-only` input sat under the track, so `getByRole('switch').click()` / `.check()` in Playwright timed out on its hit-target check. Clicking the label text and the track behaves exactly as before.

### Patch Changes

- @kungal/ui-core@2.63.0

## 2.62.0

### Minor Changes

- 4082ae7: `KunModal` gains `initialFocus` and `returnFocus`, so a dialog can choose where focus lands when it opens and where it goes when it closes. Without them a modal behaves as before, with two fixes noted at the end.

  ```vue
  <KunModal v-model="open" initial-focus="input" :return-focus="false" @close="restoreEditor">
  ```

  - **`initialFocus`** takes a CSS selector matched inside the dialog, an element, or a function returning one. It runs while the open transition plays, with `preventScroll`, on the centred dialog and the phone sheet alike. If it resolves to nothing focusable, the old order applies: the first tabbable element, usually the close button. A selector that matches nothing warns in development.
  - **`returnFocus`** defaults to `true`: focus returns to the element focused when the dialog opened. `false` leaves focus alone, for a host such as a rich-text editor that puts its own caret back. An element or a function returning one sends focus there; a function returning nothing falls back to `true`.
  - **Place focus yourself after a `nextTick` or an `await`.** Until the close is applied, the page behind the dialog is still inert and inside the focus trap, so a `focus()` made synchronously in `@close` is lost.
  - **New default: native `autofocus`.** With no `initialFocus`, an element inside carrying the `autofocus` attribute now takes focus first, as in a native `<dialog>`. Before, the trap ignored it and focused the first tabbable element.
  - **Fix: return focus with an autofocused field.** A field that focused itself on mount, such as `<KunInput autofocus>`, used to become the return target. Closing then sent focus to the removed field, and it fell to `<body>`. The opener is now recorded before the dialog renders.

  The new `KunFocusTarget` and `KunFocusElement` types are exported.

- ab9331b: New `KunSkeletonSwap`: a region-level switch between a skeleton and the real content, for pages that fetch without `await` in setup and so render while their data is still loading on client-side navigation. `KunSkeleton` stays the single placeholder block you build the skeleton from; nothing about it changes.

  ```vue
  <KunSkeletonSwap :loading="pending">
    <TopicList :topics="data" />
    <template #skeleton><TopicListSkeleton /></template>
  </KunSkeletonSwap>
  ```

  - **No flash for fast loads.** The skeleton shows only after `loading` has lasted `delay` (default 150 ms), and once shown it stays at least `minDuration` (default 300 ms, React's fallback throttle), so a response arriving just after it appeared does not blink it off again.
  - **No jump when it arrives.** With no content yet, the skeleton is laid out invisibly during the delay, so the page already has its shape when it fades in. The two layers share one grid cell and crossfade (motion-safe only); there is no positioning and no `z-index`, so a region never paints outside its own box.
  - **Reloading existing content.** Through the delay the previous content stays as it is and stays interactive: making it inert would drop the focus of the control that started the load on every fast refetch. Once the skeleton takes over, the old content fades out inert. The default slot therefore keeps rendering during a reload and must render from the previous data.
  - **Server rendering.** `loading` false at creation renders the content directly, with no skeleton phase and no fade, so a server render that waited for its data hydrates without a flash. A server render that is still loading shows the skeleton at once, since it cannot wait out a delay; hydration matches it.
  - **Accessibility.** The root is a real `div` with `aria-busy="true"` while loading; the skeleton layer is `aria-hidden` and `inert`. Add `aria-live="polite"` yourself on a region small enough to be announced. Do not add it to a whole page.
  - The root's `display` is an inline grid, so a display class on it has no effect; lay the content out inside the slots.

  The schedule is `nextKunSkeletonSwap` / `initialKunSkeletonSwap` in `@kungal/ui-core`, pure and tested, so the Flutter port shows and hides its skeleton at the same moments.

### Patch Changes

- b96a569: `KunTab` no longer leaves a "›" scroll chevron on a strip whose tabs fit. The sliding indicator is absolutely positioned inside the tab list, and it counted toward the strip's scroll width. When the strip narrowed with a later tab active, the measurement caught the indicator mid-slide at its old, wider position: 360 px of content in a 344 px strip, measured in a sticker panel resized from a 1280 to a 360 px window. The chevron appeared, and nothing measured again once the indicator settled. The tab list now clips the indicator horizontally (`overflow-x: clip`, inline), so neither a sliding indicator nor a rounding pixel past the last tab can register as overflow. The indicator's appearance is unchanged, and strips that really overflow keep their fade and chevrons.
- Updated dependencies [ab9331b]
  - @kungal/ui-core@2.62.0

## 2.61.1

### Patch Changes

- 4e8e12c: **KunTextarea: the character counter no longer covers the last line of text.** With `showCharCount`, the counter sat over the bottom-right corner of the text area. A long, auto-growing entry ran its last line under it. The textarea now reserves 24px of bottom padding for the counter, so the text stops above it.
  - @kungal/ui-core@2.61.1

## 2.61.0

### Minor Changes

- 7940a3d: **KunLightbox: the picture opens inside the backdrop, and thumbnails keep their shape.**

  - On open, the picture fits within 90% of the viewer on each axis (`max-h-[90%] max-w-[90%]`), where it used to fill the whole viewer. On a desktop window, a screenshot no longer covers the page edge to edge: the dimmed backdrop stays visible around it, as a frame and as somewhere to click to close. A small picture still stays at its intrinsic size. Zoom starts from this size, and the thumbhash placeholder takes the same frame.
  - Thumbnails are as tall as before (`h-12`, `md:h-14`) and as wide as their picture, where they used to be square crops. The ratio comes from `width`/`height`, else the thumbhash, else 1. It is clamped to between 1:2 and 2:1, so a panorama cannot take over the strip, and anything beyond that is cropped. It is known before the thumbnail loads, so the strip never shifts as pictures arrive.

  Asked by the kungal app.

### Patch Changes

- @kungal/ui-core@2.61.0

## 2.60.1

### Patch Changes

- 8f20247: **KunLightbox: a click on the thumbhash preview no longer closes the viewer.** In 2.60.0 the placeholder let clicks through to the backdrop. A click on a veiled image's preview, or on an image that was still loading, closed the viewer. It now takes clicks the way the loaded image does, so only the dark area around it closes the viewer. Drags and swipes that start on it still page.
  - @kungal/ui-core@2.60.1

## 2.60.0

### Minor Changes

- 5f1956d: **KunLightbox: thumbhash placeholders and veiled images.** `KunLightboxImage` gains four optional fields. Existing image lists behave as before.

  - `thumbhash` (base64 ThumbHash) is drawn in the image's own frame until `src` has loaded: contain-fit in the viewer, never wider than the image, and zoomed and rotated with it. It also sits behind each thumbnail while that thumbnail loads.
  - `width` and `height` (intrinsic px) give the placeholder the image's shape and size before the image decodes. Without them the placeholder takes the hash's approximate aspect ratio and fills the viewer.
  - `veiled` withholds the picture until the reader asks for it, for example an adult image on a site that blurs them by default. While an image is veiled, its `src` is never requested, neither for the stage nor for its thumbnail. The viewer draws the thumbhash with the new `#veil` slot over it, and zoom, rotation, pan and download are disabled. Paging, the thumbnail strip and closing still work. The slot gets `{ index, image, reveal }`. Its default is a "Show image" button, with the new `lightbox.reveal` message as its label.
  - `reveal` lifts the veil for that image until the viewer closes, and emits the new `reveal` event with the image's index. The app owns the policy: to keep an image revealed, set `veiled: false` from `@reveal`.

  Asked by the kungal Flutter app, whose image viewer moves onto KunLightbox.

### Patch Changes

- Updated dependencies [5f1956d]
  - @kungal/ui-core@2.60.0

## 2.59.0

### Minor Changes

- d8e5d87: **KunScrollShadow: `scrollButtons`.** A horizontal strip can now float a chevron button on each edge that can still scroll, the same control KunTab shows on an overflowing tab list. A click scrolls about 80% of the viewport, smoothly unless `prefers-reduced-motion` is set. Use it where the edge shadow alone doesn't tell users the strip scrolls, such as an editor toolbar on a phone.

  It defaults to `false`, so existing strips don't change, and it is ignored for `axis="vertical"`. The buttons appear and disappear as the scroll position and the content width change, including content that grows after mount. They sit outside the scroll container, so a `draggable` drag never triggers one. As in KunTab they are a redundant affordance: swipe, wheel and keyboard still scroll the strip, so they stay out of the tab order and the accessibility tree.

  KunTab now renders its chevrons through the same internal component. Its markup, classes and behaviour are unchanged.

### Patch Changes

- @kungal/ui-core@2.59.0

## 2.58.1

### Patch Changes

- 38e3861: KunNull and KunLoading no longer shift the page when their bundled mascot decodes. The `<img>` had a width but no height, so it stayed 0px tall until the image decoded and then grew to 192px (KunNull) or 213px (KunLoading), pushing everything below it down. letmoe measured a cumulative layout shift of 0.12–0.16 from one empty state on a profile page.

  The bundled image now gets an inline `aspect-ratio: auto 500 / 333`, so its box is reserved from the first frame and is in the server-rendered HTML too. Measured in Chromium with the component on screen from the first render, the shift went from 0.114 to 0 for KunNull, from 0.126 to 0 for KunLoading, and from 0.007 to 0 for KunLoading's overlay mode. It is inline rather than a class so that a consumer's Tailwind build can never drop it. The `auto` keyword means the decoded image's own ratio wins once it has loaded.

  An image you pass through `src` is rendered exactly as before. KunUI does not know its shape, so reserve its box yourself, for example with `class="[&_img]:aspect-[4/3]"` on the component.

  - @kungal/ui-core@2.58.1

## 2.58.0

### Minor Changes

- 81b3b71: New `KunCommandSearch`: a search field that stays in the top bar and opens KunCommandPalette's results in a panel under it. This is the top-bar search of Slack, Teams, GitHub, Jira and Steam. The kungal desktop app asked for it, and it was faking one with KunAutocomplete.

  - **Same content as the palette.** It takes the same `items` (flat or `KunCommandGroup[]`), `v-model:query`, `loading` and `highlight`, and renders the same rows: icon, section, label, description, match highlight, and the `#item` slot. Like the palette it does no searching: you compute `items` from the query and own the debounce.
  - **Opens on focus.** With an empty field it shows whatever `items` you pass, so recent searches go there. It opens nothing when there is nothing to show (no rows and no `#empty` slot), and `aria-expanded` follows what is on screen. Clearing the field keeps it open.
  - **Enter goes to the search page.** Unlike the palette, nothing is highlighted until an arrow key moves onto a row. Enter after typing emits `@submit(query)`; Enter on a highlighted row, or a click, emits `@select(item)`. The arrow keys cycle through "nothing highlighted", as a browser's address bar does. Every documented desktop app we checked behaves this way; none picks the first suggestion on Enter.
  - **Escape:** the first press closes the panel and keeps the text, the second clears the text. Tab, a click outside, selecting and submitting all close it. Focus never leaves the field: the panel is a listbox driven by `aria-activedescendant`, its options are out of the tab order, and there is no dialog, backdrop, scroll lock or focus trap.
  - **Size:** the panel is left-aligned 4px under the field, as wide as the field but at least 360px, capped to the viewport. Its height is the smaller of `maxHeight` (default 420) and the room below. `loading` turns the field's search icon into a spinner. Rows already on screen stay until new ones arrive, so the list does not blink on every keystroke.
  - **Shortcut:** ⌘K / Ctrl+K focuses the field. A field that is not on screen, or sits behind a modal, ignores the shortcut and leaves it to a KunCommandPalette on the same page. That is the narrow-screen recipe: show the field from `md` up and the palette's icon button below it with breakpoint classes, both fed the same `query` and `items`. The component never switches layout from JavaScript, so the server renders the right one at every width.

  **Changes to KunCommandPalette**, all additive:

  - `KunCommandItem.removable` adds a remove button to a row (recent searches, say). Shift+Delete removes the highlighted row; both emit the new `@remove`, you drop the item from `items`, and the highlight stays on the row that takes its place.
  - A labelled group is now `role="group"`, named by its heading. A group with no items is no longer rendered: it used to leave an orphan heading.
  - The palette's ⌘K ignores a keystroke another handler already consumed, which is how a visible KunCommandSearch takes it first.

  **KunModal and KunDrawer** no longer close on an Escape that a field inside them already used. A KunCommandSearch clearing its text and a KunChatComposer cancelling its reply bar each took the modal down on the same press.

  Locale: `commandPalette.remove` and `commandPalette.clear` (zh-CN and en), shared by both components.

### Patch Changes

- Updated dependencies [81b3b71]
  - @kungal/ui-core@2.58.0

## 2.57.1

### Patch Changes

- 5f2c17a: KunImage no longer writes its ThumbHash blur into server-rendered HTML. Reported downstream by kungal, where it was most of the page.

  The blur was a base64 PNG of about 3.3 KB per image, and compression cannot shrink it. On kungal's `/galgame/4` the 39 placeholders were 80 KB of a 142 KB brotli response.

  The server now renders the hash's average colour as a solid background, about 20 bytes, in the same box. After mount the client decodes the blur and fades it in over that colour. An image already loaded from cache by mount skips the decode. Re-rendering kungal's production HTML this way takes `/galgame/4` from 142 KB to 62 KB on the wire and the home page from 117 KB to 69 KB.

  Before hydration the placeholder is now a flat colour instead of the blur. Lazy images below the fold have their blur in place by the time they scroll in. A client-side navigation shows the colour for one frame, then the 350 ms fade (none under `prefers-reduced-motion`). Nothing changes in the API.

  - @kungal/ui-core@2.57.1

## 2.57.0

### Minor Changes

- 88c828e: KunSkeleton's `text` placeholder now takes a full line box, and every skeleton on a page pulses in step.

  - **A `text` placeholder is one line tall.** Without an explicit `height`, it is now `1lh` tall (the line box of the font it inherits), with the same `1em` bar centred in it, the way a line of text sits in its box. At `1em`, the content below jumped by the leading when the real words arrived. KunUI's own HoverCard lazy-content demo grew 8px on arrival; it now grows 0px. MUI, Radix Themes and Primer reserve the line box the same way. Engines without `lh` (Safari before 16.4) keep the old `1em` bar.
  - **What it costs you.** Each default-height text placeholder grows by its leading, for example from 16px to 24px at `text-base`, so a stack of them is taller than before. Two adjustments make it match your content again:

    - Give the placeholder the text classes of the content it stands in for, because the line box follows the font: use `class-name="text-sm"` for a `text-sm` line.
    - Remove any gap you added between the lines of one paragraph to fake the leading.

    A `text` placeholder with an explicit `height` is unchanged.

  - **Pulses stay in step.** A CSS animation starts when its element is inserted, so placeholders mounted at different moments pulsed out of phase. On mount, each placeholder now pins its pulse to the document timeline, so all skeletons on the page pulse together, as Fluent 2's skeleton guidance asks. The pulse still animates only opacity on the compositor and is still off under `prefers-reduced-motion`.
  - **Announcing a load.** The placeholder stays `aria-hidden`. The docs now show how to announce a load once instead of once per skeleton: put `aria-live="polite"` on the loading region, and `aria-busy="true"` on it while it loads.

### Patch Changes

- @kungal/ui-core@2.57.0

## 2.56.2

### Patch Changes

- 2b4bd27: KunPagination no longer treats a browser gesture as a request to change page. Both were reported downstream (letmoe); the forum and patch had the same behaviour.

  - **Modified clicks in link mode.** With `page-href`, a click with Ctrl, Cmd, Shift or Alt held is the browser's open-in-a-new-tab, new-window or download gesture. It used to emit `update:currentPage` as well, so a consumer following the event moved the current tab while the browser opened the new one. It now emits nothing: the new tab opens and this one stays on its page.
    - A plain click still emits, exactly as before, while the link navigates. This is deliberate: a consumer that keeps the page in a local ref (patch's galgame browser) depends on it, and not emitting for any click in link mode would have left that list on the old page.
    - So every `update:currentPage` now means "show page N in this tab", whatever caused it, and a handler no longer has to tell a click from a key press. A wrapper that skipped the event for clicks on a link can drop that check.
    - Without `page-href` the controls are buttons, and a modified click is still an ordinary click.
  - **Arrow keys.** ← / → page from anywhere on the page, so the listener now ignores a keystroke that is not a request to page:
    - with Ctrl, Cmd, Alt or Shift held. Alt+← (Back), Ctrl+← and Shift+← (text selection) all used to page.
    - already handled by another widget (`defaultPrevented`). An open KunLightbox used to page its image and the list behind it on the same keystroke.
    - while a modal is open above the pagination (KunModal, KunDrawer, a native `<dialog>`, anything with `aria-modal="true"`). A KunPagination inside the modal still responds.
  - **KunLightbox** ignores ← / → with a modifier held as well. It used to swallow Alt+← and page to the previous image.
  - **`aria-current` in link mode.** Under RouterLink / NuxtLink with `?page=N` hrefs, the prev and next links were also marked `aria-current="page"`, because RouterLink matches on the path and ignores the query. Only the active page number carries it now.

  **What it costs:** nothing to adopt. If you relied on Ctrl-click also moving the current tab, or on Shift+arrow paging, that is gone. `page-href` is unchanged for crawlers and for plain clicks.

  The pagination primitives we read (Reka UI, which Nuxt UI's `to` builds on, Zag / Ark UI's `type: "link"`, MUI) all emit for every click, modified or not. We diverge and apply the predicate vue-router's `RouterLink` uses for its own navigation, as KunTab already does for its link items.

  - @kungal/ui-core@2.56.2

## 2.56.1

### Patch Changes

- 26ffcad: Secondary text now clears WCAG AA on the fills it sits on, not only on the bare page.

  - **`foreground-muted` is slightly stronger.** It was the ramp's `default-600` in light and `default-500` in dark. That cleared AA on `background` and `content1`, but not on the neutral fills muted text also sits on: a hovered or keyboard-highlighted row (`bg-default/20`), a keycap (`bg-default-100`) and a code-block header (`bg-default/15`). On those it measured as low as 3.95:1 in light and 3.93:1 in dark, and a KunKbd keycap in dark mode read 4.36:1. It is now a grey of its own between the ramp steps: OKLCH L 0.48 in light and 0.66 in dark. That is the smallest move that clears 4.5:1 on all of those fills. On the page it is now 5.98:1 in light and 6.35:1 in dark, up from 5.03:1 and 5.42:1. The token generator now measures it on `background`, on `content1`, on `default/20` over each and on `default-100`, and fails the build if any is below AA. Placeholders use this token, so placeholders on tinted inputs get the same fix. `{c}-text` is now also measured on its own `100` step, the fill of the viewer's own chat bubble; every hue already cleared it.
  - **Text on a tint laid over another tinted surface uses `text-default-text`,** as a flat default chip's label does. This covers KunChatMessageList's unread divider, a `default/15` band on the `default-100` chat wallpaper (4.10:1 in light), and KunChatText's code-block language label inside a coloured bubble (4.12:1 in dark).
  - **No transparency on a fill's on-colour.** White on `primary` is 4.59:1, so any alpha drops it below AA.
    - KunChatConversationItem's selected row drew its time at 80% and its preview at 85%, which measured 3.50:1 and 3.76:1.
    - KunInfo's solid and shadow descriptions were drawn at 90% (4.02:1).
    - Both are now at full strength.
  - **KunChatConversationItem muted-chat badge.** The unread badge of a muted chat was white on `default-400`, 2.53:1 in light. It is now the solid default fill with its own on-colour, 4.87:1.
  - **KunChatBubble.**
    - A deleted reply's "message deleted" line was `default-500` (3.20:1 in light); it is now `foreground-muted`.
    - The time shown over a photo now sits on `bg-black/55` instead of `/45`. White on black/45 over a white screenshot is 3.35:1, and /55 is the lowest opacity that clears 4.5:1 over any image.

  **What it costs:** muted text renders slightly darker in light mode and slightly lighter in dark mode everywhere it is used. Your code needs no changes. In `tokens.dtcg.json`, `foreground-muted` is now a colour value instead of an alias to a ramp step. In Flutter, `KunColorScheme.foregroundMuted` takes the new value; its API is unchanged.

  Measured in Chromium on every demo across the 77 component pages, in both modes. The only text still below AA is:

  - disabled controls;
  - KunLoading's outlined caption, and the content dimmed under its mask;
  - a reaction colour the consumer chose;
  - text on an image or a gradient.
  - @kungal/ui-core@2.56.1

## 2.56.0

### Minor Changes

- 570067b: Coloured text and placeholders now clear WCAG AA (4.5:1). A kungal Flutter app's contrast check measured KunUI's own coloured text and placeholders below it, and the web uses the same classes.

  **New tokens:**

  - `--color-{color}-text` (Tailwind `text-primary-text`, `text-danger-text`, …), one per semantic colour, `default` included.
  - In Dart: `KunColorScale.text`.

  **Why a new token.** A fill colour used as text measured 1.75–4.42:1 on the light page for every colour but `default`, and in dark mode primary and danger fell to 3.87:1 and 3.66:1 on cards. `{color}-text` is the ramp step closest to the fill that clears 4.5:1 on:

  - the page background;
  - cards (`content1`);
  - the colour's own 20% tint over each, which is the hover and keyboard-focus fill of a light item and the fill of a flat chip.

  The token generator measures all four in both modes and fails the build if one misses. The steps it picks:

  | Mode  | Step 600                      | Step 700                                |
  | ----- | ----------------------------- | --------------------------------------- |
  | Light | secondary, warning            | primary, success, danger, info, default |
  | Dark  | every colour except secondary | secondary                               |

  **What moved to it:**

  - The `light`, `bordered` and `flat` variants (buttons, chips, badges, menu items) and `kunTextClasses`, which covers KunLink, selected tabs, active steps and reactions.
  - KunInfo's `bordered` text, and its dark `flat` danger and info.
  - Every form error message and required asterisk.
  - Chat sender names, reply and pinned titles, links, mentions, typing and status text.

  **What you'll see.** Coloured text is one step darker in light mode and one step lighter in dark mode. Icons, SVG strokes, spinners and text on solid fills keep their colours.

  **If your own markup uses `text-primary` for readable text**, switch it to `text-primary-text`. `text-primary` stays the fill colour, meant for fills, borders and icons.

  **Placeholders** now use `foreground-muted`, the secondary-text colour: 5.52:1 light and 4.85:1 dark, where `default-400` measured 2.31–3.58:1. This covers the base-layer `::placeholder` rule (every native input), KunSelect's and KunDatePicker's empty trigger, KunChatComposer and KunCommandPalette. A placeholder is often the only label a field has, such as "全部平台" in a filter. Disabled text, outside-month days and icons keep their lighter steps: WCAG exempts disabled controls, and the others are not text.

  Measured on the docs site in Chromium: 227 text elements in each mode across the button, chip, tab, link, select, input, info, dropdown, chat bubble, date picker and textarea pages all clear 4.5:1. The lowest are a warning chip (4.77:1 light, 4.87:1 dark) and the dark placeholder (4.85:1).

### Patch Changes

- Updated dependencies [570067b]
  - @kungal/ui-core@2.56.0

## 2.55.0

### Minor Changes

- 0bac099: New `KunSplitPane`: two panes with a divider you can drag or move with the keyboard. It suits a list beside a detail view, or a main area with an auxiliary column. KunChatLayout now switches between one and two panes by its own width, and its list pane can be made draggable.

  **KunSplitPane** puts its panes in the `#start` and `#end` slots.

  - **Width.** `v-model:size` is the primary pane's width in px (default 360). It is a prop the server knows, so the server-rendered HTML already has the layout and the divider's `aria-valuenow`/`min`/`max`.
  - **Persisting the width.** `v-model:size` updates on every pointer move. Save from `resize-end`, which fires once per drag or key press, for example to a cookie your server reads back into `size`.
  - **Limits and snapping.** `min-size` and `max-size` default to 240 and 480. `snap-points` (e.g. `[360, 412]`) pull the divider in once it comes within `snap-threshold` px (default 8), and any width in between stays reachable. A keyboard step that ends within the threshold snaps too, but a snap never cancels or reverses a step, so a small `step` cannot get stuck on a snap point.
  - **Which pane is sized.** `primary="end"` gives the width to the right pane, for an auxiliary column.
  - **Keyboard** (WAI-ARIA window splitter pattern):
    - ← and → move the divider by `step` (default 10px); Shift moves five steps.
    - Home and End jump to the minimum and maximum.
  - **The divider** is a 1px line. Its grab area is 9px wide with a mouse and 21px on a touch screen, and it sits above the panes' content. A drag follows the pointer that started it; a second finger or the mouse cannot take it over. While you drag, the page keeps a col-resize cursor, no text gets selected, and the panes ignore the pointer, so an iframe can't swallow the drag.
  - **Narrow layouts.** Below `stack-below` (`md` = 48rem by default, `lg` = 64rem, or `false`), it shows one pane at a time, chosen by `show-pane`. This is a container query on the component's own width, not a media query on the window: a split nested beside a side rail or inside another pane stacks based on the room it actually has.
  - **Flutter port.** The snapping rule is a pure `resolveKunSplitSize` in `@kungal/ui-core`, with tests.

  **KunChatLayout** now shows two panes once the layout itself is 48rem (768px) wide, rather than once the window is.

  - **Why:** a chat beside an app's side rail used to switch to two panes in a 768px window that left it 679px, and the conversation was squeezed to 327px.
  - **What might change for you:** pages that give the chat less than 48rem (for example, a window of about 768–800px minus page padding) now show one pane.
  - **KunChatHeader's `back="mobile"`** follows the KunChatLayout around it. Outside a KunChatLayout it still uses the window's `md` width.
  - **New props:** `resizable`, `v-model:sidebar-size` (px), `sidebar-min-size` and `sidebar-max-size` make the list draggable through KunSplitPane. The `sidebar-resize-end` event is the one to persist from. Without `resizable`, `sidebar-width` works as before.

### Patch Changes

- Updated dependencies [0bac099]
  - @kungal/ui-core@2.55.0

## 2.54.0

### Minor Changes

- 5ca083f: Menus gain separators, shortcut hints and one level of submenu, and a new `KunKbd` shows keyboard shortcuts. Everything is additive: existing `items` arrays and props render exactly as before.

  **KunContextMenu and KunDropdown** share one item list, so an app can render the same command list as a right-click menu, a ⋯ menu and a long-press menu. `items` now takes `KunMenuEntry[]`, which is an item or `{ type: 'separator' }`. `KunContextMenuItem[]` arrays are still accepted.

  - **Separators.** Leading, trailing and repeated separators are dropped, so a list filtered per context never shows a stray line.
  - **Shortcuts.** `shortcut: 'Mod+C'` shows ⌘C on Apple and Ctrl+C elsewhere at the item's end. It is display only; your app still binds the key. Screen readers read the item's label as its name and the shortcut as its description.
  - **Submenus.** `children` opens a submenu, one level deep.
    - Opening: hover (after 100 ms), →, Enter or a tap.
    - Closing: ← and Escape close one level, as the WAI-ARIA menu pattern specifies; Tab closes the whole menu.
    - A 300 ms grace period and a safe triangle keep the submenu open while the pointer moves diagonally towards it.
    - An item with `children` never emits `select`; if a filter leaves it no child items, it shows disabled. Selecting a submenu item emits that item and closes everything.
  - **Keyboard.** KunContextMenu now has the type-ahead KunDropdown already had. ↑ in a menu with nothing focused yet, such as right after a click opened it, now goes to the last item. Before, it went to the second-to-last.
  - **Link items.** Enter or Space on an `href` item now follows the link. Before, it emitted `select` and closed without navigating.

  **KunKbd** takes `keys` in the aria-keyshortcuts grammar plus `Mod`: `+` joins a chord and a space separates a sequence, e.g. `'Mod+K'`, `'Shift+Delete'`, `'G G'`.

  - **Order.** Modifiers sort into each platform's order: ⌃⌥⇧⌘ on Apple, Ctrl+Win+Alt+Shift elsewhere.
  - **Screen readers** hear key names ("Command K"), not glyphs.
  - **Size** is in em, so it follows the surrounding text.
  - **Variants.** `variant="plain"` is the one-line form menus use: ⇧⌘Z, or Ctrl+Shift+Z.
  - **Server rendering.** The server cannot know the visitor's keyboard, so it renders the Ctrl form; a Mac switches to ⌘ once the page has mounted. Components created afterwards, such as a menu or tooltip opening, start in the right form.
  - **Related APIs:**
    - `KunTooltip` gains `shortcut`: `text="Search" shortcut="Mod+K"` renders "Search Ctrl K".
    - `KunCommandPalette`'s `trigger` slot also passes `keys` for use with KunKbd.
    - `useKunShortcutPlatform()` and `formatKunShortcut()` are exported for your own markup.
    - The parser and formatter live in `@kungal/ui-core`, so the Flutter port renders the same labels.

  **KunChip and KunTagInput:** the × remove button now has a 24×24 px hit area. The glyph did not change size: it was 14 px in KunChip and 18 px in KunTagInput, which is under WCAG 2.2's 24 px minimum. The hit area is not clipped: in Chromium, a clipped one measured worse than none, because it switches off the browser's own tap adjustment.

  `useKunFloating`'s `offset` option now accepts floating-ui's full `OffsetOptions` (for example `{ mainAxis, crossAxis }`), not just a number.

### Patch Changes

- Updated dependencies [5ca083f]
  - @kungal/ui-core@2.54.0

## 2.53.0

### Minor Changes

- 461df96: New token `foreground-muted` for secondary text: descriptions, helper text, timestamps, counts, empty states and meta lines. It is `default-600` in light mode and `default-500` in dark mode. The token generator now fails the build unless it clears 4.5:1 (WCAG AA) on both `background` and `content1` in both modes. Measured: 5.03:1 and 5.53:1 in light, 5.42:1 and 4.85:1 in dark.

  KunUI's own components use it for secondary text. They used to set that text in `text-default-500` or `text-default-400`, which measure 3.33:1 and 2.31:1 on the light page background, so both fell below AA. Affected text includes field descriptions and helper text, tab labels that are not selected, divider labels, user-chip descriptions, character counts, empty states, timeline and chat timestamps, conversation previews and command-palette meta lines.

  - **What it costs:** in light mode that text is now a step darker. Dark mode renders exactly as before, because its value (`default-500`) is the one it already used.
  - **What stays the same:** placeholders (`::placeholder` stays `default-400`), the text of an empty select or date picker, disabled states, outside-month days and icons.

  **Migrating your own text.** No single grey clears 4.5:1 against both the light and the dark page, and the ramp's `500` step is the same value in both modes. So readable secondary text belongs on this token, not on a fixed step:

  - In Vue, replace `text-default-500` or `text-default-400` with `text-foreground-muted`.
  - In Flutter (`kun_ui_tokens`), `KunColorScheme` gains `foregroundMuted`. Replace `scheme.neutral.shade500` with `scheme.foregroundMuted`.
  - Keep the old steps for anything that is not text meant to be read.

  `KunColorScheme`'s constructor gains a required `foregroundMuted` parameter. Only code that builds a scheme by hand needs to pass it. `KunColors.light` and `KunColors.dark` already carry it.

### Patch Changes

- @kungal/ui-core@2.53.0

## 2.52.1

### Patch Changes

- f0e4a30: `KunChatConversationItem` keeps its height in a scrolling flex column. The row clips its swipe actions with `overflow: hidden`, which makes it a scroll container, and a flex item that is a scroll container gets an automatic minimum height of 0 (CSS Flexbox §4.5). In a `flex flex-col overflow-y-auto` list, the layout KunUI's own chat demo uses, a long conversation list shrank its rows instead of scrolling. moyu's 41 conversations came out about 17px each, with their contents overlapping. The row now sets `flex-shrink: 0` as an inline style. Measured in Chromium with 45 conversations in a 448px column: rows were 6.26px each before and 64px each now, and the list scrolls (scroll height 3046px). A site that already added `class="shrink-0"` at the call site, as moyu, letmoe and the kungal forum did, is unaffected, and it can remove that class now.
  - @kungal/ui-core@2.52.1

## 2.52.0

### Minor Changes

- a56cbbf: Chat photos show the URL the server sends. NextMoe chat spec 1.1.0 (nextmoe-infra #337) gives every photo a `url`, which the spec describes as "where the image is served; never build it from image_hash". It is present on history, updates, pins, last messages, pushes and the upload response. `KunChatPhoto` gains `url?: string | null`. It is optional so payloads and fixtures from before 1.1.0 still type-check.

  `KunChatBubble`, `KunChatMessageList` (its lightbox included) and `KunChatPinnedBar` now show `media.url` when you pass no `resolve-media-url`, so a site on spec 1.1.0 can drop its hash-to-URL resolver. A resolver you do pass still takes precedence: keep it if you serve the bubble a smaller preview than the lightbox, because `url` is a single address for both. A photo with neither a `url` nor a resolver renders as before, with an empty `src`.

  A conversation's `photo_url` needs nothing new from KunUI. Pass it to `KunChatConversationItem`'s `avatar`, which already takes a URL.

### Patch Changes

- Updated dependencies [a56cbbf]
  - @kungal/ui-core@2.52.0

## 2.51.1

### Patch Changes

- 70e5ec2: `normalizeKunChatEntities` is now a fixed point, as its documentation says. Inline entities were cut at the boundaries of every blockquote, including a quote that nesting then dropped because it sat inside, or crossed, another quote. A second pass had no reason to keep that cut and merged the pieces back together. For example, `'中中b*bab'` with a spoiler across two nested quotes normalized to three spoiler runs, and normalizing that result gave two. Blockquotes are now settled among themselves first, and only a quote that survives cuts anything. Output changes only for input with overlapping blockquotes. The property test that should have caught this drew its cases from an LCG computed in doubles, which cycled after about 10,000 draws. It now uses mulberry32, runs 20,000 rounds, and fails on the old code.

  `formatKunChatMarkdown` no longer loses text after a link or mention whose label ends on a line break. The parser checks for a `> ` quote prefix and the `\>` escape where the new line's text begins, which is after the label's closing `](…)`. The formatter decided whether to escape by reading the characters it had already written, and those end in `)` at that point. So `'a\n\\>b'` with a mention on the line break came back as `'a\n>b'`, and a `>` in that position was read as a quote marker and disappeared. The formatter now tracks the parser's line-start state. `parseKunChatMarkdown` is unchanged, so no composer input parses differently. Over 2.3 million random messages, `parse(format(m))` returned the text unchanged every time. The old code lost text in 50 of the first 300,000.

  `KunDatePicker` formats the trigger text in its locale. A custom `format` with a month or weekday token showed English names in a zh-CN app. Measured with `format="yyyy MMMM do EEEE"`: the trigger now reads "2026 九月 27 日 星期日" under zh-CN and "2026 September 27th Sunday" under en-US. The default numeric formats render as before.

  `KunDatePicker` shows which cell the arrow keys are on. Focus stays on the trigger while the arrows move `aria-activedescendant`, so no cell ever matched `:focus-visible`, and a sighted keyboard user saw nothing move until the page turned. The active cell now draws the picker's focus ring once a key opens the panel or moves the cell, and drops it on a pointer press inside the panel. This follows React Aria's `useOption`, which shows a virtually focused option as focus-visible only under keyboard input. Opening the picker with a click shows no ring until an arrow key is pressed.

- Updated dependencies [70e5ec2]
  - @kungal/ui-core@2.51.1

## 2.51.0

### Minor Changes

- b4b6a8a: Chat components for the NextMoe private-chat service (`/v2/chat`), modelled on Telegram. Twelve new components take the API's JSON as it comes — snake_case fields and string ids included — so a site writes no conversion layer:

  - `KunChatMessageList` — the scrollback. Consecutive messages from one sender run together (avatar and tail on the last), day pills stick to the top, and the list opens at the "unread messages" divider. Older pages load above you without moving the view, new messages stick to the bottom when you are there and count on the scroll-down button when you are not, and `scrollToSeq(seq)` jumps to a message and flashes it. Right-click or long-press opens the message menu, and swiping left on a touch screen replies. Thousands of messages scroll smoothly with no virtualisation library: rows off screen skip layout and paint (`content-visibility`). The scroller is `column-reverse`, so the server-rendered HTML already sits at the newest message, and history growing above the viewport never writes `scrollTop` — an iOS momentum fling through it is not cut short.
  - `KunChatBubble` — one message: own (right, primary tint) or theirs; reply and partial-quote previews; a photo, or an album laid out with Telegram's mosaic (ported from Telegram Desktop via tweb); a cross-site context card; reactions; time, "edited" and delivery status (a failed message emits `retry`). A service message renders as a centred pill.
  - `KunChatText` — text + entities: bold, italic, underline, strikethrough, spoiler (one click reveals them all), inline code, a code block with its language and a copy button, quotes, links and mentions. There is no `v-html`: every run of text is a text node, and a link only renders for `http`, `https` and `mailto`.
  - `KunChatComposer` — the input. It grows with its content; Enter sends on a desktop and breaks the line on a touch screen. The composer shortcuts (`**bold**`, `||spoiler||`, ` ``` `…) are sent as entities. Reply, quote and edit bars are v-models, and editing puts the message back in the input and keeps the draft aside. Pasted or dropped photos are passed on as `attach(files)`, a counter shows near the 4096-character limit, and a throttled `typing` event fires while the user types.
  - `KunChatConversationItem`, `KunChatHeader`, `KunChatPinnedBar`, `KunChatRequestBar`, `KunChatMessageMenu`, `KunChatReactionPicker`, `KunChatTyping` and `KunChatLayout` (two panes from `md` up, one at a time on a phone), plus the `useKunChatTyping` composable. Typing notifications expire on their own after 6 s, so a site only forwards what it receives.

  `@kungal/ui-core` gains the wire types (`KunChatMessage`, `KunChatEntity`, `KunChatUser`, …) and the pure functions behind the components, for the Flutter port to reproduce: `normalizeKunChatEntities` / `buildKunChatEntityTree`, `parseKunChatMarkdown` / `formatKunChatMarkdown`, `layoutKunChatAlbum` and `groupKunChatMessages`. The two markdown functions are exact inverses — a message survives `parse(format(message))` — for everything the syntax can spell. The exceptions are listed on `formatKunChatMarkdown`: `url` entities, which the server detects again, and quotes that do not cover whole lines. Store a draft as the parsed `{ text, entities }` and restore it with `formatKunChatMarkdown`. These algorithms have the repository's first unit tests (`pnpm test`, `node:test` on the sources).

  What it costs you:

  - **Custom locales.** New locale namespaces (`chat`, `chatComposer`, `chatMenu`, `chatPinned`, `chatRequest`, `chatService`, `chatStatus`, `chatTyping`) ship in zh-CN and en. A locale you wrote yourself with `defineKunLocale` now fails to type-check until it has them.
  - **Icons.** 21 more lucide icons are bundled (message status, actions, the composer).
  - **Bundle size.** The components add about 23 kB gzip to `dist/index.js`, and they tree-shake away if you do not import them.
  - **Server rendering.** When you render chat on the server, pass `time-zone`: dates are formatted in the runtime's zone otherwise, and the server's and the reader's disagree.

  Photos need `resolve-media-url`: KunUI never builds an image URL from a hash. A chat avatar does not link to a profile — the chat ids are strings, while `KunUser.id` stays a number — so clicks come out as `user-click` for the site to route.

### Patch Changes

- Updated dependencies [b4b6a8a]
  - @kungal/ui-core@2.51.0

## 2.50.1

### Patch Changes

- a83bf3e: A sticky header no longer scrolls away while a `KunModal`, `KunDrawer`, `KunCommandPalette` or `KunLightbox` is open, or while anything else holds `useBodyScrollLock`. Since 2.31.0 the lock set `overflow: hidden` on both `<html>` and `<body>`. The viewport takes `<body>`'s overflow only while `<html>`'s is `visible` (CSS Overflow 3 §3.1.4), so with `<html>` hidden, `<body>`'s `hidden` applied to `<body>` itself and made it a scroll container. A `position: sticky` element sticks to its nearest scroll container, and `<body>`'s never scrolls, so on a scrolled page the header jumped back to where it sits in the document and left the screen. moyu's topbar vanished behind its mobile menu this way, and the docs site's own header did the same behind every drawer.

  The lock now goes on the one element that gives the viewport its overflow, the choice Base UI's `getViewportScroller` makes: `<body>` when `<html>`'s overflow is `visible`, `<html>` otherwise. A `<body>` that already scrolls itself (a full-height app scrolling in `<body>`) is still locked too. Measured in Chromium at 390px and 1280px, on a page scrolled 900px, for pages with no overflow rule, `html { overflow-y: scroll }`, `html { overflow-x: hidden }`, `body { overflow-x: hidden }`, a scrolling `<body>`, and the iOS fixed-body path: the header stays at the top in each case (it was 900px above the viewport on 2.50.0 in all but the scrolling `<body>`), a wheel over the backdrop still does not move the page, and closing puts back the page's own inline styles and scroll position. Nothing changes for consumers.

  - @kungal/ui-core@2.50.1

## 2.50.0

### Minor Changes

- 659fa4b: `KunBanner` takes `size="sm"`: a 32px strip with `text-xs`, tighter padding, a 14px icon and a 24px close button, against the default `md`'s 40px and `text-sm`. It is meant for a notice that stays up for the whole visit, such as a content-mode reminder with `:closable="false"`, where one sentence wrapped to three lines on a phone. Measured on a 375px-wide strip, the moyu notice is 72px tall on 2.49.1 and 40px with `size="sm"`. Put a `size="xs"` button in `#actions` so it fits the strip.

  On a phone, a banner without a close button no longer keeps an empty close column. That column's gap took 12px of text width, so the same moyu notice at the default size now wraps to two lines (52px) instead of three. The column still exists from the `sm` breakpoint up, where it balances the centred message. Nothing else changes for `md`.

### Patch Changes

- @kungal/ui-core@2.50.0

## 2.49.1

### Patch Changes

- 0237fed: Every type in `components/types` is now exported from the package root. Thirteen had been left off the hand-kept list. As a result, `import type { KunStepItem } from '@kungal/ui-vue'`, the import the KunSteps docs examples use, failed with TS2614. The thirteen are `KunStepItem`, `KunStepsProps`, `KunStepsSize`, `KunTimelineProps`, `KunTimelineItemProps`, `KunAccordionProps`, `KunAccordionItemProps`, `KunCarouselProps`, `KunCarouselItemProps`, `KunSkeletonProps`, `KunTabPanelProps`, `KunTabPanelsProps` and `KunCardPadding`.

  The root now re-exports the whole module with `export type *`, so a new component's types can no longer be missed. That syntax needs TypeScript 5.0 or later in the consuming project.

  - @kungal/ui-core@2.49.1

## 2.49.0

### Minor Changes

- f398a45: **`KunSteps` steps are clickable** when you bind `v-model:current`. Each step becomes a `<button>` whose hit area covers the whole step (indicator, title and description), and a click emits `update:current` with the step's index. With a plain `:current` nothing changes. The steps stay display-only, with the same layout as before, so a stepper that shows review status does not gain buttons that do nothing.

  - `linear` (default `true`) lets a click go back to any earlier step but never forward. Forward moves stay behind your own "next" button and its validation. This is MUI's linear rule. Reka UI also allows one step forward, which would skip that validation. `:linear="false"` makes every step reachable, for a guide whose steps do not depend on each other.
  - `items[].disabled` excludes one step from click navigation. It has no visual effect.
  - `items[].status: 'error'` marks a step failed (danger colour and an ✕), wherever it sits relative to `current`. One example is an application rejected at review.
  - Keyboard: every reachable step is a Tab stop, and Enter or Space selects it. There is no arrow-key navigation, and the list is not a `tablist`, because no panel exists for a step to control. KunTab draws the same line in its link mode, and React Spectrum's StepList, Mantine and Carbon make the same choice. Focus stays on the step you activated.
  - Screen readers now hear each step's state, in display-only mode too. A visually hidden prefix is read before the title: "Completed: …", "Current step: …", "Not started: …" or "Error: …". Before this change, a done step and a pending one sounded the same.
    - The strings are the new `steps` namespace in the locale catalogs. A custom `KunLocale` must add `steps.completed`, `steps.current`, `steps.pending` and `steps.error`, each taking `{title}`.
    - `kun_ui_messages` gains `KunStepsStrings` to match.
  - In display-only mode the indicator is now `aria-hidden`, because its number or icon repeated what the list position and the state prefix already say.

### Patch Changes

- Updated dependencies [f398a45]
  - @kungal/ui-core@2.49.0

## 2.48.0

### Minor Changes

- 9f1719b: **`KunHoverCard`**, a preview card for a link, such as a user card on an avatar. It opens when a mouse rests on the trigger for `openDelay` (600 ms) or when the trigger takes keyboard focus (`:focus-visible`), and never on touch. A click is never intercepted: it follows the link and closes the card, so the card does not linger over the page transition. `KunPopover trigger="hover"` is unchanged. It is still the navigation-menu mode, where a click toggles the menu and touch falls back to click, which is why a link inside it both toggled the menu and navigated.

  - The card has no role and never takes focus. The link stays the one accessible interface, the same line Radix HoverCard and Base UI PreviewCard draw, so put nothing in the card that the destination page lacks: keyboard and screen-reader users do not reach it.
  - The trigger wrapper is `display: contents`, so wrapping a `KunAvatar` or `KunUserChip` in a flex row does not change its layout. The card anchors to the trigger slot's first element. There is no `fullWidth`; a full-width trigger is full width on its own.
  - The card mounts only while open, so a fetch in its content's setup runs on open. `v-model:open` tracks it, and the default slot receives `{ close }` for a link inside the card.
  - `group` keeps one card open across a list and switches between siblings without waiting out the delay again, by mouse or by Tab. `disabled` renders the trigger alone, for a user with nothing to preview.
  - The delays default to 600 ms open and 300 ms close, the defaults of Base UI PreviewCard and zag's hover-card (Radix uses 700/300).
  - An idle card attaches no window or document listener, which matters for a topic page with an avatar card on every reply. Measured in Chromium 153: opening a card adds a `keydown` and a `pointerdown` listener, plus floating-ui's `scroll` and `resize`, and closing it removes all four.

  `useKunPointerMenu` also returns `requestOpen()` and `close()`, and its return type is exported as `KunPointerMenu`. Leaving a trigger whose menu never opened no longer arms a short-lived document `pointermove` listener; nothing else changes for `KunPopover`.

### Patch Changes

- @kungal/ui-core@2.48.0

## 2.47.2

### Patch Changes

- 7e28622: `lucide:heart` is now bundled. It is `KunReaction`'s default `icon`, and an unbundled name renders nothing, so a reaction left on its default showed no glyph unless the site registered the heart itself. `kun_ui_icons` gains `KunIcons.heart` and `KunIcons.heartFilled`. The filled twin is Flutter-only: the web fills a stroke icon with `fill-current`, and a font glyph is a traced stroke that cannot be filled, so the generator traces a second glyph from the same SVG with its paths filled. The `FILLED` list in `icons-manifest.mjs` names the icons that get one.
- Updated dependencies [7e28622]
  - @kungal/ui-core@2.47.2

## 2.47.1

### Patch Changes

- 6dc80fb: `KunScrollShadow` is now portable in the Flutter contract (`contracts/component-contracts.json`). Nothing changes on the web. The contract used to call it a pure-CSS answer to web scrollbars. The Flutter port now needs what it adds on top of a scroller: edge fades that show only while there is more content on that side, a vertical mouse wheel that scrolls a horizontal strip (`wheel`, with `'contain'` keeping the page still), and grab-to-scroll with a mouse (`draggable`). Flutter's `Scrollable` does none of these by default, and a Flutter app with horizontal shelves could not scroll them with a plain mouse wheel. Only `className` and `contentClass` stay web-only, as class pass-throughs do everywhere.
- Updated dependencies [6dc80fb]
  - @kungal/ui-core@2.47.1

## 2.47.0

### Minor Changes

- cefb4b0: Seven new locale strings under `textSelection`: `copy`, `cut`, `paste`, `selectAll`, `share`, `lookUp` and `searchWeb`. They label the menu a text field shows over its selection, and only the Flutter port draws that menu: on the web the browser draws its own, so no web component renders them and nothing on a page changes. They are in the shared catalogs because `kun_ui_messages` is generated from the same source, and a string that exists on one platform only is what that pipeline exists to prevent. If you supply a full catalog of your own for another language, add the group; the wording follows Flutter's own `WidgetsLocalizations` for both built-in languages.

### Patch Changes

- Updated dependencies [cefb4b0]
  - @kungal/ui-core@2.47.0

## 2.46.0

### Minor Changes

- 32c3e60: `KunBanner`, a full-width, one-sentence announcement strip for the top of a page: a maintenance window, a new release, an event. It takes `text` (or the default slot, where a link inherits the strip's colour and is underlined), an `icon`, `color`, a `solid` or `flat` `variant`, and a close button (`closable`, on by default). The `#actions` slot receives `{ dismiss }`, so a "Go vote" button can close the banner as well. Bind `v-model`, not `v-if`: closing collapses the strip over `--kun-dur-base` and the page below moves up with it instead of jumping 40px. The collapse is skipped under `prefers-reduced-motion`.

  `storageKey` keeps a closed banner closed after a reload. The dismissal goes to `localStorage` under `kun-banner:<key>`, and `v-model` set back to `true` clears it. Give each announcement its own key: a new key shows again to everyone who closed the old one. The server cannot read `localStorage`, so KunBanner renders a one-line inline script in front of the banner. It runs before the banner is parsed and hides a closed one through a custom property on `<html>`. Measured in Chromium on the server-rendered docs: a closed banner is already `display: none` when it is inserted, it is never painted, the layout shift is zero, and there are no hydration warnings in dev or production. When storage is blocked, every access fails quietly and the banner simply shows. Under a CSP that forbids inline scripts, pass `nonce`. Without it, a closed banner shows until hydration removes it. A Nuxt app that renders per user can skip `storageKey` and bind `v-model` to `useCookie`, so the server never renders a closed banner, at the price of HTML that can no longer be cached as one page.

  It is a named `region` landmark ("Announcement"), not `role="alert"`. An alert that arrives with the page is not announced, and one inserted later interrupts the screen reader. It stays in normal flow, not sticky: a sticky strip permanently covers content and can hide the focused element (WCAG 2.4.11). Put it first in the layout, above a sticky header, and show one at a time. Two new locale strings back it: `banner.label` and `banner.close`.

### Patch Changes

- 68fdb52: `KunInfo`'s `solid` and `shadow` variants now draw their title and description in the fill's foreground. With `@kungal/ui-tokens/base.css` imported, they used the page foreground instead, because base.css sets `color` on every element, so the nested heading and paragraph never inherited the box's colour. On `color="primary"` that meant dark gray text on blue. Measured in Chromium on the docs: the title and description went from `oklch(0.2057 0.0132 233.66)` to the box's `oklch(1 0 0)`. The rule has zero specificity, so a colour class on your own slotted content still wins. The `flat`, `bordered` and `light` variants are unchanged: their titles stay coloured and their descriptions stay in the neutral foreground, as they have always rendered.
- Updated dependencies [32c3e60]
  - @kungal/ui-core@2.46.0

## 2.45.0

### Minor Changes

- ff569d7: `KunNavItem`, one destination of an app shell's navigation. Every kungal site has hand-written it: the forum's rail and sidebar are lists of `KunButton`s, `flat` for the current page and `light` otherwise. The kungal Flutter app wrote the same thing a second time. It is a full-width `KunButton` with a `label`, an `icon` (or an `#icon` slot, which takes a `KunBadge`-wrapped icon for an unread count), and an `href`. `current` paints the item `flat` in `color` and adds `aria-current="page"`, so a screen reader announces the current page. The forum's hand-written items never announced it. `stacked` puts the icon over the label for a rail or a bottom bar. KunUI does not read the route: the app decides which item is current, and it arranges the items itself, in a rail, a sidebar or a bar.

  The code face is a token now. `tokens.css` declares `--kun-font-mono`, and `.kun-prose` sets both `code` and `kbd` in it, so `kbd` gains the full stack in place of `ui-monospace, monospace`. `kun_ui_tokens` carries it as `KunFontFamilies.mono`, with `monoFallback` and a `monoStyle` to merge onto a `KunText` step. Flutter has no `ui-monospace` keyword, so that entry is dropped from the Dart stack. `monospace` stays last, because Android and Linux resolve that name to the system's fixed-width face.

  `KunImage` is portable in the Flutter contract. It had been marked web-only for its `@nuxt/image` pipeline, but the layer KunImage adds itself also crosses to Flutter: the ThumbHash blur-up, the pulse skeleton, the aspect-ratio box, `objectFit`, `fallbackSrc` and the `load` / `error` events. Only the `<NuxtImg>` optimisation props and the native `<img>` hints (`loading`, `decoding`, `fetchpriority`) stay web-only.

  `KunImage`'s blur-up now cross-fades as its comments always said it did. The ThumbHash placeholder and the skeleton were removed the moment the image loaded, so the image faded in over the bare page: measured in Chromium, the placeholder was gone from the DOM in the same frame the image's opacity left 0, and the midpoint of the fade was a washed-out image on white. The placeholder now stays at full opacity until the image has finished fading in (`--kun-dur-slow`), and only then fades itself, so a transparent image does not keep it showing through. A failed load still fades it out at once, and a new `src` brings it back with no transition.

### Patch Changes

- @kungal/ui-core@2.45.0

## 2.44.0

### Minor Changes

- 7cd484e: KunAvatar draws avatar frames. `KunUser` gains an optional `avatarDecoration: { src, animatedSrc? }`, and any avatar whose user carries one gets the frame around it — `KunUserChip` included, with no change at the call site. The asset is a square canvas 1.2× the avatar with the avatar circle centred, the geometry Discord's decorations and Steam's avatar frames use; the frame hangs 10% outside the avatar on every side as an absolutely positioned, `pointer-events: none`, `aria-hidden` overlay, so it moves no layout and never takes the avatar link's click.

  The new `decoration` prop decides when the animated asset plays: `hover` (the default) shows the still frame and plays the animation while the avatar is hovered or focused, `always` plays it continuously, `static` never animates, and `none` hides the frame. Frames are not drawn below the `md` size, where they are illegible, and `KunAvatarGroup` never draws them — its 4px gap cannot hold two frames overhanging by 10%. A reader who asked for reduced motion always gets the still image, through a native `<picture>` `<source media="(prefers-reduced-motion: reduce)">`, so it is right in the server-rendered HTML with no script.

  Nothing changes for a user without `avatarDecoration`: no extra element, no inline style.

### Patch Changes

- Updated dependencies [7cd484e]
  - @kungal/ui-core@2.44.0

## 2.43.0

### Minor Changes

- 070a75a: **`KunImages.loadingImage` reaches the Flutter icon package.** `KunLoading`'s mascot has always been inlined in `@kungal/ui-vue` as `KUN_LOADING_IMAGE`, but the Flutter generator emitted only `nullImage` and `avatarFallback`, so `kun_ui_icons` carried two of the three bitmaps KunUI draws. A Flutter port of `KunLoading` therefore could not exist: the component's default form _is_ that image, and taking it as a required parameter instead would be a different component from the web's. The generator now decodes it alongside the other two — the same 500×333 WebP the web renders, bundled as a package asset, so nothing needs declaring in a consumer's own `pubspec.yaml`. Nothing changes for a web consumer.

  **`KunProgress` no longer reports a range a screen reader cannot use.** `aria-valuenow` has always carried the _percentage_, while `aria-valuemax` carried `max` — so a bar of 60 out of 60 announced "100 out of 60" to assistive technology whenever `max` was not 100, and the ratio a screen reader computes from the two was wrong for every `max` but the default. The ceiling is `100` now, which is the range `aria-valuenow` was already being measured against, and it agrees with the percentage `showLabel` renders. `max` still scales the input; it simply is not the reported ceiling. No visual change, and no template change for a consumer.

### Patch Changes

- Updated dependencies [070a75a]
  - @kungal/ui-core@2.43.0

## 2.42.3

### Patch Changes

- 0e18d4b: **KunTab's link mode is navigation, not a tablist.** A tab controls a panel; a link goes to a page. When every item carries an `href` there is no panel anywhere on the page, but the strip still rendered `role="tablist"`, `role="tab"` and `aria-controls="<name>-tabpanel-<value>"` — an id that was never rendered, while the APG requires a `tab` to carry "aria-controls referring to its associated tabpanel element". A screen reader was told these were tabs controlling panels that do not exist.

  Such a strip now renders as what it is: no `role` on the list or its items, no `aria-controls` / `aria-selected`, and `aria-current="page"` on the current item only — the mapping Radix, Reka, Base UI and Fluent all use for a navigation link. Every link is individually focusable again (the roving `tabindex` left only one reachable by Tab), and arrow keys no longer move between them, because with automatic activation each arrow press was a page navigation. Enter still activates the focused link and still routes through `config.navigate`, so SPA routing under Nuxt is unchanged. A mixed strip, where only some items have an `href`, keeps tablist semantics.

  **⌘ / Ctrl-click opens a link tab in a new tab again.** The click handler called `preventDefault()` on every click of an `href` item, including modified ones, so the browser's "open in a new tab" gesture navigated the current page instead — measured in Chromium, and the reason Radix and Reka both guard their link handler with `!event.metaKey`. A modified click (⌘, Ctrl, Shift, Alt, or a non-primary button) now falls through to the browser, and `v-model` does not move, because the current page has not changed.

  One more thing this fixes: when the items' hrefs differ only by query string (`?tab=a`, `?tab=b`), NuxtLink marked all of them `aria-current="page"` — three links each claiming to be the current page. KunTab now sets that attribute itself, so exactly one does.

  If you use `href` tabs for site navigation today, nothing in your template changes. The docs gained a `Link.vue` demo for the mode.

  - @kungal/ui-core@2.42.3

## 2.42.2

### Patch Changes

- 65e513a: KunSelect's clear button is back in reach of screen readers. 2.42.1 hid it (`aria-hidden`) to keep its label out of the combobox's value, which left touch screen-reader users — TalkBack, VoiceOver on a phone — with no way to clear a clearable single Select: Backspace / Delete needs a hardware keyboard, and picking the chosen option again keeps it. A `multiple` Select could still untick options in the list, and KunDatePicker's panel has its own Clear button, so only the single Select was stuck.

  The `role="combobox"` element is now the value inside the trigger box rather than the box itself, and the clear button sits beside it, not in it. That is the shape WAI-ARIA gives a combobox's icon button — "focusable but not included in the page Tab sequence, and … not a descendant of the element with role combobox" — and the one MUI's Autocomplete, Base UI's `Combobox.Clear` and Vuetify's clearable field use. The button is labelled "Clear" again and still out of the Tab order; the combobox's value reads "Clannad", not "Clannad Clear"; activating the button returns focus to the combobox. Backspace / Delete on the combobox work as in 2.42.1.

  What changes for you: `classNames.trigger` lands on the box — border, background, padding, focus ring — which is where it always rendered, and the keyboard focus ring is drawn there when the combobox inside has focus. Measured in Chromium against 2.42.1, the trigger lays out identically at every `size`, with chips wrapping to three rows, and with `fullWidth: false`. Code that reads the geometry of `[role="combobox"]` now gets the value area, not the whole box.

  A chip's × stays hidden, because it has to sit inside the combobox: Backspace / Delete removes the last value from the keyboard, and a screen reader unticks the option in the list.

  - @kungal/ui-core@2.42.2

## 2.42.1

### Patch Changes

- 8865a7a: **Keyboard fixes for KunTab, KunSelect and KunDatePicker:**

  - **KunTab focus ring:** on a selected `solid` or `pills` tab, the keyboard focus ring now shows in the tab's text colour straight away. It used to start in primary and fade to the text colour over about 250ms, because the tab's colour transition also animated the ring's colour away from the global default.
  - **KunSelect clear button and chip ×, and KunDatePicker's clear button:** these no longer take keyboard focus. They were Tab stops inside the field, but Enter or Space on them opened the popup instead of clearing or removing anything. Use **Backspace** or **Delete** on the focused field instead:

    - A single KunSelect with `clearable` is cleared.
    - A `multiple` KunSelect loses its last value, whether or not it is `clearable`.
    - A KunDatePicker with `clearable` is cleared.
    - This works whether the popup is open or closed. In a `searchable` Select, Backspace inside the search field still only edits the search text.
    - The buttons still work with the mouse or touch.

    Screen readers no longer see these buttons either. Their labels were being read as part of the field's value: a multiple Select holding Clannad and Fate was announced as "Clannad Remove Clannad Fate Remove Fate Clear". It is now announced as "Clannad Fate". HeroUI's Select and react-select handle these buttons the same way, and the ARIA spec says a combobox's icon button should not be in the Tab order or inside the combobox element.

    Tab order is shorter too: a `multiple` Select with N chips was N + 2 Tab stops and is now one.

  - @kungal/ui-core@2.42.1

## 2.42.0

### Minor Changes

- 8d0812e: **Horizontal KunTab with `fullWidth` now splits the width between its tabs.** Until now the strip filled its container, but the tabs stayed packed at the start. On the solid, light and bordered variants that left an empty track to their right. On underlined and pills, `fullWidth` changed nothing you could see. Each tab now takes an equal share, and a tab is never narrower than its label. If the tabs do not fit, the strip scrolls as before. The sliding indicator follows the wider tabs. A vertical `fullWidth` column is unchanged.

  If you set `fullWidth` on a horizontal strip and want the old packed layout, remove it. The strip then keeps only its content width, so wrap it in a full-width element if you need that.

  Two fixes for disabled tabs:

  - **Hover:** a disabled tab no longer turns to the foreground colour under the pointer. CSS `:hover` also matches disabled buttons.
  - **Cursor:** in a strip with `disabled`, every tab now shows the not-allowed cursor. Before, only the gaps between the tabs did, because each tab's own pointer cursor overrode the strip's.

### Patch Changes

- a706a81: **Screen readers and KunInfo spacing:**

  - **KunSwitch:** screen readers now announce it as a switch instead of a checkbox. It is still a native checkbox, now with `role="switch"`, so the on/off state still comes from `checked`.
  - **KunNull:** the empty-state image is now decorative (`alt=""`). It used to have the hard-coded English alt text "empty", which was read before the description in every language. The description text already says what the image shows.
  - **KunInfo with no title, no icon and no `#title` slot:** it no longer renders an empty heading. That empty heading added 8px above the description. A description-only info box is now 54px tall instead of 62px.
  - **KunInfo classes that did nothing:** removed `bg-opacity-20`, which Tailwind v4 no longer generates, and a `bg-transparent` that `cn()` always dropped from `bordered`. Nothing changes on screen: `bordered` still shows the 15% tint in every colour.
  - @kungal/ui-core@2.42.0

## 2.41.0

### Minor Changes

- 450db2e: **Keyboard focus is visible again.** `@kungal/ui-tokens/base.css` removed every outline with `*:focus { outline: none }` and drew nothing in its place. Tabbing through a KunUI app therefore showed no focus on many controls: the links in KunAvatar, KunUserChip, KunLink, KunBrand and a linked KunCard, and the buttons of KunTab, KunAccordion, KunRating, KunReaction and KunCarousel, among others. In Chrome 153, 26 of the docs site's component pages had at least one such control. The base layer now draws a ring on `:focus-visible`: 2px, primary at 50%, 2px outside the element. Keyboard focus shows it; a mouse click does not.

  What this changes for you if you import `base.css`:

  - **Your own elements get the ring too.** Buttons, links and `tabindex` elements show it when focused from the keyboard. If an element already draws its own focus style, add `outline-none` to it, as KunUI's own controls do; that utility wins over the base layer.
  - **Text fields are unchanged.** `input`, `textarea` and `[contenteditable]` keep the old reset, because they match `:focus-visible` on a click as well. KunUI's fields draw their ring on the wrapper instead.
  - **Interactive elements carry the ring's colour, width and offset while unfocused**, with no outline style, so that focusing changes only the style. Without this, an element with a `transition` class animated into the ring from a black 3px outline. The side effect: a bare `outline` utility with no colour on a button or link now draws in the ring's colour. Add a colour utility if you want `currentColor` back.

  Four components needed fixes of their own:

  - **KunSwitch:** its focus ring never appeared. The `peer-focus-visible` classes were on an element that is not a sibling of the input, which `peer-*` requires.
  - **KunRating and the remove button in KunTagInput:** both set `focus:outline-none` without drawing a ring of their own.
  - **KunTabPanel:** same as above. It is a tab stop while it is the active panel.
  - **KunTab:** the ring now sits inside the tab, in the tab's own text colour at 50%. Drawn outside, it was clipped by the scrolling tab strip on the underlined and pills variants. Drawn in primary, it disappeared on a selected primary solid or pills tab.

### Patch Changes

- 7176e08: **KunAvatar no longer warns about an empty `avatarFallbackPool` when there is no user.** The dev warning exists because users with no avatar image all get the same fallback when the pool is empty. A `null` or `undefined` user always gets one shared image, whether or not a pool is configured, so the warning does not apply to it. It fired anyway. Because it fires only once per page, an app whose users all have avatars saw it while the user was still loading. It now fires only when it renders a user who has no `avatar`. That includes a user who arrives after the first render.

  **`id: 0` is now documented as "no profile".** KunAvatar and KunUserChip have always rendered a user whose `id` is 0 without a link. Apps rely on this for an unknown or deleted author, or for a signed-out viewer. The docs for `KunUser.id` and `isNavigation` now say so.

- Updated dependencies [7176e08]
  - @kungal/ui-core@2.41.0

## 2.40.3

### Patch Changes

- fc6b386: **KunInput waits for IME composition, as KunTextarea does.** Typing 你好 with a Pinyin IME used to emit `n`, `ni`, … `nihao`, then `你好` through `v-model`. It now emits `你好` once, when the word is committed. That is what KunTextarea has always done, because Vue's own `v-model` guard handles it there. The model is still a string under `type="number"`, which is why KunInput does not simply use `v-model` on its `<input>`. One cost: a keyboard that composes Latin text too, as some Android keyboards do, now updates the model once per committed word rather than once per letter. If you need the text before it is committed, listen to the native `input` event, which KunInput forwards to its `<input>`.

  **Re-rendering during composition no longer erases the text being composed**, in KunInput, a searchable KunSelect and KunAutocomplete. These fields bind `:value`, and any re-render while the IME was composing wrote the field back to its committed text. In KunSelect and KunAutocomplete, moving the mouse over the options was enough, because the highlight re-renders: the pinyin disappeared and the IME never sent `compositionend`. The word the user committed next then never reached the model or `@search`. While composing, the fields are now bound to the text they already contain.

- 33a6dc1: **A second finger no longer strands a sheet halfway through a swipe.** When a second finger touched down during a drag-to-dismiss on a KunModal or KunDrawer sheet, the drag was dropped with its transform still applied, and nothing moved the panel again (the Flutter port measured it at +40px). Now the finger that started the drag controls it until that finger lifts, the same way the Flutter port's gesture recognizer tracks only its first pointer. Other fingers are ignored, and lifting one of them does not end the drag. Their moves are still cancelled, so the page cannot pinch-zoom under the sheet. Without that, a second finger spreading away zoomed the page to 5× in Chrome 153. A second finger that lands before the drag has started is still a pinch, not a dismiss.
  - @kungal/ui-core@2.40.3

## 2.40.2

### Patch Changes

- 6930c27: **A tapped toast no longer stays paused on a phone.** The countdown paused on `mouseenter`, and browsers follow a tap with compatibility mouse events: a `mouseenter`, and no `mouseleave` until the next tap somewhere else. So one tap on a toast's text stopped it until the user touched the page again. Hover is now read from `pointerenter` / `pointerleave` and ignores `pointerType: 'touch'`: a finger pauses the toast only while it is pressed, and the countdown resumes when it lifts. A mouse or pen resting on the toast still holds it, a finger tapping beside that mouse does not release it, and the clicks, repeats and swipes changed in 2.40.1 behave as before. This matches Radix Toast and React Aria's `useHover`, and the Flutter port, where hover is a mouse's alone.
  - @kungal/ui-core@2.40.2

## 2.40.1

### Patch Changes

- 5cf63d4: Three fixes to the `useKunMessage()` toast, reported by the Flutter port.

  - **The type icon now shows its own shade.** The icon is meant to be one step brighter than the message: `success-500` beside `success-800` text, and the same for `error`, `warn` and `info`. A rule that makes the rest of the toast inherit its text color also overrode the icon's class, so every icon has rendered in the message color until now. Toast icons are now brighter on every site. Each clears 3:1 against its toast background in both modes; the lowest is `success` in light mode at 3.17:1.
  - **A click no longer restarts the countdown under the mouse.** The countdown pauses while the mouse is on the toast. Until now, releasing a click, letting a short drag snap back, or triggering the same toast again restarted it with the mouse still there, and the toast closed under the cursor. It now runs only while no mouse is on the toast and nothing is pressed on it, and the progress bar pauses with it.
  - **A swiped toast now leaves the way it was thrown.** Past the threshold, it used to freeze where it was released and vanish about 50 ms later. It now travels one more toast-width in the swipe direction and fades out over `--kun-dur-exit` with `--ease-kun-in`, the timing a swiped-away bottom sheet uses (`KunDurations.exit` and `KunEasing.exit` in `kun_ui_tokens`). With reduced motion, it still disappears at once. The hardcoded `0.2s` transition, which never took effect, is gone.
  - @kungal/ui-core@2.40.1

## 2.40.0

### Minor Changes

- 905b880: `kun_ui_tokens` now carries every theme value a KunUI component uses, and the generator fails when a component starts using one it does not.

  **For the Flutter port**

  - `KunPulse` (`animate-pulse`: 2 s, `Cubic(0.4, 0, 0.6, 1)`, `midOpacity` 0.5) and `KunSpin` (`animate-spin`: 1 s, linear) unblock KunSkeleton, KunAvatar's loading layer and KunProgress's indeterminate ring. The web eases each _half_ of a pulse cycle. An `AnimationController` of half `KunPulse.duration` running `repeat(reverse: true)` under a `CurvedAnimation` with `KunPulse.curve` matched Chromium within 0.0008 opacity across two cycles; easing the whole cycle once is off by up to 0.14.
  - `KunRounded` is Tailwind's own radius scale. KunSkeleton's text variant, KunLightbox and KunCommandPalette use `rounded-md` and its neighbours directly. Unlike `KunRadius`, the scale ignores `--kun-radius-scale`.
  - `KunFontWeights` is Tailwind's weight scale: `font-medium` is `KunFontWeights.medium`.
  - `KunColorScheme.border` is the `border-kun` hairline, `neutral.shade100`.
  - `KunColors.globalOpacity` (0.7) is the alpha the web draws `--color-background` and `--color-default-100` at. The schemes still store both opaque, so web `bg-default-100` is `neutral.shade100.withValues(alpha: KunColors.globalOpacity)`.
  - A few values stay unported on purpose, each with its reason in `packages/ui-tokens/scripts/theme-coverage.mjs`: the `--z-kun-*` layers, KunLoli's animate.css keyframes (copy them with the component, as with Pagination's pop), the opt-in glass knobs and the live `--kun-scrollbar-width`.
  - `tokens.dtcg.json` gains the same values: `fontWeight`, `rounded`, `motion.pulse`, `motion.spin`, `opacity.global` and a `border` alias in each mode.

  **For websites**

  - KunImage's loading placeholder, and with it KunAvatar's, now pulses only when the user has not asked for reduced motion, as KunSkeleton already did. Nothing else renders differently.

  **For contributors**

  - `pnpm gen:tokens` builds the Vue and core sources with Tailwind and fails when a component depends on a theme variable that `kun_ui_tokens` neither generates nor lists in `NOT_GENERATED` with a reason. A class, a breakpoint or a `var()` in a `<style>` block all count. `@kungal/ui-tokens` gains `@tailwindcss/oxide` and `tailwindcss` as dev dependencies for this; consumers install nothing new.

### Patch Changes

- @kungal/ui-core@2.40.0

## 2.39.0

### Minor Changes

- 866effe: More of the web layer is now generated for Flutter — the rest of the Tailwind scales the components use, the sheet drag's feel, and the two offline images — and `KunShadows` now draws in Flutter the way the CSS does

  **Web changes** (small, but visible):

  - **`KunTextarea`'s counter no longer reads `n/100007`.** `maxlength` defaulted to 100007, so `show-char-count` without a `maxlength` printed that number as the limit, and downstream pages were showing it. The default is gone: with `maxlength` the counter reads `used/maxlength`, without it the bare count. The cost: a textarea with no `maxlength` no longer has a hidden native cap of 100007 characters. If your server enforces a length, pass it as `maxlength` so the field and the counter know about it.
  - **`KunAvatar` and `KunUserChip`: `disableFloating` and `floatingPosition` are marked `@deprecated`.** Neither component has a floating card any more; the props still type-check so existing call sites compile, and your editor now shows them struck through. `KunUserChip` stopped passing them on to an avatar that ignored them.
  - **`KunTab` and `KunCarousel` scroll buttons use `backdrop-blur-sm`** instead of the bare `backdrop-blur`, which Tailwind v4 keeps only as a deprecated alias. Both are 8px; nothing renders differently.
  - **`@kungal/ui-core` exports `KUN_SWIPE_DISMISS_PHYSICS`** — the distance ratio, flick velocity and rubber-band limit behind the KunModal/KunDrawer drag-to-dismiss, now read from the shared motion manifest instead of literals in the composable. Same values, no behaviour change.
  - The docs props tables and page Markdown now mark deprecated props, and `component-meta.json` / `contracts/component-contracts.json` carry a `deprecated` field on them.
  - The docs changelog now shows the notes of releases whose changeset named `ui-core`, `ui-tokens` or `ui-nuxt` rather than `ui-vue`; 13 of them, 2.38.0 included, read "updated with dependencies" until now.

  **Flutter (`kun_ui_tokens`, `kun_ui_icons`):**

  - **`KunShadows` blur is converted, not copied — shadows look different, and correct.** CSS blurs a shadow with σ = blur / 2; `BoxShadow` turns `blurRadius` into σ = 0.57735 × blurRadius + 0.5. Every earlier release passed the CSS number straight through, so every elevation drew about 20% softer than the web. Measured against Chromium on the same shapes, `KunShadows.lg` on a rounded box had 6249 color channels more than 2/255 off before this fix and 33 after. If you wrote your own `BoxShadow` from a CSS value, it needs the same conversion.
  - **More Tailwind defaults, read from Tailwind** (like `KunSpacing` and `KunText` in 2.38.0): `KunContainerWidths` (`max-w-*`, 3xs–7xl), `KunBreakpointWidths` (sm–2xl), `KunBlur` (`blur-*` / `backdrop-blur-*`; a step is a standard deviation and passes straight into `ImageFilter.blur`), `KunShadows.glow(color)` (`shadow-lg` in a tint — the `shadow` variant's glow) and `KunDefaultTransition` (the 150 ms curve that a bare `transition` runs, which is most of KunUI's hover and press feedback). Names with a leading digit become `xl2`, `xs3` and so on. `KunBreakpointWidths` is deliberately not `KunBreakpoints`, which `kun_ui` already defines.
  - **`KunColors.white` and `KunColors.black`**, the two colors that do not change with the mode.
  - **`KunSwipeDismissPhysics`** — the feel of dragging a bottom sheet closed, generated from the same manifest as the web constant. `closeVelocity` is in px/s, the unit of `DragEndDetails`. The web's other drag constants (claim slop, velocity window, scroll cooldown, open grace) are tuned to browser mechanics and stay web-only.
  - **`KunImages.nullImage` and `KunImages.avatarFallback`** in `kun_ui_icons`: KunNull's mascot and KunAvatar's last fallback, bundled as package assets (the exact bytes the web inlines as data URIs), so a Flutter app draws them without a network request and without declaring anything in its own pubspec.
  - **DTCG** gains `container`, `breakpoint`, `blur`, `motion.defaultTransition`, `color.white` and `color.black`.

  Not generated, on purpose: Pagination's timings and pop keyframes and Select's type-ahead delay are one component's own choreography, so the Flutter port copies them from source. The `shadow` variant keeps Tailwind's `shadow-lg` rather than switching to `shadow-kun-lg`, which is the elevation scale and would restyle every `variant="shadow"` button.

### Patch Changes

- @kungal/ui-core@2.39.0

## 2.38.0

### Patch Changes

- @kungal/ui-core@2.38.0

## 2.37.0

### Minor Changes

- d1a2f6e: KunUI's own strings moved to `@kungal/ui-core`. Nothing you import has to change.

  The two catalogs — `zh-CN` and `en` — now live in `@kungal/ui-core` as plain
  data, next to the variant matrix and the radius system, instead of inside the
  Vue layer. `@kungal/ui-vue` re-exports everything it exported before
  (`KunMessages`, `KunMessagePath`, `translateKunMessage`, `defineKunLocale`,
  `kunLocaleZhCN`, and `@kungal/ui-vue/locale/en`), so a Vue app sees no
  difference at all.

  Why move them: a locale is 91 strings of plain data, and every render layer
  needs the same 91. Leaving them in `@kungal/ui-vue` would have made the Vue
  package the upstream of the planned React layer, and of the Flutter port, for
  text that has nothing to do with Vue. They are authored as JSON now, which is
  also what lets a build-time generator read them without evaluating TypeScript.

  New, if you want it:

  - `@kungal/ui-core` exports `KUN_CATALOG_ZH_CN`, `translateKunMessage` and the
    `KunMessages` / `KunMessageCatalog` / `KunMessagePath` types;
    `@kungal/ui-core/locale/en` exports `KUN_CATALOG_EN`. Only the catalog you
    import is bundled, exactly as before.
  - A `KunLocale` is now a catalog plus the one field that cannot leave the web:
    `dateLocale`, the date-fns locale backing `KunDatePicker`'s calendar grid.

  Every string is byte-identical to 2.36.0 — both catalogs were read back out of
  the previous release and all 182 values compared. Rendered output does not
  change.

  The Flutter contract gained one thing alongside this: the sixteen props whose
  default comes from the locale now carry it structurally as
  `defaultFrom: { "locale": [...] }`, not only as prose, and the generator fails
  if such a path is not a real message key.

### Patch Changes

- b7da1b9: KunUI's strings are now a Dart package too: `kun_ui_messages` on pub.dev.

  It is generated from the same catalogs the web resolves from, so a string
  cannot exist on one platform only, and it rides the existing release train at
  the same version as `kun_ui_tokens` and `kun_ui_icons`. Pure Dart — it declares
  no Flutter dependency.

  A string with a `{placeholder}` becomes a **method with required named
  parameters**, not a field:

  ```dart
  messages.datePicker.monthCell(year: 2026, month: '9月')  // 2026年9月
  messages.avatarGroup.label(count: 3)                     // 3 位用户
  ```

  That is the one thing the web side cannot offer. TypeScript proves a message
  path is spelled right, because `KunMessagePath` is a template-literal union,
  but it cannot prove every placeholder was supplied — a forgotten one ships a
  literal `{month}` into an accessibility label. In Dart it is a compile error.

  The generator refuses to run when a key or a `{placeholder}` exists in one
  language and not another, so a translation cannot silently drop a value.

  Nothing changes for npm consumers; this is a patch bump to carry the pub
  package onto the train.

  - @kungal/ui-core@2.37.0

## 2.36.0

### Minor Changes

- 66cf3c9: KunUI's own strings are now a locale, not literals baked into the components.

  Until now the text KunUI renders by itself was hardcoded Chinese in 25 components — 67 sites a consumer could not reach at all. Three of them were reported from the Flutter port (`移除` on KunChip's ×, `清除` / `显示密码` / `隐藏密码` on KunInput), but the surface is much larger: the whole KunLightbox toolbar, all of KunPagination, KunCommandPalette's footer hints, KunCarousel's and KunTagInput's per-item labels. Most are accessible names for icon-only controls, so a non-Chinese app shipped a screen reader announcing a language its users do not read, with no prop, no slot, and no override to fix it. KunDatePicker had drifted the other way and announced `Clear date` / `Previous year` in English while its visible buttons said 今天 / 清空 / 关闭.

  All of it now resolves through one `KunLocale` on the existing KunUI config, alongside `rounded` and `linkComponent`, with the same precedence the config already documents:

  ```
  per-instance prop  >  KunUIConfig locale  >  built-in default
  ```

  ```ts
  import { installKunUIConfig } from "@kungal/ui-vue";
  import en from "@kungal/ui-vue/locale/en";

  installKunUIConfig(app, { locale: en });
  ```

  `zh-CN` stays the built-in default and every one of its strings is reproduced verbatim, so **an app that does nothing renders byte-identical output**. The 20 props that already overrode one of these strings (`noResultText`, `copiedText`, `triggerText`, …) keep working and still win over the locale; their defaults simply moved into the locale, which the docs PropsTable now names instead of a Chinese literal.

  Other locales are separate entry points, not named exports of the barrel, so a zh-CN consumer never downloads English: `dist/locale/en.js` is 3 kB and is only pulled in if imported. Write your own with `defineKunLocale` — it type-checks against `KunMessages`, so a missing key is a compile error rather than a `{placeholder}` leaking into an `aria-label`.

  Interpolated strings are single templates (`'第 {page} 页'`, `'Go to slide {index}'`) rather than fragments concatenated at the call site, because a placeholder's position is not stable across languages — react-aria ships `Decrease {fieldLabel}` for en-US and `{fieldLabel} verringern` for de-DE, and assembling those from pieces cannot produce both.

  The locale rides on the config, which is provided per app and therefore per request. It is deliberately not a module-level singleton the way Vant's `Locale.use()` is: under SSR that leaks the language of whichever request rendered last into another request's HTML. Like the rest of `KunUIConfig` it is read once where it is used, so switching language at runtime means re-providing the config and re-keying the subtree.

  Two places run outside `setup()` and cannot inject anything, so they get explicit hatches rather than a wrong answer. `useKunAlert` is a module-level store: leave `confirmText` / `cancelText` unset and `KunAlertProvider` — a real component — resolves them. `useKunCopy` runs from an event handler and now takes its two toast strings as an optional second argument; `KunCopy` passes the resolved ones, and a direct caller not on zh-CN should do the same.

  Two deliberate behaviour changes beyond the wiring: KunDatePicker's six English accessible names are Chinese under `zh-CN` now (they were the inconsistency, not the baseline), and `useSpoilerContent`'s clipboard failure `console.error` is English, since it is addressed to the developer.

  New exports: `useKunLocale`, `translateKunMessage`, `defineKunLocale`, `kunLocaleZhCN`, and the `KunLocale` / `KunMessages` / `KunMessagePath` / `KunTranslate` types. `useKunLocale` is auto-imported in the Nuxt layer. See §7.2 of `docs/INTEGRATION.md`.

### Patch Changes

- 6fbcbca: KunDatePicker's calendar grid follows the active locale instead of always being English.

  The calendar is dates, not strings, so the locale that now carries KunUI's text did not reach it — and the grid's own language defaulted to `en-US` regardless. On a `lang="zh-CN"` page the panel rendered `Su Mo Tu We Th Fr Sa` above buttons reading 今天 / 清空 / 关闭, and every day cell announced an English `toDateString()` — `"Sun Aug 30 2026"`. That last one matters more than it looks: the column headers are deliberately `aria-hidden` (following react-aria's `useCalendarGrid`), so the cell label is the _only_ place a screen reader hears the weekday at all.

  `KunLocale` now carries a `dateLocale` next to `messages`, and the grid resolves:

  ```
  KunDatePicker `locale` prop  >  KunLocale.dateLocale  >  KunLocale.code  >  en-US
  ```

  The same zh-CN page now renders `日 一 二 三 四 五 六` and announces `2026年8月30日 星期日`; under `@kungal/ui-vue/locale/en` it renders `Su Mo Tu` and `Sunday, August 30th, 2026`. Day cells use date-fns' `PPPP`, which carries the weekday in every locale date-fns ships — shortening that pattern would silently break the `aria-hidden` headers' contract.

  The month grid's cell label was `` `${month} ${year}` `` glued together at the call site, which reads backwards in Chinese; it is a `datePicker.monthCell` template now (`{year}年{month}` vs `{month} {year}`), for the same reason every other interpolated string here is one template.

  **Nothing to change if you already pass `locale`** — the prop still wins, still takes a tag, and still only governs the grid, so `<KunDatePicker locale="ja" />` in a zh-CN app keeps giving you a Japanese calendar with Chinese buttons. Only `zh-CN` / `ja` / `en` are bundled as tags; any other language supplies a date-fns locale object via `KunLocale.dateLocale`, since the grid cannot be localized by `messages` alone.

  Also documents `KunDatePicker`'s `locale` and `weekdays` props, which had no JSDoc and so appeared blank in the docs PropsTable.

  - @kungal/ui-core@2.36.0

## 2.35.1

### Patch Changes

- 181208b: Tier 3 of the Flutter roadmap: the component contracts now ship as a generated acceptance list.

  `contracts/component-contracts.json` distills the docs' component metadata (70 components) into the surface a Flutter port must answer for — props, events, slots, and the shared design-union vocabulary — with a hand-curated classification of what never crosses: 13 web-only components and the web-only props (CSS class pass-throughs, link-mode attributes, native `<form>` field names, ARIA id plumbing), each excluded with a reason. `scripts/flutter-parity.mjs` is the matching parity checker: the future `kun-ui-flutter` repo declares what it implements in a manifest and its CI fails on drift — a claimed component whose contract grew unanswered surface, or a manifest entry the web has removed. Absence is not drift: tier-4 scope comes from the Flutter apps on demand.

  Nothing changes for a consumer of the npm packages — no runtime code is touched. This release exists to put the contract under the release train's version lockstep: the contract version _is_ the package version.

  - @kungal/ui-core@2.35.1

## 2.35.0

### Patch Changes

- Updated dependencies [91109ca]
  - @kungal/ui-core@2.35.0

## 2.34.0

### Patch Changes

- Updated dependencies [13d9bb6]
  - @kungal/ui-core@2.34.0

## 2.33.0

### Patch Changes

- @kungal/ui-core@2.33.0

## 2.32.1

### Patch Changes

- b1665c8: **KunAvatar warns in dev when `avatarFallbackPool` is empty.** 2.32.0 moved the
  fallback pool out of the library and into host config, correctly — a component
  library must not name another service. What it did not do is say anything when
  the host never supplies one. The default is `[]`, `pickAvatarFallback` reads that
  as "no choice to make" and returns the single bundled `KUN_AVATAR_FALLBACK` data
  URI for every seed. Nothing throws, nothing 404s, every request succeeds — and
  every user without an avatar image renders the identical picture, which in a
  community site is most accounts.

  That is not hypothetical: the KunUI docs site itself shipped a whole release that
  way, its own "sticker fallback" demo rendering Alice, Bob and Carol as three
  copies of the same image, and nobody noticed until someone looked at the page.
  A silent degradation with a visible symptom and no signal deserves a warning.

  So `KunAvatar` now logs once per process, the first time it renders the fallback
  for a user with no `avatar` while the pool is empty:

  ```
  [KunAvatar] rendering the fallback avatar for a user with no `avatar` image, but
  `avatarFallbackPool` is empty — so EVERY such user gets the same bundled image.
  Configure a pool of absolute image URLs: `installKunUIConfig(app, {
  avatarFallbackPool })`. See docs/INTEGRATION.md §7.1.
  ```

  - **Dev only, and once.** Guarded by `process.env.NODE_ENV !== 'production'`, so
    your production bundler folds it away; the check survives into our `dist`
    rather than being stripped at our build. Once per process, not per instance —
    a user list mounts dozens of avatars and the message is about configuration.
  - **Nothing renders differently.** Verified by SSR-rendering both cases: with no
    pool, one warning and the bundled data URI; with a two-entry pool, no warning
    and a real pick from it.
  - **Deliberately not an error.** If you want one uniform default avatar, pass a
    one-entry pool and the warning stops.

  **`docs/INTEGRATION.md` §7.1 is now a recipe you can actually run.** It
  referenced an `AVATAR_POOL_FALLBACK` constant and a `fetchAvatarPool()` helper
  that appeared nowhere, and it never mentioned that
  `https://sticker.kungal.com/api/v1/avatar-pool` wraps its payload as
  `{ code, data: { urls } }` — so the obvious first attempt assigns an object where
  an array belongs and lands you straight back on the one repeated image. Both
  files are now written out in full, and there are separate recipes for an SSR app
  (fetch + `useState`, so server and client pick identically) and for a fully
  prerendered one (bundle the list; a fetched pool can only reach the browser
  through the payload, which the app-wide config puts on _every_ page — measured
  at 11922 B gzip per page versus 8567 B for the bundled constant).

  Also corrects the `KunUser.avatar` doc comment in `@kungal/ui-core`, which still
  described two behaviours the component no longer has: deriving `-100.webp`
  thumbnails, and falling back via `getRandomSticker`.

  - @kungal/ui-core@2.32.1

## 2.32.0

### Minor Changes

- 57307ed: **KunAvatar no longer names another service.** Its fallback for a user with no avatar image now comes from `useKunUIConfig().avatarFallbackPool`, and the last link in the chain is a bundled data URI that cannot fail to load.

  The old `getRandomSticker` built a URL from a hardcoded `https://sticker.kungal.com` plus a `/stickers/KUNgal{pack}/{n}.webp` path and two magic counts. That path addressed **a position in a mutable collection on a site KunUI does not own**, so when that site stopped serving static files, every avatar-less account across six consumers 404'd at once — and in a community site that is most accounts. A URL naming another service does not belong in a component library.

  **What changed**

  - `useKunUIConfig()` gains `avatarFallbackPool: string[]` (default `[]`). Supply absolute, immutable image URLs; KunUI never assembles one from a template.
  - New `pickAvatarFallback(seed, pool)` in `@kungal/ui-core` — the deterministic pick, same hash as before, now over a pool you own. Stable across SSR and hydration.
  - New `KUN_AVATAR_FALLBACK` — the terminal fallback, a 128×128 webp inlined as a base64 data URI (7.1 KB), matching the no-fetch policy of the bundled icons and KunNull's mascot. `KunAvatar`'s `fallback-src` is now this, so the _last_ fallback cannot be a network failure. Measured on the built docs: an avatar-less `KunAvatar` issues **zero** image requests.
  - `getRandomSticker` still exports and still type-checks, now **deprecated**. It returns the bundled fallback for any input — it cannot return a sticker URL any more, because the files it pointed at are gone. Nothing in the ecosystem imported it from `@kungal/*`; every consumer had its own copy.

  **`installKunUIConfig` now merges instead of replacing.** `app.provide` is last-write-wins, so the `@kungal/ui-nuxt` layer plugin and an app's own plugin could not both configure KunUI: whichever ran second reset the other's keys to the built-in defaults, turning every `NuxtLink` back into a full-page `<a>`. Order no longer matters and later keys win. The merge mutates the installed object rather than re-providing the key, so Vue no longer logs `App already provides property with key "Symbol(kun-ui-config)"` at what is now the supported pattern.

  **Sizing the pool.** The pick is `hash(user.name) % pool.length`, so the array is an index space, not a ranking: replacing one entry moves only the users who land on it, while changing its _length_ re-assigns everybody. Keep it small — with immutable caching, a 64-entry pool at ~5 KB each is ~340 KB, the total a browser can ever download, and a 30-avatar page pulls 24 distinct images (measured). Fetch the list on your server, never per render and never from the browser. `docs/INTEGRATION.md` §7.1 has the Nuxt recipe.

### Patch Changes

- @kungal/ui-core@2.32.0

## 2.31.1

### Patch Changes

- d275bd2: Fix the keyboard going dead inside KunSelect, KunAutocomplete and KunCommandPalette

  Reported downstream against KunSelect: in a multiple select, clicking an option
  left Escape unable to close the panel. It reproduced, and it was wider than the
  report — the whole keyboard was dead, not just Escape.

  All three panels are `Teleport`ed to `<body>`, so a keydown inside one never
  bubbles to the trigger where the handler lives. What differs is how focus gets
  into the panel in the first place:

  - **KunSelect** — the `<ul>` is `tabindex="-1"`, so a real mouse click on an
    option (or on the list's own padding) focuses the _list_. Measured in Chrome
    152 after clicking one option of a non-searchable multiple select: ArrowDown,
    Enter, type-ahead and Escape were all dead, and only a click outside could
    close the panel. A searchable select was hit too — clicking the 4px strip
    around the list was enough. The keydown handler now sits on the panel root
    (and no longer on the search box, which would have run it twice and toggled
    the selection straight back off), so every key works from anywhere in the
    panel; and the panel's own padding now declines focus, so a click there leaves
    it on the search box or the list instead of dropping it on `<body>`.
  - **KunAutocomplete** — options already kept focus in the input with
    `@mousedown.prevent`; the panel's own padding did not. A click there moved
    focus to `<body>` with the panel still open. The padding now declines focus as
    well (`.self`, so a focusable element inside a custom `option` slot still
    works).
  - **KunCommandPalette** — results are real `<button>`/`<a>` elements, so one Tab
    took focus off the input and Escape stopped closing the dialog.

  Each of the three also gained the window-level Escape backstop KunDropdown and
  KunPopover already had, for focus the component does not own. Verified in Chrome
  152 that a select or autocomplete inside a KunModal still closes only itself on
  the first Escape, and the palette opened over a modal likewise.

  One deliberate behaviour change: `Tab` out of an open KunSelect now returns
  focus to the trigger and closes the panel, as KunDropdown does. It used to let
  the browser move on — and since the panel is teleported to the _end_ of
  `<body>`, that wrapped focus to the top of the page.

  - @kungal/ui-core@2.31.1

## 2.31.0

### Minor Changes

- 229f073: Scroll lock now locks the viewport, not just `<body>` — and the six most-used components got their props documented.

  **The lock was a silent no-op on a page whose `<html>` scrolls.** CSS Overflow 3 §3.1.4 propagates `<body>`'s `overflow` to the viewport _only_ while `<html>`'s own `overflow` is `visible`. So on any site with `html { overflow-y: scroll }` (the usual no-layout-shift rule) or `html { overflow-x: hidden }` (the usual stop-sideways-scrolling rule), the page kept scrolling behind every open Modal, Drawer, CommandPalette and Lightbox. Both elements are locked now, which covers every page whose viewport scrolls, whichever one you styled. Measured in Chrome 152 on all three variants: the page holds its scroll position through open → wheel → close, and `<html>`'s computed `overflow-y` goes back to exactly what your stylesheet said (`visible` / `scroll` / `auto`). `overscroll-behavior` moved with it, to the element the spec's own example uses.

  **An inline `overflow-y` on `<body>` survives a lock now.** The saved styles are longhands: CSSOM cannot serialize `overflow` out of a single `overflow-y`, so a page with an inline `body { overflow-y: auto }` used to read `''` back from the shorthand and have that longhand blanked on close. `style="overflow-y: auto; padding-right: 7px"` now comes back byte-identical.

  **Opening an overlay over an open `KunLightbox` says so, in dev.** The Lightbox is the one component in the browser's top layer, which makes every other KunUI overlay inert — it paints under the `::backdrop`, cannot be clicked, and does not answer Escape, so the page just looks frozen. KunModal, KunDrawer, KunCommandPalette and `useKunMessage` now print a named `console.warn` in development when they open while a modal `<dialog>` is up. Nothing changes in production, and the top layer still wins; you are just told why.

  **Docs.** `KunButtonGroup` and `KunCheckBoxGroup` were registered and published but appeared nowhere on the docs site — both now have a page with examples. Every prop of `KunButton`, `KunImage`, `KunTextarea`, `KunNumberInput`, `KunFileInput`, `KunTagInput`, `KunCheckBoxGroup` and `KunButtonGroup` now carries a description in the PropsTable and in `llms.txt` — 141 of 141, up from 24. Library-wide that is 322 of 613 documented, up from 197. Eighteen more props library-wide were showing an empty description because their JSDoc block opened with a tag — `@deprecated`, or `@nuxt/image` — which the extractor reads as the start of the tag section and drops everything after; they say something now.

### Patch Changes

- @kungal/ui-core@2.31.0

## 2.30.0

### Minor Changes

- 1ec5cc6: Scroll lock: publish the scrollbar width it removes, and stop compensating a page that lost nothing

  Opening a Modal, Drawer, Lightbox or CommandPalette hides the page scrollbar.
  KunUI compensates by padding `<body>`, which holds in-flow content still but
  cannot reach anything `position: fixed` — fixed positioning resolves against the
  initial containing block, and that grows by the scrollbar width. Measured on
  this repo's own docs site (Chromium 152, 15.2px classic scrollbar): a
  `top-right` toast went from `right = 1458.4` to `right = 1473.6` when the
  command palette opened, and a probe fixed at `right: 1rem` moved the same
  15.2px. There was no way for a consumer to correct it either, because the number
  was never exposed.

  It is now published on `<html>` as `--kun-scrollbar-width` for as long as a lock
  is held, so a fixed header, FAB or side rail can take it back:

  ```css
  .my-fixed-toolbar {
    right: 1rem;
    margin-right: var(--kun-scrollbar-width, 0px);
  }
  ```

  Apply it as a **margin**, not folded into `left`/`right`: a declaration
  containing `var()` is only validated after substitution, so a value that isn't a
  length invalidates the whole declaration — a dropped margin merely loses the
  compensation, a dropped `left` sends the element to its static position.
  `@kungal/ui-tokens` ships the `0px` resting value; keep the `0px` fallback
  anyway if you may be used without it. This is the same contract Radix
  (`--removed-body-scroll-bar-size`) and Reka (`--scrollbar-width`) expose.

  `KunMessageProvider` now uses it to hold its own toasts still — all of the width
  for the right-anchored placements, half for the centred ones, none for the
  left-anchored ones.

  **Also fixed:** a page that already set `scrollbar-gutter: stable` on `<html>`
  was compensated on top of a gutter that was never lost, so KunUI's padding _was_
  the layout shift — measured at 16px of content shrink on every open. The lock
  now detects a reserved gutter and adds nothing. On overlay-scrollbar platforms
  (macOS, iOS, most mobile) nothing is removed either, and the published width is
  `0px` in both cases, so one consumer declaration is correct everywhere.

  **Why KunUI does not set `scrollbar-gutter: stable` itself**, though it would
  hold fixed elements still and react-aria and Base UI both do it: a reserved
  gutter sits outside the initial containing block, and page content cannot paint
  there by any means — measured in Chrome 152, `right: -32px`, `width: 100vw` and
  a negative margin all still clipped at the ICB edge, and
  `document.elementFromPoint()` in the gutter returned `null`. Every full-bleed
  backdrop would stop ~15px short of the screen edge and show the page background
  as a bright band down the side of a dim modal, and a right-anchored Drawer would
  float 15.6px off the edge. Reserving the gutter is only viable together with
  keeping the scrollbar _rendered_, which is a larger change than this one.

  The scroll lock's standing limitations are now written down in
  `docs/INTEGRATION.md` §5 — most usefully, it does nothing at all on a page whose
  scroll container is `<html>` rather than `<body>` (`html { overflow-y: scroll }`
  and friends), which has always been true and is now stated.

  **What it costs you:** nothing to change. The only new thing KunUI touches is
  one custom property on `<html>`, saved and put back on close so a value of your
  own survives; if you observe root attribute mutations, expect a `style` change
  on open and on close. If you were correcting KunUI's shift by hand in an app
  stylesheet, replace it with the variable — it is correct on the platforms where
  your hand-rolled constant was not.

### Patch Changes

- @kungal/ui-core@2.30.0

## 2.29.0

### Minor Changes

- bd3836f: `rounded="full"` no longer paints 9999px onto a floating panel: the popups of KunSelect / KunAutocomplete / KunDatePicker fall back to `lg`

  > From this release the changelog is written in English.

  **The bug**

  All three are trigger + panel components, and all three applied the same `roundedClass` to both. On the trigger — a single-line control — `full` is a pill and is correct. On the panel it is not a pill at all: per CSS Backgrounds 3 §5.5 the browser scales every corner by `min(side / sum of that side's radii)`, so the radius actually painted is half the panel's short side.

  Measured in this repo's own docs (`/components/select`, the FilterBar example, Chromium):

  | panel                | declared | actually painted |
  | -------------------- | -------- | ---------------- |
  | 218×280 tag list     | 9999px   | 109px            |
  | 80×116 platform list | 9999px   | 40px             |

  The 80×116 one was a lozenge with its option labels pushed into the curve. KunDatePicker's 276×324 calendar was 138px.

  This was not a misconfiguration downstream. **KunUI's own example prescribed it** — `apps/docs/app/examples/select/FilterBar.vue` sets `rounded="full"` on three `KunSelect`s and overrides only `classNames.trigger`. Anyone copying the example shipped the blob.

  **The change**

  New `kunPanelRoundedClass(rounded)` in `@kungal/ui-core`: `full` resolves to `lg`, the other four buckets pass through unchanged. The three components' floating panels use it; their triggers are untouched.

  `lg` is not an invented number — `--radius-kun-lg: 16px` is documented in `tokens.css` as “containers / floating panels”. HeroUI is built the same way: the five buckets of its select `radius` variant write **only** `trigger`, and `popoverContent` takes its radius from Popover, whose default is `lg`.

  **What it costs you**

  - If you set `rounded="full"`: the popup becomes a 16px rounded rectangle; the trigger stays a pill. That is the only visible change.
  - If you already corrected it with `classNames.popup`: your class still wins (since 2.27.0 `cn()` understands `rounded-kun-*`). Nothing changes for you.
  - The other four buckets (`none` / `sm` / `md` / `lg`) behave exactly as before.
  - If you genuinely want a 9999px panel: `classNames.popup="rounded-kun-full"`. KunAutocomplete has no `classNames` at all — which is also why this had to be fixed in the library: its consumers had no local escape hatch.

  **KunPopover / KunModal / KunDrawer / KunTooltip are unchanged.** They have a single surface, so `rounded` names that surface directly and `full` there is an explicit request. What was fixed here is one prop quietly governing two surfaces, one of which has no correct value for `full`.

  **Docs site**

  The homepage's version badge and component counts are now read at build time from `packages/vue/package.json` and `KUN_COMPONENT_NAMES` instead of being typed by hand — they said “v0.2” and “53 个组件” while npm was at 2.28.0 with 70 components. Section 12 of `docs/INTEGRATION.md` (inlined verbatim into `llms-full.txt`) is now generated from the same list; hand-maintained, it had fallen 18 names behind, so AI tools reading `llms-full.txt` were told KunAccordion, KunCarousel, KunCommandPalette, KunSteps and friends did not exist.

### Patch Changes

- Updated dependencies [bd3836f]
  - @kungal/ui-core@2.29.0

## 2.28.0

### Minor Changes

- 346ea36: KunDatePicker 补齐筛选栏外观面，并修好 `mode="range"` 中途状态看不见的问题；KunTagInput 加 `classNames`

  **KunDatePicker `mode="range"` 首击之后，触发器会说自己是空的（bug 修复）**

  区间选择的第一次点击本来就会 emit 一个半开区间——`selectDate` 返回 `[start, null]`，面板保持打开等第二次点击。但触发器把这个状态渲染成空串，于是：消费者的 model 里已经是 `['2021', null]`，界面上却显示占位符「请选择年份」，而且 `clearable` 的判断挂在 `displayValue` 上，清除按钮跟着一起消失。此时点击面板外面走开，这个值既看不见也清不掉，只能重新选满两端。

  现在半开状态会渲染成 `2021 -`，那个悬着的短横就是在说哪一端已经定了；清除按钮也跟着回来。完整区间 `2021 - 2024` 的显示不变，`mode="range"` 的语义、关闭时机、`clearDate` 的行为都没有动。

  **KunDatePicker 新增 `fullWidth` / `icon` / `className` / `classNames`**

  `precision` 是为筛选栏加的，但筛选栏要的外观面当时只给了 KunSelect：DatePicker 的触发器硬编码 `w-full`，尾部硬编码日历图标，20 个 prop 里一个样式钩子都没有，slot 数是 0。放进一排胶囊里它必然是个全宽表单框。

  - `fullWidth`（默认 `true`）—— 关掉之后触发器收缩到内容宽，和 KunSelect 同义。
  - `icon` —— 触发器里值前面的前导图标，和 KunSelect 同义。尾部的日历图标是展开指示器，两种情况下都保留。
  - `className` / `classNames`（`root` / `trigger` / `popup` / `grid` / `cell`）—— 部位名和 `KunSelectClassNames` 对齐，两个组件的心智模型一致。

  **没有给 `popupWidth`，这是有意的。** KunSelect 需要它，是因为它的 floating middleware 会把弹层宽度设成触发器宽度，短胶囊会得到一个同样窄的列表。KunDatePicker 的 middleware 只封顶高度，面板一直是内容宽加 260px 下限、从不跟随触发器——它现在就等价于 `popupWidth: 'auto'`，短胶囊照样得到完整日历，加这个 prop 只会是空实现。

  **KunTagInput 新增 `classNames`**

  `root` / `field` / `chip` / `input`。此前整个组件只有一个 `className`（指向带边框的字段），tag 的样式完全够不着——而 tag 恒为胶囊，`rounded` 不管它，`rounded="none"` 下方角字段里就是一排胶囊 tag，没有任何出路。`className` 的目标不变（仍是字段），`classNames.field` 是它的同义词。

  tag 保持胶囊是刻意的：一个 tag 就是一个 `<KunChip>`，这样字段旁边放一个独立 `KunChip` 和字段里的 tag 不会长得不一样。要改它用 `classNames.chip`——从 2.27.0 起 `cn()` 认识 KunUI 自己的 `rounded-kun-*` 比例尺，所以消费者传的圆角能正确压过组件的 `rounded-full`。

  **KunRadioGroup / KunCheckBoxGroup 的 `rounded` 补了文档**

  它只作用于 `card` 变体——`classic` 是点/框加标签，`pill` 本身就是胶囊，两者都忽略它。行为没变，此前传了没反应也没地方能查到原因。

### Patch Changes

- @kungal/ui-core@2.28.0

## 2.27.0

### Minor Changes

- 5890c9c: `cn()` 现在认识 KunUI 自己的 Tailwind 比例尺；KunAutocomplete 补回输入法保护；组件文档补上事件与插槽

  上一次发布后做了一轮更严格的复测，这次修的是那轮报告里"根因还在"的部分。

  ## `cn()`：把 KunUI 的比例尺教给 tailwind-merge

  tailwind-merge 只认识 Tailwind 自己的比例尺，凡是它解析不了的类都原样放行、也就永远不会参与冲突消解。KunUI 在 `@theme` / `@utility` 里自己铸的那一批全都在这个盲区里：

  ```ts
  cn("rounded-kun-md", "rounded-full"); // 旧：两个类都留下，谁赢由 CSS 源码顺序决定
  ```

  实测后果是 `KunSelect` 的 `classNames.trigger: 'rounded-full'` 传下去圆角仍然是 12px —— 也就是说 `classNames` 文档里承诺的"你的类会赢"对 `rounded-kun-*`、`shadow-kun-*`、`z-kun-*`、`ease-kun-*`、`duration-kun-*` 和自定义 `animate-*` 全部不成立。

  `shadow-kun-*` 比其它几个更糟：shadow **颜色**组的校验器接受任意非任意值单词，所以 `shadow-kun-md` 被归类成了颜色，会和 `shadow-primary/20` 互相消解 —— 被丢掉的是那条真正的 box-shadow。

  现在 `cn()` 用 `extendTailwindMerge` 把这些名字注册进对应的组，`classNames` 的承诺第一次是真的。**名单由 `pnpm gen` 从 `tokens.css` 生成**（`packages/ui-core/src/twScales.generated.ts`），因为手写名单漂移之后不会报任何错，只会安静地退回旧行为。

  库内部只有两处的合并结果因此改变，两处都是"本来就想让后写的那个赢"：日期面板里区间中段的月/年格子（`rounded-kun-md` 之后跟 `rounded-none`）现在稳定是方角，禁用的 `KunTextarea`（`shadow-kun-sm` 之后跟 `shadow-none`）现在稳定没有阴影。

  ## KunAutocomplete：补回输入法保护

  和 KunSelect 上一轮修掉的是同一个洞。`:value` + 手写 `@input` 会绕过 Vue 自己的组合输入保护（`runtime-dom` 的 `vModelText` 在 `compositionstart` 上打 `e.target.composing` 标记，input 监听器以 `if (e.target.composing) return` 开头），于是用拼音打「你好」时列表会在每一次罗马字按键上重新过滤、塌成"无匹配项"，`@search` 也会在真正那一次之前先发五次半成品。现在按 `compositionstart` / `compositionend` 跟踪，一个词只发一次。

  ## KunDatePicker

  - **「今天」不再无视 `minDate` / `maxDate` / `isDateDisabled`。** 它绕开网格直接提交，所以当今天本身超出边界时它是唯一一条能一键选中被禁日期的路径。现在按钮直接禁用。
  - **面板的 ARIA 语义改成自洽的组合框 + 网格。** 原先面板是 `role="dialog" aria-modal="true"`，但焦点始终留在 trigger 上 —— 等于对辅助技术宣称"页面其余部分已惰性化"，而被聚焦的元素恰恰在那"其余部分"里。ARIA 1.2 只在 "`aria-controls` refers to an element that supports `aria-activedescendant`" 时允许组合框保留焦点并把 `aria-activedescendant` 指进弹出层，而 `dialog` 不在该属性的适用角色里、`grid` 在。所以：弹出层就是网格，trigger 改为 `aria-haspopup="grid"`、`aria-controls` 指向网格本身，面板不再是 dialog。与 KunSelect（`combobox` + `haspopup="listbox"` + `aria-controls` 指向 listbox）完全同构。
  - **三个网格补上 `role="row"`。** `role="grid"` 直接套 `role="gridcell"` 是不完整的，屏幕阅读器会把 42 个格子读成一个平铺列表，丢掉"第 3 列 / 共 7 列"。每一行现在是自己的 CSS grid，行永远是满的，所以视觉上和原来逐像素一致。星期表头按 react-aria `useCalendarGrid` 的做法标 `aria-hidden`（"the day names are already included in the label of each cell"，我们的格子标签是完整的 `toDateString()`）。

  如果你的测试用 `[role="dialog"]` 找日期面板、或者用 `[role="grid"] > [role="gridcell"]` 直接取格子，需要相应改一下。

  ## KunTab

  `setTabRef` 的开发期警告用的是 `import.meta.env.DEV`，Vite 在构建本包时会把它折叠成 `false`，警告根本不会进入发布产物。改为 `process.env.NODE_ENV !== 'production'`（由**消费方**的打包器替换），与 KunModal / KunDrawer 一致。

  ## 文档：属性表之外的一半 API

  - **78 个公开 prop 的说明此前写成了 `//` 注释**，而只有 JSDoc 会进入属性表和 `llms.txt`。全部转成 JSDoc；`KunImage` 的 `@nuxt/image` 那一组原先共用一条组标题注释，现在每个 prop 各有一条。
  - **事件和插槽第一次出现在生成的文档里。** `gen:meta` 现在一并导出 `events`（74 个）和 `slots`（65 个），组件页新增「事件」「插槽」两张表，`<route>.md` 同步。此前 `@search`、`@invalid`、`#option` 这些不打开 SFC 就无从发现。25 个语义不能从名字读出来的事件补了 JSDoc。
  - 新增生成器 `pnpm gen:scales`（`gen` 链里排在 `gen:tokens` 之后），CI 的"生成物是否最新"这一关会顺带盯住 `cn()` 的比例尺名单。

- 6e4add7: KunSelect 补齐异步多选与筛选栏形态，KunDatePicker 新增 `precision`（日 / 月 / 年）

  下游（moyu）报了三条需求：KunSelect 加 pill 形态、KunAutocomplete 加 `multiple`、KunDatePicker 加粒度。翻了 Base UI、HeroUI v3、Reka、Element Plus、Ant Design、shadcn/ui、MUI 的源码之后，前两条合并成了 **一件事，而且做在 KunSelect 上**。

  ## 为什么 `multiple` 不加在 KunAutocomplete

  Base UI 明确把两者分开：`AutocompleteRootProps extends Omit<AriaCombobox.Props<ItemValue, 'none'>, 'selectionMode' | 'selectedValue' | …>` —— `selectionMode` 是被显式 Omit 掉的，`autocomplete/` 的 parts 里没有 chip，只有 `combobox/` 有 `chip / chips / chip-remove`。HeroUI v3 同样拆成 `autocomplete`（建在 SelectPrimitive 上）和 `combo-box`（建在 react-aria ComboBox 上）。

  KunAutocomplete 的 `v-model` 是**输入框文本**（`defineModel<string>`），加 `multiple` 等于把 model 类型改成 `string | T[]`，那是换一个组件，不是加一个 prop。而 KunSelect 本来就有 `multiple`、chips、`role="listbox"`、type-ahead、完整键盘导航，缺的只有异步。Element Plus 的 `el-select` 正是这个组合：`remote` + `remote-method` + `loading` + `filterable` + `multiple`。

  ## KunSelect 新增

  异步数据源（prop 名与 KunAutocomplete 完全一致，零新概念）：

  - `manualFilter` —— 关掉内置 label 过滤，`options` 由你从 `@search` 驱动。需要配合 `searchable`。
  - `@search(query: string)` —— 过滤框每次输入触发，**打开面板时也会以空串立即触发一次**，远程源可以借此拉第一页。
  - `loading` / `loadingText` —— 请求进行中在列表里显示 spinner 而不是 `noResultText`。
  - `debounce` —— 防抖 `@search`；防抖窗口内 spinner 也会亮，避免"请求还没发出就先闪一下无匹配项"。

  trigger 与弹层：

  - `maxVisibleTags` —— 多选 trigger 最多渲染几个 chip，其余收成 `+N`。`0` 表示完全不渲染 chip，trigger 直接读作 `{placeholder} · {n}`（筛选栏要的形态）。不设则保持现状全部渲染。同类先例：antd `maxTagCount`/`maxTagPlaceholder`、Element Plus `collapse-tags`/`max-collapse-tags`、MUI `limitTags`。
  - `fullWidth`（默认 `true`，行为不变）—— 关掉后控件按自身内容宽度排布，用于筛选栏。
  - `icon` —— trigger 前置图标（antd 5.22 的 `prefix`、Element Plus 的 `#prefix` 插槽）。顺带把 `lucide:filter` 加进了内置图标集（现在 30 个）。
  - `popupWidth: 'trigger' | 'auto' | number`（默认 `'trigger'`，行为不变）—— **这条是 pill 形态的硬前提**：弹层宽度此前写死等于 trigger 宽度，一个 90px 的胶囊 trigger 会得到一个 90px 的列表。`'auto'` 按内容撑开、以 trigger 宽度为下限。对应 antd `popupMatchSelectWidth`、Element Plus `fit-input-width`。
  - `classNames: { root, trigger, popup, list, option, chip }` —— 逐部位 class 钩子，合并在组件自身 class 之后。antd 5.25 正是用 `classNames` 收敛掉了 `dropdownClassName`/`popupClassName` 这类一次性 prop。**注意一个真实边界**：`cn()` 是 tailwind-merge，它只认识标准比例尺，所以内边距、颜色、边框色、排版都能正常覆盖，而 KunUI 自有的 `rounded-kun-*` / `shadow-kun-*` / `z-kun-*` 不在它的类组里 —— 两个类会同时存活、由 CSS 源顺序决胜。实测 `classNames.trigger: 'rounded-full'` 之后圆角仍是 12px。圆角请用 `rounded` prop，这一点已经写进 prop 文档。

  **没有加 `variant: 'field' | 'pill'`。** 没有任何一家把胶囊做成 select 的 variant：shadcn 的 faceted filter 是 Popover + Command + `border-dashed` Button 的组合式 recipe，Material 把 `filter-chip` 做成独立组件，antd 的 `variant` 只有 `outlined | borderless | filled | underlined`。而且 `KunUIVariant` 全库已经是 `solid | bordered | light | flat | shadow`，再来一个同名不同义的枚举只会坑掉调用点。胶囊靠 `rounded="full"` + `size="sm"` + `classNames.trigger` 拼，文档里有完整示例（`FilterBar.vue`）。

  ### 顺手修掉的几个真 bug

  **1. 远程查询换掉 `options` 时 chip 丢失标签。** 搜 "fate" 选中，再搜 "clannad"，选中的值还在 model 里，trigger 上的 chip 却因为在 `options` 里找不到而消失。现在为**当前选中的值**保留最后一次见到的 option（Element Plus 的 `cachedOptions` 同理），缓存不会长过选中项本身。单选同样受益。另外，一个连缓存都命名不了的值（比如从 URL query 恢复、而远程还没加载完）现在会用原始值渲染成 chip，而不是被丢掉 —— 丢掉会让 chip 数量和 `+N` 计数对不上，出现一个既解释不了也删不掉的徽章。antd / Element Plus 同样回退到原始值。

  **2. 输入法组合期间会边打拼音边过滤、边发请求。** 把 `v-model` 换成 `:value` + `@input` 取事件值（为了让 `@search` 携带刚敲下的文本）的同时，也放弃了 Vue `v-model` 自带的 composition 保护 —— 它的监听器开头就是 `if (e.target.composing) return`。实测（CDP `Input.imeSetComposition`，Chrome 152）：打 `nihao` → `你好`，候选窗还开着，下拉列表已经塌成「无匹配项」，并且先发出了 5 次半成品 `@search`。现在自行跟踪 composition，提交时只发一次。Element Plus 的 `handleQueryChange` 首行做的是同一件事。

  **3. spinner 亮着时键盘还能操作看不见的选项。** 加载中列表被 spinner 顶替，但 `aria-activedescendant` 仍指向一个不在 DOM 里的 id，而 Enter 会提交**上一次查询**结果里的某一项 —— 用户从未看见、也从未高亮过。现在加载期间不暴露 activedescendant，方向键、type-ahead 和 Enter 一律不响应。同时查询变化会把高亮重置到第一条可选项（KunAutocomplete 早就这么做，注释里记着同一起事故）。

  **4. 数字型 `popupWidth` 会跑出屏幕。** `'auto'` 有视口上限而固定宽度没有：`popupWidth: 700` 在 360px 视口下右侧挂出 348px，并让整页多出一条横向滚动条。现在除 `'trigger'` 外都夹紧到视口。

  **5. `fullWidth: false` 在 grid 单元格里不收缩**（inline-block 作为 grid item 会被 blockify，再被 `justify-self: stretch` 填满整条轨道），补 `w-fit` 修正。另外 label / description / error 是块级兄弟节点，会把 shrink-to-fit 的包裹层撑到文字宽度 —— 这一条是 CSS 的固有行为，已写进 `fullWidth` 的 prop 文档。

  **6. `disabled` 的 select 仍可通过已打开的弹层操作。** `removeValue` / `clearAll` 都检查了 `disabled`，`selectOption` 没有。

  ### 行为变化（很小，但请知悉）

  多选 chip 现在按 **model 顺序**渲染，而不是 `options` 顺序。`name` 生成的隐藏 input 本来就是按 model 顺序的，两者此前会不一致。

  ## KunDatePicker 新增 `precision`

  `precision?: 'day' | 'month' | 'year'`（默认 `'day'`，行为不变），**与 `mode` 正交** —— `mode="range"` + `precision="year"` 就是年份区间。刻意没学 Element Plus 把粒度和区间揉成 `daterange`/`monthrange` 一个枚举，那会让每加一个粒度就乘一遍模式。先例：antd `picker`、MUI X `views`、HeroUI v3 甚至有独立的 `calendar-year-picker`。

  - 面板按 `precision` 打开对应网格；标题是按钮，可以向外缩放 日 → 月 → 年，在比 `precision` 粗的视图里点击是**下钻**而不是提交值。
  - 月 / 年网格都是 3 列；年视图一页 12 格（十年 + 前后各一格，和日网格的相邻月格子同一个道理）。
  - 单箭头按当前视图向外一级翻页（日视图翻月、月视图翻年、年视图翻十年），`aria-label` 说的是**这一步走多远**而不是当前视图名；双箭头只在日视图存在。
  - `format` / `valueFormat` / `placeholder` 的默认值现在跟着 `precision` 走：`'yyyy-MM-dd'` / `'yyyy-MM'` / `'yyyy'`。三者都是合法 ISO 8601，`parseISO` 会读回该周期的本地零点，能原样往返。显式传入照旧优先。
  - `minDate` / `maxDate` / `isDateDisabled` 在粗粒度下按**整个周期**判定：`minDate` 为 2026-06-15 时六月**可选**（否则会连带禁掉半个月），`isDateDisabled` 收到的是该周期的第一刻（当天 / 当月 1 号 / 1 月 1 日）。
  - 键盘：左右 ±1 格，上下 ±3 格（3 列网格），Enter 提交当前格；越过页边会自动翻页。

  ### 顺带修掉的旧问题

  **1. 面板不会重新锚定。** 此前只在 setup 时锚定一次 `viewingDate`，所以外部改了 model、或者翻页后没选就关掉，再打开还停在旧的一页。现在每次打开都重新锚定到当前值 —— 在年粒度下这个问题会直接表现为"打开时停在另一个十年"。运行时改 `precision` 同理会带着页面一起走，否则网格会渲染一页、活动格却在另一页上，实测表现为 `aria-activedescendant` 指向不存在的 id 且**没有任何格子带 `tabindex="0"`**。

  **2. 粗粒度方向键会跳格或原地不动。** `setMonth` / `setFullYear` 在目标周期没有那一天时是溢出而不是钳制：活动日期停在 1 月 31 日时，右键落到 3 月 3 日（二月被跳过），左键同样落到 3 月 3 日（等于没动）。今天不是月末所以不容易撞见。现在统一走 date-fns 并先对齐到周期起点。

  **3. 键盘能提交被禁用的格子。** 格子上的原生 `disabled` 只挡得住鼠标；键盘路径从不查询它。粗粒度下更糟 —— 在禁用的月格上回车会**下钻**到一个每天都禁用的死页，而鼠标根本到不了那里。

  **4. 面板内任何一次鼠标交互都会让键盘失效。** 面板 teleport 到 `body`，keydown 到不了 trigger 的监听器：点过导航箭头或标题之后，方向键和 Escape 全都不响应，而面板还开着。下钻更彻底 —— 被点击的按钮随网格卸载，焦点掉到 `<body>`。现在面板自己监听按键（Enter / Space 仍留给持有焦点的按钮，否则会翻页的同时提交日期），下钻后把焦点停在面板上。

  **5. 清空后残留半截区间。** `clearDate` 没有重置 `tempRangeStart`：选了起点、点「清空」、再点一个日期，得到的是一段以被清掉的起点开头的区间。

  **6. 月份格的可访问名是 ISO key。** 可见文字是「Jan」而可访问名是「2026-01」，不满足 WCAG 2.5.3 Label in Name，语音控制说"点击 Jan"点不到。现已改为「Jan 2026」。

  **7. `precision="year"` 下小于 100 的年份错位。** `new Date(y, 0, 1)` 会把 0–99 映射到 1900+y，而 `parseISO` 接受 `'0005'` —— 网格会渲染成 1900 年代且选不中任何格子。

  **8. `format=""` 抛错、`months` 数组短于 12 项留下空白格。** 前者现在与 `valueFormat` 一致回退到粒度默认值；后者用当前 locale 补齐。

  **9. 单选模式收到数组 model 会从渲染函数里抛出。** prop 类型两种模式都允许数组，而 `[null, null]` 正是 `clearDate` 在区间模式下发出的值 —— 运行时把 `mode` 从 `range` 切回 `single` 就会踩到，组件会僵在最后一帧正常 DOM 上。

  ## 文档

  - KunSelect 新增「异步 / 远程数据源」「筛选栏形态」两个示例，KunDatePicker 新增「选择粒度」示例。
  - 生成器修正：`withDefaults(x: undefined)` 表示"没有默认值"，不该盖过 JSDoc 的 `@default` 标签。修掉之后 68 个原本在属性表里显示成 `undefined` 的 prop 变回 `—`，另有若干条件默认值第一次正确显示出来。（`button` / `link` 的 `rel` 仍显示 `undefined`，因为它的 JSDoc 里本来就写了 `@default undefined` —— 那里"未设置"和 `rel=""` 确实不是一回事。）

### Patch Changes

- Updated dependencies [5890c9c]
  - @kungal/ui-core@2.27.0

## 2.26.3

### Patch Changes

- a36bbe9: 修复 `defineModel` 回读导致的三处状态滞后：KunAutocomplete、KunTagInput、KunCheckBoxGroup

  下游报了 KunAutocomplete 的 `@search` 事件带的是按键之前的值。查下来是同一个根因，而且还漏网了两处更严重的。

  **根因。** `defineModel()` 返回的不是普通 ref。父组件绑了 `v-model` 时，赋值只会 `emit('update:modelValue')`，本地值要等父组件重渲染、props 回流之后才更新 —— 同一个 tick 内再读它，拿到的还是旧值。Vue 官方判定这是预期行为（vuejs/core#11832：“The new value will only be available after the parent has updated (on the next tick)”）。更容易踩坑的是它不对称：父组件只传 `:model-value` 而不绑 `v-model` 时，赋值走本地分支，读回来就是新值。消费者侧几乎总是绑 `v-model`，所以这三处 bug 全落在「正常用法」那一侧。

  **实测（Chrome 152 / CDP，父组件绑 v-model）。**

  | 组件             | 操作                                  | 修复前                                            | 修复后                             |
  | ---------------- | ------------------------------------- | ------------------------------------------------- | ---------------------------------- |
  | KunAutocomplete  | 逐字输入 `key`                        | `@search` 依次为 `""`、`"k"`、`"ke"`              | `"k"`、`"ke"`、`"key"`             |
  | KunAutocomplete  | 首项 disabled 的列表里输入 `a`        | 高亮落在第 2 行 `apricot`，回车提交 `apricot`     | 高亮 `apple`，回车提交 `apple`     |
  | KunTagInput      | 粘贴 `a,b,c`（`splitOnPaste` 默认开） | 只剩一个标签 `c`，但 `@add` 触发了 3 次           | 三个标签都在，`@add` 与 model 一致 |
  | KunCheckBoxGroup | 依次点 A、B、A                        | `@change` 依次为 `[]`、`[a]`、`[a,b]`，永远慢一步 | `[a]`、`[a,b]`、`[b]`              |

  KunTagInput 那条最严重：`splitAndAdd` 每次循环都基于粘贴前的数组重建，所以只有最后一个分片留下来；`maxTags` 和查重也都是拿粘贴前的数组去比的。

  **改法。** 事件载荷和内部判断一律用刚算出来的值，不再回读 model：`onInput` 用 `e.target.value`，过滤函数改成接受 query 参数，`toggleOption` / `tryAdd` 传显式的数组并把新数组一路串下去。这也是各家的通行写法 —— Reka UI 的 `ComboboxInput` 把 `event.target.value` 交给内部的 `filterSearch` ref、Element Plus autocomplete 的 `handleInput(value)` 两个 emit 都用同一个入参、Vant Search 的 `onInput = (value) => emit('update:modelValue', value)`、Zag combobox 发的是 `event.currentTarget.value`，没有一家会去读 model 的当前值。

  无 API 变更。下游如果为了绕开 `@search` 滞后而改读自己的 v-model ref，可以继续那么写，也可以换回事件载荷 —— 两者现在一致。

  - @kungal/ui-core@2.26.3

## 2.26.2

### Patch Changes

- 78f0206: 修复输入法(IME)组合期间回车/方向键被组件抢走,并给 KunCommandPalette 补上「回车提交查询」的出口。

  **输入法组合期误触发(KunCommandPalette / KunAutocomplete / KunSelect[searchable])**

  用 Chrome 152.0.7977.8 经 CDP `Input.imeSetComposition` 实测:拼音还没上屏时,用来选中候选词的那个回车会以普通 `keydown` 送到页面 —— `key: 'Enter'`、`keyCode: 13`、`isComposing: true`。三个组件的键盘处理都没有过滤它,于是:

  - 命令面板:打「sousuo」按回车上屏,面板直接选中高亮项并关闭,输入框里还留着未上屏的 `sousuo`;
  - KunAutocomplete:组合中的 `app` 被回车确认成了选项 `apple`;
  - 可搜索的 KunSelect:组合「xuan」按回车,值被填成了「选项甲」。

  方向键同理 —— 翻候选词的 ↑↓ 会同时移动列表高亮。

  现在这三个组件的 keydown 在 `e.isComposing || e.keyCode === 229` 时直接放行(229 是不支持 `isComposing` 的老引擎上的等价信号)。cmdk、Zag 的 combobox、Reka 的 ListboxRoot 都有同一道守卫,本仓库的 KunTagInput 早就有(`respectComposition`),这次只是补齐其余三个。**中文/日文/韩文输入下这是每天都会撞到的行为,建议下游一并升级。**

  **KunCommandPalette 新增 `@submit`**

  面板本身不含搜索逻辑,此前回车只有一条路径:选中高亮项。没有可选中的结果时(无结果,或结果全部 `disabled`),回车照样被 `preventDefault` 吃掉却什么也不做 —— 是一个死键。

  现在:回车落在真实结果上时行为不变,照常 `@select`;**没有可选中的结果**时改为触发 `@submit`,带上 `query.trim()`,并且不再吞掉这个按键。

  ```vue
  <KunCommandPalette
    v-model:open="open"
    v-model:query="query"
    :items="items"
    @select="go"
    @submit="(q) => navigateTo(`/search?q=${encodeURIComponent(q)}`)"
  >
    <template #no-result="{ query }">
      <p class="text-default-400 text-xs">按 ↵ 全站搜索「{{ query }}」</p>
    </template>
  </KunCommandPalette>
  ```

  有结果时也要提交原始查询的场景,**继续把动作项排在第 0 位**当成一条普通结果 —— cmdk(`forceMount`)、GitHub、Linear 都是这么做的,好处是这个动作看得见、能用鼠标点,而不是一个只有键盘用户才发现得了的隐藏行为。所以我们没有引入 Zag 那种 `alwaysSubmitOnEnter`:让回车永不选中会破坏命令面板的核心键盘约定。

  纯新增,没有破坏性变更。

  - @kungal/ui-core@2.26.2

## 2.26.1

### Patch Changes

- ef32101: 修复 KunSlider 拖动时会选中页面文字，以及 KunDatePicker / KunSelect / KunRating / KunCommandPalette 中纯图标按钮的图标未垂直居中。

  **KunSlider — 拖动会选中别处的文字**

  滑块的 `mousedown` / `touchstart` 是 passive 监听，永远调不到 `preventDefault()`，
  浏览器于是照常从按下点开始拉一段原生选区：鼠标不在圆点上（在圆点上也一样）随便甩两下，
  页面上其它段落、标签、数值就被整片选中了。

  修法是 CSS，不是 JS：滑轨容器上加 `user-select: none` 与 `touch-action: none`。
  这与 shadcn/ui 在 Slider 根节点上写 `touch-none select-none`、Radix / Reka 在
  `pointerdown` 里 `preventDefault()` 是同一条思路；react-aria 的 `disableTextSelection`
  更直接写明「只给按下的元素加 user-select 挡不住相邻元素被选中」，正是这次反馈的现象。

  两条声明按本仓库的规矩写成 inline `style` 而非工具类——`dist/style.css` 不含任何工具类，
  工具类要靠消费端 Tailwind 扫描 `dist/index.js` 再生成，可能被漏掉；行内样式不会。

  `touch-action: none` 同时修掉了一个附带问题：以前在移动端按住滑块上下滑，
  页面会跟着一起滚动。标签与数值文本在滑轨容器之外，仍可正常选中复制。

  **KunDatePicker / KunSelect — 清除按钮比尾部图标高约 2px**

  清除按钮是块级的，里面只有一个 `<svg>`。`<svg>` 是 inline-block，坐在行盒的文字基线上，
  行盒的 strut 在基线下方还留着降部空间，图标因此被顶到按钮盒子中心线的上方；
  外层 `items-center` 居中的是按钮，不是图标，于是它比旁边的日历图标 / 箭头高出一截。

  按钮改为 `flex items-center`（与 KunInput、KunAutocomplete 一致），图标即被真正居中。

  KunDatePicker 另外两处一并对齐：清除图标原本固定 16px，而日历图标是 1em、随控件尺寸缩放，
  xs 下 16px 对 12px 明显一大一小——现在两者都用 1em；按钮的 `p-1` 还把整个触发器撑高了 8px，
  同尺寸下比 KunSelect / KunInput 高一截，现在以负外边距抵消内边距，既保住点按热区又不再撑高。

  实测（Chrome 151）：md 尺寸触发器高度 45.6px → 37.6px，与 KunSelect 的 37.6px 一致；
  xs–xl 五档清除图标与日历图标的中心线偏差由 -1.64 ~ +0.25px 全部归零，热区 24×24 起。

  **同一根因的其余四处**

  顺着这条线把 71 个 SFC 里 18 个「只装一个图标的 button」全部量了一遍，
  除上面两处外还有三处中招（KunTab 的两个滚动按钮本来就是 `inline-flex`，误报）：

  - **KunRating** —— 偏差 **-2.20px**，是全库最大的一处：星星按钮是块级的，
    整排星星因此比旁边的评分文字（「4.5 · 120 条评价」这类写法）高出 2px。修后归零，
    星排高度 24.4px → 20px，与图标本身一致。
  - **KunCommandPalette** 关闭按钮 -0.40px、**KunSelect** 多选标签上的移除按钮 -0.49px ——
    都在亚像素级，肉眼看不出来，但根因相同：谁哪天把图标调大一档，偏差就跟着放大。
    一并改成 `flex items-center` 收口。

  拖动选中文字这条线也一并排查了：KunScrollShadow（`draggable`）会在 6px 判定阈值之前
  起一个 1 字符的选区，拖动中被 `user-select: none` 收起、松手后又恢复，属于痕迹级；
  KunMessageItem（吐司滑动关闭）、KunLightbox、useKunSwipeDismiss（抽屉/弹窗下拉关闭）、
  KunCarousel 实测均无此问题——它们各自用 `setPointerCapture`、`touch-none` +
  `draggable="false"`、非 passive `touchmove` + `preventDefault()`、原生 scroll-snap 挡住了。

  - @kungal/ui-core@2.26.1

## 2.26.0

### Minor Changes

- f07c615: 浮层不再被 KunModal / KunDrawer 的焦点陷阱抢走焦点,所有内部 `focus()` 一律带 `preventScroll`

  下游(kun-editor)报了两个 bug,都属实,而且第二个比报告里写的还要广。根因是同一个:**KunUI 的浮层面板 `Teleport` 到 `<body>`,而 KunModal / KunDrawer 的焦点陷阱和 Escape 处理都是以自己那棵 DOM 子树为界建立的** —— 面板在界外,于是陷阱把它当成「焦点跑了」。

  ### 其一:弹出浮层会把页面弹到顶部

  `KunInput` 的 `autofocus` 在 `onMounted` 里裸调 `input.focus()`。浮层刚挂载那一拍,Floating UI 还没算出位置,面板停在文档原点,浏览器于是「滚动到该元素」—— 把整页拉回顶部。

  实测(Chrome 151,apps/playground,页面滚到 3232px 处点开 Popover):

  |                       | 修复前       | 修复后          |
  | --------------------- | ------------ | --------------- |
  | `scrollY`             | 3232 → **0** | 3232 → **3232** |
  | 面板内 input 拿到焦点 | 是           | 是              |

  现在库里**每一处 KunUI 主动发起的 `focus()`** 都带 `{ preventScroll: true }` —— 不只是 KunInput 的 `autofocus`,还有 KunTextarea 的 `autofocus`、KunInput/KunTextarea 的 `clear()` 与 `insertAtCaret()`、KunPinInput 的逐格跳转、KunNumberInput 的 ±1、KunTagInput 的 chip 左右键、KunRadioGroup 与 KunTab 的 roving focus。Radix 的 `FocusScope` 与 Reka UI 的 `focusFirst` 都是无条件 `focus({ preventScroll: true })`,理由一致:组件替用户移动焦点时,滚动从来不是用户要的。

  `defineExpose` 出去的 `focus()` 保持原生语义(1.14.1 已经定过这个调子:「the public `Autocomplete.focus()` method keeps the default so the caller controls scroll intent」),但现在能透传参数了:`inputRef.value.focus({ preventScroll: true })`。KunInput / KunTextarea / KunNumberInput / KunAutocomplete 都是。

  ### 其二:弹窗里的浮层根本无法聚焦

  focus-trap 的 `checkFocusIn` 发现焦点落到容器外,立刻 `tryFocus` 拽回去。报告里说的是「手机 KunDrawer + 桌面 KunModal 里的链接输入框」,实测范围要大得多 —— 凡是**把真实 DOM 焦点移进 teleport 面板**的组件都中招。

  实测(Chrome 151,真实 Playwright 击键,不是合成事件):

  | 场景                                       | 修复前                                    | 修复后                           |
  | ------------------------------------------ | ----------------------------------------- | -------------------------------- |
  | Modal 里 Popover 的 input,敲 `example.com` | `value === ""`,`activeElement` 是触发按钮 | `value === "example.com"` ✅     |
  | Drawer(768px)里同一个 input                | `value === ""`                            | `value === "example.com"` ✅     |
  | Modal 里可搜索 KunSelect 的搜索框,敲 `Bra` | 焦点被拽回按钮,一个字打不进去             | 过滤出 `Bravo`,焦点留在搜索框 ✅ |
  | Modal 里 KunDropdown 按 ↓                  | 焦点被拽回 `menu` 按钮,方向键导航整个失效 | 焦点落在 `menuitem“Alpha”` ✅    |
  | Modal 里 KunContextMenu 的菜单项           | 拿不到焦点                                | `menuitem“Alpha”` 拿到焦点 ✅    |

  **没中招的**是 KunAutocomplete、非搜索态的 KunSelect、KunDatePicker 的键盘导航 —— 它们走 `aria-activedescendant`,真实焦点始终留在弹窗内的触发器上(实测:Autocomplete 的 `[role="option"]` 连 tabindex 都没有,`activeElement` 一直是那个 input),陷阱自然没话说。这些组件同样登记了浮层,拿到的是下面「其三」的 Escape 修复,以及鼠标点中面板内某个可聚焦元素(比如 KunDatePicker 的日期格)时焦点不再被拽走 —— 实测点中后焦点稳在日期按钮上。

  修法:新增 `useKunFloatingLayer`,每个浮层在打开期间把自己的面板登记进去,Modal / Drawer 把**属于自己的**面板加进焦点陷阱的容器列表(focus-trap 的 `updateContainerElements`)。归属由**触发器**判定 —— 面板被 teleport 走了不在任何人里面,但触发器还在正常树上,`trapEl.contains(trigger)` 正好回答「这个浮层是不是从这个弹窗里打开的」。

  这条路是有前例的:Radix 的 `FocusScope` 为此加了 `branches`(radix-ui/primitives#3423,原文 "portalled content of a nested, non-modal layer"),Reka UI 则是 #2749 —— "a Combobox input inside a Dialog could not be focused",一模一样的症状。

  焦点陷阱**仍然是陷阱**:实测在 Modal 里连按 4 次 Tab 会绕回起点,从浮层面板里按 Tab 也回到弹窗内,焦点没有跑到背景页面上。

  ### 其三:一次 Escape 关掉两层(顺手带出来的)

  验证时发现的:浮层开着时按一次 Escape,浮层和它底下的弹窗**一起**关了 —— 两个 keydown 处理器都是活的,彼此不知道对方存在。现在 Modal / Drawer 在自己拥有的浮层还在屏幕上时让出 Escape,形状与既有的 `!isWatchingCloseRequests` 完全一致。第一次 Escape 关浮层,第二次关弹窗。

  ### 其四:一个字节让 KunPinInput 对 grep 隐身

  `PinInput.vue` 里有一个**字面 NUL 字节**(用作 `join()` 的分隔符),ripgrep / grep 因此把整个文件判成 binary 直接跳过 —— 这次全库 `.focus()` 排查就是这么漏掉 `focusCell` 的。改写成 `'\u0000'` 转义,行为不变,文件重新可被搜索。

  ### 升级注意

  - **下游 kun-editor 不需要改任何东西。** `:autofocus="true"` 现在既不弹页面也不被抢焦点了,留着或删掉都可以(KunPopover 本来就会聚焦面板里第一个可聚焦元素)。
  - 弹窗里的浮层面板现在也在 Tab 序里 —— 这正是 Tab 该去的地方。菜单类面板用的是 roving tabindex,只贡献一个停靠点。
  - focus-trap 有一条限制会随之生效:**多容器陷阱不支持正 tabindex**,会直接抛错。弹窗内部写 `tabindex="1"` 这类值本来就是反模式,现在会从「不对」变成「致命」。
  - 快速连按两次 Escape 时,第二次若落在浮层 180ms 关闭动画之内会被吞掉(面板还在屏幕上)。再按一次即可。
  - 新导出 `useKunFloatingLayer` / `useKunFloatingLayerStack`,给自己把面板 teleport 出弹窗的应用用。

### Patch Changes

- @kungal/ui-core@2.26.0

## 2.25.1

### Patch Changes

- b7040e0: KunInfo:补齐 props 文档,写清楚「描述区就是默认插槽」

  下游报 KunInfo 没有 `description` 插槽。查过了,这是**预期行为**:KunInfo 只有两个插入点 —— 标题(`title` 具名插槽)和正文(默认插槽),与 `KunAccordionItem`、`KunTimelineItem` 同构。库里唯一带 `description` 具名插槽的是 `KunHeader`,因为它根本没有默认插槽,四个插入点必须全部具名。

  坑在于 **Vue 对匹配不上的具名插槽是静默丢弃的**,没有任何 dev warning。所以 `<template #description>` 写下去什么都不渲染,看起来就像功能缺失,而不是写错了名字。正确写法:

  ```vue
  <KunInfo color="success" icon="lucide:circle-check" title="上传完成">
    文件已成功上传,你可以在 <a class="underline" href="#">资源列表</a> 中查看。
  </KunInfo>
  ```

  `description` 属性和默认插槽可以同时用,描述段落在上、插槽内容在下。

  运行时没有任何改动。这一版补的是我们这边的文档欠债:

  - `KunInfoProps` 之前一条 JSDoc 都没有,文档站 PropsTable 里只有名字和类型。现在每个 prop 都有说明,`description` 那条直接点明富文本走默认插槽 —— 编辑器悬浮提示也能看到。
  - `llms.txt` 里的 KunInfo 一行没提默认插槽,而 `KunTimelineItem`、`KunAccordionItem` 都提了。照着 AI 生成代码的下游没有任何途径知道它的存在,猜 `#description` 几乎是必然。现在补上了。
  - @kungal/ui-core@2.25.1

## 2.25.0

### Minor Changes

- d8f9145: KunDatePicker:修掉两处 SSR hydration mismatch,并让它重新能用键盘操作

  下游(鲲论坛)报了 KunDatePicker 在 SSR 下的 hydration mismatch,只能用 `<ClientOnly>` + skeleton 在应用层绕过。复现了,是真的,而且是**两个互相独立**的原因;同时报告里提到的 KunTagInput 已在 2026-06-06 修好(`cn()` 里传了未解包的 ref),这次实测 56 个组件文档页,只有 datepicker 一页有 mismatch。

  **其一:触发器里嵌了一个 `<button>`。** 清除按钮是真 `<button>`,而它当时被放在外层触发器 `<button>` 里面。HTML 规范中 `<button>` 的内容模型是 "Phrasing content, but there must be no interactive content descendant and no descendant with the `tabindex` attribute specified",解析器也确实照做:遇到嵌套的 `<button>` 起始标签会先补一个隐式 `</button>`。所以浏览器把清除按钮和日历图标**从触发器里拎了出去**,解析出的 DOM 与服务端字符串对不上,Vue 报 "Hydration children mismatch"。只在**有值**的时候出现(没值就没有清除按钮),这也是为什么它一直只在部分页面翻车。

  触发器改成 `<div role="combobox">` —— 与 KunSelect 的触发器同形,也是 React Aria / HeroUI / Reka UI / Element Plus / ARIA APG 的一致做法(触发器是容器,按钮是兄弟节点,从不嵌套)。视觉不变,class 串一字未动。

  **其二:`new Date('2026-06-14')` 按 UTC 解析,再按本地时区格式化。** 于是 UTC 以西的浏览器整整少一天,而服务端与访客不同区时还会额外触发一次 "Hydration text content mismatch"。实测(服务端 America/Los_Angeles):浏览器设 Asia/Shanghai 时,`- rendered on server: 2026-06-13 / - expected on client: 2026-06-14`。改用 `parseISO`(日历网格本来就在用),日期只解析为**本地**零点。

  **其三,顺手带出来的:键盘完全不可用。** 根节点上的 `@keydown.prevent.capture` 对**每一个**按键都调 `preventDefault()`,包括 Tab —— 焦点进去就出不来(实测连按 4 次 Tab 原地不动);而 Enter 的默认行为正是激活触发器,也被一并掐掉,于是日历根本无法用键盘打开(Enter / Space 实测均无效)。现在只对真正处理的键 `preventDefault`:Enter / Space / ↑ / ↓ 打开日历,方向键移动待选日期(`aria-activedescendant` 同步),Enter 选中,Escape 关闭,Tab 正常离开。

  **其四:`disabled` 的选择器可以被清空。** 禁用状态下仍然渲染清除按钮,`clearDate()` 也不检查 `disabled`,点一下值就没了(实测)。现在禁用时不渲染该按钮,`clearDate()` 也会提前返回。

  **升级注意**

  - 触发器元素从 `<button type="button">` 变成 `<div role="combobox" tabindex="0">`。按 `button` 选择这个触发器的 CSS 或端到端测试需要改成 `[role="combobox"]`。日历面板新增 `id`,由触发器的 `aria-controls` 指向。
  - 如果你在应用层用 `<ClientOnly>` 包住了 KunDatePicker,升到这一版之后可以拆掉了。

### Patch Changes

- @kungal/ui-core@2.25.0

## 2.24.0

### Minor Changes

- 177b028: KunLink / KunButton:`rel` 改为「替换默认值」而非「叠加」,`noreferrer` 终于可以去掉

  自 0.17.0 起,`target="_blank"` 的链接被无条件塞上 `rel="noopener noreferrer"`,而 `rel` prop 只能往上加、删不掉。下游踩到了后果:`noreferrer` 会连 `Referer` 请求头一起掐掉,于是合作方的统计里,从论坛点过去的流量全部记成「直接访问」——而「带来跳转」恰好是这次合作的条件。

  防 tabnabbing 的是 `noopener`;`noreferrer` 是隐私默认值,不该锁死。现在 `rel` 的语义与 NuxtLink 对齐(KunLink 在 Nuxt 层渲染的正是 NuxtLink,两者此前对同一个 prop 各执一词):

  | 写法                             | 输出                                           |
  | -------------------------------- | ---------------------------------------------- |
  | `target="_blank"`,不传 `rel`     | `noopener noreferrer`(不变)                    |
  | `target="_blank" rel="noopener"` | `noopener` ← 保留来源                          |
  | `target="_blank" rel="nofollow"` | `nofollow noopener`                            |
  | `target="_blank" rel="opener"`   | `opener`(规范里的反向 opt-in)                  |
  | `rel=""`                         | 不渲染 `rel` 属性(等价于 NuxtLink 的 `no-rel`) |

  `noopener` 仍会补回任何 `_blank` 链接,除非值里显式写了 `opener` —— 安全的那一半是底线,隐私的那一半可替换。

  `KunButton` 此前根本没有 `rel` prop(只能靠未文档化、无类型的 fallthrough attr 覆盖),这次补上,与 KunLink 同语义。

  **升级注意**

  - 只有「同时传了 `rel` 和 `target="_blank"`」的调用点行为会变:此前是你的 token **并上** `noopener noreferrer`,现在是你的 token 并上 `noopener`。不传 `rel` 的调用点一切照旧。
  - Nuxt 层下还有更隐蔽的一处:NuxtLink 自己会给**任何绝对 URL**补 `noopener noreferrer`,不需要 `target="_blank"`。所以同标签页打开的外链要留住来源,同样得写 `rel="noopener"`。实测(Nuxt dev SSR 输出):`<KunLink href="https://…">` 不传 rel → `noopener noreferrer`;传 `rel="noopener"` → `noopener`;传 `rel=""` → 无 `rel` 属性。

### Patch Changes

- @kungal/ui-core@2.24.0

## 2.23.0

### Minor Changes

- 7786891: KunLightbox's thumbnail strip now runs on phones as well, and it follows the
  image you are looking at.

  Below `md` the viewer used to show a row of dots and keep the thumbnails for
  desktop only. Dots do not survive a real gallery — twenty of them are twenty 8px
  targets that say nothing about where they lead — so the same strip is shown at
  every width, sized down on phones (48px thumbnails against 56px, `max-width:
92vw`). It pans with a finger for free: it is a plain `overflow-x` scroller, and
  that is what the browser already does with one.

  - **The active thumbnail is kept centred** — on open, and on every change after
    that (swipe, ←/→, a click on another thumbnail). A gallery longer than the
    strip used to stay parked at the first thumbnail, so past the fifth image
    there was nothing on screen telling you where you were. Centring, rather than
    the smallest scroll that brings it into view (what KunTab does), is what a
    filmstrip wants: the neighbours on both sides stay visible. It is lightGallery's
    default too (`currentPagerPosition: 'middle'`). Smooth, or instant under
    `prefers-reduced-motion`.
  - **The mouse wheel scrolls the strip** on desktop. The dominant axis wins, so a
    trackpad's horizontal swipe drives it as well as a vertical wheel does, and at
    either end the wheel is released rather than swallowed, so nothing is trapped.
  - Thumbnails are `loading="lazy"`. `KunLightboxImage` carries no separate
    thumbnail URL, so every thumbnail is the full-size original — measured in
    Chrome 151, a 100-image strip now fetches 26 of them when the viewer opens
    instead of 100.
  - `overscroll-behavior-x: contain` on the strip. Horizontal overscroll is the
    back gesture on Chrome for Android and on Safari; dragging past the last
    thumbnail must not navigate away from the page the viewer was opened from.

  Also: wheel deltas are now converted to pixels before they are used, in the
  lightbox strip and in `KunScrollShadow`'s `wheel` mode. A wheel event may report
  its delta in lines (`deltaMode: 1`, which is what Firefox sends for a mouse
  wheel — 3 per notch) or pages, and both were being applied as if they were
  pixels: one notch moved a `KunScrollShadow` row 3px in Firefox. A line counts as
  40px, which puts a Firefox notch within a few pixels of the ~125px Chromium
  reports for the same notch.

  No API change; the dot row is the only thing removed.

### Patch Changes

- @kungal/ui-core@2.23.0

## 2.22.0

### Minor Changes

- c0e371d: A phone sheet can now be dragged downwards to dismiss it — KunModal in its
  `placement="auto"` sheet form below `md`, and any KunDrawer sitting on the
  bottom edge, including a `responsive` one that becomes a bottom sheet there.

  The rule that matters is how the gesture shares a finger with the sheet's own
  scrolling: **the content wins until it is scrolled back to the top**. A swipe
  over content that is scrolled down still scrolls it, so long content can't be
  dismissed by accident. This is what vaul (shadcn-vue's and Nuxt UI's Drawer) and
  Base UI's `useSwipeDismiss` both do; the thresholds are theirs too — 25% of the
  panel height, or a 0.4 px/ms flick, else it springs back.

  - Touch only (`pointer: coarse`), so a mouse never starts a drag and text
    selection is untouched.
  - A drag handle is drawn at the top of the sheet to advertise the gesture. It is
    CSS-gated to exactly where the gesture exists, decorative, and costs the
    content no layout.
  - Follows `isDismissable`, so `role="alertdialog"` and a non-dismissable dialog
    cannot be swiped away. New `isSwipeDismissable` prop (default `true`) turns it
    off on its own.
  - Drags starting on an `input`, `textarea`, `select`, `[contenteditable]` or
    `[role="slider"]` are left to that control; `data-kun-no-drag` opts anything
    else out.
  - A drawer's backdrop dims in step with the drag.
  - `prefers-reduced-motion` keeps the gesture but drops the spring-back
    animation.

  Also: the body scroll lock now sets `overscroll-behavior: none` while an overlay
  is open. Chrome for Android's pull-to-refresh survives `overflow: hidden`, and
  it fires on exactly the downward drag this gesture uses.

  `useKunSwipeDismiss` is exported for apps that want the gesture on their own
  sheets.

### Patch Changes

- @kungal/ui-core@2.22.0

## 2.21.0

### Minor Changes

- 8f0373b: On Android, the back button and back gesture now close KunModal and KunDrawer
  instead of navigating away from the page — the behaviour a native `<dialog>`
  already has, and what a phone user expects from anything that looks like a
  sheet.

  This uses the platform's `CloseWatcher` API, so it needs no history entry and
  touches nothing the host app's router owns. The widespread `history.pushState`
  workaround is deliberately not used: the WICG explainer for this API lists why,
  ending on the one that decides it for a shared component — "a shared component
  that attempts to use the history API to implement these techniques can easily
  corrupt a web application's router."

  Scope, deliberately narrow:

  - Android only. The only close request a desktop browser sends is Escape, which
    both components already handle, so desktop behaviour is byte-for-byte
    unchanged. iOS has no back button and Safari has not shipped `CloseWatcher`,
    so it is unaffected too.
  - Only the topmost overlay answers, so stacked dialogs close one layer per
    press, matching Escape.
  - Nothing happens when `isDismissable` is `false`. A non-dismissable dialog lets
    the back press navigate as before rather than trapping the user on the page.

  New prop on both components, `isCloseRequestDismissable` (default `true`), turns
  it off for a dialog that is bound to a route and wants back to navigate.

  `useKunCloseRequest` is exported for apps that want the same behaviour on their
  own overlays.

### Patch Changes

- @kungal/ui-core@2.21.0

## 2.20.0

### Minor Changes

- ab9e4ea: fix(vue): KunModal/KunDrawer get real ARIA names, a tab-order-clean backdrop, and a scroll lock that holds on iOS

  A pass over the dialog primitives against what Radix, Reka (Nuxt UI), react-aria
  (HeroUI v3), Base UI and Zag (Chakra v3) actually ship. The architecture already
  matched them — portal + `div[role=dialog]` + focus trap + `inert` + refcounted
  scroll lock, deliberately NOT a native `<dialog>`, whose top layer would leave
  every KunUI popover teleported to `<body>` painted above the modal but inert.
  These are the details that didn't.

  **KunModal gains `title` and `description`.** `title` renders the panel's `<h2>`
  and is wired to `aria-labelledby`; `description` renders under it and is wired to
  `aria-describedby` (which `role="alertdialog"` is required to have). Both are
  opt-in — a dialog that draws its own heading in the slot renders exactly as
  before. The old hardcoded `aria-label="对话框"` fallback is gone: it announced a
  meaningless Chinese string to every screen-reader user regardless of the app's
  language and never announced the real title. With neither `title` nor
  `ariaLabel`, KunUI now warns in dev. `KunDrawer` gains `ariaLabel` and the same
  warning.

  **`role="alertdialog"` is no longer dismissed by a backdrop click.** A click that
  lands on the dim area is not an answer to "delete this account?". Escape still
  cancels — Radix and Reka both prevent outside-dismissal on their AlertDialog and
  leave Escape alone. `:is-dismissable="true"` opts the backdrop back in; `false`
  still turns both off.

  **The backdrop is out of the tab order.** It carried `tabindex="0"` — the only
  way focus-trap would activate on a dialog whose body has no tabbable node — which
  made the dim area itself a tab stop that assistive tech announces. The panel now
  carries `tabindex="-1"` and serves as focus-trap's `fallbackFocus` instead.

  **The body scroll lock now holds on iOS**, where `overflow: hidden` never stopped
  touch scrolling: the body is taken out of flow and the scroll position is stashed
  and restored, the same trick body-scroll-lock and react-aria's `usePreventScroll`
  use. Unlock also restores the page's own inline styles rather than blanking them.

  **Scrollbar compensation actually compensates.** The gap was measured after
  `overflow: hidden` had already removed the scrollbar, so it always came out 0 and
  the page jumped ~15px sideways on every open. It is measured first now, and added
  to the page's existing padding instead of replacing it.

  **`overscroll-behavior: contain`** on the modal panel, the `outside`-scrolling
  overlay and the drawer body, so a scroller inside the dialog can't chain its
  leftover scroll to the page behind it.

  **Every teleported overlay is tagged `data-kun-overlay`** — Tooltip, Popover,
  Dropdown, Select, Autocomplete, DatePicker, ContextMenu and CommandPalette were
  missing the tag that `useKunBackgroundInert` documents and uses to keep KunUI's
  own layers out of the `inert` sweep.

### Patch Changes

- @kungal/ui-core@2.20.0

## 2.19.1

### Patch Changes

- 7752893: fix(vue): a KunModal sheet caps at 85dvh instead of 90dvh on phones

  `placement="auto"` below `md` — the bottom sheet — now caps at `min(85dvh, 100%)`.
  Every other placement, and the sheet from `md` up, keeps `min(90dvh, 100%)`.

  The leftover height is spent differently in the two shapes. A centred dialog
  splits it into two strips (~37px each on a 750px viewport, which reads as
  ordinary padding). A bottom sheet puts all of it into one strip at the top, and
  that strip is doing two jobs: signalling that this is a layer over the page, and
  being the only tap-to-dismiss target. At 90dvh it was 71px on a 750px viewport
  and 48px on an iPhone SE — past the 44px minimum with nothing to spare. 85dvh
  makes it 108px / 74px.

  For reference, HeroUI caps at `calc(100% - 8rem)` at every width, which is really
  its desktop `sm:my-16` margins in disguise — on a phone (`my-1`) it just leaves
  124px unused, landing at 83% of a 750px viewport and 75% of an SE. shadcn's vaul
  drawer is `max-h-[80vh]` with a 96px floor. 85 sits between them.

  - @kungal/ui-core@2.19.1

## 2.19.0

### Minor Changes

- 177abc6: feat(vue): KunModal opens as a bottom sheet on phones

  **Behaviour change.** `placement` gains an `auto` value and it is now the
  default: below `md` the panel is anchored to the bottom edge and spans the
  width, at `md` and up it is the centred dialog it has always been. This is
  HeroUI's default too, and it matches how a phone expects a dialog to arrive —
  within thumb reach, rising from the edge, instead of parked in the middle of the
  screen. Pass `placement="center"` to keep the old behaviour at every width.

  Measured against HeroUI v2's own modal at 390x844, the two now agree: panel
  inset 4px from the left and bottom edges, `align-items: flex-end`, corners left
  rounded, and an 80px rise on enter with no scale (desktop keeps KunUI's existing
  `translateY(8px) scale(0.96)`).

  It is built out of breakpoint classes — `items-end md:items-center` — not a
  `useMediaQuery` ref, deliberately. VueUse's media queries evaluate to `false` on
  the server unless the app calls `provideSSRWidth`, so a JS-driven version would
  ship a dialog that is open in the SSR markup as centred and snap it to the
  bottom on hydration. The static classes render the sheet in the first paint,
  before any JS runs. Verified under Nuxt SSR with the modal open: no hydration
  warnings.

  Two mobile sizing bugs are fixed along the way, and they apply to **every**
  placement, not just `auto`:

  - The panel was capped at `90vh`. On phones `vh` resolves against the _large_
    viewport — the one you get with the address bar retracted — so a tall panel
    already ran off-screen behind the browser chrome. It is now
    `min(90dvh, 100%)`.
  - Nothing tracked the on-screen keyboard. `dvh` deliberately ignores it, so a
    dialog with an input in it sat behind the keyboard the moment that input took
    focus. The overlay now measures `visualViewport` (a new
    `useVisualViewportHeight` composable, listening only while open) and shrinks to
    what is genuinely visible. Simulated at 390x844 with a 424px keyboard: the
    panel's bottom edge moves from 840px to 416px, and a panel too tall to fit
    clamps to the visible area and scrolls inside itself.

  `auto` also pads the overlay with `env(safe-area-inset-bottom)` so the sheet
  clears the home indicator on notched phones, and drops the panel's `min-w-80`
  floor below `md`, which on its own overflowed a 320px-wide screen.

  `KunModalPlacement` is exported alongside `KunModalSize`.

### Patch Changes

- @kungal/ui-core@2.19.0

## 2.18.2

### Patch Changes

- 7af1744: fix(vue): KunContent spoilers no longer shift the text they cover

  `.kun-spoiler` was given `display: inline-block; overflow: hidden;
vertical-align: middle` unconditionally, and none of it was released on reveal —
  so a revealed spoiler stayed misaligned with the prose around it forever.

  The root cause was `overflow: hidden`. It only existed to clip a `border-radius`
  that was dropped when the particle cover landed, and any non-`visible` overflow
  moves an inline-block's baseline to its bottom margin edge (CSS 2.1 §10.8.1).
  `vertical-align: middle` was compensating for that: measured against the
  surrounding text at prose metrics, `overflow` alone pushed the spoiler text
  **-8.00px** off the baseline and `middle` pulled it back to **+0.95px** — closer,
  but still wrong, and it left the whole line ~1px taller than its neighbours.

  Both are gone. What remains — `position: relative` and `display: inline-block`,
  needed because the particle canvas is sized from `clientWidth`/`clientHeight`
  (0 on a non-replaced inline box) and positioned against this element — now
  applies only while the cover is up (`.kun-spoiler-hidden`) or the canvas is
  still dissolving (`.kun-spoiler-live`), so a revealed spoiler is a plain inline
  again and leaves no trace. Block-level spoilers use `display: flow-root` for the
  BFC that keeps their child `<p>` margins inside the covered box, instead of
  `overflow: hidden` and its clipping/scroll-container side effects.

  Measured on the real component, revealed state, against a spoiler-free control
  paragraph:

  |                                                  | before   | after       |
  | ------------------------------------------------ | -------- | ----------- |
  | inline spoiler text vs. surrounding text         | +0.95px  | **0**       |
  | line height (control: 30.60px)                   | 31.55px  | **30.60px** |
  | paragraph with a long spoiler (natural: 91.80px) | 122.40px | **91.80px** |
  | does a long spoiler flow with the text           | no       | **yes**     |

  Downstream overrides that reset `display` / `vertical-align` on `.kun-spoiler`
  can be removed — they were tying with the component's own `(0,3,0)` selector and
  winning only on stylesheet order.

- c71759e: fix(vue): KunPagination no longer walks past the end when `totalPage` is 0

  The next-page button's disabled test was `currentPage === totalPage`. With an
  empty result set — `totalPage: 0`, `currentPage: 1` — that equality is false, so
  the button stayed live and every click emitted `update:currentPage` for page 2,
  3, 4… forever, with nothing to show on any of them.

  Both arrows now compare with `>=` / `<=` instead of `===`, so they disable on any
  out-of-range `currentPage` rather than only on an exact match, and
  `handlePageChange` bails out when `totalPage <= 0` as a backstop for callers that
  reach it without going through a button.

  Thanks to @miaoledor (#3).

  - @kungal/ui-core@2.18.2

## 2.18.1

### Patch Changes

- 84ae5dc: fix(vue): KunImage renders the ThumbHash blur during SSR

  The blur-up placeholder was decoded in `onMounted`, so it could not exist in
  server-rendered markup: SSR painted the grey pulse skeleton, and the blur only
  appeared after hydration — precisely when it was no longer needed. The point of
  shipping a ThumbHash is a meaningful placeholder in the _first_ paint, at zero
  extra requests, and that was being missed on every SSR page.

  The decode is now a `computed`, evaluated during render on both server and
  client.

  The client-only gate rested on a code comment claiming the decode needs a
  canvas. It does not: thumbhash's `rgbaToDataURL` hand-assembles the PNG bytes
  and needs only `atob`/`btoa`, so it runs unchanged under Node and produces
  byte-identical output on both sides — verified in a real Nuxt SSR build, with no
  hydration mismatch.

  - @kungal/ui-core@2.18.1

## 2.18.0

### Minor Changes

- b78e78b: feat(vue): KunImage / KunImageNative emit `load` and `error`

  Both components now declare `load` and `error` as real events, with the
  signature `(src: string, event?: Event)`.

  `src` is the payload rather than only the DOM event because `fallbackSrc` makes
  a single `KunImage` perform two attempts — a listener needs to tell "the
  original failed (and a fallback is coming)" from "the fallback failed too".
  Both attempts are reported. `event` is the native DOM event where one exists;
  it is `undefined` when the outcome was determined by re-reading an image that
  was already complete in cache, which fires no DOM event.

  This closes a gap where `@error` could not be used to drop an image's whole
  container on failure — `fallbackSrc` only swaps the source, leaving the
  aspect-ratio box in place.

  Note for existing users:

  - On `KunImage`, `@error` previously reached the parent ONLY when `skeleton`
    was `false` and no `thumbhash` was set. In every other configuration the
    component's root is the wrapper `<div>`, and since `error` does not bubble
    from the inner `<img>`, the listener silently never fired. It now fires in
    all configurations.
  - Where `@error` / `@load` did fire before, they arrived by attribute
    fallthrough and were passed the raw `Event` as the first argument. The first
    argument is now `src`, with the event second. Handlers written as
    `@error="e => ..."` need updating.

### Patch Changes

- 037c3e6: fix(vue): KunLightbox double-tap zoom no longer snaps straight back on touch

  On a touchscreen, double-tapping the image zoomed in and instantly zoomed back
  out. Touch devices replay a tap as synthesized mouse events once the touch
  sequence ends, and the second tap's replay includes a `dblclick` — verified on
  mobile Chromium as `touchstart > touchend > mousedown > mouseup > click >
dblclick`. So the gesture was handled twice: `onTouchEnd`'s own double-tap
  detection zoomed to 2×, then the synthesized `dblclick` saw `scale > 1` and ran
  the reset branch back to 1×.

  Mouse handlers (`dblclick`, `mousedown`, `mousemove`, `mouseup`) now ignore
  events arriving in the wake of a touch, so each gesture is handled exactly once.
  Mouse-only interaction is unaffected.

  - @kungal/ui-core@2.18.0

## 2.17.0

### Minor Changes

- aae4747: feat(vue): KunPopover exposes right / left (and centered) placements

  `KunPopoverPosition` now covers all 12 floating-ui sides — the `right-*` / `left-*`
  placements (and the centered `top` / `bottom` / `right` / `left`) are now part of
  the public type, not just `top-*` / `bottom-*`.

  The implementation already passed `position` straight to floating-ui and mapped
  every side's transform-origin, so a side-anchored flyout just needed the type to
  allow it. With `autoPosition` (the default) a `position="right-start"` flyout is
  fully collision-aware: `flip()` / `shift()` keep it on-screen and `size()` caps
  its height to the available space and scrolls — so a tall menu near the bottom
  edge no longer clips. This makes a navigation rail's hover flyout a first-class
  use of `<KunPopover position="right-start" trigger="hover" :group>` instead of
  hand-rolled `absolute left-full` + `max-h-[80vh]` positioning.

### Patch Changes

- @kungal/ui-core@2.17.0

## 2.16.0

### Minor Changes

- d23e061: feat(vue): KunTab auto-handles horizontal overflow (scroll + edge fade + chevrons)

  A horizontal tab strip that outgrows its container now scrolls **inside** the
  container instead of widening the page — automatically, with no `scrollable`
  flag and no manual overflow check. When the tabs overflow:

  - the overflowing edge fades to transparent via a CSS mask — **background-independent**,
    so it reads clearly on any surface (unlike a colored scroll shadow that blends in);
  - a chevron button floats on each scrollable side (opt out with `:scroll-buttons="false"`
    to keep just the fade);
  - the active tab auto-scrolls into view, so ← / → keyboard nav always keeps the
    selection visible.

  New prop: `scrollButtons?: boolean` (default `true`). The existing `scrollable`
  prop now only governs _vertical_ tab columns; horizontal overflow is handled
  unconditionally.

### Patch Changes

- @kungal/ui-core@2.16.0

## 2.15.1

### Patch Changes

- 4ba751a: fix(vue): KunTab vertical orientation now defaults to left-aligned content

  The `align` default is now orientation-aware. A vertical tab list reads as a
  nav column, where left-aligned labels are the convention, so vertical tabs now
  default to `align="start"`. Horizontal tabs keep the classic centered look.
  An explicit `align` prop still overrides either orientation — pass
  `align="center"` to restore the previous centered vertical tabs.

  - @kungal/ui-core@2.15.1

## 2.15.0

### Minor Changes

- 19e041c: feat(vue): KunTab `#tab` slot for custom tab content (badges, dots)

  KunTab is now generic over the item shape and exposes a `#tab` scoped slot
  (`{ item, index, active }`) so you can render custom per-tab content — e.g.
  compose a `KunBadge` for an unread count or an "unsaved" dot — instead of being
  limited to icon + label. Extra fields on the item (a `count`, a `dirty` flag, …)
  are typed inside the slot. The sliding indicator measures the button, so
  badge-widened tabs are tracked automatically. Defaults to icon + label
  (backward-compatible).

### Patch Changes

- @kungal/ui-core@2.15.0

## 2.14.1

### Patch Changes

- 27790a5: feat(vue): KunPagination animates the active page (sliding pill + "highlight leads")

  The active page is now a single primary pill that slides between numbers (like
  KunTab's indicator) with a small elastic pop, instead of the highlight jumping.
  For mid-range pages — where the active number stays centered in the ellipsis
  window so the pill can't slide — the highlight _leads_: it first covers the
  adjacent number, then the number row scrolls (FLIP) to recenter and the pill
  rides back with it. Honors `prefers-reduced-motion`; falls back to a solid pill
  before hydration. No API change.

  - @kungal/ui-core@2.14.1

## 2.14.0

### Minor Changes

- b4b1460: feat(vue): add KunCommandPalette (⌘K command palette / spotlight)

  The generic ⌘K palette SHELL — trigger + global shortcut, teleported dialog,
  autofocus, body scroll-lock, keyboard nav (↑↓ / Home / End / Enter / Esc),
  grouped results, safe match highlighting, and full a11y (dialog + combobox +
  listbox + aria-activedescendant) — with NO search logic baked in. You compute
  `items` (flat or grouped) from the `query` it exposes via `v-model:query` (your
  own scoring / index / async fetch) and it renders + navigates them; selecting
  emits `@select`. Generic over the item shape, with `#trigger` / `#item` /
  `#empty` / `#no-result` / `#footer` slots, a `loading` state, and a configurable
  `shortcut`. The docs site's ⌘K search is now a thin consumer of it.

### Patch Changes

- @kungal/ui-core@2.14.0

## 2.13.1

### Patch Changes

- 978cf03: fix(vue): KunMessage no longer leaks toasts across SSR requests

  The toast store is module-scope, so on the server it's a single array shared by
  every SSR request and never cleared there (the dismiss timer is client-only). A
  server-side `useKunMessage()` — e.g. from a data-fetch error handler that runs
  during SSR — therefore piled up (deduped into a growing `count`), baked into
  every page's SSR HTML, and vanished on hydration (empty client store →
  hydration mismatch). Two guards, both making toasts the client-only ephemeral UI
  they are: `useKunMessage()` is a no-op on the server (the store is never mutated
  there), and `KunMessageProvider` renders nothing until mounted.

  - @kungal/ui-core@2.13.1

## 2.13.0

### Minor Changes

- 6eadb74: feat(vue): KunPopover gains a `fullWidth` prop

  The trigger was wrapped in two hardcoded `inline-block` divs, so a consumer could
  never make the anchor span its container — external classes only reached the outer
  wrapper, not the inner `triggerRef`. `<KunPopover full-width>` now switches both
  wrappers to `block w-full`, so a full-width trigger (e.g. a `fullWidth` KunButton
  or a split button) fills the width. Default `false` (inline, content-width) —
  unchanged.

### Patch Changes

- @kungal/ui-core@2.13.0

## 2.12.2

### Patch Changes

- 7a99394: fix(vue): KunDropdown / KunContextMenu item labels align left, not center

  Menu items are native `<button>`s, which default to `text-align: center`; the
  `flex-1` label span inherited that, so short labels sat centered. Both item rows
  now carry `text-left` so the label starts at the left edge (icon → label), the
  expected menu-item layout.

  - @kungal/ui-core@2.12.2

## 2.12.1

### Patch Changes

- f5c867b: fix(vue): KunMessage no longer jumps wider for a frame when dismissed

  The leaving toast went `position: absolute; width: 100%`, but the `%` resolved
  against the outer `fixed` container's padding box — 2rem wider than the in-flow
  content width — so the toast visibly widened and spilled out the right edge for a
  frame before fading. The `TransitionGroup` wrapper is now the containing block
  (`position: relative`), so `width: 100%` matches the in-flow width exactly.

- f5c867b: fix(vue): KunMessage toasts use semantic-colored border + count badge

  Each toast's outline is now its own semantic colour (`ring-{color}/50`) instead of
  a uniform neutral grey ring, and the de-dup count badge uses a matching
  `bg-{color}/10` tint instead of the neutral `bg-black/10`. Each type now reads as
  one cohesive coloured surface in both light and dark.

  - @kungal/ui-core@2.12.1

## 2.12.0

### Minor Changes

- 08e2226: feat(vue): KunAutocomplete & KunSelect support custom option rendering via `#option`

  Both components are now generic over the option shape, so you can pass options
  with extra fields (avatar, description, …) and read them — typed — in a new
  `#option` scoped slot: `<template #option="{ option, index, active, selected }">`.
  Render a leading image, two-line text, badges, anything. Without the slot the
  plain label renders exactly as before (fully backward-compatible). Select keeps
  its check indicator outside the slot, and the option row now groups rich content
  at the left with the indicator at the right.

### Patch Changes

- @kungal/ui-core@2.12.0

## 2.11.0

### Minor Changes

- 0215eec: feat(vue): KunAutocomplete gains `loading` + `debounce` for async data sources

  `:loading` shows a spinner in the dropdown (reusing `KunLoading`) instead of
  `noResultText` while a remote `@search` request is in flight — drive it from your
  fetch (true on request start, false when the options land). `:debounce` (ms)
  delays the `@search` emit so you fetch once the user pauses, not per keystroke
  (the input text still updates instantly). The two mesh: while the debounce is
  armed the spinner already shows, so the gap before the request never flashes
  "no matches" — it's continuous from keystroke to results. `:loadingText` sets the
  spinner caption (default '加载中…'). Fully backward-compatible: `debounce` defaults
  to 0 (emit every keystroke, unchanged).

### Patch Changes

- 0215eec: fix(vue): KunAutocomplete no longer reopens the panel after picking an option

  Clicking an option blurred the input, and the post-select refocus then
  re-triggered the `@focus`-to-open — so the panel visibly closed and sprang back
  open. Options now `@mousedown.prevent` (keeping focus on the field, so no
  reopen), and the input opens on `@click` too so clicking the already-focused
  field can still reopen the list. Keyboard selection was unaffected either way.

  - @kungal/ui-core@2.11.0

## 2.10.0

### Minor Changes

- a7d8e8d: feat(vue): KunTabPanel gains a `loading` state (dim + inert + aria-busy)

  `<KunTabPanel :loading>` marks a panel busy while async / lazy data resolves. It
  dims the panel to `0.5` opacity, makes it `inert` (no pointer **or** keyboard
  interaction) and sets `aria-busy` for screen readers. The dim uses a _delayed_
  fade (`transition: opacity 0.2s 0.2s linear` — the React `useDeferredValue`
  trick): a load that resolves quickly clears `loading` before the dim ever paints,
  so fast tab switches never flicker; only a genuinely slow load visibly dims. It
  snaps back to full opacity the instant content is ready, and honours
  `prefers-reduced-motion`.

  This is the stale-while-revalidate mechanism only — it dims content that is
  already there. For a true first load (nothing to dim), render a skeleton (e.g.
  `KunSkeleton`) in the slot and leave `loading` off, so the skeleton shows at full
  opacity; flip `loading` on only when revalidating existing content. See the new
  "懒加载 / 加载中" docs example.

### Patch Changes

- @kungal/ui-core@2.10.0

## 2.9.1

### Patch Changes

- f4f84d3: fix(vue): KunReaction honors `active` skin in action mode (menu-button reactions)

  The filled/coloured skin now follows the `active` model in BOTH modes, not just
  `toggle` mode. This lets an action-mode (`toggle="false"`) reaction be a
  controlled "menu button": wrap it as a `KunPopover` trigger, bind `:model-value`
  to your own state, and the click opens the picker instead of self-toggling while
  the skin still reflects your state. This is what a 收藏 button needs when it sits
  next to a 点赞 reaction — both stay peer pills (identical skin), but 收藏's click
  opens a 收藏夹 picker and its filled state = "in ≥1 list" (Bilibili / YouTube
  pattern), no split button. Fully backward-compatible: existing action-mode
  buttons (share / more …) pass no `active`, so they stay neutral exactly as before.

  - @kungal/ui-core@2.9.1

## 2.9.0

### Minor Changes

- 1e253ef: feat(vue): add KunButtonGroup (segmented actions + split buttons)

  `KunButtonGroup` joins a row/column of `KunButton`s into one attached unit —
  collapsing the touching inner corners and overlapping the 1px borders into a
  single seam. It is the building block for a GitHub-style **split button**: a
  primary `KunButton` next to a chevron `KunButton` that triggers a `KunPopover`
  holding a rich menu (e.g. a `KunCheckBoxGroup` of lists + a "create list"
  footer). The seam CSS reaches a button nested inside a `KunPopover` trigger
  wrapper, and — because the popover panel teleports to `<body>` — never touches
  the menu's own buttons. Supports `orientation="horizontal" | "vertical"`.

### Patch Changes

- @kungal/ui-core@2.9.0

## 2.8.3

### Patch Changes

- 4ec9965: fix(vue): KunModal panel is opaque by default (drop the hardcoded 85% alpha)

  The modal panel hardcoded `bg-content1/85`, forcing an 85%-opaque (see-through)
  surface that ignored `--kun-surface-opacity` and stacked on top of it — so on a
  site that already lowered that token (a background-image page) the panel went
  even more translucent than every other surface. It now uses plain `bg-content1`
  like Card / Drawer / Dropdown / Tooltip / Select, so it is fully opaque by
  default and follows `--kun-surface-opacity` (set it < 1 with `--kun-backdrop-filter`
  to opt every surface into frosted glass at once). The backdrop scrim is unchanged.

  - @kungal/ui-core@2.8.3

## 2.8.2

### Patch Changes

- 1e31d5c: fix(vue): KunTab active-tab text color now tracks the sliding indicator

  The per-tab text color transitioned over Tailwind's default 150ms while the
  sliding indicator slid over 250ms (`--kun-dur-base`), so the newly-active tab's
  text reached its final color ~100ms before the pill arrived under it. With
  `solid`/`pills` that meant the text went white over the still-uncovered light
  background and read as "invisible until the animation finished". The tab text
  transition is now pinned to the indicator's duration and easing
  (`duration-kun-base ease-kun-standard`), so color and position land in lockstep.

  - @kungal/ui-core@2.8.2

## 2.8.1

### Patch Changes

- 028d94a: fix(vue): KunTab `bordered` and `pills` now slide the active indicator

  The sliding indicator (the element that animates between tabs via `transform`)
  was only rendered for `underlined`/`solid`/`light` — `bordered` and `pills` fell
  through to `indicatorClasses` returning `null`, so their active state only did an
  in-place color fade and looked like it had no switch animation. Both variants now
  get the same measured, sliding indicator (a rounded-full solid pill for `pills`,
  a colored outline for `bordered`), with the per-tab fill/border gated to the
  pre-hydration fallback exactly like `solid`/`light` — no hydration flash, no
  layout shift. Respects `disableAnimation`.

  - @kungal/ui-core@2.8.1

## 2.8.0

### Minor Changes

- 3ebc4de: feat(vue): add KunCheckBoxGroup + pill/icon selectors on KunRadioGroup

  Adds the multi-select form field the library was missing, and rounds out the
  single-select one, so "pick a category / pick sections / pick types" selectors
  (previously hand-rolled in every downstream app) come from KunUI:

  - **New `KunCheckBoxGroup`** — WAI-ARIA checkbox-group semantics (value is a real
    `T[]` the form submits, unlike a toolbar-style toggle group). Variants
    `classic | pill | card`, a `max` cap that blocks extra picks and emits
    `invalid: 'max-reached'`, and per-option `icon` / `description`.
  - **`KunRadioGroup`** gains a `pill` variant (single-select "choice chips"), an
    optional `icon` per option, and `hideIndicator` for the `card` variant (drop
    the radio dot and signal selection with the tinted border alone — the
    icon-card look).

  Both share the selection size scale, color matrix, and focus ring with the rest
  of the library. Picking between them follows the recognized rule: single-select
  form field → RadioGroup, multi-select form field → CheckBoxGroup; a ToggleGroup
  stays for non-form UI toggles.

### Patch Changes

- @kungal/ui-core@2.8.0

## 2.7.1

### Patch Changes

- 8d36753: fix(vue): ThumbHash blur-up now reliably shows before fast/cached images load

  Both KunImage (covers) and KunContent (body images) decoded the ThumbHash through a
  lazy `import('thumbhash')`. A fast or cached CDN image could finish loading during
  that import — after which a placeholder is pointless and was skipped — so the blur
  never appeared (you'd see the reserved box but no blur). The decode is now a
  synchronous (static) import, painted in the same tick as mount/scan, so it always
  wins the race against the image load. The decoder stays externalized + tree-shaken;
  it's ~2KB.

  - @kungal/ui-core@2.7.1

## 2.7.0

### Minor Changes

- 2060622: feat(vue): KunContent — ThumbHash blur-up for body images

  Body images in KunContent are raw `<img>` from v-html (backend-rendered markdown),
  not components, so they couldn't get the cover-image blur-up. Now any
  `<img data-thumbhash="…">` in the prose automatically shows a decoded, blurred
  placeholder until it loads.

  The decoded ThumbHash is painted as the image's OWN `background` (visible behind the
  not-yet-loaded content, cleared once it paints over) — zero DOM restructuring, so it
  coexists with the existing lightbox and spoiler passes and never disturbs prose
  layout. The blur shows when the `<img>` reserves space (width/height attributes),
  which the same backend metadata supplies — together they also remove the load-time
  layout shift (CLS).

  Also exported as `useContentBlurUp(containerRef)` for apps building their own prose
  renderer. Client-only; the ~2KB decoder is lazy-imported.

### Patch Changes

- @kungal/ui-core@2.7.0

## 2.6.0

### Minor Changes

- 76307df: feat(vue): KunImage — ThumbHash blur-up placeholder

  KunImage gains a `thumbhash` prop: pass the base64 ThumbHash a backend ships
  alongside image metadata, and KunImage shows a decoded, blurred "blur-up"
  placeholder until the image loads, then cross-fades to it — much closer to the
  final frame than a plain skeleton, with no extra network request.

  - Decoded on the client (canvas) to a tiny data-URL image, upscaled by `bg-cover`;
    SSR-safe — falls back to the pulse skeleton until decoded, or if the hash is
    invalid.
  - The ~2KB `thumbhash` decoder is loaded via a dynamic import, so it only ships for
    images that actually use the prop — zero cost otherwise.

### Patch Changes

- @kungal/ui-core@2.6.0

## 2.5.0

### Minor Changes

- 10d4087: feat(vue): KunScrollShadow — wheel-to-scroll, drag-to-scroll, and a scrollbar toggle

  A horizontal `KunScrollShadow` couldn't be scrolled by mouse users (the wheel
  scrolls the page, not the strip). Three opt-in props fix that, all reusable:

  - `wheel` — when `axis="horizontal"`, a vertical mouse wheel scrolls the content
    sideways (horizontal trackpad swipes too). `true` releases at the edges so the
    page keeps scrolling (no scroll-trap); `'contain'` keeps the wheel on the strip
    at the edges so the page doesn't move — only while the strip is actually
    scrollable, so it can never freeze the page.
  - `draggable` — click-and-drag with a mouse/pen to scroll, like grabbing a strip.
    A drag past a small threshold suppresses the trailing click so cards inside
    still work on a normal click; touch is left to native scrolling.
  - `scrollbar` — `'hide'` (default, unchanged), `'thin'` for a slim, theme-coloured
    CSS scrollbar (a dependency-free alternative to an overlay-scrollbar library), or
    `'auto'` for the platform default.

  Performance: the wheel/drag handlers do O(1) work per event and read no layout in
  the hot path — scroll bounds come from the ResizeObserver-backed sizes, and the
  non-passive wheel listener is bound only when `wheel` is on. No API breakage;
  defaults preserve current behaviour.

### Patch Changes

- @kungal/ui-core@2.5.0

## 2.4.0

### Minor Changes

- 93befa5: feat(vue): add KunShatter — break any content into glass shards that fly apart

  A new animation component that shatters its slotted content (an image, a card, anything)
  into Voronoi glass shards which burst outward from an impact point, arc under gravity,
  spin, and fade.

  Performance-first and dependency-free:

  - The fly-apart is **compositor-only** — every shard animates only `transform` + `opacity`
    (the two properties that run on the compositor thread, never re-running layout or paint),
    so it holds 60fps regardless of piece count. Verified: 0 dropped frames even at the
    160-piece cap.
  - `clip-path` carves each shard's glass edge but is set once and **never animated** (animating
    clip-path is not compositor-accelerated yet).
  - Each shard is sized to its own bounding box with `overflow:hidden` + paint containment, so
    N shards tile to **≈1× the element's area** instead of N× full-size GPU layers — the one-time
    build stays a few milliseconds even at the cap.
  - Voronoi shard geometry is computed in-component (rectangle clipped against seed-point
    perpendicular bisectors); **no runtime dependency**.

  Usage: wrap content in `<KunShatter>` and trigger via `trigger="click"`, `v-model:shattered`,
  or the exposed `shatter()` / `restore()` methods. Tunable with `pieces`, `origin`, `spread`,
  `gravity`, `rotation`, `fade`, `duration`, `easing`, `seed`, `autoRestore`, and `keepSpace`.
  Honours `prefers-reduced-motion` (instant hide, no shards) and is SSR-safe.

### Patch Changes

- @kungal/ui-core@2.4.0

## 2.3.1

### Patch Changes

- cf30b0c: fix(vue): KunCarousel — structurally eliminate the "runaway auto-advance" flicker

  The seamless loop drives itself by writing `scrollLeft`; some browsers then nudge
  `scrollLeft` again after the reorder/reflow, which the re-home logic read back as a
  user scroll → re-home → nudge → a per-frame feedback loop (slides stacking and
  flickering, Chrome/Edge). 2.0.1's `overflow-anchor: none` only closed one drift
  source (Chromium scroll-anchoring); other sources (snap re-alignment after the
  `order` reflow) could still drive it.

  Three layers of defense so it can't recur regardless of the browser:

  - `overflow-anchor: none` is now applied as an **inline style** instead of a
    Tailwind utility — a correctness fix must not depend on a headless consumer's
    Tailwind regenerating an arbitrary class; an inline style always wins and is
    never purged.
  - A **re-entrancy lock**: the carousel's own programmatic `scrollLeft` writes can
    no longer trigger a re-home, which breaks the whole class of write→event→re-home
    loops — not just scroll-anchoring.
  - A **circuit breaker** plus an autoplay **self-heal**: if reorders ever spike it
    drops to a plain non-looping slider, and autoplay re-homes before advancing so a
    stray drift can never leave the carousel parked at a physical edge.

  No API change.

  - @kungal/ui-core@2.3.1

## 2.3.0

### Minor Changes

- 349b46d: feat(vue): overlays avoid viewport collisions by default + cap size on small screens

  Aligns the floating overlays with Floating UI / Radix defaults so they never
  overflow the screen at an edge or on a short viewport:

  - **KunPopover** now flips, shifts AND caps its size by default (`autoPosition`
    defaults to **`true`** — it was `false`, so a popover near an edge used to
    overflow). Set `auto-position="false"` to honour `position` verbatim. (Panels
    with `show-arrow` skip the size-cap so the caret isn't clipped.)
  - **KunDropdown** and **KunDatePicker** now cap their height to the available
    space and scroll, instead of overflowing off-screen on a short viewport.
  - New `maxSize` option on the internal `useKunFloating` (size() middleware:
    max-height/width + scroll) — one implementation reused across overlays. Select /
    Autocomplete already did this.

### Patch Changes

- @kungal/ui-core@2.3.0

## 2.2.0

### Minor Changes

- 8ce8049: feat(vue): KunPopover `opaque` prop — keep a menu solid on a frosted site

  Sites with a background image often lower `--kun-surface-opacity` to frost every
  surface — which also makes popover/hover-menu panels translucent and hard to read.
  `opaque` forces a solid `content1` background (from its raw channels, ignoring the
  surface-opacity alpha; still light/dark adaptive). Note this is the only reliable
  way: setting `--kun-surface-opacity:1` on the panel does NOT work, because the
  themed `--color-content1` is resolved at `:root`, not on the element.

### Patch Changes

- @kungal/ui-core@2.2.0

## 2.1.1

### Patch Changes

- c3f4c91: fix(vue): KunPopover restores focus to the trigger on every close

  Hardens focus handling found while stress-testing hover menus: if focus was
  inside the panel when it closed via a path that doesn't restore it itself —
  e.g. a hover `group` sibling stealing the open menu — focus is now pulled back to
  the trigger instead of being orphaned on the detached panel node. Covers all
  close paths (group steal, click-outside, programmatic).

  - @kungal/ui-core@2.1.1

## 2.1.0

### Minor Changes

- d566c45: feat(vue): KunPopover `trigger="hover"` + `useKunPointerMenu` — navigation hover menus done right

  Adds first-class hover menus without the usual traps, via a reusable composable
  `useKunPointerMenu` (also exported):

  - **Coordinate safe-triangle** — on leaving the trigger you can travel to the
    panel without it closing. Computed from `clientX/Y` + `getBoundingClientRect()`,
    so it works even though panels are `Teleport`ed to `<body>` (DOM-containment
    safe-polygons break across portals; coordinates don't).
  - **`openDelay` / `closeDelay`** and a shared **`group`** so a row of menus
    switches instantly between siblings and keeps only one open (menu-bar feel).
  - **No focus steal on hover** (unlike the click open), and **touch falls back to
    click** (`pointerType` gate) so the first tap doesn't follow a link — the
    classic a11y trap. Click / keyboard / Esc / click-outside all still work.

  `KunPopover` gains `trigger` ('click' default | 'hover'), `openDelay`,
  `closeDelay`, `group`. `KunDropdown` (role=menu) stays click-only by design.

### Patch Changes

- @kungal/ui-core@2.1.0

## 2.0.1

### Patch Changes

- 373c616: fix(vue): KunCarousel runaway auto-advance / "wild flicker" on Chromium

  The seamless loop is a scroll-jacked container — it programmatically reorders
  slides (CSS `order`) and resets `scrollLeft` to re-home. Chromium's default
  **scroll anchoring** reacts to that reorder/reflow by nudging `scrollLeft` to keep
  an anchor element in view; the re-home logic then misreads the nudge as "the user
  moved to the next slide", advances, reorders again, and loops — so the carousel
  races through slides far faster than the autoplay interval (looks like everything
  flickering/stacking; reported on Chrome + Edge, desktop). The track now sets
  `overflow-anchor: none`, handing scroll control entirely to the component. No API
  or behaviour change otherwise.

  - @kungal/ui-core@2.0.1

## 2.0.0

### Major Changes

- c0e69ae: Remove the `ghost` variant.

  `ghost` was visually indistinguishable from `bordered`: at rest both are just
  `border + bg-transparent + colored text`. `ghost` only added a faint `hover` fill,
  so the two looked identical until hovered. It has been dropped from `KunUIVariant`,
  which affects every variant consumer — `KunButton`, `KunChip`, `KunDropdown` and
  `KunInfo`.

  **Migration:** replace `variant="ghost"` with `variant="bordered"` (the outline
  look it overlapped). For a softer fill instead, `variant="flat"` or `variant="light"`.

  (This mirrors the earlier removal of the `faded` variant for the same reason; the
  remaining set — solid / bordered / light / flat / shadow — has no visual overlap.)

### Patch Changes

- Updated dependencies [c0e69ae]
  - @kungal/ui-core@2.0.0

## 1.14.2

### Patch Changes

- @kungal/ui-core@1.14.2

## 1.14.1

### Patch Changes

- 6d0bce9: fix(vue): DatePicker / Autocomplete focus-on-open no longer risks scrolling the page

  Hardens the two remaining popup components that still used a bare `.focus()`:
  DatePicker (focus the root on open) and Autocomplete (refocus the input after
  select / clear) now pass `{ preventScroll: true }`. The menu components already
  did this; this brings the last two in line so a portaled-panel open can never
  jump the page to the top. (The public `Autocomplete.focus()` method keeps the
  default so the caller controls scroll intent.)

  - @kungal/ui-core@1.14.1

## 1.14.0

### Minor Changes

- cf7f212: feat(vue): KunReaction `toggle` (action mode) + default-slot visible label

  Two additive, backward-compatible hooks so a whole actions row can be one
  component, and so the text is part of the click target:

  - **`toggle` prop** (default `true`). `false` = a one-shot ACTION (share / 更多 …)
    in the same compact skin: no pressed state, no burst, just a tactile pop —
    handle it with a native `@click`. A reactions row no longer needs to mix in a
    heavier icon button.
  - **Default slot** = a visible label rendered INSIDE the button, so clicking the
    TEXT (not just the icon) toggles too — the clean fix for "点 收藏游戏 文字也该收藏".
    It inherits the active colour; when present it becomes the accessible name (the
    `label` prop is the aria fallback only when there's no visible label). Omit it to
    keep the compact icon-(+count) reaction.

### Patch Changes

- @kungal/ui-core@1.14.0

## 1.13.0

### Minor Changes

- 9cd2af8: feat: single source of truth for component registration + `KunUIResolver`

  Kills the class of bug where a newly-added component is registered for plain Vue
  but forgotten elsewhere (the recent `Failed to resolve component: KunReaction`).

  - **One source** — `KUN_COMPONENT_NAMES` (exported from `@kungal/ui-vue`). The
    plain-Vue plugin types its registry as `Record<KunComponentName, …>`, so a
    missing/extra entry is a **compile error**, not a silent runtime failure. The
    Nuxt layer's auto-import list and the docs meta now derive from this list
    instead of hand-maintaining their own copies — they can no longer drift.
  - **`KunUIResolver`** (new, from `@kungal/ui-vue`) for `unplugin-vue-components`,
    matching Element Plus / PrimeVue: Vite apps get on-demand, tree-shaken
    auto-import of every KunUI component with zero registration and zero list —
    new components work automatically.

    ```ts
    import Components from "unplugin-vue-components/vite";
    import { KunUIResolver } from "@kungal/ui-vue";
    // plugins: [Components({ resolvers: [KunUIResolver()] })]
    ```

  No change to existing usage (`app.use(KunUI)`, the Nuxt layer auto-import).

### Patch Changes

- @kungal/ui-core@1.13.0

## 1.12.1

### Patch Changes

- @kungal/ui-core@1.12.1

## 1.12.0

### Minor Changes

- 886e58f: feat(vue): KunReaction — `#icon` slot + arbitrary `color`

  Two additive, backward-compatible hooks for fully custom reactions (e.g. a "推"):

  - **`#icon` slot** (scoped `{ active }`) replaces the whole glyph — an emoji,
    image or custom SVG, and it can differ by active state. Slot content still gets
    the pop + burst animations.
  - **`color`** now also accepts any CSS colour string (e.g. a brand `#ff6a00`), not
    just a palette key. The whole effect runs through `currentColor`, so the icon
    fill, the pop and the burst (ring + sparks) all follow it with no extra wiring.

  Existing `icon` / palette-`color` usage is unchanged.

### Patch Changes

- @kungal/ui-core@1.12.0

## 1.11.0

### Minor Changes

- 160667d: feat(vue): KunReaction — a compact like/reaction control with count

  A purpose-built reaction control so a like + count doesn't bloat into a wide
  padded text button. It's a tight pill (icon + optional count), a proper toggle
  (`aria-pressed`, accessible name includes the count), and it animates on click —
  all pure CSS/Vue, no external library:

  - icon fills + colours when active;
  - a bouncy pop;
  - a one-shot burst (expanding ring + radiating sparks) when liking;
  - the count rolls in the direction it changed.

  `v-model` is the active state; `v-model:count` the count (auto ±1 on click, the
  parent can override for server sync). Props: `icon` (default a heart), `color`
  (default danger), `size`, `disabled`, `disableAnimation`, `label`. All animation
  is off under `prefers-reduced-motion`.

### Patch Changes

- @kungal/ui-core@1.11.0

## 1.10.1

### Patch Changes

- 56bd509: fix(vue): vertical underlined Tab indicator jumping on hydration (SSR)

  The pre-hydration fallback bar (drawn before the JS-measured indicator mounts) was
  hardcoded to the BOTTOM edge, so a vertical `underlined` tab showed its indicator
  under the active tab on the server and then jumped to the LEFT once the measured
  indicator took over. The fallback now follows orientation — a LEFT inset bar for
  vertical, BOTTOM for horizontal — so the SSR axis matches the final one and there's
  no jump.

  - @kungal/ui-core@1.10.1

## 1.10.0

### Minor Changes

- ae0c566: feat(vue): KunCarousel seamless infinite loop (`loop`, default on)

  Autoplay used to smooth-scroll all the way back to the first slide at the end — a
  jarring reverse sweep. KunCarousel now loops seamlessly by **repositioning** slides
  (a CSS `order` ring), with NO cloned DOM: the slide physically to the right of the
  last is always the first, and after each scroll settles the position is re-homed in
  the same frame (only off-screen slides shuffle, so the reset is invisible). Autoplay
  glides forward past the end into the start; the arrows wrap both ways too.

  - New `loop` prop, **default `true`** (auto-disabled when there are too few slides to
    loop without glitches; pass `loop="false"` for the old bounded behaviour).
  - Reposition, not cloning → no duplicate nodes for screen readers to read twice.
  - Keeps the native scroll-snap base (touch swipe + momentum + SSR).

  Note: default-on, so existing carousels now loop — autoplay no longer snaps back, and
  the arrows wrap around instead of disabling at the edges.

### Patch Changes

- @kungal/ui-core@1.10.0

## 1.9.5

### Patch Changes

- 770b77b: fix(vue): DatePicker trigger — gap + truncation between text and calendar icon

  The trigger only had `justify-between` (no gap), so in a narrow field the
  placeholder/value text butted right against the calendar icon with no spacing
  (and looked vertically off). Adopted the Select trigger's pattern: `gap-2` on the
  button, `min-w-0 flex-1 truncate` on the text, and `shrink-0` on the icon group —
  so there's always an 8px gap, the text truncates gracefully, and the icon stays
  put. (Audited Select, Autocomplete and the input family — they already do this;
  DatePicker was the only one missing it.)

  - @kungal/ui-core@1.9.5

## 1.9.4

### Patch Changes

- 92d0ff4: fix: DatePicker month/year nav closing on mobile; Enter key hijacked to "Next"

  - **DatePicker**: the calendar panel is teleported to `<body>`, so its month/year
    nav buttons were treated as outside-clicks and closed the picker (felt on mobile,
    where you must tap the nav). Added the same `dropdownRef.contains` guard that
    Select/Autocomplete already use; outside clicks still close it.
  - **Mobile "Next" key**: on a page with several fields the virtual keyboard shows a
    "Next" action that jumps to the next field instead of firing Enter — breaking
    inputs whose Enter does an in-component action. Declared `enterkeyhint` on those:
    TagInput (`enter`, add tag), Autocomplete & searchable Select (`done`, pick the
    active option), Pagination jump field (`go`). Plain Input/Textarea/NumberInput/
    PinInput are unchanged (field-to-field "Next" is correct there).
  - @kungal/ui-core@1.9.4

## 1.9.3

### Patch Changes

- 0b42fd3: perf: stop shipping backdrop-filter on every surface (mobile scroll jank)

  KunCard shipped `backdrop-filter: blur(var(--kun-background-blur))` on EVERY card —
  and the default blur was `0px` over an opaque surface, so it did nothing visually
  while still promoting each card to a compositing layer and running the backdrop
  pipeline. `backdrop-filter: blur()` is the #1 cause of janky scrolling on mobile
  (a 120Hz phone can drop to ~30–60Hz). With many cards per page the layers piled up.

  - KunCard / KunModal now emit `backdrop-filter` only via the new opt-in
    `kun-backdrop` utility, which is `none` by default (free — no layer, no blur pass).
  - New token `--kun-backdrop-filter` (default `none`) **replaces `--kun-background-blur`**.
    A glass site opts in for every raised surface at once:
    `:root { --kun-surface-opacity: 0.7; --kun-backdrop-filter: blur(12px); }`

  BREAKING (glass only): if you set `--kun-background-blur: 12px`, switch to
  `--kun-backdrop-filter: blur(12px)`. Sites that never enabled glass are unaffected
  (and get smoother scrolling for free).

  - @kungal/ui-core@1.9.3

## 1.9.2

### Patch Changes

- b673935: fix(tokens,vue): softer neutral hairline + bordered cards by default

  - KunCard shows a faint hairline border by default again (it was borderless during
    the filled-surface work) — with the lighter page and softer shadows, a hairline
    delineates the card better than shadow alone.
  - The shared neutral border token (`--color-kun-border` / the `border-kun` utility)
    drops from `default-200` to `default-100` — a lighter hairline that delineates a
    surface without framing it. Every consumer softens at once: inputs, textarea,
    select & other controls, accordion, tabs, dividers, drawer rules, etc. Error
    borders (danger) and focus rings are unaffected.
  - @kungal/ui-core@1.9.2

## 1.9.1

### Patch Changes

- 7a2c64d: fix(vue,tokens): bordered inputs, softer shadows, lighter page background

  - Form controls (Input, Textarea, Select, NumberInput, Autocomplete, DatePicker,
    TagInput flat, PinInput, Pagination jump field, Select's inline search) get a
    card-like neutral border back on top of the filled surface — the borderless
    fill was too hard to spot on a card. Error state recolours the border to danger
    instead of a persistent ring. (= the shadcn "border + fill + subtle shadow" input.)
  - Elevation scale softened ~30% across all three tiers (sm/md/lg) — lighter, tighter
    shadows on cards, inputs, dropdowns, modals.
  - Light page background nudged brighter (#f2f2f5 → #f4f4f7). Dark unchanged.
  - @kungal/ui-core@1.9.1

## 1.9.0

### Minor Changes

- 29a6a07: feat(vue): KunCard `padding` prop + roomier default; bump KunInfo padding

  KunCard's inner padding was `p-3` (12px) — tighter than the modern norm (shadcn /
  Ant use 24px, MUI 16px) and tighter than KunModal's own 24px, which made
  card-heavy UIs feel cramped.

  - New `padding` prop on KunCard: `none` | `sm` (12px) | `md` (20px) | `lg` (24px),
    **default `lg`**. Inner section `gap` also grows 12px → 16px. Pass `sm` for the
    old compact density, `none` for a full-bleed card (e.g. just a cover image).
  - KunInfo padding 12px → 16px to match.

  Visual change: cards/info are roomier by default. Set `padding="sm"` to keep the
  previous density.

### Patch Changes

- @kungal/ui-core@1.9.0

## 1.8.3

### Patch Changes

- @kungal/ui-core@1.8.3

## 1.8.2

### Patch Changes

- 117063e: fix(tokens,vue): give surfaces breathing room + refine KunCard hover

  - The light page background is a touch deeper (`#f5f5f7` → `#eeeef1`) so white
    cards/surfaces pop more (≈17 vs ≈10 units) and there's room for interaction
    states. Dark mode is unchanged (it already had ample headroom).
  - KunCard hover feedback now applies only to interactive cards (`href` /
    `clickable`) or an explicit `isHoverable`; a plain static card no longer reacts.
  - Hover is a faint `foreground` state layer (≈3%, via `::after`) — darkens
    slightly in light, lightens in dark — and stays clearly brighter than the page
    (no surface-colour swap, no shadow change).
  - KunNumberInput stepper buttons use `hover:bg-foreground/8` (a normal control
    hover) instead of the absolute `bg-default-100`.
  - @kungal/ui-core@1.8.2

## 1.8.1

### Patch Changes

- @kungal/ui-core@1.8.1

## 1.8.0

### Minor Changes

- 3e821c4: feat(tokens,vue): surface-elevation system — cards & inputs pop by fill+shadow, not borders

  Move from a border-defined look to an elevation scale. The page background is now
  a soft neutral (light `#f5f5f7`, dark near-black `#0a0a0a`) instead of pure
  white/black, so raised surfaces read as raised:

  - **Card** is a raised surface — `bg-content1` (`#fff` / `#18181b`) + `shadow-kun-sm`;
    border is now OFF by default (`bordered` is opt-in). It no longer shares the
    page background.
  - **Inputs are borderless and share the card surface**: Input, Textarea, Select,
    NumberInput, TagInput, PinInput, Autocomplete, DatePicker trigger and the
    Pagination field use `bg-content1` + `shadow-kun-sm` (same fill as a card, lifted
    by a small shadow). The error state is a danger **ring**, not a border.
  - **Floating panels lose their border** and rely on shadow + the `content1`
    surface: Dropdown, Select/Autocomplete lists, ContextMenu, Popover, Tooltip,
    DatePicker calendar, Modal, Drawer.
  - **Placeholder** now uses a theme-adaptive `::placeholder` colour (the browser
    default grey didn't follow light/dark).

  Visual change only; component APIs are unchanged except `KunCard`'s `bordered`
  default (true→false) and `KunTagInput`'s `variant` default (bordered→flat).

### Patch Changes

- @kungal/ui-core@1.8.0

## 1.7.0

### Minor Changes

- 82de3b5: feat(tokens): regenerate the semantic palette in OKLCH with contrast-guaranteed on-colors

  The whole semantic color system is now **generated** (scripts/gen-tokens.mjs,
  OKLCH via culori) instead of hand-authored HSL. Each hue is defined once by its
  OKLCH hue + a vivid `solidL`; every shade is laid on a perceptual lightness ramp
  (so `-500` means the same perceived lightness for every color), and each color
  ships a paired **`--color-{c}-foreground`** on-color DERIVED by measured WCAG
  contrast. The generator asserts AA on every solid (fill, text) pair in BOTH light
  and dark and fails the build on any regression — illegible solids can't ship
  again. Adds the previously-missing `-950` shade.

  What changes visually: solids keep HeroUI-style vivid fills (bright amber warning,
  bright green success — no more muddy darkened `-600` fills), with white text on
  the medium hues (primary/danger/default) and a refined dark tint on the bright
  ones (secondary/success/warning/info). Solids are now mode-independent, so the
  per-variant `dark:bg-{c}-{n}` pins are gone. **This is a visual change** to every
  colored surface; the component API (color/variant names) is unchanged.

  `@kungal/ui-core`: `kunSolidClasses` / `kunSolidFgClasses` / `kunSolidBgClasses`
  and the Button solid/shadow rows now use `bg-{c} text-{c}-foreground`. CheckBox,
  DatePicker, Switch, Carousel drop their hardcoded white/black + dark pins.

### Patch Changes

- Updated dependencies [82de3b5]
  - @kungal/ui-core@1.7.0

## 1.6.3

### Patch Changes

- 0019f45: fix(vue): icon-only buttons now match the height of same-size text buttons

  `isIconOnly` previously only swapped the padding (`p-2.5` etc.), so an icon-only
  button collapsed to the icon's `1em` height instead of the text line-height —
  leaving it ~8px shorter than a text button of the same `size` and breaking
  alignment in a toolbar row. Icon-only buttons are now a fixed square whose side
  equals the same-size text-button height (the new `kunControlSquareClasses`),
  matching how shadcn/HeroUI/Chakra/Ant size their icon buttons. The icon stays at
  its natural `1em`, centered.

  Also pins `KunPagination`'s prev/next arrows to `size="sm"` so they line up with
  the (already `sm`) numbered page buttons — without it the now-correct default
  `md` icon button would render 4px taller than the numbers.

  - @kungal/ui-core@1.6.3

## 1.6.2

### Patch Changes

- 05f2bee: chore: ship CHANGELOG.md in the published packages

  `CHANGELOG.md` is now included in each package's npm tarball (added to `files`),
  so downstream can read the per-version changes straight from the npm package
  page — not only from the GitHub repo. (Releases also now appear on GitHub
  Releases and the docs site's auto-generated /changelog page.)

- Updated dependencies [05f2bee]
  - @kungal/ui-core@1.6.2

## 1.6.1

### Patch Changes

- 498a9c1: fix(vue): Accordion duplicate ids + Carousel dot indicators

  Two issues found reviewing the 1.6.0 components:

  - **KunAccordion**: header/panel ARIA ids were derived from the item `value`, so
    two accordions reusing the same values (e.g. `a`/`b`) emitted duplicate ids —
    invalid HTML and a broken `aria-controls` target. Ids are now generated with
    Vue's SSR-stable `useId()`, so they're globally unique regardless of `value`.
    (`name` stays as an optional readable prefix.)
  - **KunCarousel**: with `slidesPerView > 1` the dots rendered one-per-slide, but
    the last `slidesPerView − 1` of them could never become active. Dots now map to
    reachable scroll positions (`maxIndex + 1`), so every dot works. The dots also
    switched from an incorrect `role="tab"` (with no tabpanels) to plain buttons
    with `aria-current`, and an internal computed no longer shadows the
    `showArrows` prop.
  - @kungal/ui-core@1.6.1

## 1.6.0

### Minor Changes

- 5d9ced9: feat(vue): five new components — Accordion, Carousel, Skeleton, Steps, Timeline

  Adds the components the kungal apps were repeatedly hand-rolling on top of KunUI.
  All are SSR-safe and accessible, and reuse the shared design tokens / contrast
  helpers.

  - **KunAccordion + KunAccordionItem** — collapsible sections. Single-open by
    default or `multiple`; controlled via `v-model` (string / string[]) or
    uncontrolled from `defaultValue`. `light` / `bordered` / `splitted` variants.
    The reveal uses the CSS grid `0fr → 1fr` trick — animates real height with no
    JS measurement and renders collapsed in SSR HTML (no hydration flash). Proper
    `aria-expanded` / `aria-controls`, and the closed panel is `inert`.
  - **KunCarousel + KunCarouselItem** — horizontal slider on native CSS
    scroll-snap, so touch swipe + momentum work with zero JS and it renders
    server-side. Prev/next arrows, dot indicators (read from scroll position) and
    optional `autoplay` are progressive enhancements; autoplay pauses on
    hover/focus and is off under reduced-motion. `slidesPerView` for thumbnail
    strips.
  - **KunSkeleton** — content loading placeholder (`text` / `rect` / `circle`),
    `loaded` swaps in the real content via the default slot, pulse respects
    reduced-motion.
  - **KunSteps** — multi-step indicator (`items` + `current`), horizontal /
    vertical, done / active / pending states, contrast-correct filled markers.
  - **KunTimeline + KunTimelineItem** — vertical timeline with coloured dots or
    icon medallions; the connecting line is pure CSS.

### Patch Changes

- @kungal/ui-core@1.6.0

## 1.5.0

### Patch Changes

- 13005ea: fix(vue): legible foreground on solid/filled color variants (esp. dark mode)

  Solid fills painted white text on `bg-{color}`, which has two problems verified
  by contrast measurement:

  1. The dark color scale is inverted, so a plain `bg-{color}` renders **pale** in
     dark mode — white text dropped to ~1.0–2.5:1 (the `solid` Info `info` callout
     was essentially invisible, white on near-white).
  2. The light hues (secondary / success / warning / info) are light in **both**
     modes, so white text fails WCAG everywhere (~2:1), not just in dark mode.

  New single source of truth in `@kungal/ui-core` — `kunSolidClasses`,
  `kunSolidBgClasses`, `kunSolidFgClasses` — pairs each fill with a `dark:bg-*`
  pin (stays saturated in dark mode) and a contrast-correct foreground: the dark
  hues (default / primary / danger) keep white, the light hues take dark text.
  Every solid foreground now clears WCAG AA in both modes (≈4.1–10.3:1).

  Applied to: Button / Chip (shared variant matrix), Info (`solid` / `shadow` — the
  reported bug; its title no longer overrides the box foreground), Badge, Progress
  (on-bar label), Tab (`solid` / `pills`), DatePicker (selected day), CheckBox
  (checked fill + check/dash mark), Switch (on-track).

  Visible change: `secondary` / `success` / `warning` / `info` solid components now
  use dark text instead of (illegible) white.

- Updated dependencies [13005ea]
  - @kungal/ui-core@1.5.0

## 1.4.2

### Patch Changes

- 6d70e87: fix(vue): keep `bordered` variants the same size as the others (Info, TagInput)

  A `bordered` variant adds a real border, which enlarges the element unless the
  other variants reserve the same width with a transparent border. Button / Chip
  (via the shared variant matrix) and Tab already did this; Info and TagInput did
  not, so their `bordered` variant was ~2–3px larger than `solid` / `light` /
  `flat`.

  - **Info**: every variant now carries the same `1.5px` border (transparent for
    the non-bordered ones), so switching variants no longer changes the box size.
  - **TagInput**: the wrapper always reserves a `1px` transparent border; `flat`
    and `bordered` are now identical in size, and the error border is now visible
    on the `flat` variant too (it previously had no border width to colour).

  No visual change to the non-bordered variants beyond the size becoming
  consistent — the reserved border is transparent.

  - @kungal/ui-core@1.4.2

## 1.4.1

### Patch Changes

- 0752bc1: fix(vue): SSR-safe active highlight for KunTab

  The Tab active indicator was measured on the client (`offsetLeft`/`offsetWidth`)
  and so was absent from server-rendered HTML — on first paint (and the whole
  pre-hydration window) the selected tab showed only a text-color change, with the
  underline/pill missing. For the `solid` variant the active tab was effectively
  invisible (white text on no background) until hydration.

  The selected tab now carries a CSS-only active highlight that renders in SSR
  (inline inset box-shadow for `underlined`; background tint for `solid` / `light`);
  the JS-measured sliding indicator takes over after the client mounts, with no
  hydration mismatch. The indicator is also re-measured on mount and via a
  `ResizeObserver`, so web-font swaps and container resizes no longer leave it
  stale. `pills` / `bordered` were already SSR-safe and are unchanged.

  - @kungal/ui-core@1.4.1

## 1.4.0

### Minor Changes

- cf9196c: **KunContent: opt-in editorial prose typography + first-class code-copy & compact density.**

  - **New opt-in stylesheet `@kungal/ui-vue/prose.css`** — a token-driven editorial type system for any `.kun-prose` container (comfortable measure, modular heading scale, generous CJK-friendly leading, refined lists/blockquote/code/table/links, auto light/dark). It is a _separate import on purpose_: KunContent's `style.css` still ships only behaviour, so downstreams that already own their own `.kun-prose` typography are unaffected — they simply don't import it.
  - **Code-block copy button is now built in.** KunContent auto-injects a self-styled (token-aware, dark-mode-aware) copy button into each code block, with click-to-copy + instant icon feedback. Idempotent: a block that already carries a `.copy` button (e.g. one emitted by a Markdown pipeline) is left untouched, so it never doubles up — downstreams can drop their own copy implementations.
  - **New `compact` prop** on KunContent (adds `.kun-prose-compact`) for tighter comment/reply streams — smaller base size, leading and spacing, full-width instead of the 40rem measure. Visual effect requires importing `@kungal/ui-vue/prose.css`.

  Syntax highlighting remains a content-pipeline concern (not bundled); the prose styles theme plain code blocks neutrally and compose with pre-highlighted markup.

### Patch Changes

- @kungal/ui-core@1.4.0

## 1.3.0

### Minor Changes

- 27e40d4: **Content spoilers**: the particle mask now follows the real text shape. Multi-line spoilers are masked **line-by-line**, and space-separated text is masked **word-by-word** (gaps at spaces and ragged line ends stay clear) instead of one solid block — the cover lines up with how the text actually flows. CJK / no-space text degrades naturally to per-line masking.

  Word/line rectangles are measured once per layout via the Range API (never per frame), and the per-frame cost stays capped (the particle budget and tint fills are independent of text length), so animation never janks regardless of size. The markup contract is unchanged (`class="kun-spoiler kun-spoiler-hidden"`).

### Patch Changes

- @kungal/ui-core@1.3.0

## 1.2.0

### Minor Changes

- 8368cfe: **Content spoilers**: reworked the click-to-reveal spoiler effect. The covered region now renders an animated dust/particle field (spawn → drift → fade → respawn) instead of a flat frosted block, and revealing dissolves the particles out as the text appears. The markup contract is unchanged (`class="kun-spoiler kun-spoiler-hidden"` in trusted HTML).

  Under the hood it's now SSR-safe by construction (the cover is pure CSS present in the server-rendered HTML — no post-mount DOM injection, no hydration flash, and the secret stays hidden with JS disabled), the particle canvas is a pure client-side enhancement driven by one shared, fps-throttled rAF loop with off-screen spoilers paused via IntersectionObserver, and spoilers are now keyboard-accessible (`role="button"`, focusable, Enter/Space to reveal, `aria-expanded`). Respects `prefers-reduced-motion`. The cover is rectangular (no rounded corners) so it lines up with the browser's text-selection highlight.

### Patch Changes

- @kungal/ui-core@1.2.0

## 1.1.1

### Patch Changes

- c6d7502: **Select / Autocomplete**: fix the page jumping to the top the first time the dropdown is opened while scrolled down. The teleported list is momentarily at `(0,0)` before floating-ui's first async measurement, so `Element.scrollIntoView()` (and a plain `focus()` on the search field) scrolled the whole window to the top. The active option now scrolls **within its own list container** only, and Select's search-field focus uses `{ preventScroll: true }`.
  - @kungal/ui-core@1.1.1

## 1.1.0

### Minor Changes

- eaf375b: **Lightbox**: clicking the dark backdrop around the image now closes the viewer, matching the convention of every modern image viewer (and complementing the existing ESC-to-close). Clicks on the image and on the controls are unaffected, and a click that is the tail of a drag / pan / swipe no longer dismisses the viewer.

### Patch Changes

- @kungal/ui-core@1.1.0

## 1.0.0

### Major Changes

- ac0bd4e: 1.0.0 — first stable release.

  The component set (57 Vue components) and the design-token system are stable and
  documented. Over the 0.14 → 0.22 line every cross-cutting surface was routed
  through a single source of truth: borders (`--color-kun-border` / `border-kun`),
  focus rings (`kunFocusRingClasses`), corner radius (`rounded-kun-*` /
  `--kun-radius-scale`), elevation (`--shadow-kun-*`), motion (`--kun-dur-*` +
  `duration-kun-*` + `ease-kun-*`), and sizing (`kunControlSize` /
  `kunSelectionSize` / `kunChipSize`).

  Also fixes a registration gap surfaced while completing the docs: `KunAutocomplete`,
  `KunNumberInput`, and `KunPinInput` (added in 0.14.0) were never added to the Nuxt
  layer's auto-import list, so Nuxt consumers hit "Failed to resolve component". They
  now auto-import like every other component (plain-Vue `app.use(KunUI)` already
  registered them). Their docs pages, prop tables, and `llms.txt` entries are added.

### Patch Changes

- Updated dependencies [ac0bd4e]
  - @kungal/ui-core@1.0.0

## 0.22.4

### Patch Changes

- 157c04f: fix(vue): single-line audit follow-ups (menu items, UserChip, Tooltip)

  After a full sweep for which components carry a single-unit label vs. flowing
  prose:

  - **`KunDropdown` / `KunContextMenu`** menu-item labels now `truncate` (single
    line + ellipsis when the menu is width-constrained) with `shrink-0` icons,
    instead of wrapping to two lines.
  - **`KunUserChip`** name and description now `truncate` (the text column gets
    `min-w-0`) — a long name ellipsizes on one line rather than wrapping past the
    avatar.
  - **`KunTooltip`** dropped its unconditional `whitespace-nowrap` for `max-w-xs`:
    short tips still sit on one line, but a long tip now wraps inside ~20rem
    instead of being forced into one screen-wide line.

  Prose components (Card / Modal / Alert / toast bodies, checkbox/radio/switch
  labels, helper & error text) intentionally keep wrapping.

  - @kungal/ui-core@0.22.4

## 0.22.3

### Patch Changes

- 0305c8d: fix(vue): keep button / chip / badge / tag labels on a single line

  A label on these atomic components is one action/marker, not flowing prose, so it
  shouldn't wrap to a second line (the modern standard — shadcn's button ships
  `whitespace-nowrap`, Material's spec keeps the label single-line). Added
  `whitespace-nowrap` to `KunButton`, `KunChip`, `KunBadge`, and the tags inside
  `KunTagInput` (KunTab already had it). `KunButton` also gets `[&_svg]:shrink-0`
  (plus `shrink-0` on its icon slots) so a long label never squishes the icons —
  the label overflows on one line instead of wrapping.

  - @kungal/ui-core@0.22.3

## 0.22.2

### Patch Changes

- Updated dependencies [957cb52]
  - @kungal/ui-core@0.22.2

## 0.22.1

### Patch Changes

- Updated dependencies [be17775]
  - @kungal/ui-core@0.22.1

## 0.22.0

### Minor Changes

- 2026df2: feat(vue): every text control's focus ring follows its `color` prop (default `default`)

  The focus-ring color was inconsistent across the form family: some controls tied
  it to their `color` prop (Input/NumberInput/CheckBox), others hardcoded a primary
  ring (Textarea/Select/Autocomplete/DatePicker/Pagination), and even among the
  first group the default differed (Input defaulted `color: 'default'` → grey ring;
  NumberInput defaulted `color: 'primary'` → blue ring). So an Input and a Textarea
  side by side focused in different colors.

  Now uniform: every text control's focus ring routes through its `color` prop, and
  they all default to **`'default'`** (a neutral grey ring) — `color="primary"` (etc.)
  themes it. `color="success"`/`"danger"`/… give that ring; an invalid control still
  overrides to a danger ring.

  - **New `color?: KunUIColor` prop** on `KunTextarea`, `KunSelect`,
    `KunAutocomplete`, `KunDatePicker` (default `'default'`).
  - **`KunNumberInput` default `color` changed `'primary'` → `'default'`** so an
    un-themed number input matches the rest (grey ring, was blue).
  - `KunPagination`'s jump input uses the neutral ring.

  Also: **`KunCard` footer no longer draws a top border** — it's just a section
  spaced by the card's own gap, matching the (already borderless) header.

### Patch Changes

- @kungal/ui-core@0.22.0

## 0.21.0

### Minor Changes

- 3e841f0: feat: align form labels / error text and unify the chip-tag size scale

  The core size system was already consistent (form controls share
  `kunControlSizeClasses`, checkbox/radio share `kunSelectionSizeClasses`). The
  drift was in the peripheral bits:

  - **Form labels** now identical everywhere: `KunTextarea` and `KunDatePicker`
    labels gained the `text-default-700` tint, and `KunDatePicker` dropped its odd
    `mb-2` for the standard `mb-1`.
  - **Error messages** now identical: `KunTextarea` switched from `text-danger-600`
    (and a `<div>`) to the standard `text-danger` `<p>`; `KunDatePicker` and
    `KunRadioGroup` dropped `mt-2` for `mt-1`.
  - **Chip / tag size**: new `kunChipSizeClasses` in `@kungal/ui-core` is the single
    source for chip/tag pills. `KunChip` and the tags inside `KunTagInput` now share
    it (and the pill `rounded-full` shape), so a tag looks identical to a standalone
    `<KunChip>` of the same size instead of being a one-off smaller rounded-rect.

  Tab keeps its intentionally-compact tab scale; Switch/Slider keep their
  dimension-specific scales.

### Patch Changes

- Updated dependencies [3e841f0]
  - @kungal/ui-core@0.21.0

## 0.20.0

### Minor Changes

- 40e8abf: feat: unified elevation scale + misc token cleanups

  **Elevation scale** — floating surfaces were assigned `shadow-md` / `shadow-lg` /
  `shadow-2xl` ad hoc, so same-kind surfaces disagreed (Select & Autocomplete
  option lists were `shadow-lg`, but Dropdown & ContextMenu menus were `shadow-2xl`;
  Modal had no shadow at all). New three-tier scale in `@kungal/ui-tokens` —
  `--shadow-kun-sm` / `-md` / `-lg`, generating `shadow-kun-sm|md|lg` utilities
  (they compose with `ring-*` via `--tw-shadow`, so a ringed toast still gets its
  elevation). Applied by tier:

  - **sm** — tooltips, slider value bubble
  - **md** — popovers, dropdowns, context menus, select/autocomplete/date lists, toasts
  - **lg** — modals (now actually elevated), drawers

  **Misc consistency cleanups:**

  - Raw Tailwind radii routed through the token scale: `KunBrand` / `KunNull`
    `rounded-2xl` → `rounded-kun-lg`; `KunLoading` `rounded-lg` → `rounded-kun-md`
    (so `--kun-radius-scale` now affects them too). The dark `KunLightbox` viewer
    chrome keeps its own radii intentionally.
  - `KunNumberInput` stepper buttons: `disabled:opacity-40` → `disabled:opacity-50`
    to match every other disabled control.

- 40e8abf: feat: route component transitions through the motion scale

  Transitions hardcoded raw `duration-150/200/300` and raw `ease-in/out/in-out`
  that didn't match the designed motion tokens (overlay enters were `200ms` but
  `--kun-dur-base` is `250ms`; some controls used symmetric `ease-in-out` while the
  rest used the asymmetric `ease-kun-*` curves). Now unified:

  - New `duration-kun-fast | base | slow | exit` utilities bound to `--kun-dur-*`
    (with literal fallbacks). Every component transition routes through them, so a
    global motion retune via the tokens actually propagates.
  - Mapped by role, preserving the asymmetric rhythm (enter decelerates, exit
    accelerates): overlay **enter → base**, **leave → exit**, hover/selection/focus
    **micro → fast**, skeleton/fade/large **→ slow**.
  - Remaining raw `ease-in-out` / `ease-out` Tailwind classes (Avatar, Input,
    Textarea, Progress) switched to `ease-kun-standard` / `ease-kun-out`; scoped-style
    easings (Content, Ripple) now read `var(--ease-kun-*)`. The looping indeterminate
    progress keyframe and the dark Lightbox viewer keep their own timing.

  Net effect: a single, consistent motion feel across every control. No API changes.

### Patch Changes

- @kungal/ui-core@0.20.0

## 0.19.1

### Patch Changes

- 3a67606: fix(vue): Card header/footer, Tab item radius, Message elevation

  - **KunCard** — the header slot no longer draws a `border-b`. The footer dropped
    its `bg-default-100` fill + double padding for a single hairline divider in the
    unified `border-kun` token (`-mt-3` pulls it flush under the content), so it
    matches the rest of the UI instead of looking like a grey block.
  - **KunTab** — `solid` / `light` / `bordered` tab items were `rounded-kun-sm`
    (6px), half the radius of every other control. Items (and their sliding
    indicator) are now `rounded-kun-md` (12px, the default control radius) and the
    list container is `rounded-kun-lg` (16px), so the items nest concentrically and
    match the overall corner radius.
  - **KunMessage** (toast) — added `shadow-lg` (and a `dark:ring-white/10` edge) so
    toasts read as elevated/floating above the page instead of sitting flat with
    only a faint hairline ring.
  - @kungal/ui-core@0.19.1

## 0.19.0

### Minor Changes

- d8e7e76: feat: KunTab `align` prop + one unified focus ring across every control

  **KunTab `align`** — new `align?: 'start' | 'center' | 'end'` (default `'center'`)
  controls how each tab's content sits inside its box. Mainly for vertical /
  full-width tabs, where the box is wider than its label.

  **Unified focus ring** — focus indication was a mess: `:focus` vs `:focus-within`
  vs `:focus-visible`, ring widths `1`/`2`/`4`, opacities `/25`/`/40`/`/50`/full,
  some controls dropped their border to fake a ring (a jarring jump), and Button /
  CheckBox had **no** focus ring at all. Everything now routes through one recipe:

  - New `kunFocusRingClasses` (direct controls) and `kunFocusRingWithinClasses`
    (composite wrappers) in `@kungal/ui-core`. One recipe: keyboard-only
    (`focus-visible`; text fields still show it on click), a flush **2px** ring in
    the control's semantic color at **/50**, no border-transparent jump.
  - Migrated Input, Textarea, Select, Autocomplete, NumberInput, DatePicker,
    PinInput, TagInput, Pagination, RadioGroup, **Button** (offset ring, added) and
    **CheckBox** (added) onto it. Composite widgets (NumberInput / TagInput) ring
    the wrapper via `focus-within` and the inner `<input>` has no ring of its own,
    so there's exactly one indicator.
  - Invalid controls turn the ring **danger** (same mechanism, swapped color).
  - **Deprecated:** `kunRingClasses` (mixed `:focus`/`:focus-within`, off-opacity).
    Use `kunFocusRingClasses` / `kunFocusRingWithinClasses`.

  No prop/API removals — purely additive plus a visual refinement of focus states.

### Patch Changes

- Updated dependencies [d8e7e76]
  - @kungal/ui-core@0.19.0

## 0.18.1

### Patch Changes

- 1016e80: fix(vue): Tab underlined track line, FadeCard not animating, Pagination layout

  - **KunTab** `variant="underlined"` no longer draws a static full-length track
    border — only the sliding active indicator remains.
  - **KunFadeCard** now actually animates. Its `<Transition>` previously wrapped an
    always-present `<div>`, so a `v-if` on the _slotted_ element (the documented
    `<KunFadeCard><Foo v-if="show"/></KunFadeCard>` usage) never triggered
    enter/leave. The `v-if` now lives on the Transition's direct child, driven by
    whether the slot has real content, so toggling collapses/expands (grid
    `0fr↔1fr`) and fades as intended.
  - **KunPagination** `justify-between` is now effective: the page block and the
    jump-to-page block sat under conflicting `mx-auto` margins (auto margins beat
    `justify-content` in flexbox), which spread them oddly. Removed, so the page
    controls sit at the start and the jump control at the end.
  - @kungal/ui-core@0.18.1

## 0.18.0

### Minor Changes

- 6fa75bb: feat(tokens,vue): unified neutral border token (`--color-kun-border` / `border-kun`)

  Every structural hairline (inputs, textareas, selects, autocomplete, date picker,
  cards, dividers, tabs, tooltips, popovers, dropdowns, context menus, drawers,
  pagination, slider tooltip, radio cards, tag input) now resolves to ONE semantic
  token instead of a scatter of `border-default-200` / `border-default/20` /
  `dark:border-default-200` + a per-component `darkBorder` toggle.

  - **New:** `--color-kun-border` (defaults to the `default-200` step, so it flips
    light↔dark automatically) and a `border-kun` utility. Retheme every border at
    once by overriding `--color-kun-border` (set it under `.kun-dark-mode` too for a
    fixed non-flipping value). The global `*` border-color (opinionated base layer)
    now points at this token as well, so a bare `border` matches `border-kun`.
  - **Fixed:** `KunDivider` (and any control that used the translucent
    `border-default/20` without a dark override) was ~half as bright as other
    hairlines in dark mode (L13% vs L26%); it now matches everything else (L26%).
  - **Consistency:** light mode is visually unchanged (the old `default/20`-over-white
    already ≈ `default-200`); dark mode now collapses to a single neutral border value
    across all components.
  - Interactive-control borders intentionally stay one step stronger (checkbox/radio
    boxes `default-300`, slider thumb) per common design-system practice — they are
    not structural hairlines.
  - **Deprecated (no-op):** the `darkBorder` prop on Input/Textarea/NumberInput/
    Select/Autocomplete/DatePicker/Card. Safe to remove from call sites; kept for
    backward compatibility. Note: an un-bordered `KunCard` that relied on
    `darkBorder` to show a dark-only border should now use `bordered`.

### Patch Changes

- @kungal/ui-core@0.18.0

## 0.17.2

### Patch Changes

- @kungal/ui-core@0.17.2

## 0.17.1

### Patch Changes

- 54f3498: 代码评审(CR)修复:针对 0.14–0.17 四批改动的真实项目缺陷。

  - **KunCopy / useKunCopy** —— `useKunCopy` 此前是 fire-and-forget(返回 `void`),`KunCopy` 的 `await` 立即 resolve,导致**剪贴板写入失败时也会错误地显示「已复制」**(还和它自己弹出的失败 toast 自相矛盾)。改为 `useKunCopy` 返回 `Promise<boolean>`(并兜底 `navigator.clipboard` 不存在的情况);`KunCopy` 仅在真正成功时才切到 ✓ 状态。
  - **KunMessageItem(toast)** —— `pauseTimer`/`resumeTimer` 改为幂等:`mouseenter` 与 `pointerdown` 会同时触发暂停,此前会对同一 `startTime` **重复扣减剩余时间**,使 toast 在用户悬停/触摸时提前消失(或进度条与实际计时不同步)。
  - **KunNumberInput** —— 修复无 `min`/`max` 且初始为空时,「−」按钮被错误禁用(`null ?? -∞ > -∞` 为 false)的问题;空值现在可正常从 0 起步进。
  - **KunImage** —— `fallbackSrc` 现在也响应「缓存命中即同步报错」路径(`status==='error'`),此前这种情况下回退图永远不会加载。
  - **KunContextMenu** —— `immediate` watcher 在 SSR 且 `visible=true` 时不再访问 `document`(加 typeof 守卫),避免 `renderToString` 崩溃。
  - **KunMessageProvider** —— toast 容器标记 `data-kun-overlay`,使其在 Modal/Drawer 打开(背景 inert)时仍可交互(关闭按钮/滑动可用)。
  - **KunPinInput** —— `length` 减小时截断内部 refs 数组,避免保留已卸载 `<input>` 的引用。
  - @kungal/ui-core@0.17.1

## 0.17.0

### Minor Changes

- 59479bc: 导航 / 展示 / 排版第四批升级:修零散 a11y/安全缺陷,补 Chip/Copy 能力。

  修正(a11y / 安全)

  - **KunScrollShadow** —— `aria-label` 此前误用了 `className`(把 CSS 类当可访问名,读屏会念出 "mt-4 flex…");新增独立 `ariaLabel` prop(默认 'scrollable content')。
  - **KunLink / KunButton** —— `target="_blank"` 现在自动补 `rel="noopener noreferrer"`(tabnabbing 防护)。
  - **KunAvatarGroup** —— "+N" 溢出现在从 `users.length` 推导(不传 `total` 也能显示);按 `user.id` 作 key;加 `role="group"` + 计数 `aria-label`。
  - **KunDivider** —— 竖向加 `aria-orientation="vertical"`;`withLabel` 标记为弃用(label 由默认插槽是否有内容决定)。
  - **KunMarkdown** —— 装饰 SVG 加 `aria-hidden`。

  升级

  - **KunChip** —— 新增 `closable`(× 触发 `close`,可移除标签)、`disabled`,以及 `start` / `end` 插槽(圆点/头像/图标)。
  - **KunCopy** —— 复制后短暂反馈:图标切到 ✓、文案切到 `copiedText`(默认 '已复制')、`aria-live` 播报,~1.5s 复位。
  - **KunImage** —— 新增 `fallbackSrc`(图裂时回退,`src` 变化时重置)。
  - **KunAvatar** —— 头像 URL 裂图时回退到确定性 sticker。
  - **KunPagination** —— 提供 `pageHref` 时,上一页/下一页也渲染为可爬 `<a>`(与数字页一致)。

  Behavior(0.x minor)

  - `KunScrollShadow` 的可访问名不再等于 `className`,改为 `ariaLabel`(默认 'scrollable content')。

### Patch Changes

- @kungal/ui-core@0.17.0

## 0.16.0

### Minor Changes

- 8cc6532: 反馈 / 状态层第三批升级:补齐 a11y(aria-live/role)、确认框可定制、Toast 体验。

  修正(a11y / 正确性)

  - **KunProgress** —— `variant="circle"` 现在带 `role="progressbar"` + `aria-valuenow/min/max`(此前圆环完全没有,读屏不可知);`indeterminate` 改为真正的不定动画(条形横扫 / 圆环旋转,此前只是静态满条);新增 `ariaLabel`。
  - **KunLoading** —— 加载态加 `role="status"` + `aria-live="polite"` + `aria-busy`,装饰图 `aria-hidden`;新增轻量 `spinner` 变体(内联小尺寸,用打包的 spinner 图标)+ `size`。
  - **KunMessage(toast)** —— error / warn 现在用 `role="alert"` + `aria-live="assertive"`(打断式),info / success 仍是 `status` / polite(此前一律 polite,错误可能被读屏忽略)。
  - **AlertProvider** —— 用 `role="alertdialog"` + `aria-label`(取自 title);确认按钮改为**强调色**(主操作)、取消按钮**中性**(此前取消是红色,与惯例相反);`danger` 类型确认按钮变红。
  - **useRipple** —— 涟漪 `key` 改用自增计数(此前 `Date.now()` 在同毫秒多次点击会 key 冲突)。

  升级

  - **useKunAlert** —— 新增 `confirmText` / `cancelText` / `type`('info'|'warning'|'danger')/ `confirmColor`(可本地化文案 + 危险确认)。
  - **KunModal** —— 新增 `role`('dialog' | 'alertdialog')。
  - **KunMessage(toast)** —— 每条 toast 加悬停显示的关闭按钮(`duration:0` 常驻 toast 也能手动关);每个位置最多并存 5 条(超出丢弃最旧);支持滑动关闭(触摸横向拖拽)。
  - **KunBadge** —— 无锚点 slot 时渲染为独立内联徽标;新增 `ariaLabel`(如 "5 条未读")。

  Behavior(0.x minor)

  - `AlertProvider` 的取消按钮不再是 danger 红色,改为中性;确认按钮改为主色/按 `type` 着色。

### Patch Changes

- @kungal/ui-core@0.16.0

## 0.15.0

### Minor Changes

- e5f8c89: 浮层 / 弹出层第二批升级:对标 Radix / HeroUI / Reka,修掉 Popover 与 ContextMenu 的 a11y 缺陷,统一浮层基建。

  修正(a11y 缺陷)

  - **KunPopover** —— 触发器不再被包裹层强加 `role="button"` + 假 `aria-label="popover-trigger"`(此前传 `<KunButton>` 会形成 button 套 button、真实可访问名被盖掉);现在是真正的对话框:打开时把焦点移入面板,关闭时归还给触发器,Esc 关闭。
  - **KunContextMenu** —— 从「一堆按钮」升级为真正的 WAI-ARIA 菜单:`role="menu"`/`menuitem`、roving tabindex、方向键 / Home / End / Enter / Esc 键盘导航、打开聚焦首项、关闭归还焦点(与 KunDropdown 一致)。
  - **KunModal / KunDrawer** —— 多个叠加时按 Esc 只关闭**栈顶**那一个(此前会一次性关掉所有)。

  升级

  - **KunModal** —— 新增 `size`(sm/md/lg/xl/full)、`scrollBehavior`(inside/outside)、`placement`(center/top)。
  - **KunModal / KunDrawer** —— 打开时给页面背景加 `inert`(比单靠 `aria-modal` 更强的隔离;辅助技术与 Tab 都无法进入背景)。
  - **KunTooltip / KunPopover** —— 新增 `showArrow` 指向触发器的小箭头。
  - **KunDropdown** —— 新增首字母 type-ahead(按字母跳到对应项)。

  内部重构(不破坏 API)

  - 新增 `useKunFloating` —— 收敛 Popover / Tooltip / Dropdown / Select / Autocomplete 的 floating-ui 配置(offset/flip/shift + transform-origin + 可选 arrow),消除重复与漂移。
  - 新增 `useKunBackgroundInert` —— 引用计数的背景 `inert` 管理器。
  - `useKunOverlayZIndex` 新增 `isTopmost`(开启顺序栈,供 Esc/背景判定栈顶)。

  Breaking(0.x minor)

  - `KunPopover` 触发器包裹层不再是 `role="button"`,也不再注入 tabindex —— 请传入**可聚焦**的触发器(如 `<KunButton>`,常规用法不受影响);非交互触发器(纯图标/文本)需自行加 `tabindex`。
  - `KunModal` 面板默认带 `max-w-md` 宽度上限(此前无上限);需要更宽的用 `size="lg|xl|full"`。

### Patch Changes

- @kungal/ui-core@0.15.0

## 0.14.0

### Minor Changes

- cd404aa: 表单 / 输入控件第一批升级:对标 HeroUI / Mantine / Ant Design / PrimeVue / Naive,补齐 API 完备性、一致性与高级控件。

  新增组件

  - **KunNumberInput** —— 数字步进输入:`min`/`max`/`step`/`precision` 钳制与四舍五入、−/+ 步进按钮(到边界自动禁用)、`ArrowUp/Down`·`PageUp/Down` 键盘、`role="spinbutton"` 无障碍、`name` 原生表单收集。
  - **KunPinInput** —— OTP / 验证码分段输入:`length`、`type`(numeric/text)、`mask`、自动前进/退格回退、粘贴自动分发、方向键、`complete` 事件、`autocomplete="one-time-code"`。
  - **KunAutocomplete** —— 组合框(combobox):文本输入 + 建议列表,客户端过滤或 `manualFilter` + `@search`(远程),`allowCustomValue`、`clearable`、键盘导航、`aria-autocomplete`。

  升级

  - **KunSelect** —— 补齐键盘可达性(P0):方向键 / Enter / Space / Esc / Home / End / 首字母 type-ahead + `aria-activedescendant`,禁用项自动跳过;新增 `searchable`(列表内过滤)、`multiple`(可移除 chips)、`clearable`、`description`、`name`(隐藏域)、选项 `disabled`。
  - **KunSlider** —— 默认 `min`/`max` 由 17–77 改为 **0–100**;修复 `reactive(props)` 拷贝导致改 prop 不更新的响应式缺陷;新增 `disabled`、`label`/`ariaLabel`、`error`/`description`、`color`、`marks`、值气泡 `showTooltip`、`showValue`、`formatValue`、`change` 事件。
  - **KunCheckBox** —— 新增 `indeterminate`(三态,用于全选)+ `error`/`description`。
  - **KunInput** —— 新增 `isClearable`、`revealPassword`(密码可见性切换)、`isInvalid` + `aria-invalid`/`aria-describedby`。
  - **KunSwitch** —— 新增 `error`/`description`。

  统一

  - 辅助文案统一为 `description`(对齐 HeroUI / React-Aria);`helperText`(Input/TagInput)与 `hint`(Textarea/FileInput/Upload)保留为 **已弃用别名**,仍可用,内部回退到 `description`。

  Breaking(0.x minor)

  - `KunSlider` 默认 `min`/`max` 改为 0–100(此前 17–77):依赖旧默认值的调用需显式传入。
  - `KunSelect` 的 v-model 类型放宽为 `T | T[] | null`(支持 `multiple` 与清除);单选用法不受运行时影响,仅 TS 类型变宽。

  新增打包图标(构建期内联,运行时零请求):`lucide:minus`、`eye`、`eye-off`、`search`。

### Patch Changes

- Updated dependencies [cd404aa]
  - @kungal/ui-core@0.14.0

## 0.13.0

### Minor Changes

- 59dc29e: Accessibility + SSR-correctness sweep across the library.

  - **SSR-stable ids (the big one).** `useKunUniqueId` deferred Vue's `useId()` to
    `onMounted`, so the server HTML rendered empty ids — every `<label for>` /
    `id` pairing was broken on the server and changed on hydration. It now calls
    `useId()` synchronously (Vue guarantees it's identical server/client), so
    KunInput / KunCheckBox / KunTextarea / etc. have correct, stable label
    associations in the SSR HTML.
  - **KunModal dialog semantics.** The panel was missing `role="dialog"` /
    `aria-modal="true"` / an accessible name — now added, plus an `ariaLabel` prop.
    (KunDrawer already had these.)
  - **Accessible names on icon-only buttons.** KunModal & KunLoli close buttons and
    KunPagination prev/next now have `aria-label` (the icon itself is `aria-hidden`,
    so these announced as just "button" before).
  - **KunPagination semantics.** Wrapped in `<nav aria-label>`; numbered pages get
    `aria-label` + `aria-current="page"` on the active page.
  - **KunSlider keyboard (WCAG 2.1.1).** The thumb now responds to Arrow keys
    (±step), PageUp/PageDown (±10×), Home (min) and End (max) — it was drag-only.
  - **KunMessage live region.** Toast containers are now `role="status"`
    `aria-live="polite"`, so screen readers announce toasts.
  - **KunTooltip keyboard/SR.** Now shows on focus (not just hover), links its text
    via `aria-describedby`, and dismisses on Escape.
  - **KunRating** stars gained `aria-label` (the `title` alone wasn't announced).
  - **KunPopover** dialog gained an `ariaLabel` prop / accessible name.

  All non-breaking. The id change improves SSR output; the new `ariaLabel` props on
  KunModal/KunPopover default to a generic name when omitted.

### Patch Changes

- @kungal/ui-core@0.13.0

## 0.12.0

### Minor Changes

- 6e5836e: Make the navigational components render real, crawlable `<a href>` links.

  Google only follows `<a href>` — it doesn't click `<div @click>` / `<button>` /
  programmatic navigation. Several KunUI components navigated via `config.navigate`
  on a non-anchor element, so those links were invisible to crawlers. They now
  render a real anchor (`config.linkComponent` → `<a>` / `NuxtLink`), keeping the
  same navigation behavior (and working without JS):

  - **KunBrand** — the home/logo link was a `<div @click>`; now a real `<a>` to `to`
    (the canonical crawl entry point).
  - **KunPagination** — new `pageHref?: (page) => string` prop. When provided, the
    numbered page controls render `<a href>` per page, so paginated content is
    crawlable. Without it, behaviour is unchanged (plain buttons).
  - **KunAvatar / KunUserChip** — a profile-linking avatar was a `<div @click>`;
    now a real `<a>` to the user profile when there's a user to link to. KunUserChip
    wraps the **whole** chip (avatar + name) in one link so the name is anchor text,
    and gained an `isNavigation` prop (default `true`); the inner avatar is no longer
    a nested link.
  - **KunDropdown / KunContextMenu** — menu items gained an optional `href`. An item
    with `href` renders `<a role="menuitem" href>` (crawlable, for navigational
    menus); action items without `href` stay `<button>`.

  All changes are non-breaking: components without a navigation target (or
  pagination without `pageHref`, menu items without `href`) render exactly as
  before. Note KunBrand and a profile-linking KunAvatar/KunUserChip now render an
  `<a>` instead of a `<div>` — restyle if you targeted the element by tag.

### Patch Changes

- @kungal/ui-core@0.12.0

## 0.11.0

### Minor Changes

- 5403dca: SEO-first Tab panels + crawlable tab-as-route.

  KunTab was a headless tab **bar** (it rendered `role="tab"` buttons and exposed
  the active value, but no content). That left the SSR-SEO-critical decision —
  how to render and hide each section — entirely to the consumer, and the obvious
  `v-if` choice silently drops inactive panels from the indexable DOM. This adds a
  first-class, SEO-optimal content layer.

  **New `KunTabPanel` / `KunTabPanels`.**

  ```vue
  <KunTab v-model="active" :items="items" name="product" />
  <KunTabPanels v-model="active" name="product">
    <KunTabPanel value="overview">…</KunTabPanel>
    <KunTabPanel value="specs">…</KunTabPanel>
  </KunTabPanels>
  ```

  - **`mount` (default `"eager"`)** — `eager` server-renders **every** panel into the
    HTML so search engines index all of it; inactive panels are hidden, not removed.
    `"lazy"` renders on first activation then keeps (huge data, accepts the
    trade-off for unopened panels); `"unmount"` keeps only the active panel in the
    DOM (NOT crawlable — for heavy non-SEO widgets only). `forceMount` is a boolean
    alias for `eager`, familiar from Radix/Reka/MUI.
  - **Inactive panels hide with `hidden="until-found"`** (`hiddenStrategy`, default) —
    they stay indexed _and_ become reachable by in-page search (Ctrl+F),
    scroll-to-text fragments and deep links; the `beforematch` reveal flips the
    active tab to match. `hiddenStrategy="display"` falls back to `display:none`.
    SSR/first paint is flash-free (a `content-visibility` placeholder upgrades to
    the real attribute on the client).
  - Correct `role="tabpanel"` + `aria-labelledby`/`aria-controls` wiring (tab ↔
    panel ids derive from the tab `value`, namespaced by an optional `name`).

  **KunTab: `href` items now render a real `<a>` (crawlable tab-as-route).** Tabs
  with `href` previously rendered a `<button>` that navigated programmatically —
  invisible to crawlers. They now render `config.linkComponent` (`<a>` / `NuxtLink`)
  with the href, so each tab is a discoverable URL and works without JS; with JS the
  click is intercepted and routed through `config.navigate` (no double-nav). Tabs
  also gained `id` / `aria-controls` (and KunTab a `name` prop) to pair with panels.

### Patch Changes

- @kungal/ui-core@0.11.0

## 0.10.0

### Minor Changes

- 7f8495d: A unified motion system — smoother, more consistent animation across every
  component.

  **Motion tokens (@kungal/ui-tokens).** One easing set + duration scale so the
  whole library shares a rhythm instead of each component inventing its own:
  `--ease-kun-standard / -out / -in / -emphasized` (also exposed as Tailwind
  `ease-kun-*` utilities) and `--kun-dur-fast / -base / -slow / -exit`. Curves are
  asymmetric by design — decelerate on enter, accelerate on exit — and exits run
  ~30% shorter than enters. The opinionated base layer now also honours
  `prefers-reduced-motion: reduce` (WCAG 2.3.3).

  **Killed the layout-thrashing animations** (these caused visible stutter):

  - **KunTab** indicator no longer transitions `height` (it never changes between
    same-row tabs); it slides via `transform` and only its `width` animates.
  - **KunFadeCard** expands via the grid `0fr → 1fr` trick instead of `max-height`
    — no more `max-h-96` clipping of tall content, no per-frame height recalc.
  - **KunMessage** progress bar shrinks via `transform: scaleX` (compositor)
    instead of animating `width`.

  **Overlays retuned and made origin-aware.** KunModal now fades its backdrop
  (opacity only) while the panel rises + scales independently; KunDrawer’s backdrop
  and panel are timing-matched. KunDropdown / KunSelect / KunPopover / KunDatePicker
  / KunContextMenu now **grow out of their trigger** — `transform-origin` follows
  the floating-ui placement, so a menu that flips above its trigger correctly grows
  from its bottom edge. Every overlay shares the `ease-kun-*` curves and timing.

  **Micro-interactions.** KunSlider’s thumb gains a hover/focus ring halo (it had
  no feedback before); KunSwitch gains a keyboard `focus-visible` ring and a
  springier thumb settle; KunCheckBox’s check eases in with the emphasized curve.

  No component API changed. KunFadeCard now wraps its slot in a grid container (a
  DOM-structure change); if you targeted its immediate child with CSS, retarget the
  inner content.

### Patch Changes

- @kungal/ui-core@0.10.0

## 0.9.0

### Patch Changes

- 0a57065: Make the default corner radius rounder, HeroUI-style.

  The `--radius-kun-*` scale grows so the default control radius lands at HeroUI's
  12px (it was 8px):

  | bucket | before      | after |
  | ------ | ----------- | ----- |
  | sm     | 4px         | 6px   |
  | md     | 12 ←default | 12px  |
  | lg     | 12px        | 16px  |

  `md` (every component's default) is now **12px**, `lg` (floating panels — dropdown
  / context-menu / toast) is **16px**, which keeps their concentric nesting exact
  (panel 16 = item 12 + the 4px `p-1` inset). The `--kun-radius-scale` runtime knob
  still multiplies on top, and `none` / `full` still don't scale.

  One component needed a fix at the larger radius: **KunCheckBox**. Its small square
  box would look circular at a 12px token radius (12px ≈ half a 16–20px box), so the
  box now uses a proportional `35%` radius — a rounded square at every size, never a
  circle (matching how HeroUI derives its checkbox radius). The radio-look variant
  stays a full circle. No other component needed a size change; pill/circle controls
  (chips, avatars, switch, slider) are unaffected.

  - @kungal/ui-core@0.9.0

## 0.8.0

### Minor Changes

- 7624924: Extend the unified size system to the non-text controls.

  The first sizing pass only covered text controls (button/input/select/…). This
  brings the selection + display controls onto the same coherent system, grounded
  in how HeroUI / PrimeVue / Naive UI / Mantine / Ant size them.

  - **New shared selection scale (`kunSelectionSizeClasses`, @kungal/ui-core)** —
    KunCheckBox and KunRadioGroup now use **identical** box sizes (every major
    library does this), so a checkbox and a radio of the same size match. Box px by
    size: 12 / 14 / 16 / 20 / 24 — ≈ 0.5× the text-control height and ≈ 1.2–1.4× the
    label font, so the box sits optically level with its label.
  - **KunCheckBox gains a `size` prop** (`xs`–`xl`, default `md`). It was hardcoded
    at 20px while its sibling KunRadioGroup scaled 12→24 — now they share one scale
    (md box is 16px). The check glyph and label scale with it.
  - **KunSwitch gains a `size` prop.** Track/thumb scale on clean steps (track
    28×16 → 64×32, thumb = track height − 4); `md` is the original switch size.
  - **KunSlider gains a `size` prop.** Track 4→12px, thumb 14→28px; `md` unchanged.
  - **KunChip** moved onto its proper compact sub-scale (≈ 0.7× the button height at
    the same keyword — a tag is text + tight padding, not a tap target); its `md`/
    `lg`/`xl` vertical padding is slightly tighter so chips no longer read as tall
    as buttons.

  Components sized by their content/padding rather than a height (KunTooltip,
  KunDropdown/KunContextMenu menus, KunPopover, KunInfo) intentionally keep no
  `size` prop — no surveyed library gives them one.

### Patch Changes

- Updated dependencies [7624924]
  - @kungal/ui-core@0.8.0

## 0.7.0

### Minor Changes

- 29a39a7: Unify form-control sizing on one shared scale, and fix the `lg`/`xl` button
  proportions.

  - **New `kunControlSizeClasses` (@kungal/ui-core)** — a single source of truth for
    the per-size font + padding of every text-like form control. Padding-driven,
    `md` (~38px) as the anchor, `px:py` a clean 2:1, horizontal padding growing
    faster than vertical so a bigger control gets wider, not flatter.
  - **KunButton `lg`/`xl` fixed** — `lg` was `px-6 py-2` (3:1) and `xl` was
    `px-8 py-2.5` (3.2:1, a wide flat bar). They're now `px-5 py-2.5` and
    `px-6 py-3` (both 2:1), so large buttons look proportional. `md` is unchanged.
  - **One scale across controls** — KunButton, KunInput, KunSelect, KunDatePicker,
    KunTextarea and KunTagInput all consume the shared scale, so a button, input,
    select and date-picker of the same size line up at the same height in a row
    (md = 38px).
  - **KunSelect / KunDatePicker / KunTextarea gain a `size` prop** (`xs`–`xl`,
    default `md`). Previously they had no size and were locked one notch tighter
    than buttons (`px-3` / `p-3`); their default horizontal padding is now `px-4`,
    matching KunButton/KunInput `md`.

  Pill/compact display components (KunChip, KunBadge, KunAvatar) are intentionally
  not part of this form-control scale and keep their compact sizing.

### Patch Changes

- Updated dependencies [29a39a7]
  - @kungal/ui-core@0.7.0

## 0.6.2

### Patch Changes

- 7b521fc: KunCheckBox: add a gap between the box and its slotted content.

  The box and its content sat as adjacent flex children with no gap, so the box's
  right edge touched the start of slotted content (`<KunCheckBox>分类</KunCheckBox>`)
  — measured gap was 0. Only the `label` _prop_ path was spaced, because that
  `<label>` carried its own `ml-2`; slot/`v-html` content had nothing. The wrapper
  now uses `gap-2` (matching KunRadioGroup) and the redundant `ml-2` is dropped from
  the label, so the box→content gap is a uniform 8px whether you use the `label`
  prop or the default slot.

  - @kungal/ui-core@0.6.2

## 0.6.1

### Patch Changes

- dc437bb: Bundle the KunLoli mascots, fix Tab icon spacing, enlarge the Null/Loading
  images, and align KunTagInput's tag color.

  - **KunLoli**: the popup pulled its mascot from `/alert/{name}.webp` in the
    consuming app's public dir, so it showed a broken image in any app that didn't
    ship those four files. The four mascots are now bundled as base64 webp data
    URIs (same zero-setup, no-network policy as the bundled icons and the
    KunLoading / KunNull images), so `<KunLoli>` works out of the box.
  - **KunTab**: tabs with both an icon and a label had no gap between them (the
    size→gap map was defined but never applied), so the two were cramped together.
    The gap (`gap-1` / `gap-1.5` / `gap-2` by size) is now applied.
  - **KunNull / KunLoading**: the default mascot image is one size larger
    (`w-60`→`w-72` and `w-72`→`w-80` respectively).
  - **KunTagInput**: tags used a one-off color palette (`bg-primary/15
text-primary-700`) that read slightly off from the rest of the UI; they now use
    the same `flat` variant every other KunUI chip uses, so a tag's color matches.
  - @kungal/ui-core@0.6.1

## 0.6.0

### Minor Changes

- c15c5fc: Remove the `KunFavicon` component.

  `KunFavicon` was just a static, hardcoded inline SVG of the KunUI lollipop mark
  with no props — it carried no library value (an app that wants a logo ships its
  own asset, e.g. via `KunBrand`'s `iconSrc`). It's dropped from the `@kungal/ui-vue`
  exports and the `@kungal/ui-nuxt` auto-import list.

  **Migration:** if you were rendering `<KunFavicon />`, inline your own logo SVG or
  `<img>`/`KunImage` pointing at your favicon asset instead.

### Patch Changes

- @kungal/ui-core@0.6.0

## 0.5.2

### Patch Changes

- 8b39e7c: Make every component's corner radius follow the unified Kun radius system.

  Two classes of inconsistency were leaking through:

  - **KunButton / KunCopy defaulted `rounded` to `'lg'`** (12px) while every other
    component defers to the global `config.rounded` (default `md`, 8px) — so buttons
    looked visibly rounder than inputs, cards and surfaces sitting next to them. And
    because `'lg'` was a _prop default_ (never `undefined`), setting `config.rounded`
    globally couldn't pull buttons in line. Both now omit the default and resolve to
    `config.rounded` like the rest; pass `rounded` to override per-instance.

  - **Several components hardcoded raw Tailwind radii** (`rounded-lg` / `rounded-md` /
    `rounded-xl` / `rounded`) instead of the `rounded-kun-*` tokens, so they neither
    shared the unified scale nor responded to the runtime `--kun-radius-scale` knob.
    Converted to tokens (preserving each surface's pixel size and concentric nesting):
    KunTab (container + items + indicators), KunDropdown (panel + items), KunContextMenu
    (panel), KunSelect (listbox + options), KunMessage (toast card), KunPagination
    (page-jump input), KunRadioGroup (option row), KunTagInput (tag chip) and
    KunCheckBox (the box). Pill/circle elements using `rounded-full` are unchanged by
    design; KunLightbox's dark floating toolbars and KunLoading's mascot/overlay keep
    their own styling.

  Net effect: one global radius for all components, all of it now driven by
  `config.rounded` and scaled live by `--kun-radius-scale`.

  - @kungal/ui-core@0.5.2

## 0.5.1

### Patch Changes

- @kungal/ui-core@0.5.1

## 0.5.0

### Minor Changes

- b669cf4: Button/input sizing polish, a beautified checkbox, and a uniform corner radius.

  - **KunButton / KunInput sizes**: horizontal padding now grows with size while
    vertical padding stays tight (`py < px`), so larger sizes get _wider_, not
    fatter — matching modern libraries (shadcn `lg = px-8`, HeroUI fixed heights).
    `md` is unchanged; `lg`/`xl` are noticeably less bulky. Input vertical padding
    matches Button per size so the two line up in a form row.
  - **KunCheckBox**: the check is smaller (more breathing room in the box),
    stays centered, and scales in with a subtle pop. Cursor is now a pointer.
  - **Uniform corner radius**: every component now defers to the single global
    `config.rounded` (default `md`). Removed the per-component radius overrides on
    KunModal / KunDrawer / KunInfo / KunPopover / KunUpload (were `lg`) and
    KunRadioGroup, so all surfaces share one radius — set `config.rounded` once to
    restyle them together. (Pill/circle controls that use `rounded-full` are
    unaffected, by design.)

### Patch Changes

- @kungal/ui-core@0.5.0

## 0.4.1

### Patch Changes

- 93b8446: KunTextarea: defer the first auto-grow height measurement to the next animation frame. Measuring `scrollHeight` synchronously in `onMounted` could read a too-tall height before the textarea was laid out (notably a chat input that first appears on mobile), which only corrected itself on the first keystroke. The deferred measure runs after layout, so an auto-grow textarea starts at its true single-row height.
  - @kungal/ui-core@0.4.1

## 0.4.0

### Minor Changes

- cb46d7b: `KunImage` / `KunImageNative` now default to `loading="lazy"`.

  Previously `loading` defaulted to unset, so the browser loaded every image
  eagerly. A page with many images (card grids, lists, avatars) fired them all at
  once and saturated the connection, starving the above-the-fold images — they
  filled in slowly behind a long-lingering skeleton, making the page feel stuck on
  images. `KunImage` already reserves space (its aspect-ratio box + skeleton), so
  deferring off-screen images causes no layout shift and shortens the critical
  path. `KunImageNative` also gains a `loading` prop (it had none before).

  **Opt your LCP / hero image back into eager loading:**
  `<KunImage loading="eager" fetchpriority="high" … />` — otherwise it's lazy like
  the rest, which can cost a little LCP for that one image.

### Patch Changes

- @kungal/ui-core@0.4.0

## 0.3.4

### Patch Changes

- 3a50b6a: KunAvatar: render the avatar URL exactly as given — stop deriving size variants
  in the component.

  KunAvatar used to turn `user.avatar` into a 100px thumbnail by string-replacing
  the extension (`.webp` → `-100.webp`, most recently host-aware `_100` / `-100`).
  That baked CDN-specific URL conventions into the UI library. KunAvatar now
  renders `user.avatar` as-is; `size` only controls the rendered dimensions.
  Empty/missing avatar still falls back to a deterministic sticker.

  **Migration (consumers now pass the exact URL to show):** for small avatars pass
  the pre-sized thumbnail your CDN exposes (e.g. content-addressed
  `…/<hash>_100.webp`, legacy `…/avatar-100.webp`); for profile/`original` sizes
  pass the full image. Your backend already knows the image host, so resolving the
  URL belongs there — not in the UI.

  - @kungal/ui-core@0.3.4

## 0.3.3

### Patch Changes

- 9e0bdc2: KunAvatar: pick the 100px-thumbnail variant separator by image family. Content-addressed image*service avatars (`…/aa/bb/<hash>.webp`) expose variants with an underscore (`<hash>_100.webp`), while legacy path-based avatars use a hyphen (`avatar-100.webp`). The previous hardcoded hyphen `-100` 404'd every new image_service avatar (blank top-bar/comment avatars after a user changed their picture). Now detects the two-level-hex hash path and uses `*`for those,`-` otherwise.
  - @kungal/ui-core@0.3.3

## 0.3.2

### Patch Changes

- 2bd491f: `KunModal`: the backdrop only dismisses when the press _started_ on the backdrop.

  The overlay used a bare `@click`, so pressing inside the modal (e.g. selecting
  text in an input), dragging the cursor onto the backdrop, and releasing there
  fired a `click` on the backdrop and closed the modal — "I let go of the mouse
  and the dialog vanished". The overlay now tracks the pointer-down target and
  treats the click as a dismiss only when both the press and the release are on
  the backdrop itself. `isDismissable` behaviour is unchanged.

  - @kungal/ui-core@0.3.2

## 0.3.1

### Patch Changes

- @kungal/ui-core@0.3.1

## 0.3.0

### Minor Changes

- 9b8cbae: Remove the `faded` variant.

  `faded` (tinted fill + border) was visually almost indistinguishable from
  `ghost`, so it's been dropped from `KunUIVariant`. This affects every variant
  consumer — `KunButton`, `KunChip`, `KunDropdown` and `KunInfo`.

  **Migration:** replace `variant="faded"` with `variant="flat"` (tinted fill, no
  border) or `variant="bordered"` (visible colored border); `ghost` stays for the
  outline look it overlapped with.

### Patch Changes

- Updated dependencies [9b8cbae]
  - @kungal/ui-core@0.3.0

## 0.2.5

### Patch Changes

- f0bbd79: Fix `KunDropdown` yanking the page to the top when opened.

  The menu is teleported to `<body>` and positioned by floating-ui's async
  `computePosition`. `open()` focuses the menu inside a `nextTick`, which fires
  before the position is committed — so the menu is still at its initial
  `top:0; left:0`, and focusing it there scrolled the document to the top (very
  visible on mobile: tapping a trigger low on the page yanked the viewport up).
  All three `focus()` calls now pass `{ preventScroll: true }`, so focus still
  lands on the menu/item (keyboard nav unchanged) without scrolling.

  - @kungal/ui-core@0.2.5

## 0.2.4

### Patch Changes

- 0ec98f9: Fix invisible outline variants (`bordered` / `faded` / `ghost`) and the
  off-center checkbox check.

  - **Variant table**: entries set `border-{color}` but never a border _width_ —
    which paints nothing in Tailwind v4, so `bordered` / `faded` / `ghost` showed
    no border on KunButton, KunChip and KunDropdown. Every variant now carries an
    explicit `border` width (transparent on `solid` / `light` / `flat` / `shadow`
    so box sizes stay uniform when switching variants), so the outline variants
    render again.
  - **KunCheckBox**: the checkmark was a full-size (1em) icon nudged down by its
    baseline offset, so it sat off-center and cramped the 20px box edge-to-edge.
    It's now an explicitly-sized 14px check centered with flexbox.

- Updated dependencies [0ec98f9]
  - @kungal/ui-core@0.2.4

## 0.2.3

### Patch Changes

- f0bc0fc: Fix stacked overlays: a newly-opened `KunModal` / `KunDrawer` could render
  _beneath_ an already-open one.

  All overlays shared a single z-index (`z-kun-modal`), so when several were open
  the stacking fell back to DOM order — and because each overlay `Teleport`s to
  `<body>` at its fixed template position, that order followed _declaration_
  order, not _open_ order. Opening a second modal from inside the first (when the
  second is declared earlier in the template) buried the newer one.

  Overlays now claim an incrementing z-index on open via the new
  `useKunOverlayZIndex` composable (anchored at the `--z-kun-modal` token so
  consumer overrides still apply; the counter resets when the last overlay
  closes), so the most-recently-opened overlay is always on top regardless of
  declaration/DOM order. `useKunOverlayZIndex` is exported for apps stacking their
  own overlays on the same layer. (`KunLightbox` uses a native `<dialog>` top
  layer and already stacked correctly.)

  - @kungal/ui-core@0.2.3

## 0.2.2

### Patch Changes

- d32b6e5: Fix `Unknown file extension ".css"` crash under Nuxt SSR.

  KunUpload imports `vue-advanced-cropper`'s stylesheets, and the library build
  externalized those `.css` subpaths — so bare `import 'vue-advanced-cropper/dist/
style.css'` statements survived at the top of the published `dist/index.js`.
  Nuxt externalizes `@kungal/ui-vue` for SSR and handed those paths straight to
  Node, which can't load `.css` — crashing dev _and_ production SSR for any app
  that imported any Kun component (the cropper sits at the top of the barrel).

  The build now bundles all imported dependency CSS into `@kungal/ui-vue`'s single
  `dist/style.css` (which consumers already import) and ships JS with no runtime
  CSS imports; the cropper's JS stays external. No consumer changes needed.

  - @kungal/ui-core@0.2.2

## 0.2.1

### Patch Changes

- f48f420: Export `useBodyScrollLock`. The refcounted body scroll-lock composable that
  KunModal / KunDrawer / KunLightbox already use internally is now public, so apps
  can lock body scroll for their own overlays through the same shared counter
  (nested overlays won't unlock the body until the outermost one closes).
  - @kungal/ui-core@0.2.1

## 0.2.0

### Minor Changes

- e3cf45d: Bundle the default KunLoading / KunNull mascot images (base64 data URIs) — zero
  consumer setup, no network request, consistent with the bundled-icon policy.

  - `KunLoading`: default `src` is now a bundled image (previously relied on a
    consumer-provided `/kun.webp` public asset).
  - `KunNull`: default image is now bundled (previously fetched a random sticker
    from the KunUI CDN via `getRandomSticker()`); added an optional `src` prop to
    override it.
  - Both images now render at their natural aspect ratio instead of being forced
    into a square.

- 35358f2: Settle on the `@kungal/ui-*` package namespace; the four packages are versioned and released together.

### Patch Changes

- d5ffbb6: Fix KunIcon color inheritance and polish the loading/empty states:

  - **KunIcon**: the inline SVG bodies paint with `currentColor`, but the base
    layer's `* { color }` rule was landing on the `v-html`'d inner nodes and
    pinning them to the foreground color — so `text-*` on (or above) `<KunIcon>`
    didn't actually color the icon. The inner nodes now inherit the icon's color.
  - **KunLoading / KunNull**: larger default image (`w-72` / `w-60`) shown at its
    natural aspect ratio instead of being squished into a square.
  - **KunNull**: the empty-state caption is now muted (`text-default-500`), and
    the default caption text changed to `莲说这里什么都没有`.

- Updated dependencies [35358f2]
  - @kungal/ui-core@0.2.0

## 0.1.1

### Patch Changes

- c532a02: Add npm `keywords` to every package for better discoverability on the npm registry.
- Updated dependencies [c532a02]
  - @kungal/ui-core@0.1.1
