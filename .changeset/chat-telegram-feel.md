---
'@kungal/ui-vue': minor
'@kungal/ui-core': minor
---

The KunChat components move and answer the way Telegram does. Nothing is required of a site: every new prop is optional, and an existing chat gets the new motion as it is. All of it runs on transforms and opacity, except the composer bar's height, and none of it under `prefers-reduced-motion`.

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
