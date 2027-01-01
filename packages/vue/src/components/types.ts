import type {
  KunUIVariant,
  KunUIColor,
  KunUISize,
  KunUIRounded,
  KunUser,
  KunChatEntity,
  KunChatMedia,
  KunChatMessage,
  KunChatReactionOption,
  KunChatSendStatus,
  KunChatTypingEvent,
  KunChatUser,
  KunChatFormattedText,
  KunChatMemberRole,
  KunChatReaction,
} from '@kungal/ui-core'

// These JSDoc blocks are extracted verbatim into the docs PropsTable. An `@` at
// the START of a JSDoc line is parsed as a block tag and everything after it is
// dropped — a wrapped `@kungal/ui-core` silently truncated a description here.
// Mid-line is safe.

export interface KunButtonProps {
  /** Visual style: `solid` filled, `bordered` outline, `light` text-only with
   *  a tinted hover, `flat` a soft tint, `shadow` filled with elevation. */
  variant?: KunUIVariant
  /** Semantic colour the variant is painted in. */
  color?: KunUIColor
  /** Height, padding and font size. It is the shared form-control scale, so a
   *  button lines up with an input or select of the same `size`. */
  size?: KunUISize
  /** Corner radius. Left unset it follows the app-wide config (default `md`)
   *  so every KunUI surface shares one radius. */
  rounded?: KunUIRounded
  /** Native `type` of the rendered `<button>` — `submit` is what makes a
   *  button submit its surrounding form. Ignored in link mode (`href`). */
  type?: 'button' | 'submit' | 'reset'
  /** Blocks clicks and dims the button. In link mode the block is a JS guard,
   *  because `disabled` is a no-op on an `<a>` and the link would still
   *  navigate. */
  disabled?: boolean
  /** Prepends a spinner and blocks clicks. The label stays in place, so a row
   *  of buttons does not reflow mid-request. */
  loading?: boolean
  /** Keep the button focusable while it is `disabled` or `loading`: it is
   *  marked `aria-disabled="true"` instead of the native `disabled`, and clicks
   *  are still blocked. Use it on a control that disables itself in response
   *  to its own activation (a pagination button while the next page loads) —
   *  a natively disabled button drops keyboard focus to `<body>` in Firefox. */
  focusableWhenDisabled?: boolean
  /** Stretch to the container's full width. */
  fullWidth?: boolean
  /** Fixed square button, sized to the same-`size` text button's height so
   *  icon and text buttons line up in a row. Give it an `ariaLabel` — it has
   *  no text of its own. */
  isIconOnly?: boolean
  /** Render the `#icon` slot beside the label. Without it that slot is not
   *  rendered at all. */
  icon?: boolean
  /** Which side of the label the `#icon` slot sits on. */
  iconPosition?: 'left' | 'right'
  /** Extra classes, merged after the component's own classes so yours wins
   *  the conflict — KunUI's `rounded-kun-*` / `shadow-kun-*` scales included. */
  className?: string
  /** Render an `<a>` (NuxtLink under Nuxt) instead of a `<button>`, keeping
   *  the button's appearance. */
  href?: string
  /** Link target — link mode only. `_blank` also picks a safe default `rel`. */
  target?: '_blank' | '_self' | '_parent' | '_top'
  /**
   * `rel` for the rendered link. Replaces the default rather than adding to
   * it, matching NuxtLink: with `target="_blank"` and no `rel`, KunUI emits
   * `noopener noreferrer`; passing `rel="noopener"` emits exactly that, which
   * is how you keep the `Referer` header (analytics on the other side count
   * the visit as a referral instead of direct traffic). `noopener` is still
   * added back to any `_blank` link unless the value contains the spec's
   * `opener` token; `rel=""` removes the attribute entirely.
   * @default undefined
   */
  rel?: string
  /** Accessible name, for a button with no readable text (`isIconOnly`).
   *  Unset, no `aria-label` is rendered and the visible text is the name; a
   *  button with neither warns in development. */
  ariaLabel?: string
}

// ── ButtonGroup ────────────────────────────────────────────────────────
// Joins a row/column of KunButtons into one attached unit (segmented actions,
// split buttons). It collapses the touching inner corners and overlaps the 1px
// borders into a single seam — the building block for a GitHub-style split
// button (primary KunButton + a chevron KunButton that triggers a KunPopover).
export type KunButtonGroupOrientation = 'horizontal' | 'vertical'

export interface KunButtonGroupProps {
  /** Lay the segments out as a row or a column; the collapsed seam and the
   *  squared inner corners follow. */
  orientation?: KunButtonGroupOrientation
  /** Accessible name for the group (role="group"). */
  ariaLabel?: string
  /** Extra classes, merged after the component's own classes so yours wins
   *  the conflict — KunUI's `rounded-kun-*` / `shadow-kun-*` scales included. */
  className?: string
}

/** Inner padding of a KunCard. `lg` (24px) is the comfortable default (matches
 *  shadcn / Ant / KunModal); drop to `sm`/`md` for denser cards, `none` for a
 *  full-bleed surface (e.g. a card that's just a cover image). */
export type KunCardPadding = 'none' | 'sm' | 'md' | 'lg'

export interface KunCardProps {
  isHoverable?: boolean
  clickable?: boolean
  href?: string
  isTransparent?: boolean
  bordered?: boolean
  /** Inner padding. Default `lg` (24px). */
  padding?: KunCardPadding
  className?: string
  contentClass?: string
  rounded?: KunUIRounded
  color?: KunUIColor | 'background'
  /**
   * Legacy dark-mode border toggle.
   * @deprecated No-op since 0.18.0. Every neutral border now resolves to the
   * unified `--color-kun-border` token (the `border-kun` utility), which already
   * flips light↔dark — so the old light-translucent / dark-solid split this prop
   * toggled is gone. Safe to remove from call sites.
   */
  darkBorder?: boolean
}

export type KunModalSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

//   auto   — bottom sheet below `md`, centred dialog at `md` and up (default)
//   center — centred at every width
//   top    — near the top edge at every width
export type KunModalPlacement = 'auto' | 'center' | 'top'

export interface KunModalProps {
  className?: string
  innerClassName?: string
  /** Rendered as the panel's `<h2>` and wired to `aria-labelledby`, so the name
   *  a screen reader announces is the one on screen. Prefer it over `ariaLabel`. */
  title?: string
  /** Rendered under the title and wired to `aria-describedby` — the supporting
   *  line a `role="alertdialog"` is required to point at. */
  description?: string
  /** Whether a backdrop click or Escape closes the dialog. `role="alertdialog"`
   *  stops the BACKDROP from dismissing (a click that lands on the dim area is
   *  not an answer) while Escape still cancels, matching Radix and Reka. Pass
   *  `true` to opt the backdrop back in, `false` to turn both off.
   *  @default true (backdrop excluded when role="alertdialog") */
  isDismissable?: boolean
  /** Whether a platform close request dismisses the dialog — in practice
   *  Android's back button and back gesture, which close the dialog instead of
   *  leaving the page (the behaviour a native `<dialog>` already has). Desktop
   *  is unaffected: its only close request is Escape, handled separately. Turn
   *  this off for a dialog that is bound to a route and should let back
   *  navigate. Ignored when `isDismissable` is `false`.
   *  @default true */
  isCloseRequestDismissable?: boolean
  /** Whether dragging the phone sheet downwards dismisses it, and whether the
   *  drag handle that advertises the gesture is drawn. Only applies where the
   *  sheet exists — `placement="auto"` below `md`, on a touch-primary pointer —
   *  and only while the content is scrolled to the top, so a swipe over
   *  scrollable content still scrolls it. Follows `isDismissable`, so a
   *  `role="alertdialog"` cannot be swiped away any more than it can be clicked
   *  away.
   *  @default true */
  isSwipeDismissable?: boolean
  isShowCloseButton?: boolean
  withContainer?: boolean
  rounded?: KunUIRounded
  /** Max width of the panel (full = nearly the whole viewport). Default 'md'. */
  size?: KunModalSize
  /**
   * inside (default): the panel body scrolls, capped at 90dvh — 85dvh for an
   * `auto` sheet below `md`, which needs a wider tap-to-dismiss strip above it
   * — and never taller than the visible viewport, so the on-screen keyboard
   * can't bury it.
   * outside: the whole overlay scrolls — for panels taller than the viewport.
   */
  scrollBehavior?: 'inside' | 'outside'
  /**
   * Vertical alignment of the panel. Default 'auto' — a bottom sheet on phones,
   * a centred dialog from `md` up. Pass 'center' for the pre-2.19 behaviour of
   * centring at every width.
   */
  placement?: KunModalPlacement
  /**
   * ARIA role of the panel. Use 'alertdialog' for confirm/destructive prompts
   * that need an immediate response — it also flips the isDismissable default.
   * Default 'dialog'.
   */
  role?: 'dialog' | 'alertdialog'
  /** Accessible name for a dialog that draws its own heading inside the slot
   *  instead of passing `title`. Ignored when `title` is set (that wins, via
   *  `aria-labelledby`). With neither, KunUI warns in dev. */
  ariaLabel?: string
  /** Where focus goes when the dialog opens: a CSS selector matched inside the
   *  dialog, an element, or a function returning one. Without it, or when it
   *  finds nothing focusable, focus goes to the first element inside with an
   *  `autofocus` attribute (as a native `<dialog>` does), then to the first
   *  tabbable element. */
  initialFocus?: KunFocusTarget
  /** Where focus goes when the dialog closes. `true` returns it to the element
   *  that was focused when the dialog opened; `false` leaves it alone, so you
   *  can place it yourself; an element or a function returning one sends it
   *  there (falling back to `true` when the function returns nothing). Place
   *  it after a `nextTick` or an `await`: until the close is applied, the page
   *  outside the dialog is still inert and trapped, and a `focus()` made
   *  synchronously in `@close` is lost.
   *  @default true */
  returnFocus?: boolean | KunFocusElement | (() => HTMLElement | null | undefined)
}

// `& object` is for vue/compiler-sfc, which cannot resolve DOM types: it dropped
// a bare HTMLElement from the runtime prop types, and the production build drops
// the matching skipCheck, so a consumer's dev build warned "Expected Boolean |
// Function, got HTMLButtonElement". The intersection compiles to Object.
export type KunFocusElement = HTMLElement & object

/** A focus destination: a CSS selector matched inside the component, an
 *  element, or a function returning one. */
export type KunFocusTarget = string | KunFocusElement | (() => HTMLElement | null | undefined)

// ── Tab ────────────────────────────────────────────────────────────────
export type KunTabItem = {
  value: string
  textValue?: string
  icon?: string
  disabled?: boolean
  href?: string
}

//   underlined — bottom 2px sliding indicator (default)
//   solid      — selected tab gets a filled chip
//   bordered   — outer frame + selected tab outline
//   light      — selected tab gets a soft tinted background
//   pills      — each tab is an independent pill, selected fills color
export type KunTabVariant =
  | 'underlined'
  | 'solid'
  | 'bordered'
  | 'light'
  | 'pills'
export type KunTabColor = KunUIColor
export type KunTabSize = 'sm' | 'md' | 'lg'
export type KunTabOrientation = 'horizontal' | 'vertical'

// Generic over the item shape so callers can attach extra fields (a `dirty`
// flag, an unread count, …) and read them back — typed — in the `#tab` slot.
export interface KunTabProps<T extends KunTabItem = KunTabItem> {
  items: T[]
  variant?: KunTabVariant
  color?: KunTabColor
  size?: KunTabSize
  orientation?: KunTabOrientation
  /**
   * Fill the container's width. Horizontal tabs split it evenly, though none
   * gets narrower than its label; when they do not fit, the strip scrolls as
   * usual. In a vertical column every tab takes the full width. Either way,
   * `align` places each label inside its tab.
   */
  fullWidth?: boolean
  // JSDoc, not `//`: the default is orientation-aware (see `resolvedAlign`), so
  // it can't be a literal in `withDefaults` — which is the only place the docs
  // generator looks. The `@default` tag below is how it learns the real answer.
  /**
   * Horizontal alignment of each tab's content (icon + label) inside its box.
   * Mainly visible on vertical / full-width tabs, where the box is wider than
   * its content.
   *
   * @default "center" (horizontal) / "start" (vertical)
   */
  align?: 'start' | 'center' | 'end'
  disabled?: boolean
  disableAnimation?: boolean
  /**
   * Horizontal tabs ALWAYS contain their overflow (they scroll inside the
   * container instead of widening the page) — no flag needed. This opts a
   * *vertical* tab column into scrolling when it outgrows a bounded height.
   */
  scrollable?: boolean
  /**
   * When a horizontal tab strip overflows, float a chevron button on each
   * scrollable edge (in addition to the always-on edge fade). Set false to keep
   * just the fade — the strip still scrolls via swipe / wheel / keyboard.
   * Default true.
   */
  scrollButtons?: boolean
  iconSize?: string
  className?: string
  innerClassName?: string
  /**
   * ARIA id namespace shared with <KunTabPanel> (so a tab links to its panel via
   * aria-controls/labelledby). Set a distinct `name` per tab group on a page.
   */
  name?: string
}

// ── TabPanel / TabPanels ───────────────────────────────────────────────
export interface KunTabPanelProps {
  /** Which tab this panel belongs to (matches a KunTabItem `value`). */
  value: string
  /** The active tab value. Optional when wrapped in <KunTabPanels> (inherited). */
  active?: string
  /**
   * eager: SSR all panels, hide inactive (SEO-optimal, default).
   * lazy: render on first activation then keep. unmount: only active in DOM.
   */
  mount?: 'eager' | 'lazy' | 'unmount'
  /** Alias for mount="eager" — familiar from Radix/Reka/MUI. */
  forceMount?: boolean
  /**
   * How inactive eager/lazy panels hide. until-found (default) keeps them
   * findable by in-page search + deep links; display is plain display:none.
   */
  hiddenStrategy?: 'until-found' | 'display'
  /**
   * Mark this panel as loading (async / lazy data still resolving). Dims the
   * panel to 0.5 opacity, makes it inert (no pointer/keyboard interaction) and
   * sets aria-busy for screen readers. The dim uses a *delayed* fade (the React
   * useDeferredValue trick) so a fast load finishes before it becomes visible —
   * no flicker; only a genuinely slow load dims. This is the "stale-while-
   * revalidate" mechanism only: the library dims what's there, YOU decide when
   * `loading` is true and render the skeleton (e.g. via <KunSkeleton>) for a
   * first load where there is no prior content to dim.
   */
  loading?: boolean
  name?: string
  className?: string
}

export interface KunTabPanelsProps {
  mount?: 'eager' | 'lazy' | 'unmount'
  hiddenStrategy?: 'until-found' | 'display'
  name?: string
}

// ── Tooltip ────────────────────────────────────────────────────────────
export interface KunTooltipProps {
  text?: string
  position?: 'top' | 'bottom' | 'left' | 'right'
  className?: string
  delayShow?: number
  delayHide?: number
  hideOnMobile?: boolean
  rounded?: KunUIRounded
  /** Render a caret pointing at the trigger. */
  showArrow?: boolean
  /** A keyboard shortcut shown after the text as KunKbd keys, e.g. `'Mod+K'`
   *  for "Search ⌘K". Display only — binding the key is yours. */
  shortcut?: string
}

// ── Kbd ────────────────────────────────────────────────────────────────
export interface KunKbdProps {
  /** Key combination, rendered for the viewer's platform: `+` joins a chord
   *  and a space separates a sequence (`'Mod+K'`, `'Shift+Delete'`, `'G G'`).
   *  `Mod` is ⌘ on Apple and Ctrl elsewhere; the server renders Ctrl and a Mac
   *  switches after mount. Screen readers hear key names, not glyphs. Without
   *  it, the default slot is shown as one key. */
  keys?: string
  /** `keycap` draws each key as a cap. `plain` is one line of muted text, the
   *  way a menu shows a shortcut: `⇧⌘Z` on Apple, `Ctrl+Shift+Z` elsewhere.
   *  @default 'keycap' */
  variant?: 'keycap' | 'plain'
}

// ── Popover ────────────────────────────────────────────────────────────
// Placement is passed straight to floating-ui, so every side aligns and (with
// `autoPosition`, the default) flips + shifts to stay on-screen while `size()`
// caps its height to the room available. The `right-*` / `left-*` sides make a
// side-anchored flyout (e.g. a navigation rail's hover menu) a first-class use
// of KunPopover instead of hand-rolled `absolute left-full` positioning.
export type KunPopoverPosition =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'right'
  | 'right-start'
  | 'right-end'
  | 'left'
  | 'left-start'
  | 'left-end'

export interface KunPopoverProps {
  position?: KunPopoverPosition
  innerClass?: string
  /**
   * Make the trigger anchor span its container instead of shrinking to its
   * content. Both wrapper divs switch from `inline-block` to `block w-full`, so a
   * full-width trigger (e.g. a `fullWidth` KunButton or a split button) can
   * actually fill the width. Default `false` (inline, content-width).
   */
  fullWidth?: boolean
  /**
   * Avoid viewport collisions: flip to the opposite side, shift along the edge,
   * and cap height/width to the available space so tall content scrolls instead
   * of overflowing. Default `true`. Set `false` to honour `position` verbatim.
   */
  autoPosition?: boolean
  rounded?: KunUIRounded
  /** Accessible name of the panel (`role="dialog"` needs one). Without it the
   *  panel is named after its trigger. */
  ariaLabel?: string
  /** Render a caret pointing at the trigger. */
  showArrow?: boolean
  /**
   * Force a fully OPAQUE panel, ignoring a globally-lowered `--kun-surface-opacity`
   * (which sites with a background image use to frost surfaces). Menus/popovers over
   * a busy background usually want this for legibility. Default `false` (follows the
   * global surface opacity). Note: setting `--kun-surface-opacity:1` on the panel
   * yourself does NOT work — Tailwind resolves the themed colour at `:root`.
   */
  opaque?: boolean
  /**
   * How the popover opens. `'click'` (default) toggles + moves focus into the
   * panel. `'hover'` opens on mouse hover with a coordinate safe-triangle so you
   * can reach the panel without it closing — for navigation menus. Hover never
   * steals focus; click/keyboard/Esc still work, and touch falls back to click.
   */
  trigger?: 'click' | 'hover'
  /** `trigger="hover"`: ms before a hover opens. Default 100. */
  openDelay?: number
  /** `trigger="hover"`: ms grace after leaving (crosses the gap). Default 120. */
  closeDelay?: number
  /** `trigger="hover"`: shared id so a row of menus switches instantly between
   *  siblings and only one is open at a time (menu-bar behaviour). */
  group?: string
}

// ── HoverCard ──────────────────────────────────────────────────────────
export interface KunHoverCardProps {
  /** Placement relative to the trigger. */
  position?: KunPopoverPosition
  /** Classes for the floating panel. */
  innerClass?: string
  /**
   * Avoid viewport collisions: flip to the opposite side, shift along the edge,
   * and cap height/width to the available space so tall content scrolls instead
   * of overflowing. Set `false` to honour `position` verbatim.
   */
  autoPosition?: boolean
  /** Corner radius of the card. Left unset it follows the app-wide config. */
  rounded?: KunUIRounded
  /** Render a caret pointing at the trigger. */
  showArrow?: boolean
  /**
   * Force a fully opaque panel, ignoring a globally lowered
   * `--kun-surface-opacity`. See KunPopover's `opaque`.
   */
  opaque?: boolean
  /** ms a mouse must rest on the trigger, or keyboard focus stay on it, before
   *  the card opens. */
  openDelay?: number
  /** ms grace after the pointer leaves the trigger or the card, long enough to
   *  cross the gap between them. */
  closeDelay?: number
  /**
   * Shared id for a list of cards (every author avatar on a page): only one is
   * open at a time, and once one is open, moving to a sibling switches at once
   * instead of waiting out `openDelay` again.
   */
  group?: string
  /** Render the trigger alone, with no card and no listeners. For a trigger
   *  that has nothing to preview, such as a deleted user. */
  disabled?: boolean
}

// ── Image ──────────────────────────────────────────────────────────────
export interface KunImageProps {
  /** Image URL. Under Nuxt it is handed to the injected `<NuxtImg>`, so a
   *  provider path or a remote URL both work. */
  src: string
  /** Alternative text. Write the empty string for a decorative image so
   *  screen readers skip it. */
  alt?: string
  /** Shown if `src` fails to load (broken URL, 404). Resets when `src` changes. */
  fallbackSrc?: string
  /** Native loading hint. `lazy` defers the fetch until the image nears the
   *  viewport; use `eager` for anything above the fold. */
  loading?: 'lazy' | 'eager'
  /** Classes for the WRAPPER element (the box that holds the skeleton and the
   *  aspect ratio). Extra classes, merged after the component's own classes
   *  so yours wins the conflict — KunUI's `rounded-kun-*` / `shadow-kun-*`
   *  scales included. */
  className?: string
  /** Accessible name, when it has to differ from `alt`. */
  ariaLabel?: string
  /** Intrinsic width. Set it together with `height` so the browser reserves
   *  the box and the page does not shift as the image arrives. */
  width?: string | number
  /** Intrinsic height. See `width`. */
  height?: string | number
  /**
   * Renders a sibling skeleton overlay while loading (Radix-Avatar
   * 3-state machine). Default true; set false for a bare element.
   */
  skeleton?: boolean
  /** A ThumbHash (base64) → a placeholder shown until the image loads, then
   *  cross-faded out. Server-rendered HTML carries only the hash's average colour;
   *  after mount the client decodes the blurred preview and fades it in over that
   *  colour, skipping it when the image is already loaded. An invalid hash falls
   *  back to the pulse skeleton. Implies the wrapper even with `skeleton: false`. */
  thumbhash?: string
  /**
   * CSS aspect-ratio on the wrapper, e.g. "16 / 9". When set the image
   * is absolutely positioned and fills the box.
   */
  aspectRatio?: string
  /** How the image fills its box once `aspectRatio` or an explicit size gives
   *  it one. */
  objectFit?: 'cover' | 'contain' | 'fill' | 'none' | 'scale-down'
  /** Classes for the inner image (wrapper gets `className`). */
  imageClassName?: string
  /** Native `decoding` hint. `async` keeps a large image from blocking the
   *  frame it lands in. */
  decoding?: 'sync' | 'async' | 'auto'
  /** Native fetch priority. `high` for the one image that is the page's LCP;
   *  leave the rest alone. */
  fetchpriority?: 'high' | 'low' | 'auto'
  /** Blur-up placeholder generated by @nuxt/image — `true` for the default, a
   *  blur radius, or `[w, h, q, b]`. Only applied when an image component is
   *  injected (Nuxt); the native `<img>` default ignores it. */
  placeholder?:
    | string
    | number
    | boolean
    | [w: number, h: number, q?: number, b?: number]
  /** Output format to transcode to (`webp`, `avif`, …), via @nuxt/image.
   *  Nuxt only. */
  format?: string
  /** Compression quality passed to @nuxt/image, 1–100. Nuxt only. */
  quality?: string | number
  /** Emit a `<link rel="preload">` for this image, via @nuxt/image — for the
   *  one image that is the page's LCP. Nuxt only. */
  preload?: boolean | { fetchPriority: 'auto' | 'high' | 'low' }
  /** Which @nuxt/image provider resolves the URL. Nuxt only. */
  provider?: 'ipx' | 'none' | (string & {})
  /** Pixel densities to generate, e.g. `'x1 x2'`, via @nuxt/image. Nuxt
   *  only. */
  densities?: string
  /** Responsive `sizes` hint for @nuxt/image. Nuxt only. */
  sizes?: string
}

export interface KunImageNativeProps {
  src: string
  alt?: string
  loading?: 'lazy' | 'eager'
  ariaLabel?: string
  width?: string | number
  height?: string | number
  className?: string
}

// ── Link ───────────────────────────────────────────────────────────────
export interface KunLinkProps {
  href?: string
  to?: string | Record<string, string>
  color?: KunUIColor
  underline?: 'none' | 'hover' | 'always'
  size?: KunUISize
  className?: string
  /**
   * `rel` for the rendered link. Replaces the default rather than adding to
   * it, matching NuxtLink: with `target="_blank"` and no `rel`, KunUI emits
   * `noopener noreferrer`; passing `rel="noopener"` emits exactly that, which
   * is how you keep the `Referer` header (analytics on the other side count
   * the visit as a referral instead of direct traffic). `noopener` is still
   * added back to any `_blank` link unless the value contains the spec's
   * `opener` token; `rel=""` removes the attribute entirely.
   * @default undefined
   */
  rel?: string
  target?: '_blank' | '_self' | '_parent' | '_top'
  isShowAnchorIcon?: boolean
}

// ── NavItem ────────────────────────────────────────────────────────────
export interface KunNavItemProps {
  /** The destination's name, shown under or beside the icon. */
  label: string
  /** Iconify name of the icon, e.g. `lucide:compass`. The `#icon` slot
   *  replaces it — wrap the icon in a `KunBadge` there to show an unread
   *  count on it. */
  icon?: string
  /** Where the item goes. It renders as a link, through the configured link
   *  component; without it the item is a button and `click` is the action. */
  href?: string
  /** Marks the page the user is on: the item turns `flat` in `color`, or,
   *  `stacked`, a pill in `color` marks its icon. It says so to assistive
   *  technology with `aria-current="page"`. KunUI does not read the route; the
   *  app decides which item is current. */
  current?: boolean
  /** Icon over label, as a rail or a bottom bar draws a destination. Off,
   *  the icon sits beside the label, as a sidebar row draws it. */
  stacked?: boolean
  /** Colour of the current item. Every other item stays neutral. */
  color?: KunUIColor
  /** Blocks clicks and navigation and dims the item. */
  disabled?: boolean
  /** Extra classes for the underlying KunButton, merged last so yours win. */
  className?: string
}

// ── Divider ────────────────────────────────────────────────────────────
export interface KunDividerProps {
  orientation?: 'horizontal' | 'vertical'
  color?: KunUIColor
  borderStyle?: 'solid' | 'dashed'
  className?: string
  /** Legacy opt-in for the divider's inline label.
   *  @deprecated No-op — a label renders automatically when default-slot content
   *  is present. */
  withLabel?: boolean
}

// ── Badge ──────────────────────────────────────────────────────────────
export interface KunBadgeProps {
  variant?: 'dot' | 'count'
  count?: number
  max?: number
  showZero?: boolean
  show?: boolean
  color?: KunUIColor
  size?: 'sm' | 'md' | 'lg'
  placement?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
  className?: string
  /**
   * Accessible name (e.g. "5 条未读"). Without an anchor slot the badge renders
   * standalone (inline), not as a corner overlay.
   */
  ariaLabel?: string
}

// ── Chip ───────────────────────────────────────────────────────────────
export interface KunChipProps {
  className?: string
  color?: KunUIColor
  size?: KunUISize
  variant?: KunUIVariant
  /** Render a × that emits `close` (removable tag — filters, tag inputs). */
  closable?: boolean
  disabled?: boolean
}

// ── Progress ───────────────────────────────────────────────────────────
export interface KunProgressProps {
  value?: number
  max?: number
  variant?: KunUIVariant | 'gradient' | 'circle' | 'striped'
  color?: KunUIColor
  size?: KunUISize
  rounded?: KunUIRounded
  showLabel?: boolean
  indeterminate?: boolean
  className?: string
  /** Accessible name for the progressbar (e.g. "Upload progress"). */
  ariaLabel?: string
}

// ── Info ───────────────────────────────────────────────────────────────
export interface KunInfoProps {
  /** Plain-text heading. For markup inside the heading (a link, a badge) use
   *  the `title` slot — it renders in the same row, after this text. */
  title?: string
  /** Plain-text body, rendered as one `<p>`. There is no `description` slot:
   *  rich body content goes in the DEFAULT slot, which renders directly under
   *  this paragraph. Passing both keeps both. */
  description?: string
  className?: string
  color?: KunUIColor
  /** Visual treatment. `solid` / `shadow` fill the box and take a
   *  contrast-correct foreground; `flat`, `light` and `bordered` use a soft
   *  tint of the colour with dark coloured text. */
  variant?: KunUIVariant
  /** Bundled icon name, e.g. `lucide:info`. Only the icons compiled into
   *  ui-core exist — an unbundled name renders nothing. */
  icon?: string
  /** Corner radius. When unset it follows the nearest KunUIConfigProvider's
   *  `rounded`, not a fixed value. */
  rounded?: KunUIRounded
}

// ── Banner ─────────────────────────────────────────────────────────────
export interface KunBannerProps {
  /** The one sentence the banner carries. For markup (a link, bold text) use
   *  the default slot, which renders in its place. */
  text?: string
  /** Semantic colour of the strip. */
  color?: KunUIColor
  /** `solid` fills the strip with the colour and a contrast-correct
   *  foreground; `flat` is a soft tint with coloured text. */
  variant?: 'solid' | 'flat'
  /** `md` is a 40px strip with `text-sm`. `sm` is a 32px strip with `text-xs`
   *  and tighter padding, for a standing notice (a content-mode reminder)
   *  that should not take a phone screen's worth of space once it wraps. In
   *  `sm`, put a `size="xs"` button in `#actions` so it fits the strip. */
  size?: 'sm' | 'md'
  /** Bundled icon name shown before the text, e.g. `lucide:info`. Only the
   *  icons compiled into ui-core exist — an unbundled name renders nothing. */
  icon?: string
  /** Draw a close button. Closing sets `v-model` to `false` and emits `close`;
   *  the banner collapses and the page below moves up. */
  closable?: boolean
  /** Remember the open state in `localStorage` under this key, so a banner the
   *  user closed stays closed after a reload, and setting `v-model` back to
   *  `true` clears the record. Give each announcement its own key: a new key
   *  shows again to everyone who closed the old one. Characters other than
   *  letters, digits, `-` and `_` become `-`. A small inline script rendered
   *  in front of the banner hides a closed one before first paint, so a
   *  server-rendered page neither flashes it nor shifts. */
  storageKey?: string
  /** CSP nonce for that inline script. Under a `script-src` that forbids
   *  inline scripts and has no nonce for it, a closed banner shows until
   *  hydration removes it. */
  nonce?: string
  /** Accessible name of the banner's region landmark.
   *  @default locale banner.label */
  ariaLabel?: string
  className?: string
}

// ── Loading ────────────────────────────────────────────────────────────
export interface KunLoadingProps {
  loading?: boolean
  /** Text under the spinner / mascot.
   *  @default locale loading.description */
  description?: string
  /** Image shown while loading. Defaults to a bundled mascot (base64 data
   *  URI — no network request, no consumer asset needed), whose box is
   *  reserved before it decodes. Pass any URL or data URI to override.
   *  @default KUN_LOADING_IMAGE */
  src?: string
  /**
   * Render a compact spinner icon instead of the full mascot image — for
   * small inline loading states (next to a button, a table cell, etc.).
   */
  spinner?: boolean
  /** Spinner size (spinner mode only). Default 'md'. */
  size?: KunUISize
}

// ── Input ──────────────────────────────────────────────────────────────
export interface KunInputProps {
  label?: string
  type?: string
  color?: KunUIColor
  className?: string
  placeholder?: string
  /** Helper text below the field.
   *  @deprecated Use `description` (unified across all KunUI form controls). */
  helperText?: string
  /** Helper text below the field (hidden when `error` is set). Canonical name. */
  description?: string
  error?: string
  /** Mark the field invalid (danger ring) without showing an error message. */
  isInvalid?: boolean
  /** Show an X button to clear the value when non-empty. */
  isClearable?: boolean
  /** For type="password": render an eye toggle to reveal/hide the value. */
  revealPassword?: boolean
  size?: KunUISize
  required?: boolean
  disabled?: boolean
  /**
   * Legacy dark-mode border toggle.
   * @deprecated No-op since 0.18.0. Every neutral border now resolves to the
   * unified `--color-kun-border` token (the `border-kun` utility), which already
   * flips light↔dark — so the old light-translucent / dark-solid split this prop
   * toggled is gone. Safe to remove from call sites.
   */
  darkBorder?: boolean
  /**
   * Focus the field on mount. Focus is moved with `preventScroll`, so it never
   * jogs the page: an autofocused input inside a popover is at the document
   * origin until Floating UI has positioned it, and letting the browser scroll
   * to it there threw the page to the top.
   */
  autofocus?: boolean
  rounded?: KunUIRounded
}

// ── Textarea ───────────────────────────────────────────────────────────
export interface KunTextareaProps {
  /**
   * Focus-ring accent (the resting border/text stay neutral). Default 'default'.
   */
  color?: KunUIColor
  /** Placeholder text. It is not a label — pair it with `label` or
   *  `ariaLabel`. */
  placeholder?: string
  /** Visible label above the field, tied to it by `id` so a click focuses the
   *  textarea. */
  label?: string
  /**
   * Accessible name when there is no visible `label` (`aria-label` is the same
   * prop). Every other attribute you pass — `aria-describedby`, `autocomplete`,
   * `spellcheck`, `enterkeyhint`, `id`, `data-*`, listeners — lands on the
   * `<textarea>`; only `class` and `style` stay on the wrapper, so
   * `[&_textarea]:…` selectors and flex sizing keep working.
   */
  ariaLabel?: string
  /** Native form field name, for an uncontrolled `<form>` submit. */
  name?: string
  /** Helper text below the field.
   *  @deprecated Use `description` (unified across all KunUI form controls). */
  hint?: string
  /** Helper text below the field (hidden when `error` is set). Canonical name. */
  description?: string
  /** Error message below the field. Setting it also paints the invalid state
   *  and hides `description`. */
  error?: string
  /** Ceiling for `autoGrow`, any CSS length (e.g. `"12rem"`). The field
   *  scrolls internally past it instead of growing forever. */
  maxHeight?: string
  /** Blocks input and dims the field. */
  disabled?: boolean
  /** Value is selectable and copyable but not editable — unlike `disabled`,
   *  it stays focusable and is still submitted. */
  readonly?: boolean
  /** Marks the field required for native validation and assistive tech. */
  required?: boolean
  /**
   * Focus the field on mount. Focus is moved with `preventScroll`, so it never
   * jogs the page: an autofocused input inside a popover is at the document
   * origin until Floating UI has positioned it, and letting the browser scroll
   * to it there threw the page to the top.
   */
  autofocus?: boolean
  /** Show a live character counter in the field's corner: `used/maxlength`
   *  when `maxlength` is set, the bare count otherwise. */
  showCharCount?: boolean
  /** Grow the field with its content up to `maxHeight`, instead of scrolling
   *  at a fixed `rows`. */
  autoGrow?: boolean
  /** Initial visible rows — the field's height before `autoGrow` takes over. */
  rows?: number
  /** Native maximum length; unset, the field takes any length. Also the
   *  denominator of `showCharCount`. */
  maxlength?: number
  /** Native minimum length, enforced by form validation. */
  minlength?: number
  /** Which way the user may drag the native resize handle. */
  resize?: 'none' | 'vertical' | 'horizontal' | 'both'
  /**
   * Legacy dark-mode border toggle.
   * @deprecated No-op since 0.18.0. Every neutral border now resolves to the
   * unified `--color-kun-border` token (the `border-kun` utility), which already
   * flips light↔dark — so the old light-translucent / dark-solid split this prop
   * toggled is gone. Safe to remove from call sites.
   */
  darkBorder?: boolean
  /** Corner radius. Unset follows the app-wide config (default `md`). */
  rounded?: KunUIRounded
  /** Height, padding and font size, on the shared form-control scale. */
  size?: KunUISize
}

// ── NumberInput ────────────────────────────────────────────────────────
export interface KunNumberInputProps {
  /** Lower bound. The value is clamped to it, and the − stepper stops there. */
  min?: number
  /** Upper bound. The value is clamped to it, and the + stepper stops there. */
  max?: number
  /** Increment applied by the steppers and by ArrowUp / ArrowDown. */
  step?: number
  /** Height, padding and font size, on the shared form-control scale. */
  size?: KunUISize
  /** Focus-ring accent; the resting border stays neutral. */
  color?: KunUIColor
  /** Visible label above the field. */
  label?: string
  /** Placeholder shown while the field is empty. */
  placeholder?: string
  /** Error message below the field. Setting it also paints the invalid state
   *  and hides `description`. */
  error?: string
  /** Helper text below the field (hidden when `error` is set). */
  description?: string
  /** Paint the invalid state without printing a message — for when the error
   *  is shown elsewhere (a form summary). */
  isInvalid?: boolean
  /** Blocks input and dims the field, steppers included. */
  disabled?: boolean
  /** Value is selectable but not editable, and the steppers do nothing. */
  readonly?: boolean
  /** Marks the field required for native validation and assistive tech. */
  required?: boolean
  /** Show the −/+ stepper buttons (default true). */
  controls?: boolean
  /** Round/display to this many decimal places. */
  precision?: number
  /**
   * Legacy dark-mode border toggle.
   * @deprecated No-op since 0.18.0. Every neutral border now resolves to the
   * unified `--color-kun-border` token (the `border-kun` utility), which already
   * flips light↔dark — so the old light-translucent / dark-solid split this prop
   * toggled is gone. Safe to remove from call sites.
   */
  darkBorder?: boolean
  /** Corner radius. Unset follows the app-wide config (default `md`). */
  rounded?: KunUIRounded
  /** Native form field name (emits a hidden input mirroring the value). */
  name?: string
  /** Accessible name, for a field with no visible `label`. */
  ariaLabel?: string
}

// ── PinInput (OTP) ─────────────────────────────────────────────────────
export interface KunPinInputProps {
  /** Number of cells (code length). */
  length?: number
  /** numeric → digits only + inputmode numeric; text → any single char. */
  type?: 'numeric' | 'text'
  /** Render each filled cell as a • (one-time codes / passcodes). */
  mask?: boolean
  size?: KunUISize
  color?: KunUIColor
  disabled?: boolean
  /** Mark every cell invalid (danger ring). */
  isInvalid?: boolean
  /**
   * Focus the first cell on mount. Focus is moved with `preventScroll` (see
   * KunInput), so a code field below the fold never yanks the page to itself.
   */
  autofocus?: boolean
  placeholder?: string
  rounded?: KunUIRounded
  /** Native form field name (emits a hidden input mirroring the joined value). */
  name?: string
  /** Accessible name for the group; each cell appends its position to it.
   *  @default locale pinInput.label */
  ariaLabel?: string
}

// ── Autocomplete (combobox) ────────────────────────────────────────────
export interface KunAutocompleteOption {
  value: string
  label: string
  disabled?: boolean
}

// Generic over the option shape so callers can attach extra fields (avatar,
// description, …) and read them back — typed — in the `#option` scoped slot.
export interface KunAutocompleteProps<
  T extends KunAutocompleteOption = KunAutocompleteOption,
> {
  /**
   * Focus-ring accent (the resting border/text stay neutral). Default 'default'.
   */
  color?: KunUIColor
  options: readonly T[]
  label?: string
  placeholder?: string
  error?: string
  /** Helper text below the field (hidden when `error` is set). */
  description?: string
  isInvalid?: boolean
  disabled?: boolean
  size?: KunUISize
  /** Corner radius. When unset it follows the nearest KunUIConfigProvider's
   *  `rounded`. `full` means a pill, which is only defined for the single-line
   *  trigger — the floating panel falls back to `lg`, because `9999px` on an
   *  n-row panel is clamped by the browser to half its short side. Every other
   *  bucket applies to both. */
  rounded?: KunUIRounded
  /**
   * Legacy dark-mode border toggle.
   * @deprecated No-op since 0.18.0. Every neutral border now resolves to the
   * unified `--color-kun-border` token (the `border-kun` utility), which already
   * flips light↔dark — so the old light-translucent / dark-solid split this prop
   * toggled is gone. Safe to remove from call sites.
   */
  darkBorder?: boolean
  clearable?: boolean
  /** Accept a value the user typed that is not in `options` (free text). */
  allowCustomValue?: boolean
  /**
   * Skip built-in label filtering — you control `options` from `@search`
   * (remote/async suggestions). Default false (client-side filter).
   */
  manualFilter?: boolean
  /** Shown when the filter matches nothing.
   *  @default locale autocomplete.noResult */
  noResultText?: string
  /**
   * Async data source: show a loading spinner in the dropdown (instead of
   * `noResultText`) while a remote `@search` request is in flight. Drive it from
   * your fetch — set true when the request starts, false when the results land.
   */
  loading?: boolean
  /** Text under the loading spinner.
   *  @default locale autocomplete.loading */
  loadingText?: string
  /**
   * Debounce the `@search` emit by N ms; the input text still updates instantly
   * (a responsive field). 0 (default) emits on every keystroke — set e.g. 300
   * for remote sources so you fetch once the user pauses, not per keypress.
   */
  debounce?: number
  name?: string
  ariaLabel?: string
}

// ── Switch ─────────────────────────────────────────────────────────────
export interface KunSwitchProps {
  /** Visible text beside the switch; the `<label>` wraps the input, so it is also the switch's accessible name. */
  label?: string
  /**
   * Accessible name when there is no visible `label` — e.g. a switch in a
   * table cell whose column header says what it toggles. Without one of the
   * two, a screen reader announces only "switch".
   */
  ariaLabel?: string
  disabled?: boolean
  className?: string
  labelClassName?: string
  size?: KunUISize
  /** Error message (red text below). Takes precedence over description. */
  error?: string
  /** Helper text below the switch (hidden when `error` is set). */
  description?: string
}

// ── CheckBox ───────────────────────────────────────────────────────────
export interface KunCheckBoxProps {
  color?: KunUIColor
  type?: 'single' | 'multiple'
  label?: string
  id?: string
  name?: string
  value?: string | number | boolean
  disabled?: boolean
  /**
   * Tri-state "some but not all" (e.g. a select-all parent). Visual dash that
   * overrides the check; the underlying input stays unchecked until toggled.
   */
  indeterminate?: boolean
  /**
   * Error message (red text below + danger box). Takes precedence over description.
   */
  error?: string
  /** Helper text below the control (hidden when `error` is set). */
  description?: string
  className?: string
  size?: KunUISize
}

// ── Slider ─────────────────────────────────────────────────────────────
export interface KunSliderMark {
  value: number
  label?: string
}

export interface KunSliderProps {
  min?: number
  max?: number
  step?: number
  size?: KunUISize
  color?: KunUIColor
  disabled?: boolean
  /** Visible field label (rendered above the track, associates the slider). */
  label?: string
  /**
   * Accessible name when there is no visible label (role="slider" needs a name).
   */
  ariaLabel?: string
  /**
   * Error message (red text below + danger fill). Takes precedence over description.
   */
  error?: string
  /** Helper text below the track (hidden when `error` is set). */
  description?: string
  /**
   * Tick marks under the track. Pass numbers (or {value,label}) within [min,max].
   */
  marks?: (number | KunSliderMark)[]
  /** Show a value bubble above the thumb while hovering / dragging / focused. */
  showTooltip?: boolean
  /** Always render the current value next to the label. */
  showValue?: boolean
  /** Format the value shown in the tooltip / value readout. */
  formatValue?: (value: number) => string
}

// ── RadioGroup ─────────────────────────────────────────────────────────
export type KunRadioValue = string | number
// classic = dot + label list · pill = choice chips (Material "choice chips",
// single-select) · card = bordered/tinted card (with optional icon).
export type KunRadioVariant = 'classic' | 'pill' | 'card'
export type KunRadioOrientation = 'vertical' | 'horizontal'

export interface KunRadioOption<T extends KunRadioValue = KunRadioValue> {
  value: T
  label: string
  description?: string
  // Icon name (e.g. `lucide:layout-grid`) rendered by `card` / `pill` variants.
  icon?: string
  disabled?: boolean
}

export interface KunRadioGroupProps<T extends KunRadioValue = KunRadioValue> {
  options: readonly KunRadioOption<T>[]
  ariaLabel?: string
  label?: string
  variant?: KunRadioVariant
  orientation?: KunRadioOrientation
  color?: KunUIColor
  size?: KunUISize
  /** `card` variant only — it is the only variant with a surface of its own to
   *  round. `classic` is a dot plus a label, and `pill` is a pill by
   *  definition; both ignore this. */
  rounded?: KunUIRounded
  /**
   * `card` variant only: drop the radio-dot indicator and signal selection with
   * the tinted border/fill alone (the icon-card look). No effect on classic/pill.
   */
  hideIndicator?: boolean
  disabled?: boolean
  error?: string
  className?: string
}

// ── CheckBoxGroup ──────────────────────────────────────────────────────
// Multi-select sibling of RadioGroup (WAI-ARIA checkbox-group semantics):
// use this — NOT a ToggleGroup — for a multi-select FORM field, so the value
// is a real array the form submits. Same three variants as RadioGroup.
export type KunCheckBoxGroupValue = string | number
export type KunCheckBoxGroupVariant = 'classic' | 'pill' | 'card'
export type KunCheckBoxGroupOrientation = 'vertical' | 'horizontal'
export type KunCheckBoxGroupInvalidReason = 'max-reached'

export interface KunCheckBoxGroupOption<
  T extends KunCheckBoxGroupValue = KunCheckBoxGroupValue,
> {
  value: T
  label: string
  description?: string
  icon?: string
  disabled?: boolean
}

export interface KunCheckBoxGroupProps<
  T extends KunCheckBoxGroupValue = KunCheckBoxGroupValue,
> {
  /** The selectable options. `value` is what lands in the model; `label` is
   *  shown, and `description` / `icon` / `disabled` are optional per option. */
  options: readonly KunCheckBoxGroupOption<T>[]
  /** Accessible name for the group. Not needed when `label` is set — that
   *  becomes the group's name. */
  ariaLabel?: string
  /** Visible label above the group, wired to it with `aria-labelledby`. */
  label?: string
  /** Presentation: `classic` box + label, `pill` filter chips, `card`
   *  bordered cards with an optional icon. */
  variant?: KunCheckBoxGroupVariant
  /** Stack the options vertically, or wrap them in a row. */
  orientation?: KunCheckBoxGroupOrientation
  /** Semantic colour of the selected state and the focus ring. */
  color?: KunUIColor
  /** Box, icon and text scale — shared with KunCheckBox and KunRadioGroup, so
   *  equal `size` renders identically across the three. */
  size?: KunUISize
  /** `card` variant only — it is the only variant with a surface of its own to
   *  round. `classic` is a box plus a label, and `pill` is a pill by
   *  definition; both ignore this. */
  rounded?: KunUIRounded
  /**
   * Cap on how many options can be selected at once. A click that would exceed
   * it is blocked and emits `invalid` with `'max-reached'` (already-selected
   * options can still be toggled off).
   */
  max?: number
  /**
   * `card` variant only: drop the checkbox-box indicator, signal selection with
   * the tinted border/fill alone (the icon-card look).
   */
  hideIndicator?: boolean
  /** Blocks the whole group and dims it. A single option is disabled through
   *  its own `disabled`. */
  disabled?: boolean
  /** Error message below the group. */
  error?: string
  /** Extra classes, merged after the component's own classes so yours wins
   *  the conflict — KunUI's `rounded-kun-*` / `shadow-kun-*` scales included. */
  className?: string
}

// ── Select ─────────────────────────────────────────────────────────────
export type KunSelectValue = string | number

export interface KunSelectOption<T extends KunSelectValue = KunSelectValue> {
  value: T
  label: string
  disabled?: boolean
}

// `T` is the value type; `O` is the option shape. `O` defaults to the plain
// option, but callers can pass a richer object (avatar, description, …) and read
// it back — typed — in the `#option` scoped slot.
/** Per-part class hooks for KunSelect, merged *after* the component's own
 *  classes, so your class wins the conflict. `cn()` is tailwind-merge taught
 *  KunUI's own scales as well as Tailwind's, so `rounded-full` overrides
 *  `rounded-kun-md`, `shadow-none` overrides `shadow-kun-sm`, and padding,
 *  colour, border colour, typography and layout all behave the same way. */
export interface KunSelectClassNames {
  /** The outer wrapper — the same target as the legacy `className`. */
  root?: string
  /** The trigger box: border, background, padding, focus ring. The
   *  `role="combobox"` element is the value inside it, beside the clear button. */
  trigger?: string
  /** The teleported popup surface. */
  popup?: string
  /** The `role="listbox"` `<ul>`. */
  list?: string
  /** Every `role="option"` `<li>`. */
  option?: string
  /** Each selected-value chip inside a `multiple` trigger. */
  chip?: string
}

/** Popup sizing. `'trigger'` matches the trigger exactly, `'auto'` sizes to the
 *  content with the trigger width as a floor, a number is a fixed px width. */
export type KunSelectPopupWidth = 'trigger' | 'auto' | number

export interface KunSelectProps<
  T extends KunSelectValue = KunSelectValue,
  O extends KunSelectOption<T> = KunSelectOption<T>,
> {
  /** Focus-ring accent (the resting border/text stay neutral). */
  color?: KunUIColor
  options: readonly O[]
  label?: string
  placeholder?: string
  error?: string
  /** Helper text under the field (hidden when `error` is set). */
  description?: string
  disabled?: boolean
  /**
   * Legacy dark-mode border toggle.
   * @deprecated No-op since 0.18.0. Every neutral border now resolves to the
   * unified `--color-kun-border` token (the `border-kun` utility), which already
   * flips light↔dark — so the old light-translucent / dark-solid split this prop
   * toggled is gone. Safe to remove from call sites.
   */
  darkBorder?: boolean
  ariaLabel?: string
  /** Extra classes for the outer wrapper. Use `classNames` to reach the trigger,
   *  popup, list, options or chips. */
  className?: string
  /** Corner radius. When unset it follows the nearest KunUIConfigProvider's
   *  `rounded`. `full` means a pill, which is only defined for the single-line
   *  trigger — the floating panel falls back to `lg`, because `9999px` on an
   *  n-row panel is clamped by the browser to half its short side. Every other
   *  bucket applies to both. */
  rounded?: KunUIRounded
  size?: KunUISize
  /** Multi-select: v-model becomes an array; the trigger shows removable chips
   *  and the list stays open while toggling. A chip's × is pointer-only; from
   *  the keyboard, Backspace or Delete on the focused trigger removes the last
   *  value, and a screen reader unticks the option in the list. */
  multiple?: boolean
  /** Render a filter input at the top of the list. Also the switch that enables
   *  `@search` / `manualFilter` — without it there is nothing to type into. */
  searchable?: boolean
  /** Show an X that resets the whole selection. The X is out of the Tab order
   *  but is a labelled button to a screen reader, so touch screen-reader users
   *  can reach it. From the keyboard, Backspace or Delete on the focused trigger
   *  clears a single Select (a `multiple` one removes its last value that way
   *  regardless). */
  clearable?: boolean
  /** Placeholder in the in-panel search box.
   *  @default locale select.searchPlaceholder */
  searchPlaceholder?: string
  /** Shown when the filter matches nothing.
   *  @default locale select.noResult */
  noResultText?: string
  /** Native form field name — emits hidden input(s) so the value is collected
   *  by the surrounding <form> / FormData. */
  name?: string
  /** Icon rendered before the value in the trigger — a filter glyph for a filter
   *  bar, a category glyph for a field. Must be one of the bundled icon names. */
  icon?: string
  /** Stretch the control to its container. Turn it off in a filter bar, so the
   *  trigger shrinks to its own content. The wrapper shrink-wraps its widest
   *  child, so a long `label`, `description` or `error` widens it too — a filter
   *  pill wants none of those.
   *  @default true */
  fullWidth?: boolean
  /** How many chips a `multiple` trigger renders before collapsing the rest into
   *  a `+N` badge. `0` renders no chips at all and the trigger reads
   *  `{placeholder} · {n}`, or a bare count when there is no placeholder — what
   *  a filter pill wants, and what keeps a filter bar from growing a row per
   *  selection. Unset renders every chip. */
  maxVisibleTags?: number
  /** Popup width. The default pins it to the trigger, which is wrong the moment
   *  the trigger is a short pill — a 90px trigger gets a 90px list. `'auto'`
   *  sizes to the content and keeps the trigger width as a floor. Every mode
   *  but `'trigger'` is capped to the viewport, so a fixed width chosen for a
   *  desktop layout cannot hang off the edge of a phone.
   *  @default 'trigger' */
  popupWidth?: KunSelectPopupWidth
  /** Per-part class hooks (root / trigger / popup / list / option / chip),
   *  merged after the component's own classes, so yours wins the conflict —
   *  KunUI's own `rounded-kun-*` / `shadow-kun-*` / `z-kun-*` scales included.
   *  `rounded` is still the right tool for the trigger and popup radius;
   *  `classNames.chip` is the only way to reach a chip. */
  classNames?: KunSelectClassNames
  /** Skip the built-in label filter — you own `options` and drive them from
   *  `@search` (remote/async suggestions). Requires `searchable`.
   *  @default false */
  manualFilter?: boolean
  /** Async data source: show a spinner in the list (instead of `noResultText`)
   *  while a remote `@search` request is in flight. Drive it from your fetch —
   *  true when the request starts, false when the results land. */
  loading?: boolean
  /** Text under the loading spinner.
   *  @default locale select.loading */
  loadingText?: string
  /** Debounce the `@search` emit by N ms; the filter field itself still updates
   *  instantly. 0 (default) emits on every keystroke — set e.g. 300 for a remote
   *  source so you fetch once the user pauses, not per keypress. */
  debounce?: number
}

// ── ContextMenu / Dropdown (shared item model) ─────────────────────────
export interface KunContextMenuItem {
  type?: 'item'
  key: string
  label: string
  icon?: string
  color?: KunUIColor
  disabled?: boolean
  // When set, the item renders as a real <a>/link (crawlable) instead of a
  // button — for navigational menus. Omit for action items.
  href?: string
  /** A keyboard shortcut shown at the item's end, e.g. `'Mod+C'` — ⌘C on
   *  Apple, Ctrl+C elsewhere. Display only: the app binds the key. */
  shortcut?: string
  /** Items of a submenu, opened by hover, → or a tap. One level only: a
   *  child cannot have children. An item with `children` never emits
   *  `select`; with no child items left it shows disabled. */
  children?: (Omit<KunContextMenuItem, 'children'> | KunMenuSeparator)[]
}

/** A dividing line between groups of items. Leading, trailing and repeated
 *  separators are dropped, so a filtered list stays clean. */
export interface KunMenuSeparator {
  type: 'separator'
  key?: string
}

/** One row of a KunContextMenu / KunDropdown: an item or a separator. */
export type KunMenuEntry = KunContextMenuItem | KunMenuSeparator

// Dropdown reuses the ContextMenu item model verbatim — one source of truth.
export type KunDropdownItem = KunContextMenuItem

export interface KunContextMenuProps {
  visible: boolean
  position?: { x: number; y: number } | null
  /** Items and separators; an item with `children` opens a submenu. */
  items?: KunMenuEntry[]
  width?: number
  padding?: number
}

// ── Drawer ─────────────────────────────────────────────────────────────
export type KunDrawerPlacement = 'left' | 'right' | 'top' | 'bottom'
export type KunDrawerSize = 'sm' | 'md' | 'lg' | 'xl' | 'full'

export interface KunDrawerProps {
  placement?: KunDrawerPlacement
  responsive?: boolean
  size?: KunDrawerSize
  /** Rendered in the header and wired to `aria-labelledby`. Prefer it over `ariaLabel`. */
  title?: string
  /** Accessible name for a drawer with no visible title. Ignored when `title`
   *  is set. With neither, KunUI warns in dev. */
  ariaLabel?: string
  isDismissable?: boolean
  /** Whether a platform close request dismisses the drawer — in practice
   *  Android's back button and back gesture, which close the drawer instead of
   *  leaving the page. Desktop is unaffected: its only close request is Escape,
   *  handled separately. Ignored when `isDismissable` is `false`.
   *  @default true */
  isCloseRequestDismissable?: boolean
  /** Whether swiping the drawer toward the edge it sits on dismisses it: down
   *  for `bottom` (including a `responsive` drawer that becomes a bottom sheet
   *  below `md`), up for `top`, left for `left`, right for `right`. Touch-primary
   *  pointers only. A swipe mostly across that axis is left alone, so a side
   *  drawer's list still scrolls; content that can still scroll the swipe's way
   *  keeps it, and so does an element whose `touch-action` reserves that axis
   *  for its own gesture, such as KunChatConversationItem's swipe actions. The
   *  bottom sheet also draws a drag handle. Ignored when `isDismissable` is
   *  `false`.
   *  @default true */
  isSwipeDismissable?: boolean
  isShowCloseButton?: boolean
  /** Wrap the default slot in a scrolling `p-6` body. Turn it off to lay out
   *  the panel yourself, e.g. a navigation or history list that runs edge to
   *  edge: the panel is a flex column, so give your scroller `flex-1
   *  overflow-y-auto`.
   *  @default true */
  withContainer?: boolean
  rounded?: KunUIRounded
  className?: string
  innerClassName?: string
}

// ── Copy ───────────────────────────────────────────────────────────────
export interface KunCopyProps {
  text: string
  name?: string
  variant?: KunUIVariant
  color?: KunUIColor
  size?: KunUISize
  rounded?: KunUIRounded
  className?: string
  /** Label shown briefly after a successful copy.
   *  @default locale copy.copied */
  copiedText?: string
}

// ── Rating ─────────────────────────────────────────────────────────────
export interface KunRatingProps {
  max?: number
  readonly?: boolean
  disabled?: boolean
  size?: 'sm' | 'md' | 'lg'
  ariaLabel?: string
}

// ── Reaction (like + count) ────────────────────────────────────────────
export interface KunReactionProps {
  /** Icon name (default a heart); filled + coloured when active. Override the
   *  whole glyph (emoji / image / per-state) with the `#icon` slot instead. */
  icon?: string
  /** Active (liked) colour — a palette key OR any CSS colour string (e.g. a
   *  brand `#ff6a00`). The icon fill, pop and burst all follow it. Default `danger`. */
  color?: KunUIColor | (string & {})
  /**
   * `true` (default) = a like/press TOGGLE: pressed state (`aria-pressed`), icon
   * fill + colour, and a celebratory burst. `false` = a one-shot ACTION (share /
   * more …) in the same compact skin — no self-toggle, no burst, just a tactile
   * pop; handle the click with a native `@click`. Lets a whole reactions row use
   * one component instead of mixing in a heavier icon button.
   *
   * In BOTH modes the filled/coloured skin follows the `active` model. So an
   * action-mode reaction can be a controlled "menu button": wrap it as a
   * `KunPopover` trigger, bind `:model-value` to your own state (e.g. 收藏 =
   * "in ≥1 list"), and the click opens the picker instead of self-toggling.
   */
  toggle?: boolean
  size?: 'sm' | 'md' | 'lg'
  disabled?: boolean
  /** Disable the pop / burst / count-roll animations (also off under reduced-motion). */
  disableAnimation?: boolean
  /** Accessible label base; the count is appended for the full name.
   *  @default locale reaction.label */
  label?: string
}

// ── Shatter (break-apart animation) ────────────────────────────────────
/** Impact point the shards fly away from. A keyword, or explicit element-local
 *  pixel coordinates `{ x, y }`. */
export type KunShatterOrigin = 'center' | 'top' | 'pointer' | { x: number; y: number }

export interface KunShatterProps {
  /** How the break is triggered. `manual` (default) = drive it via
   *  `v-model:shattered` or the exposed `shatter()` method; `click` = clicking
   *  the content shatters it, and the click point becomes the impact origin. */
  trigger?: 'manual' | 'click'
  /** Target number of glass shards (Voronoi cells); clamped to 2–160. Default 24.
   *  Fewer is cheaper to build, but the fly-apart stays compositor-only regardless. */
  pieces?: number
  /** Fly-apart duration in ms. Default 1100. */
  duration?: number
  /** Where the break originates — shards fly outward from here. `center` (default),
   *  `top`, `pointer` (last pointer position over the content), or `{ x, y }` px. */
  origin?: KunShatterOrigin
  /** How far the shards travel, as a multiplier. Default 1. */
  spread?: number
  /** Downward gravity pull on the shards (0 = a pure radial burst). Default 1. */
  gravity?: number
  /** Maximum random spin per shard, in degrees. Default 140. */
  rotation?: number
  /** Fade shards out as they fly (false = keep full opacity, e.g. flying off-screen).
   *  Default true. */
  fade?: boolean
  /** Animation-level CSS easing. Default `linear` — the natural ballistic motion is
   *  baked into each shard's sampled keyframes, so override this only to time-warp
   *  the whole flight. */
  easing?: string
  /** Deterministic shard pattern: the same seed reproduces the same break (handy
   *  for visual tests). Omit for a fresh random shatter each time. */
  seed?: number
  /** Animate the re-form when restoring — a reverse "reassemble" where the same
   *  shards fly back in from where they scattered and settle into place. `false`
   *  snaps the content back instantly. Default true. */
  reassemble?: boolean
  /** Auto re-form this many ms after the break completes (0 = stay shattered).
   *  Default 0. */
  autoRestore?: number
  /** Keep the original's layout space after it shatters (`visibility:hidden`)
   *  instead of collapsing it (`display:none`). Default false. */
  keepSpace?: boolean
  /** Disable shattering entirely — the content stays put. Default false. */
  disabled?: boolean
  /** Skip the shard animation and hide instantly. Also forced under
   *  `prefers-reduced-motion`. Default false. */
  disableAnimation?: boolean
  /** z-index of the body-level shard overlay. Default 9999. */
  zIndex?: number
  /** Extra classes for the wrapper. */
  className?: string
}

// ── Null (empty state) ─────────────────────────────────────────────────
export interface KunNullProps {
  /** The empty-state line.
   *  @default locale null.description */
  description?: string
  /** Show the empty-state image. Default true. */
  isShowSticker?: boolean
  /** The empty-state image. Defaults to a bundled mascot (base64 data URI —
   *  no network/CDN request), whose box is reserved before it decodes. Pass
   *  any URL or data URI to override.
   *  @default KUN_NULL_IMAGE */
  src?: string
}

// ── Brand ──────────────────────────────────────────────────────────────
export interface KunBrandProps {
  name: string
  iconSrc?: string
  iconAlt?: string
  iconClass?: string
  badge?: string
  badgeColor?: KunUIColor
  to?: string
  nameClass?: string
}

// ── ScrollShadow ───────────────────────────────────────────────────────
export interface KunScrollShadowProps {
  axis?: 'horizontal' | 'vertical'
  shadowColor?: string
  shadowSize?: string
  className?: string
  contentClass?: string
  /** Accessible name for the scrollable region. Default 'scrollable content'. */
  ariaLabel?: string
  /** When `axis='horizontal'`, let a vertical mouse wheel scroll the content
   *  sideways (mouse users otherwise can't reach off-screen content; trackpads and
   *  touch already can). `true` releases at either edge so the page scrolls on past
   *  (no scroll-trap); `'contain'` keeps the wheel on the strip at the edges so the
   *  page doesn't move — but only while the strip is actually scrollable, so it can
   *  never freeze the page. Default false. */
  wheel?: boolean | 'contain'
  /** Click-and-drag with a mouse/pen to scroll the area, like grabbing a strip.
   *  A drag past a small threshold suppresses the click so cards inside still work
   *  on a normal click; touch is left to native scrolling. Default false. */
  draggable?: boolean
  /** Scrollbar style. `hide` (default) hides it — the edge shadows are the
   *  affordance; `thin` shows a slim, theme-coloured scrollbar (a dependency-free
   *  alternative to an overlay-scrollbar library); `auto` shows the platform
   *  default. */
  scrollbar?: 'hide' | 'thin' | 'auto'
  /** When `axis='horizontal'`, float a chevron button on each edge that can
   *  still scroll — the same control KunTab shows on an overflowing strip. A
   *  click scrolls ~80% of the viewport. Use it where the edge shadow alone
   *  doesn't tell users the strip scrolls (narrow screens, toolbars). Ignored
   *  for `axis='vertical'`. Default false. */
  scrollButtons?: boolean
}

// ── Pagination ─────────────────────────────────────────────────────────
export interface KunPaginationProps {
  currentPage: number
  totalPage: number
  isLoading?: boolean
  /**
   * Map a page number to its URL. When provided, the page numbers and the
   * prev / next controls render real <a href> (crawlable pagination) instead of
   * plain buttons. A plain click still emits `update:currentPage` while the
   * link navigates; a click with Ctrl, Cmd, Shift or Alt held does not, because
   * the browser opens that page elsewhere and this view stays where it is.
   */
  pageHref?: (page: number) => string
}

// ── Lightbox ───────────────────────────────────────────────────────────
export interface KunLightboxImage {
  src: string
  alt?: string
  /** A ThumbHash (base64), drawn in the image's own frame until `src` has
   *  loaded, and as the thumbnail and preview of a veiled image. An invalid
   *  hash draws nothing. */
  thumbhash?: string
  /** Intrinsic width in px. With `height`, the placeholder takes the image's
   *  shape and size before it decodes, and the thumbnail its shape; without
   *  them both take the hash's approximate aspect ratio. */
  width?: number
  /** Intrinsic height in px. See `width`. */
  height?: number
  /** Withhold the picture until the reader asks for it. While veiled, `src`
   *  is never requested, neither for the stage nor for the thumbnail: the
   *  viewer draws the thumbhash and the `veil` slot over it, and zoom,
   *  rotation, pan and download are off. Paging and closing still work.
   *  `reveal` lifts it until the viewer closes; to keep it lifted, set
   *  `veiled: false` from the `reveal` event. */
  veiled?: boolean
}

export interface KunLightboxProps {
  images: KunLightboxImage[]
  isOpen: boolean
  initialIndex?: number
}

// ── Content / Text ─────────────────────────────────────────────────────
export interface KunContentProps {
  /**
   * Rendered with v-html — the caller MUST pass trusted/pre-sanitized HTML
   * (KunUI does not sanitize; see docs/architecture.md).
   */
  content: string
  /** Classes for the `.kun-prose` container. A utility here beats
   *  `prose.css` (it lives in `@layer components`), so `max-w-none` lifts
   *  the 40rem measure. */
  className?: string
  /**
   * Tighter density for comment / reply streams (adds `.kun-prose-compact`).
   * Visual effect requires importing `@kungal/ui-vue/prose.css`.
   */
  compact?: boolean
}

export interface KunTextProps {
  content?: string
  className?: string
}

// ── DatePicker ─────────────────────────────────────────────────────────
export type KunDatePickerMode = 'single' | 'range'

/** Selection granularity. Orthogonal to `mode`, so `range` + `month` is a month
 *  range — deliberately not Element Plus's fused `daterange`/`monthrange`
 *  enum, which multiplies every future granularity by every future mode. */
export type KunDatePickerPrecision = 'day' | 'month' | 'year'

export interface KunDatePickerClassNames {
  /** The outer wrapper — the same target as `className`. */
  root?: string
  /** The `role="combobox"` trigger. */
  trigger?: string
  /** The teleported panel surface. */
  popup?: string
  /** The `role="grid"` calendar — day, month or year, whichever is showing. */
  grid?: string
  /** Every date cell button inside the grid. */
  cell?: string
}


export interface KunDatePickerProps {
  /** Focus-ring accent (the resting border/text stay neutral). */
  color?: KunUIColor
  modelValue?: string | null | [string | null, string | null]
  mode?: KunDatePickerMode
  /** What one click commits: a day, a whole month, or a whole year. The panel
   *  opens on the matching grid and the value is the first instant of the
   *  period, so `month` emits `'2026-09'` and `year` emits `'2026'`.
   *  @default 'day' */
  precision?: KunDatePickerPrecision
  label?: string
  /** Trigger text when nothing is selected. Defaults follow `precision`.
   *  @default locale datePicker.placeholderDay | datePicker.placeholderMonth | datePicker.placeholderYear */
  placeholder?: string
  error?: string
  disabled?: boolean
  /**
   * Legacy dark-mode border toggle.
   * @deprecated No-op since 0.18.0. Every neutral border now resolves to the
   * unified `--color-kun-border` token (the `border-kun` utility), which already
   * flips light↔dark — so the old light-translucent / dark-solid split this prop
   * toggled is gone. Safe to remove from call sites.
   */
  darkBorder?: boolean
  /** Show an X in the trigger that clears the value. The X is pointer-only;
   *  from the keyboard, Backspace or Delete on the focused trigger clears it,
   *  and the panel's Clear button is the path for a screen reader. */
  clearable?: boolean
  /** date-fns pattern for the text shown in the trigger, formatted in the
   *  picker's locale, so `MMMM` or `EEEE` give month and weekday names in
   *  that language. Defaults follow `precision`.
   *  @default 'yyyy-MM-dd' | 'yyyy-MM' | 'yyyy' */
  format?: string
  /** date-fns pattern for the emitted v-model string. Defaults follow
   *  `precision`; keep it ISO-shaped so the value parses back.
   *  @default 'yyyy-MM-dd' | 'yyyy-MM' | 'yyyy' */
  valueFormat?: string
  minDate?: string | Date
  maxDate?: string | Date
  /** Extra per-cell veto. Called with the FIRST instant of the period a cell
   *  covers — the day itself, the 1st of the month, or January 1st — so one
   *  predicate works at every precision. */
  isDateDisabled?: (date: Date) => boolean
  /** Language of the calendar GRID — weekday and month names, and the full
   *  date each day cell announces. Only `'zh-CN'` / `'ja'` / `'en'` are
   *  bundled; for anything else put a date-fns locale object on your
   *  `KunLocale.dateLocale` instead of passing a tag here.
   *  @default the active KunUI locale's dateLocale, else its code */
  locale?: string
  /** Short weekday headers, Sunday first. Overrides the locale's, index by
   *  index — a shorter array leaves the rest as the locale had them. */
  weekdays?: string[]
  /** Full month names. Also the source for the month grid's labels, where the
   *  abbreviated form is used unless this overrides it. */
  months?: string[]
  /** Corner radius. When unset it follows the nearest KunUIConfigProvider's
   *  `rounded`. `full` means a pill, which is only defined for the single-line
   *  trigger — the floating panel falls back to `lg`, because `9999px` on an
   *  n-row panel is clamped by the browser to half its short side. Every other
   *  bucket applies to both. */
  rounded?: KunUIRounded
  size?: KunUISize
  /** Icon rendered before the value in the trigger — a filter glyph for a filter
   *  bar, a category glyph for a field. The trailing calendar glyph is the
   *  disclosure indicator and stays either way. Must be one of the bundled icon
   *  names. */
  icon?: string
  /** Stretch the control to its container. Turn it off in a filter bar, so the
   *  trigger shrinks to its own content. The wrapper shrink-wraps its widest
   *  child, so a long `label` or `error` widens it too — a filter pill wants
   *  neither.
   *  @default true */
  fullWidth?: boolean
  /** Extra classes for the outer wrapper. Use `classNames` to reach the trigger,
   *  panel, grid or cells. */
  className?: string
  /** Per-part class hooks (root / trigger / popup / grid / cell), merged after
   *  the component's own classes so yours wins the conflict — KunUI's own
   *  `rounded-kun-*` / `shadow-kun-*` / `z-kun-*` scales included. There is no
   *  `popupWidth`: the panel is always content-width with a 260px floor and
   *  never follows the trigger, so a short pill still gets a full calendar. */
  classNames?: KunDatePickerClassNames
}

// ── FileInput ──────────────────────────────────────────────────────────
export interface KunFileInputProps {
  /** Native `accept` filter for the picker, e.g. `"image/*"` or
   *  `".pdf,.zip"`. A filter, not a guarantee — validate on the server too. */
  accept?: string
  /** Allow picking more than one file. */
  multiple?: boolean
  /** Largest accepted file, in BYTES. A file over it is rejected and reported
   *  through `error`. */
  maxSize?: number
  /** Helper text below the field.
   *  @deprecated Use `description` (unified across all KunUI form controls). */
  hint?: string
  /**
   * Helper text below the trigger (hidden when `error` is set). Canonical name.
   */
  description?: string
  /** Error message below the trigger. Setting it also paints the invalid
   *  state and hides `description`. */
  error?: string
  /** Blocks the picker and dims the trigger. */
  disabled?: boolean
  /** Label on the trigger button.
   *  @default locale fileInput.trigger */
  triggerText?: string
  /** Icon name on the trigger button. Must be one of KunUI's bundled icons —
   *  an unbundled name renders nothing. */
  triggerIcon?: string
  /** Visual style of the trigger button (see KunButton `variant`). */
  triggerVariant?: KunUIVariant
  /** Semantic colour of the trigger button. */
  triggerColor?: KunUIColor
  /** Size of the trigger button, on the shared form-control scale. */
  triggerSize?: KunUISize
  /** Stretch the trigger to the container's full width. */
  fullWidth?: boolean
  /** Print the picked file name (or the count, when `multiple`) next to the
   *  trigger. */
  showFileName?: boolean
  /** Extra classes, merged after the component's own classes so yours wins
   *  the conflict — KunUI's `rounded-kun-*` / `shadow-kun-*` scales included. */
  className?: string
}

// ── TagInput ───────────────────────────────────────────────────────────
export type KunTagInputVariant = 'bordered' | 'flat'

export type KunTagInputInvalidReason =
  | 'duplicate'
  | 'too-long'
  | 'too-short'
  | 'max-reached'
  | 'custom'

export type KunTagInputValidator = (tag: string, all: string[]) => true | string

export interface KunTagInputClassNames {
  /** The outer wrapper — label, field and the message line below it. */
  root?: string
  /** The bordered field holding the tags and the input — the same target as the
   *  legacy `className`. */
  field?: string
  /** Every tag chip. The only way to change a tag's radius: `rounded` sizes the
   *  field and leaves the tags as pills. */
  chip?: string
  /** The text input inside the field. */
  input?: string
}

export interface KunTagInputProps {
  /** Visible label above the field. */
  label?: string
  /** Placeholder shown in the text input while it is empty. */
  placeholder?: string
  /** Helper text below the field.
   *  @deprecated Use `description` (unified across all KunUI form controls). */
  helperText?: string
  /** Helper text below the field (hidden when `error` is set). Canonical name. */
  description?: string
  /** Error message below the field. Setting it also paints the invalid state
   *  and hides `description`. */
  error?: string
  /** Cap on how many tags can be added. Reaching it emits `invalid` with
   *  `max-reached`. */
  maxTags?: number
  /** Longest accepted tag, in characters. Default 100. */
  maxTagLength?: number
  /** Shortest accepted tag, in characters. Default 1, i.e. no empty tags. */
  minTagLength?: number
  /** Accept a tag that is already in the list. Off by default; a repeat emits
   *  `invalid` with `duplicate`. */
  allowDuplicates?: boolean
  /** Treat `Vue` and `vue` as different tags when checking for duplicates. */
  caseSensitive?: boolean
  /** Strip leading and trailing whitespace before a tag is added. */
  trim?: boolean
  /** Normalise a raw entry before it is validated and added — lowercasing,
   *  stripping a leading `#`, and so on. Runs after `trim`. */
  transform?: (raw: string) => string
  /** Custom rule run on every candidate tag. Return `true` to accept, or a
   *  message string to reject; the message arrives with the `invalid` event. */
  validate?: KunTagInputValidator
  /** Characters (or patterns) that end a tag as you type. Default `["\n",
   *  ",", "，", ";"]` — the full-width comma is there because a CJK keyboard
   *  produces it without the user noticing. */
  splitChars?: (string | RegExp)[]
  /** Split pasted text on `splitChars`, so a pasted list becomes many tags
   *  instead of one. */
  splitOnPaste?: boolean
  /** Commit whatever is half-typed in the field when it loses focus, instead
   *  of discarding it. */
  confirmOnBlur?: boolean
  /** Ignore Enter while an IME composition is in progress, so confirming
   *  Chinese/Japanese/Korean candidates does not add a tag by accident. */
  respectComposition?: boolean
  /** Focus-ring accent; the resting border stays neutral. */
  color?: KunUIColor
  /** Height, padding and font size, on the shared form-control scale. */
  size?: KunUISize
  /** Field style: `bordered` outline, or `flat` filled with no border. */
  variant?: KunTagInputVariant
  /** Blocks input and dims the field. */
  disabled?: boolean
  /** Tags stay visible but cannot be added or removed. */
  readonly?: boolean
  /** Show a live `used / maxTags` counter. Hidden when `maxTags` is unset. */
  showCounter?: boolean
  /** Radius of the field. It deliberately does not reach the tags: a tag IS a
   *  `<KunChip>` and stays a pill at every setting, so a `KunChip` next to the
   *  field and a tag inside it never disagree. Reach a tag with
   *  `classNames.chip`. */
  rounded?: KunUIRounded
  /** Extra classes for the bordered field. Use `classNames` to reach the outer
   *  wrapper, the tags or the text input. */
  className?: string
  /** Per-part class hooks, merged after the component's own classes so yours
   *  wins the conflict — KunUI's own `rounded-kun-*` / `shadow-kun-*` scales
   *  included. */
  classNames?: KunTagInputClassNames
}

// ── Upload ─────────────────────────────────────────────────────────────
export interface KunUploadProps {
  size: number
  aspect: number
  initialImage?: string
  /** Helper text below the field.
   *  @deprecated Use `description` (unified across all KunUI form controls). */
  hint?: string
  /** Helper text below the dropzone. Canonical name. */
  description?: string
  className?: string
  rounded?: KunUIRounded
}

// ── Avatar / Group / User chip ─────────────────────────────────────────
export type KunAvatarSize = KunUISize | 'original' | 'original-sm'

export type KunAvatarDecorationMode = 'hover' | 'always' | 'static' | 'none'

export interface KunAvatarProps {
  /**
   * Nullable — upstream user hydration can return a missing brief; Avatar
   * falls back to a deterministic sticker.
   */
  user: KunUser | null | undefined
  size?: KunAvatarSize
  /**
   * When true (default) and `user.id` is not 0, the avatar is a real <a>/link
   * to the user's profile (`userLinkTemplate`).
   */
  isNavigation?: boolean
  className?: string
  imageClassName?: string
  /**
   * How `user.avatarDecoration` is drawn. `hover` (default) shows the still
   * frame and plays the animated one while the avatar is hovered or focused;
   * `always` plays it continuously; `static` never animates; `none` hides the
   * frame. Below the `md` size the frame is never drawn, and a reader who
   * asked for reduced motion always gets the still image.
   */
  decoration?: KunAvatarDecorationMode
  /**
   * Legacy floating user-card toggle.
   * @deprecated No-op: KunAvatar renders no floating card. Accepted so
   * existing call sites still type-check; safe to remove from them.
   */
  disableFloating?: boolean
  /**
   * Legacy floating user-card placement.
   * @deprecated No-op: KunAvatar renders no floating card. Accepted so
   * existing call sites still type-check; safe to remove from them.
   */
  floatingPosition?: 'top' | 'bottom' | 'left' | 'right'
}

export interface KunAvatarGroupProps {
  users: KunUser[]
  ellipsis?: boolean
  visibleCount?: number
  /**
   * Grand total for the "+N" overflow chip. Defaults to users.length, so the
   * overflow shows even without passing it explicitly.
   */
  total?: number
  /** Accessible name for the group (default derived from the count). */
  ariaLabel?: string
}

export interface KunUserChipProps {
  user: KunUser | null | undefined
  size?: KunAvatarSize
  description?: string
  className?: string
  /**
   * When true (default) and `user.id` is not 0, the whole chip is a real
   * <a>/link to the user's profile (crawlable, name as anchor text).
   */
  isNavigation?: boolean
  /**
   * Legacy floating user-card toggle.
   * @deprecated No-op: KunUserChip renders no floating card. Accepted so
   * existing call sites still type-check; safe to remove from them.
   */
  disableFloating?: boolean
  /**
   * Legacy floating user-card placement.
   * @deprecated No-op: KunUserChip renders no floating card. Accepted so
   * existing call sites still type-check; safe to remove from them.
   */
  floatingPosition?: 'top' | 'bottom' | 'left' | 'right'
}

// ── Header ─────────────────────────────────────────────────────────────
export interface KunHeaderProps {
  name?: string
  description?: string
  scale?: 'h1' | 'h2' | 'h3'
}

// ── Loli ───────────────────────────────────────────────────────────────
export interface KunLoliProps {
  message: string
  duration: number
}

// ── Skeleton ───────────────────────────────────────────────────────────
export interface KunSkeletonProps {
  /** Shape preset: `rect` block, `text` line, or `circle` (avatar). A `text`
   *  placeholder is one line box of the font it inherits, so give it the text
   *  classes of the content it stands in for (`class-name="text-sm"`) and stack
   *  the lines of one paragraph without a gap. */
  variant?: 'rect' | 'text' | 'circle'
  /** CSS width. Defaults: rect/text 100%, circle = height. */
  width?: string
  /** CSS height. Defaults: text one line box (`1lh`) with a `1em` bar centred
   *  in it, rect 1.25rem, circle 2.5rem. An explicit height on `text` is the
   *  bar's own height, with no line box around it. */
  height?: string
  rounded?: KunUIRounded
  /** When true, render the default slot (real content) instead of the placeholder. */
  loaded?: boolean
  /** Pulse animation (auto-disabled under prefers-reduced-motion); `none` to turn off. */
  animation?: 'pulse' | 'none'
  className?: string
}

// ── SkeletonSwap ───────────────────────────────────────────────────────
export interface KunSkeletonSwapProps {
  /** True while the region's data is loading. If it is false when the
   *  component is created, the default slot renders straight away, with no
   *  skeleton and no fade. */
  loading: boolean
  /** ms of loading before the skeleton shows. A load that ends sooner never
   *  shows it. While it waits, previous content stays as it is; with no
   *  content yet, the skeleton is laid out invisibly, so its arrival does not
   *  move the page. A server render and the hydration that follows skip the
   *  delay: they cannot wait it out. */
  delay?: number
  /** ms a shown skeleton stays before the content replaces it, so it does not
   *  flash on and off. */
  minDuration?: number
  /** Classes for the root. Its display is an inline grid that stacks the two
   *  layers, so a display class has no effect; lay the content out inside the
   *  slots. */
  className?: string
}

// ── Steps ──────────────────────────────────────────────────────────────
export type KunStepsSize = 'sm' | 'md' | 'lg'
export interface KunStepItem {
  title: string
  description?: string
  /** Registered icon name; defaults to the step number (done shows a check). */
  icon?: string
  /** Excludes this step from click navigation. Has no visual effect. */
  disabled?: boolean
  /** `'error'` marks the step failed (danger colour, an ✕), whatever its
   *  position relative to `current`. */
  status?: 'error'
}
export interface KunStepsProps {
  /** The steps, in order. */
  items: KunStepItem[]
  /** 0-based index of the current step; earlier steps render as done. Bind it
   *  with `v-model:current` to make the steps clickable — with a plain
   *  `:current` they are display-only. */
  current?: number
  /** With `v-model:current` bound: `true` lets a click go back to any earlier
   *  step but never forward, so forward moves stay behind your own "next"
   *  button and its validation; `false` makes every step reachable. */
  linear?: boolean
  /** Colour of the done and current steps. */
  color?: KunUIColor
  /** Indicator and title size. */
  size?: KunStepsSize
  /** Horizontal lays titles under the indicators; vertical stacks the steps
   *  with titles beside them. */
  orientation?: 'horizontal' | 'vertical'
  className?: string
}

// ── Timeline ───────────────────────────────────────────────────────────
export interface KunTimelineProps {
  className?: string
}
export interface KunTimelineItemProps {
  /** Dot / medallion colour. */
  color?: KunUIColor
  /** Registered icon name → renders a medallion instead of a plain dot. */
  icon?: string
  title?: string
  time?: string
  className?: string
}

// ── Accordion ──────────────────────────────────────────────────────────
export interface KunAccordionProps {
  /** Allow multiple sections open at once (default single-open). */
  multiple?: boolean
  variant?: 'light' | 'bordered' | 'splitted'
  /** Padding of every item's header and panel. `sm` fits a one-line row,
   *  e.g. a list of steps nested in another accordion's panel. */
  size?: 'sm' | 'md'
  /** Initially-open value(s) when uncontrolled (no v-model). */
  defaultValue?: string | string[]
  className?: string
}
export interface KunAccordionItemProps {
  /** Unique key for this section (used by v-model). */
  value: string
  title?: string
  /** Optional leading icon (registered name). */
  icon?: string
  disabled?: boolean
  /** Optional readable prefix for the auto-generated (already unique) ARIA ids. */
  name?: string
  className?: string
}

// ── Carousel ───────────────────────────────────────────────────────────
export interface KunCarouselProps {
  /** Slides visible at once (>1 for thumbnail strips). */
  slidesPerView?: number
  /** Gap between slides (any CSS length). */
  gap?: string
  showArrows?: boolean
  showIndicators?: boolean
  /** Autoplay interval in ms (0 = off). Pauses on hover/focus, off under reduced-motion. */
  autoplay?: number
  /**
   * Seamless infinite loop via slide repositioning (CSS `order`), no cloned DOM.
   * Autoplay glides past the last slide into the first instead of snapping back.
   * Default `true`; auto-disabled when there are too few slides to loop cleanly.
   */
  loop?: boolean
  /** Accessible name for the carousel region.
   *  @default locale carousel.label */
  ariaLabel?: string
  className?: string
}
export interface KunCarouselItemProps {
  className?: string
}

// ── CommandPalette (⌘K) ────────────────────────────────────────────────
// The generic command-palette / spotlight SHELL: trigger + ⌘K, teleported
// dialog, query input, keyboard nav, grouped results, match highlighting, a11y.
// It owns NO search logic — you feed it results (grouped or flat) computed from
// the `query` it exposes via `v-model:query` (your scoring / index / async
// fetch), and it renders + navigates them. Selecting emits `@select`.
export interface KunCommandItem {
  /** Stable key + what `@select` carries (falls back to `label`). */
  value?: string | number
  /** Primary line. */
  label: string
  /** Secondary line — a match snippet or description. */
  description?: string
  /** Small caption above the label (e.g. a breadcrumb / category). */
  section?: string
  /** Leading icon name. */
  icon?: string
  /** Render as a real crawlable link (`@select` still fires). */
  href?: string
  disabled?: boolean
  /** Show a remove button on the row (a recent search, say) and let Shift+Delete
   *  remove the highlighted row; both emit `@remove`. The shell removes nothing
   *  itself: drop the item from `items`. */
  removable?: boolean
}

export interface KunCommandGroup<T extends KunCommandItem = KunCommandItem> {
  /** Optional group heading. */
  label?: string
  items: readonly T[]
}

export interface KunCommandPaletteProps<
  T extends KunCommandItem = KunCommandItem,
> {
  /** Results to show: a flat item list (one unlabelled group) OR grouped. You
   *  compute these from `v-model:query` — the shell does no matching itself. */
  items?: readonly T[] | readonly KunCommandGroup<T>[]
  /** Async search in flight → a loading state instead of the no-result text. */
  loading?: boolean
  /** Placeholder in the search input; also the dialog's accessible name when
   *  `ariaLabel` is unset.
   *  @default locale commandPalette.placeholder */
  placeholder?: string
  /** Shown when `query` is non-empty but there are no results.
   *  @default locale commandPalette.noResult */
  noResultText?: string
  /** Shown when `query` is empty (a hint / "recent").
   *  @default locale commandPalette.empty */
  emptyText?: string
  /** Global open shortcut. `true` (default) = ⌘K / Ctrl-K; a single-char string
   *  sets a custom key (still with meta/ctrl); `false` disables it. */
  shortcut?: boolean | string
  /** Highlight the query terms in the default item render. Default `true`. */
  highlight?: boolean
  /** Accessible name for the dialog. */
  ariaLabel?: string
}
export interface KunCommandSearchProps<
  T extends KunCommandItem = KunCommandItem,
> {
  /** Results to show under the field: a flat item list (one unlabelled group) OR
   *  grouped, the same shape KunCommandPalette takes. With an empty `query`
   *  these are what focus shows (recent searches, say). You compute them from
   *  `v-model:query`; the field does no matching itself. */
  items?: readonly T[] | readonly KunCommandGroup<T>[]
  /** Async search in flight: the field's search icon becomes a spinner. With no
   *  rows to show, the panel shows a loading state instead of the no-result
   *  text; rows already showing stay until new ones arrive, so the list does not
   *  blink on every keystroke. */
  loading?: boolean
  /** Placeholder in the field; also its accessible name when `ariaLabel` is
   *  unset.
   *  @default locale commandPalette.placeholder */
  placeholder?: string
  /** Shown when `query` is non-empty but there are no results.
   *  @default locale commandPalette.noResult */
  noResultText?: string
  /** Shortcut that focuses the field from anywhere. `true` (default) = ⌘K /
   *  Ctrl-K; a single-char string sets a custom key (still with meta/ctrl);
   *  `false` disables it. A hidden field ignores it, so a KunCommandPalette
   *  shown in its place on narrow screens takes the same shortcut. */
  shortcut?: boolean | string
  /** Highlight the query terms in the default item render. */
  highlight?: boolean
  /** Field size. */
  size?: KunUISize
  /** Corner radius of the field; the panel follows it.
   *  @default the KunUI config `rounded` */
  rounded?: KunUIRounded
  /** Upper bound on the panel's height in px. The panel is also never taller
   *  than the room below the field. */
  maxHeight?: number
  /** Accessible name for the field. */
  ariaLabel?: string
  /** Classes for the root wrapper: give it the field's width here. */
  className?: string
}

// The KunChat* components take the NextMoe `/v2/chat` JSON as it comes (types
// in @kungal/ui-core, snake_case and string ids included). Everything a site
// decides — permissions, URLs, what an action does — comes in through props
// and goes out through events.

/** Turns a media object into an image URL: `preview` for the bubble,
 *  `original` for the lightbox. Without one the components show the media's
 *  own `url`; KunUI never builds a URL from `image_hash`. */
export type KunChatMediaUrlResolver = (
  media: KunChatMedia,
  variant: 'preview' | 'original'
) => string

/** A conversation's kind: a direct chat shows no names or avatars on
 *  messages, a group shows both. */
export type KunChatKind = 'direct' | 'group'

export interface KunChatTextProps {
  /** Message text. */
  text: string
  /** Formatting ranges over `text`, in UTF-16 code units. Normalized before
   *  rendering, so malformed input renders instead of throwing. */
  entities?: KunChatEntity[] | null
  /** One-line summary rendering for previews (conversation rows, reply and
   *  pinned bars): blocks flatten inline, links are plain text, spoilers are
   *  masked so their text is not in the DOM at all. */
  preview?: boolean
}

/** Where a bubble sits in a run of consecutive messages from one sender. It
 *  shapes the corners; `last` and `single` draw the tail. */
export type KunChatBubblePosition = 'single' | 'first' | 'middle' | 'last'

export interface KunChatBubbleProps {
  /** The message. For an album, the one it acts as (reactions, replies). */
  message: KunChatMessage
  /** Every photo of an album, in order; omitted for anything else. */
  album?: KunChatMessage[] | null
  /** Sent by the viewer: right-aligned, in the primary tint. */
  own?: boolean
  /** Users the message refers to — its sender, a reply's sender, a service
   *  message's actors. A missing or `deleted` user shows as deleted. */
  users?: KunChatUser[]
  /** The viewer's id, so a service message can say "you". */
  currentUserId?: string
  /** Show the sender's name on top: group chats, first of a run. Each sender
   *  keeps one colour, picked from the semantic ones by their id. */
  showSender?: boolean
  /** The label at the right end of the sender's name line, e.g. their group
   *  tag. `sender_role` and `sender_tag` on the message itself win over it. */
  senderTag?: KunChatSenderTag | null
  /** Where the bubble sits in its sender's run: it rounds the corners on the
   *  sender's side, and `single` / `last` draw the tail. */
  position?: KunChatBubblePosition
  /** Delivery state of an own message. The clock / tick / double tick at the
   *  bottom corner; `failed` is a button that emits `retry`. */
  status?: KunChatSendStatus
  /** The reaction vocabulary, to draw each reaction key. */
  reactionOptions?: KunChatReactionOption[]
  /** Turns a photo or sticker into a URL, e.g. a smaller preview. Without
   *  it the media's own `url` is shown. */
  resolveMediaUrl?: KunChatMediaUrlResolver
  /** Finds a loaded message by seq — the text a "pinned a message" service
   *  line quotes, and what a reply preview shows when the server left the
   *  text out (`reply_to.omitted`). */
  resolveMessage?: (seq: number) => KunChatMessage | undefined
  /** IANA zone for the timestamp. Pass it when server-rendering, or the
   *  server's zone and the reader's disagree and hydration mismatches. */
  timeZone?: string
  /** Open photos in a built-in KunLightbox on click. The message list turns
   *  this off and shows every loaded photo in one lightbox instead. */
  lightbox?: boolean
  /** Swallow clicks on the sender, reply and reactions, e.g. under a
   *  selection mode. */
  disabled?: boolean
}

/** A group member's label beside their name. An `owner` or `admin` with an
 *  empty `label` shows the role's own name; a `member` with none, nothing. */
export interface KunChatSenderTag {
  label: string
  kind: KunChatMemberRole
}

/** Who has read a message, for the menu's last row. */
export interface KunChatSeen {
  /** How many have read it. */
  count: number
  /** Some of them, for up to three avatars. */
  users: KunChatUser[]
  /** Still being fetched: the row keeps its height and shows a skeleton. */
  loading?: boolean
}

/** Which reaction chip was right-clicked or long-pressed, and where: enough to
 *  anchor a list of who reacted. */
export interface KunChatReactionClickDetail {
  reaction: KunChatReaction
  /** The chip. */
  target: HTMLElement
  /** Viewport point of the pointer. */
  x: number
  y: number
}

/** What a double click on a message does. */
export type KunChatDoubleClickAction = 'reply' | 'react' | 'none'

export interface KunChatMessageListProps {
  /** Messages in display order, oldest first. Pending ones go last, carrying
   *  `client_message_id` and `status`. */
  messages: KunChatMessage[]
  /** The `users` of the chat responses: senders, reply targets, actors. */
  users?: KunChatUser[]
  /** The viewer's id. Their messages sit on the right, and a pending one
   *  they send (`status: 'sending'`) scrolls the list to the bottom. */
  currentUserId: string
  /** `group` shows names and avatars on others' messages; `direct` does not. */
  kind?: KunChatKind
  /** The viewer's read cursor as it was when the conversation opened. The
   *  unread divider goes above the first later message someone else sent,
   *  and the list opens there. Keep it fixed while the conversation is open,
   *  or the divider walks down as messages get read. */
  lastReadSeq?: number | null
  /** The other side's read cursor: own messages at or below it show the
   *  double tick, unless they carry their own `status`. */
  peerReadSeq?: number | null
  /** More history exists above: scrolling near the top emits `load-older`. */
  hasOlder?: boolean
  /** The list is a window that does not reach the newest message (after a
   *  jump): scrolling near the bottom emits `load-newer`, and the scroll-down
   *  button emits `latest`. */
  hasNewer?: boolean
  /** A `load-older` request is in flight: a spinner shows on top and no
   *  second request goes out. Without it, the list waits for the first
   *  message to change before asking again. */
  loadingOlder?: boolean
  /** The same for `load-newer`, at the bottom. */
  loadingNewer?: boolean
  /** Longest gap, in seconds, inside one run of a sender's messages. */
  groupWindow?: number
  /** The reaction vocabulary: the menu's quick row, and the art on reaction
   *  chips. */
  reactionOptions?: KunChatReactionOption[]
  /** Turns a photo or sticker into a URL, e.g. a smaller preview. Without
   *  it the media's own `url` is shown. */
  resolveMediaUrl?: KunChatMediaUrlResolver
  /** Which actions the menu offers for a message — permissions are the
   *  site's call. `quote` shows only while text of the message is selected,
   *  `copy` only for a message with text, and a sticker never offers `edit`,
   *  `quote` or `copy`. Swiping and double-clicking to reply follow it: a
   *  message whose actions leave out `reply` does neither.
   *  Default `['reply', 'copy']`. */
  actions?: (message: KunChatMessage, own: boolean) => KunChatMessageAction[]
  /** Unread count on the scroll-down button. Defaults to the messages of
   *  others below the read position that the list has seen. */
  unreadCount?: number
  /** The viewer's unread mentions in this conversation. Above 0, an @ button
   *  with the count sits over the scroll-down button and emits
   *  `jump-mention`. */
  mentionCount?: number
  /** Swipe a message left to reply: with a finger, or with two on a
   *  trackpad. */
  swipeToReply?: boolean
  /** What a double click does. `reply` answers on the empty area of a
   *  message's row, never when the double click selected text. `react` sets
   *  `quickReaction` from anywhere on the message, on a double tap too. */
  doubleClickAction?: KunChatDoubleClickAction
  /** Key of the reaction a double click sets with `doubleClickAction="react"`.
   *  Defaults to the first of `reactionOptions`. */
  quickReaction?: string
  /** The menu's quick row: how many of the first `reactionOptions`, or the
   *  keys to show. */
  quickReactions?: number | string[]
  /** Keys of the viewer's recently used reactions, newest first: the first
   *  section of the full picker. */
  recentReactions?: string[]
  /** Selection mode: a round checkbox slides in beside every message, a click
   *  anywhere on a row toggles it and a mouse drag takes a range. The menu,
   *  swiping, links and photos are off meanwhile. */
  selecting?: boolean
  /** Labels beside the senders' names in a group, by user id. `sender_role`
   *  and `sender_tag` on a message win over its sender's entry. */
  senderTags?: Record<string, KunChatSenderTag>
  /** Who has read the message whose menu is open, as the menu's last row.
   *  Fetch it on `menu-open`, with `loading` until it arrives; null or absent
   *  hides the row. */
  seen?: KunChatSeen | null
  /** IANA zone for times and day boundaries. Pass it when server-rendering,
   *  or the server's zone and the reader's disagree and hydration
   *  mismatches. */
  timeZone?: string
  /** Accessible name of the scroll region.
   *  @default locale chat.messages */
  ariaLabel?: string
}

/** A built-in message action. Each has its own label and icon. */
export type KunChatMessageActionKey =
  | 'reply'
  | 'quote'
  | 'copy'
  | 'edit'
  | 'pin'
  | 'unpin'
  | 'delete'
  | 'report'
  | 'retry'
  | 'replies'
  | 'copy-link'
  | 'forward'
  | 'select'

/** The built-in `replies` action with the number its label gives. */
export interface KunChatRepliesAction {
  key: 'replies'
  count: number
}

/** An action of the site's own. */
export interface KunChatMessageMenuItem {
  key: string
  label: string
  icon?: string
  color?: KunUIColor
  disabled?: boolean
}

export type KunChatMessageAction =
  | KunChatMessageActionKey
  | KunChatRepliesAction
  | KunChatMessageMenuItem

export interface KunChatMessageMenuProps {
  /** Whether the menu is open. It asks to close — Escape, a click outside,
   *  the page scrolling, a choice made — by emitting `close`. */
  visible: boolean
  /** Viewport point to open at — the cursor, or the long-press point. */
  position?: { x: number; y: number } | null
  /** The message's element, for a long press: it is lifted over the dimmed
   *  page with the reactions above it and the actions below, and `position`
   *  is not used. */
  anchor?: HTMLElement | null
  /** The actions, in order: built-in keys, or items of your own. */
  actions?: KunChatMessageAction[]
  /** The reactions, floating above the actions; empty hides them. */
  reactions?: KunChatReactionOption[]
  /** The viewer's current reaction on the message, highlighted. */
  currentReaction?: string | null
  /** The reactions before the expand button: how many of the first ones, or
   *  their keys. */
  quickReactions?: number | string[]
  /** Keys of recently used reactions, newest first: the first section of the
   *  full picker. */
  recentReactions?: string[]
  /** Who has read the message, as the last row; null or absent hides it. */
  seen?: KunChatSeen | null
}

export interface KunChatReactionPickerProps {
  /** The reaction vocabulary, as `GET /v2/chat/reactions` serves it. Once an
   *  option has a `category`, the picker gains tabs, a search field and a
   *  scroller of its own, 22rem tall unless you pass a `style` height, and
   *  mounts only the rows near its viewport. */
  options: KunChatReactionOption[]
  /** Keys of recently used reactions, newest first, as the first section.
   *  Only with categories. */
  recentReactions?: string[]
  /** Columns of the grid. */
  columns?: number
  /** Accessible name of the grid.
   *  @default locale chat.reactions */
  ariaLabel?: string
}

/** A file the site is uploading for the next message. */
export interface KunChatAttachment {
  key: string
  /** Preview image URL, e.g. from `URL.createObjectURL`. */
  url?: string
  name?: string
  /** Upload progress from 0 to 1; omitted when unknown or done. */
  progress?: number
  error?: boolean
}

export interface KunChatComposerProps {
  /** Placeholder text.
   *  @default locale chatComposer.placeholder */
  placeholder?: string
  /** Replace the input with `disabledText`, e.g. for a deleted peer. */
  disabled?: boolean
  /** Why sending is not possible, shown in place of the input. */
  disabledText?: string
  /** Enter sends and Shift+Enter breaks the line, or the reverse. `auto`:
   *  Enter sends with a fine pointer, breaks the line on a touch screen. */
  enterToSend?: boolean | 'auto'
  /** Longest message, counted on the parsed text. The counter shows in the
   *  last 200. */
  maxLength?: number
  /** Photos being uploaded for this message, shown above the input. */
  attachments?: KunChatAttachment[]
  /** `accept` of the attach button's file picker. Pasted and dropped files
   *  are passed on unfiltered. */
  accept?: string
  /** Users, to name whoever a reply is to. */
  users?: KunChatUser[]
  /** Who can be mentioned, for the text in the last `mention-query`: they are
   *  listed as given, not filtered again; only a repeated id is dropped.
   *  Passing it, even empty, turns on completion of `@`; leave it out where
   *  nobody can be mentioned. */
  mentionItems?: KunChatUser[]
  /** More `mentionItems` are on their way: a spinner shows under those there
   *  are. */
  mentionLoading?: boolean
  /** Growth limit of the input, in lines, before it scrolls. */
  maxRows?: number
}

/** A swipe or menu action on a conversation row, e.g. archive or mute. */
export interface KunChatSwipeAction {
  key: string
  label: string
  icon?: string
  color?: KunUIColor
}

export interface KunChatConversationItemProps {
  /** `compact` is one line of title for a list of conversation titles, such
   *  as an AI assistant's history: no avatar, time, preview, delivery status
   *  or badges, a regular-weight title, and a light selected background in
   *  place of the primary fill. Swipe actions, `href` and the `actions` slot
   *  work in both. */
  variant?: 'default' | 'compact'
  /** Row title. Defaults to `user`'s name. */
  title?: string
  /** Work is still running in this conversation, e.g. an assistant is
   *  replying: a spinner after the title. */
  busy?: boolean
  /** The other person of a direct chat: title, avatar and deleted state. */
  user?: KunChatUser | null
  /** Avatar URL, e.g. a group photo. Defaults to `user`'s. */
  avatar?: string | null
  /** A group has an icon before its title, prefixes the preview with its
   *  sender and names who is typing; a direct chat does none of these. */
  kind?: KunChatKind
  /** The newest message, previewed on the second line. */
  lastMessage?: KunChatMessage | null
  /** Who sent `lastMessage`, as the preview prefix ("你：", "鲲：").
   *  Omitted in a direct chat for the other side's messages. */
  lastMessageSender?: string | null
  /** An unsent draft replaces the preview with "草稿：…". */
  draft?: KunChatFormattedText | null
  /** Typing notifications; while one is live it replaces the preview. */
  typing?: KunChatTypingEvent[]
  /** Users, to name who is typing in a group and who acted in a service
   *  message. */
  users?: KunChatUser[]
  /** The viewer's id, so a service message can say "you". */
  currentUserId?: string
  /** Defaults to `lastMessage.created_at`. */
  time?: string | number | Date | null
  /** Unread messages; the badge caps at 999+. */
  unreadCount?: number
  /** "Mark as unread" was used: a dot where the badge would be. */
  markedUnread?: boolean
  /** Unread mentions: an @ badge. */
  mentionCount?: number
  /** A muted conversation's badge is grey. */
  muted?: boolean
  /** A pin icon where the badge would be. */
  pinned?: boolean
  /** Delivery state of `lastMessage` when the viewer sent it. */
  status?: KunChatSendStatus
  /** The open conversation. */
  selected?: boolean
  /** Render the row as a link. Without it the row is a button. */
  href?: string
  /** Revealed by swiping right on a touch screen. */
  leadingActions?: KunChatSwipeAction[]
  /** Revealed by swiping left on a touch screen. */
  trailingActions?: KunChatSwipeAction[]
  /** IANA zone for times and day boundaries. Pass it when server-rendering,
   *  or the server's zone and the reader's disagree and hydration
   *  mismatches. */
  timeZone?: string
}

export interface KunChatPinnedBarProps {
  /** Pinned messages, in any order. The bar starts at the newest and each
   *  click moves to the next older one, as Telegram does. */
  messages: KunChatMessage[]
  /** Turns a pinned photo or sticker into the thumbnail's URL. Without it
   *  the media's own `url` is used. */
  resolveMediaUrl?: KunChatMediaUrlResolver
  /** Show the × that emits `unpin`. */
  unpinnable?: boolean
}

/** A button of the message-request bar. */
export type KunChatRequestAction = 'accept' | 'delete' | 'block' | 'report'

export interface KunChatRequestBarProps {
  /** Who sent the request. */
  user?: KunChatUser | null
  /** The buttons, in order. */
  actions?: KunChatRequestAction[]
  /** The action in flight: its button spins and the others wait. */
  loading?: KunChatRequestAction | null
}

export interface KunChatTypingProps {
  /** Typing notifications as received, each stamped with the receiving
   *  client's `Date.now()`. Each lapses 6 s after it arrived. */
  events?: KunChatTypingEvent[]
  /** Users, to name who is typing in a group. */
  users?: KunChatUser[]
  /** A direct chat says "typing…"; a group names who is typing. */
  kind?: KunChatKind
  /** Show the sentence beside the dots. */
  showText?: boolean
}

export interface KunChatHeaderProps {
  /** Title. Defaults to `user`'s name. */
  title?: string
  /** The other person of a direct chat: title and avatar. */
  user?: KunChatUser | null
  /** Avatar URL, e.g. a group photo. */
  avatar?: string | null
  /** A direct chat says "typing…"; a group names who is typing. */
  kind?: KunChatKind
  /** Second line, e.g. a member count. Replaced while someone types. */
  subtitle?: string
  /** Typing notifications as received; while one is live it replaces the
   *  subtitle. */
  typing?: KunChatTypingEvent[]
  /** Users, to name who is typing in a group. */
  users?: KunChatUser[]
  /** The back button. `mobile` shows it only while the KunChatLayout around
   *  the header shows one pane (its own width below 48rem), or, outside a
   *  KunChatLayout, below the `md` window width. */
  back?: boolean | 'mobile'
}

/** A built-in action of the selection bar. Each has its own label and icon. */
export type KunChatSelectionActionKey = 'copy' | 'forward' | 'delete' | 'report'

export interface KunChatSelectionBarProps {
  /** Whether the bar is up. While it is, what it covers is inert. */
  visible?: boolean
  /** How many messages are selected. At 0 the actions are disabled. */
  count?: number
  /** The buttons, in order: built-in keys, or items of your own. */
  actions?: (KunChatSelectionActionKey | KunChatMessageMenuItem)[]
  /** The edge the bar slides in from: `bottom` over the composer, `top` over
   *  the header. */
  placement?: 'bottom' | 'top'
}

export interface KunChatLayoutProps {
  /** Which pane a narrow layout shows: the conversation, or the list. From
   *  48rem (768px, the `md` step) of the layout's OWN width up, both panes
   *  show — a chat beside an app's side rail decides by the room it has, not
   *  by the window. */
  showConversation?: boolean
  /** Width of the list pane in the two-pane layout, as CSS. Ignored when
   *  `resizable`, which sizes the list in px through `v-model:sidebar-size`. */
  sidebarWidth?: string
  /** Let the reader drag the divider between the list and the conversation
   *  (or move it with the arrow keys), through KunSplitPane.
   *  @default false */
  resizable?: boolean
  /** Narrowest the list can be dragged, in px. Only with `resizable`.
   *  @default 280 */
  sidebarMinSize?: number
  /** Widest the list can be dragged, in px. Only with `resizable`.
   *  @default 480 */
  sidebarMaxSize?: number
}

// ── SplitPane ──────────────────────────────────────────────────────────
export interface KunSplitPaneProps {
  /** Which pane `size` belongs to; the other takes the rest. `end` suits a
   *  main area with an auxiliary column on the right.
   *  @default 'start' */
  primary?: 'start' | 'end'
  /** Narrowest the primary pane can be dragged, in px.
   *  @default 240 */
  minSize?: number
  /** Widest the primary pane can be dragged, in px.
   *  @default 480 */
  maxSize?: number
  /** Widths the divider is pulled to when it comes within `snapThreshold`,
   *  e.g. `[360, 412]`. Any width in between stays reachable.
   *  @default [] */
  snapPoints?: number[]
  /** How close, in px, the divider must come to a snap point to be pulled to it.
   *  @default 8 */
  snapThreshold?: number
  /** Arrow-key step in px; Shift moves five steps.
   *  @default 10 */
  step?: number
  /** Below this width of the component ITSELF (a container query, not the
   *  window), show one pane at a time: `md` is 48rem, `lg` 64rem. `false`
   *  keeps two panes at any width.
   *  @default 'md' */
  stackBelow?: 'md' | 'lg' | false
  /** Which pane shows while stacked.
   *  @default 'start' */
  showPane?: 'start' | 'end'
  /** Accessible name of the divider.
   *  @default locale splitPane.handle */
  ariaLabel?: string
}
