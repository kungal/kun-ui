import type { KunKbdKeyName } from '../shortcut'

// Every user-visible string KunUI renders on its own — accessible names for
// icon-only controls, empty/loading states, and the handful of built-in button
// labels. A component prop that sets the same text always wins over the locale.
//
// These live in ui-core, not in a render layer: the catalogs are plain data
// that every layer needs (and that the kun_ui_messages pub package is
// generated from), so putting them in @kungal/ui-vue would have made the Vue
// package the upstream of React and Flutter for 91 strings.
//
// Placeholders are `{name}` and are substituted by `translateKunMessage`. They
// are NOT optional styling: a value's position moves between languages
// (react-aria ships "Decrease {fieldLabel}" for en-US and "{fieldLabel}
// verringern" for de-DE), so an interpolated string must stay one template
// here and never be assembled from fragments at the call site.

export interface KunMessages {
  alert: { title: string; confirm: string; cancel: string }
  autocomplete: { clear: string; loading: string; noResult: string }
  avatar: { unknownUser: string }
  /** `{count}` — number of users in the group. */
  avatarGroup: { label: string }
  banner: { label: string; close: string }
  /** `goto` takes `{index}`, the 1-based slide number. */
  carousel: {
    label: string
    prev: string
    next: string
    nav: string
    goto: string
  }
  /** The KunChat* components. `senderPrefix` takes `{name}` and includes its
   *  punctuation, as does `draft`; `album`, `scrollToBottomUnread`,
   *  `jumpToMention`, `unreadCount` and `members` take `{count}`; `photoFrom` takes `{name}`; `openLink` takes
   *  `{url}`; `reactionCount` takes `{label}` and `{count}`; `forwardedFrom`
   *  takes `{name}`. */
  chat: {
    deletedUser: string
    you: string
    senderPrefix: string
    today: string
    yesterday: string
    unreadDivider: string
    edited: string
    deletedMessage: string
    omittedMessage: string
    photo: string
    sticker: string
    album: string
    media: string
    draft: string
    messages: string
    empty: string
    loading: string
    scrollToBottom: string
    scrollToBottomUnread: string
    jumpToMention: string
    unreadCount: string
    mentioned: string
    pinned: string
    muted: string
    replying: string
    photoFrom: string
    openLink: string
    reactions: string
    reactionCount: string
    back: string
    members: string
    group: string
    markedUnread: string
    forwardedFrom: string
    forwarded: string
    expires: string
    roleOwner: string
    roleAdmin: string
  }
  /** `replyTo` and `quoteFrom` take `{name}`; `remaining` and `overLimit`
   *  take `{count}`. */
  chatComposer: {
    placeholder: string
    send: string
    save: string
    attach: string
    removeAttachment: string
    retryAttachment: string
    replyTo: string
    quoteFrom: string
    editing: string
    cancelReply: string
    cancelEdit: string
    remaining: string
    overLimit: string
    dropHint: string
    mentions: string
  }
  /** `replies` and `seen` take `{count}`. */
  chatMenu: {
    label: string
    reply: string
    quote: string
    copy: string
    copied: string
    edit: string
    pin: string
    unpin: string
    delete: string
    report: string
    retry: string
    moreReactions: string
    fewerReactions: string
    replies: string
    viewReplies: string
    copyLink: string
    forward: string
    select: string
    seen: string
    seenNone: string
    seenLoading: string
  }
  /** `indexed` takes `{index}`, 1-based. */
  chatPinned: { label: string; indexed: string; unpin: string }
  /** `voters` takes `{count}`; `result` takes `{text}`, `{percent}` and
   *  `{count}`. */
  chatPoll: {
    label: string
    anonymous: string
    public: string
    multiple: string
    closed: string
    voters: string
    noVoters: string
    vote: string
    retract: string
    result: string
    chosen: string
  }
  /** The reaction picker, once its options have categories. */
  chatReactions: {
    search: string
    recent: string
    other: string
    categories: string
    empty: string
  }
  /** `description` takes `{name}`. */
  chatRequest: {
    title: string
    description: string
    accept: string
    delete: string
    block: string
    report: string
  }
  /** `count` takes `{count}`. */
  chatSelection: { label: string; count: string; cancel: string }
  /** Service messages. Every key takes `{actor}`; `membersAdded` also takes
   *  `{users}` (a locale-joined list), `memberRemoved` `{user}`,
   *  `groupCreatedTitled` and `titleChanged` `{title}`, `messagePinned`
   *  `{text}`. */
  chatService: {
    groupCreated: string
    groupCreatedTitled: string
    membersAdded: string
    memberJoined: string
    memberLeft: string
    memberRemoved: string
    titleChanged: string
    photoChanged: string
    messagePinned: string
    messagePinnedMedia: string
    joinedByLink: string
  }
  chatStatus: { sending: string; sent: string; read: string; failed: string }
  /** `one` takes `{name}`; `several` takes `{names}` (a locale-joined list);
   *  `many` takes `{name}` and `{count}`, the number of others. */
  chatTyping: { typing: string; one: string; several: string; many: string }
  chip: { remove: string }
  /** `resultCount` takes `{count}`. KunCommandSearch reads these too. */
  commandPalette: {
    placeholder: string
    empty: string
    noResult: string
    loading: string
    close: string
    hintSelect: string
    hintOpen: string
    hintClose: string
    resultCount: string
    remove: string
    clear: string
  }
  /** `success` / `failure` take `{text}`, the copied string. */
  copy: { copied: string; success: string; failure: string }
  /** `prevPage` / `nextPage` take `{unit}`, filled from `unitMonth` /
   *  `unitYear` / `unitDecade`; `zoomOut` takes `{label}`; `monthCell` takes
   *  `{month}` and `{year}` — one template, because Chinese puts the year
   *  first. */
  datePicker: {
    placeholderDay: string
    placeholderMonth: string
    placeholderYear: string
    clear: string
    today: string
    close: string
    prevYear: string
    nextYear: string
    prevPage: string
    nextPage: string
    zoomOut: string
    unitMonth: string
    unitYear: string
    unitDecade: string
    monthCell: string
  }
  drawer: { close: string }
  /** `selected` takes `{count}`. */
  fileInput: { trigger: string; selected: string }
  /** `tooLarge` takes `{name}` and `{size}`. */
  filePicker: { tooLarge: string }
  input: { clear: string; reveal: string; hide: string }
  /** Spoken key names for KunKbd, read in place of a glyph such as ⌘ or ↑;
   *  `then` joins the chords of a sequence. */
  kbd: Record<KunKbdKeyName, string> & { then: string }
  /** `goto` takes `{index}`, the 1-based image number. `reveal` labels the
   *  default button over a veiled image. */
  lightbox: {
    label: string
    close: string
    prev: string
    next: string
    goto: string
    zoomIn: string
    zoomOut: string
    rotateLeft: string
    rotateRight: string
    reset: string
    download: string
    reveal: string
  }
  lightboxGallery: { view: string }
  loading: { description: string }
  loli: { close: string }
  message: { close: string }
  modal: { close: string }
  /** KunNull — the "nothing here" empty state. */
  null: { description: string }
  numberInput: { decrement: string; increment: string }
  /** `page` takes `{page}`, `jumpOpen` takes `{page}` and `{total}`. The two
   *  `hint` halves wrap the arrow-key icons. */
  pagination: {
    nav: string
    prev: string
    next: string
    page: string
    hintBefore: string
    hintAfter: string
    jumpLabel: string
    jump: string
    jumpOpen: string
    first: string
    last: string
  }
  /** `digit` takes `{label}` and `{index}`, the 1-based position. */
  pinInput: { label: string; digit: string }
  reaction: { label: string }
  /** `removeOption` takes `{label}`, the option's own label. */
  select: {
    searchPlaceholder: string
    noResult: string
    loading: string
    clear: string
    removeOption: string
  }
  splitPane: { handle: string }
  spoiler: { copyCode: string; reveal: string }
  /** Visually hidden state prefix read before each step's title; all four
   *  take `{title}`. */
  steps: { completed: string; current: string; pending: string; error: string }
  /** Both take `{tag}`. */
  tagInput: { tag: string; removeTag: string }
  /** The menu a text field shows over its selection. Flutter only: on the
   *  web the browser draws that menu, so no web component renders these. */
  textSelection: {
    copy: string
    cut: string
    paste: string
    selectAll: string
    share: string
    lookUp: string
    searchWeb: string
  }
  upload: {
    imageAlt: string
    cropTitle: string
    cancel: string
    confirm: string
  }
}

/** A locale's strings plus its identity — everything about a locale that is
 *  framework-agnostic. A render layer extends it with whatever else it needs
 *  (the Vue layer adds a date-fns locale for the calendar grid). */
export interface KunMessageCatalog {
  /** Endonym, for a language switcher's own list (e.g. `简体中文`). */
  name: string
  /** BCP 47 tag. Not used for matching — KunUI never picks a locale for you. */
  code: string
  messages: KunMessages
}

/** Dotted path into `KunMessages`, e.g. `'pagination.prev'`. */
export type KunMessagePath = {
  [K in keyof KunMessages]: `${K & string}.${keyof KunMessages[K] & string}`
}[keyof KunMessages]

export type KunTranslate = (
  path: KunMessagePath,
  params?: Record<string, string | number>
) => string
