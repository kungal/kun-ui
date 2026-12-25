---
'@kungal/ui-vue': minor
'@kungal/ui-core': minor
---

KunChat gets what group chats need (NextMoe chat spec 1.3.0 and 1.3.1): completing `@` in the composer, replies whose target the server left out, and a button to the messages that mention you. Completion and the button are off until you pass their props.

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
