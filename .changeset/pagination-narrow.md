---
'@kungal/ui-vue': minor
'@kungal/ui-core': minor
---

KunPagination has a layout for narrow containers. On a phone it used to be wider than the screen: page 10 of 20 inside a card gave a 390px page 25px of sideways scroll, and page 120 of 1280 gave it 72px. Nothing to change on your side, but every pagination on a phone will look different.

**Below 30rem of container width it is one bordered bar**: previous and next at the ends, `120 / 1280` between them. The whole middle opens a panel with a page field, a slider, and buttons for the first and last page. It is a bottom drawer on phones and a popover in a narrow desktop sidebar. With 5 pages or fewer the numbers stay, since each is one tap away.

**The width that counts is the container's, not the viewport's**, so a pagination in a sidebar gets the narrow layout on a wide screen too. The switch is a CSS container query, so the server-rendered HTML is already right. That makes the pagination take its width from its parent: inside a parent sized by its content (`w-fit`, `inline-flex`), it collapses. Give such a parent a width.

**`page-href` links stay in the HTML** in the narrow layout, hidden with CSS.

In wider containers, the arrow-key hint shows only from 58rem, where it fits on the same line as the page field. It used to push the field onto a second line. When the field still has to wrap, both lines are centred.

New locale keys: `pagination.jumpOpen`, `pagination.first`, `pagination.last`. A full custom catalog has to add them.
