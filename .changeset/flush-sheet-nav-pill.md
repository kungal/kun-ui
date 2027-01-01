---
'@kungal/ui-vue': minor
---

**KunModal: the phone sheet reaches the edges of the screen.** Below `md` an
`auto` modal stood 4px from every edge, and above the home indicator, so the
page showed through under it. It now spans the width and runs to the bottom:
only its top corners are rounded, and the safe area is padding inside the
panel. Pulled up, it stretches instead of leaving the edge. A modal with
`:with-container="false"` keeps its old inset.

**KunNavItem `stacked`: a pill behind the icon marks the current item.** The
whole item used to be filled, a block that touched the edge of a phone's
screen. The label takes the colour and has the full width of the item, so a
long one is no longer cut by the button's padding. Inline items are unchanged.
