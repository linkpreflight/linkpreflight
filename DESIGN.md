---
version: alpha
name: LinkPreflight
description: "A documentation-first public site for an API and MCP product that tells an AI agent whether a URL is safe, alive, and what it is, before the agent touches it."
colors:
  # Taken from the current public pages. Keep WCAG AA contrast (4.5:1)
  # for ink on surface and for on-primary on primary.
  primary: "#111111"
  ink: "#111111"
  surface: "#FFFFFF"
  on-primary: "#FFFFFF"
  outline: "#666666"
  muted: "#555555"
  hover: "#333333"
  code-bg: "#F3F3F3"
typography:
  headline-lg:
    fontFamily: "system-ui, sans-serif"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.2
  headline-md:
    fontFamily: "system-ui, sans-serif"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 1.2
  body-md:
    fontFamily: "system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
  label-md:
    fontFamily: "system-ui, sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.2
  label-sm:
    fontFamily: "system-ui, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.55
  code:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.55
rounded:
  md: 6px
spacing:
  xs: 4px
  sm: 6px
  md: 12px
  lg: 20px
  xl: 40px
  2xl: 48px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.label-md}"
    rounded: "{rounded.md}"
    padding: 6px 12px
  button-primary-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.on-primary}"
  card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    typography: "{typography.body-md}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  code-block:
    backgroundColor: "{colors.code-bg}"
    textColor: "{colors.ink}"
    typography: "{typography.code}"
    rounded: "{rounded.md}"
    padding: "{spacing.md}"
  sub:
    textColor: "{colors.muted}"
    typography: "{typography.body-md}"
  footer:
    textColor: "{colors.outline}"
    typography: "{typography.label-sm}"
---

## Overview

A documentation-first public site for LinkPreflight, an API and MCP product sold to AI agents. The page should feel like a clear technical reference: high-contrast type, flat surfaces, and a short path from the headline to the endpoints.

Looks are secondary. Lead with the API docs, `llms.txt`, and the machine-readable endpoints. Use the public brand name LinkPreflight only; do not name a person or a parent company.

Tokens below are taken from the current landing and Terms pages. The live type stack, spacing, and 6px radii are kept as they already are; they are not replaced with a new brand.

## Colors

The site is a near-monochrome ink-on-white palette. Primary and ink are the same value.

- **Primary (`#111111`):** Solid fill for primary buttons. Text on this color is `on-primary`.
- **Ink (`#111111`):** Body copy, headings, and code text on `surface` or `code-bg`.
- **Surface (`#FFFFFF`):** Page background. Do not nest a second surface inside a card.
- **On-primary (`#FFFFFF`):** Button text on `primary`. Must stay at least 4.5:1.
- **Outline (`#666666`):** Footer text, and 1px rules if a rule is needed.
- **Muted (`#555555`):** Subtitle and supporting copy only.
- **Hover (`#333333`):** Primary button hover and focus-visible fill. Text stays `on-primary`.
- **Code-bg (`#F3F3F3`):** Flat fill for `code` and `pre` only, not a card.

Ink on surface is about 18.9:1. On-primary on primary is the same. Both pass WCAG AA (4.5:1). Muted and outline on surface also pass (about 7.5:1 and 5.7:1).

Unstyled in-body links keep the user-agent color; do not invent a new accent for them.

## Typography

One system sans stack for UI type, and one mono stack for code, keys, and request examples. No display webfonts, no icon fonts.

- **Headlines:** `headline-lg` (page title) and `headline-md` (section headings), bold, in the sans stack (`system-ui, sans-serif`).
- **Body:** `body-md` at 16px / 1.55 for landing copy and docs.
- **Labels:** `label-md` for primary buttons (16px, semibold). `label-sm` at 14px for footer metadata.
- **Code:** `code` in the mono stack, used in code blocks and inline API tokens.

## Layout & Spacing

Use the spacing scale taken from the live pages (`4px`, `6px`, `12px`, `20px`, `40px`, `48px`). Prefer spacing over rules to separate sections. Keep a single-column reading width (760px) for docs; do not build dense marketing grids.

## Elevation & Depth

Flat only. There are no cards on the current pages. If a card is added, it sits on `surface` with a 1px `outline` border and no shadow. Do not nest cards, do not stack translucent panes, and do not use glassmorphism or gradients for depth.

## Shapes

Corner radius is `6px` (`rounded.md`) for buttons, `code`, and `pre`. Never use a pill or a full/9999px radius.

## Components

- **Buttons:** Solid `primary` fill, `on-primary` text, `6px` radius, `6px 12px` padding. Hover and focus-visible shift the fill to `hover`; do not add a glow or a pill shape. One primary button per section is enough.
- **Cards:** Not used on the current pages. If added, use a flat, single-level container for a short fact or a pricing block. No nested cards, no inner glass panes.
- **Code blocks:** Mono stack on `code-bg` with `ink` text, `6px` radius, `12px` padding. Use these for request and response examples.

## Do's and Don'ts

### Do

- Put API docs, `llms.txt`, and machine-readable endpoints above decorative layout work.
- Keep ink-on-surface and on-primary-on-primary at WCAG AA (4.5:1) or better.
- Use the system sans and mono stacks, the existing spacing scale, and a 6px radius.
- Keep surfaces flat, with no shadow.

### Don't

- Don't use purple or blue-violet gradients.
- Don't use pill buttons.
- Don't use nested cards or glassmorphism.
- Don't use emoji bullets.
- Don't use stock "AI sparkle" icons.
