// The NextMoe chat wire shapes (`/v2/chat`), verbatim — snake_case included.
// The chat components take these objects exactly as the API returns them, so
// no site writes a conversion layer, and the Flutter port reads the same JSON.
// That is why this file breaks KunUI's camelCase convention.
//
// Every id is a decimal string, as everywhere in `/v2` (they are 64-bit and
// would not survive a JavaScript number); positions and counts are numbers.

export type KunChatEntityType =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'strikethrough'
  | 'spoiler'
  | 'code'
  | 'pre'
  | 'blockquote'
  | 'text_link'
  | 'mention'
  | 'url'

/**
 * A formatting range over a message's text. `offset` and `length` count
 * UTF-16 code units, as JavaScript string indices and Dart strings do, so a
 * range is `text.slice(offset, offset + length)` on both platforms.
 */
export interface KunChatEntity {
  type: KunChatEntityType
  offset: number
  length: number
  /** `mention` only: the mentioned user. */
  user_id?: string
  /** `text_link` only: the link target. */
  url?: string
  /** `pre` only: the code block's language, e.g. `go`. */
  language?: string
}

export interface KunChatPhoto {
  type: 'photo'
  /** Image-service hash. KunUI never builds a URL from it. */
  image_hash: string
  width: number
  height: number
  thumbhash?: string | null
  /** Where the image is served, as the server sends it (chat spec 1.1.0).
   *  Shown when no `resolveMediaUrl` is passed. Optional so payloads from
   *  before 1.1.0 still type-check. */
  url?: string | null
}

/** A sticker (chat spec 1.2.0): drawn on its own, without a bubble, at a
 *  small fixed size, never cropped. The server rejects text, a
 *  `media_group_id`, a context card and edits on a sticker message. A legacy
 *  sticker imported with text or in an album arrives typed `photo`. */
export interface KunChatSticker {
  type: 'sticker'
  /** Image-service hash. KunUI never builds a URL from it. */
  image_hash: string
  /** The original image's size; `url` is a smaller variant, so only the
   *  ratio is meaningful. */
  width: number
  height: number
  thumbhash?: string | null
  /** Where the image is served, as the server sends it: a 320 px variant. */
  url?: string | null
}

/** Media attached to a message. File arrives later; every consumer switches
 *  on `type`. */
export type KunChatMedia = KunChatPhoto | KunChatSticker

export type KunChatMediaType = KunChatMedia['type']

/** The message a reply points at, embedded by the server so a reply renders
 *  without fetching its target. */
export interface KunChatReplyTo {
  seq: number
  sender_id: string
  text: string
  entities: KunChatEntity[]
  /** The replied-to message's `media.type`, or null. */
  media_type: string | null
  /** The target was deleted for everyone; render "message deleted". */
  deleted: boolean
  /** Groups (chat spec 1.3.0): the target is older than some member may see,
   *  so the server left its text out. Not the same as `deleted`: the message
   *  is still there, and the viewer may well be allowed to read it. */
  omitted?: boolean
}

/** A reply that quotes only part of its target. `offset` is where the quote
 *  starts in the target's text, in UTF-16 code units. */
export interface KunChatReplyQuote {
  text: string
  entities: KunChatEntity[]
  offset: number
}

export type KunChatServiceAction =
  | { type: 'group_created'; title?: string }
  | { type: 'members_added'; user_ids: string[] }
  | { type: 'member_left' }
  | { type: 'member_removed'; user_id: string }
  | { type: 'title_changed'; title: string }
  | { type: 'photo_changed' }
  | { type: 'message_pinned'; seq: number }
  | { type: 'joined_by_link' }
  /** Chat spec 1.3.1: joined from the public directory, or accepted an
   *  invitation. */
  | { type: 'member_joined' }

export type KunChatServiceActionType = KunChatServiceAction['type']

/** A cross-site context card, e.g. "sent from the moyu page of patch X". */
export interface KunChatContext {
  site: string
  kind: string
  id: string
  title: string
  url: string
}

export interface KunChatReaction {
  /** A key from the reaction vocabulary, or, outside of it, the emoji
   *  character itself, e.g. `🤣`: a key no option has is drawn as text. */
  reaction: string
  count: number
  /** Whether the viewer is one of `count`. */
  reacted: boolean
  /** Who reacted, first to last, while they are at most three; empty when
   *  more. A chip then shows their avatars instead of the number. */
  reactors?: string[]
}

/** One entry of the reaction vocabulary served by `GET /v2/chat/reactions`. */
export interface KunChatReactionOption {
  key: string
  /** Native emoji, shown when there is no `image_url`. */
  emoji: string
  /** Accessible name, e.g. "爱心". */
  label: string
  /** Animated image to draw instead of the emoji. */
  image_url?: string | null
  /** A still, much lighter image, shown until the animated one is wanted:
   *  under the pointer, on focus, or once the reaction is picked. */
  still_url?: string | null
  /** Section of the reaction picker. Options without one share the last. */
  category?: string
  /** More words the picker's search finds it by. */
  keywords?: string[]
}

export interface KunChatPollOption {
  id: number
  text: string
  votes: number
}

/** A poll hanging on a message whose `text` is the question. */
export interface KunChatPoll {
  options: KunChatPollOption[]
  /** People who answered; with `multiple`, fewer than the votes. */
  total_voters: number
  /** More than one option can be chosen. */
  multiple: boolean
  /** Nobody can see who chose what. */
  anonymous: boolean
  closes_at: string | null
  closed: boolean
  /** Ids of the options the viewer chose. Always empty in a group push, which
   *  goes to everybody: keep the ones already known. */
  chosen: number[]
}

/** A member's standing in a group. */
export type KunChatMemberRole = 'owner' | 'admin' | 'member'

/** Where a forwarded message came from. `conversation_id` and `seq` are null
 *  when the viewer may not open the original. */
export interface KunChatForwardFrom {
  user_id: string | null
  /** Shown as it is; without it the name comes from `users`. */
  name?: string | null
  conversation_id: string | null
  seq: number | null
  sent_at?: string
}

/** Client-side delivery state of a message the viewer sent. */
export type KunChatSendStatus = 'sending' | 'sent' | 'read' | 'failed'

export interface KunChatMessage {
  object?: 'message'
  id: string
  conversation_id: string
  /** Position in the conversation, from 1, gap-free. */
  seq: number
  sender_id: string
  kind: 'message' | 'service'
  text: string
  entities: KunChatEntity[]
  media: KunChatMedia | null
  /** Photos sent together share one value; each photo is its own message. */
  media_group_id: string | null
  reply_to: KunChatReplyTo | null
  reply_quote: KunChatReplyQuote | null
  service_action: KunChatServiceAction | null
  context: KunChatContext | null
  /** Set on a forwarded message: who it is from. */
  forward_from?: KunChatForwardFrom | null
  /** Groups: the sender's role now; null once they have left. */
  sender_role?: KunChatMemberRole | null
  /** Groups: the tag shown beside the sender's name. */
  sender_tag?: string | null
  reactions: KunChatReaction[]
  /** Set on a poll; `text` is its question. */
  poll?: KunChatPoll | null
  /** How many messages reply to this one. */
  reply_count?: number
  /** When the message deletes itself; null when it does not. */
  expires_at?: string | null
  silent: boolean
  pinned_at: string | null
  edited_at: string | null
  created_at: string
  /** Local only: the idempotency key a pending message was sent with. Kept on
   *  the confirmed message, it keeps the row's identity across confirmation. */
  client_message_id?: string | null
  /** Local only: the delivery state of the viewer's own message. When absent
   *  it is derived — `read` at or below the peer's read cursor, else `sent`. */
  status?: KunChatSendStatus
}

/** The result of parsing composer input, and what a send carries. */
export interface KunChatFormattedText {
  text: string
  entities: KunChatEntity[]
}

/** A member of the `users` array chat responses carry. A deleted account keeps
 *  its id with an empty name and `deleted: true`; the components render it as
 *  "deleted account" with the fallback avatar. Not a `KunUser`: that one's id
 *  is a number, this one's a string. */
export interface KunChatUser {
  object?: 'user'
  id: string
  name: string
  avatar: string
  deleted?: boolean
}

/** A typing notification as the site received it. `at` is the receiving
 *  client's own clock (`Date.now()`), never the server's, so the 6-second
 *  expiry is immune to clock skew. */
export interface KunChatTypingEvent {
  user_id: string
  at: number
}
