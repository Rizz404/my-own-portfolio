---
name: Rizqiansyah
description: A warm, rounded portfolio where red works like a stage light on real work and real photos.
colors:
  primary: "oklch(0.55 0.19 25)"
  success: "oklch(0.68 0.15 120)"
  warning: "oklch(0.78 0.15 90)"
  danger: "oklch(0.5 0.2 25)"
  info: "oklch(0.62 0.16 230)"
  background: "oklch(0.99 0.004 90)"
  surface: "oklch(0.96 0.007 85)"
  surface-raised: "oklch(0.92 0.01 80)"
  secondary: "oklch(0.88 0.015 80)"
  content: "oklch(0.18 0.015 25)"
  border: "oklch(0.85 0.015 80)"
  background-dark: "oklch(0.16 0.016 25)"
  surface-dark: "oklch(0.22 0.02 25)"
  surface-raised-dark: "oklch(0.29 0.022 25)"
  primary-dark: "oklch(0.65 0.19 25)"
  content-dark: "oklch(0.95 0.008 80)"
  border-dark: "oklch(0.44 0.028 25)"
typography:
  display:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "3.75rem"
    fontWeight: 800
    lineHeight: 1.25
  headline:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
  title:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Plus Jakarta Sans, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1
  data:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.25
rounded:
  md: "6px"
  lg: "8px"
  xl: "12px"
  card: "12px"
  2xl: "16px"
  3xl: "24px"
  full: "9999px"
spacing:
  page-x: "16px"
  section-gap: "80px"
  card-pad: "16px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  button-hero:
    backgroundColor: "{colors.primary}"
    textColor: "#ffffff"
    rounded: "{rounded.full}"
    padding: "12px 20px"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.content}"
    rounded: "{rounded.lg}"
    padding: "8px 16px"
  card:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.2xl}"
    padding: "16px"
  section-wash:
    rounded: "{rounded.3xl}"
    padding: "40px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.content}"
    rounded: "{rounded.xl}"
    padding: "10px 16px"
---

# Design System: Rizqiansyah

## Overview

**Creative North Star: "The Warm Stage"**

The site is a small warm stage. The red accent works like a stage light: it marks the name, the active nav item, the primary action and the hover state of whatever the visitor is about to open. Everything else stays soft and warm (cream paper in light mode, dark maroon night in dark mode) so the real cast, the portrait, the project screenshots and the work photos, carries the page.

Forms are gently rounded everywhere. Sections sit in soft rounded washes, cards are rounded panels with a thin border, and hero actions are pill-shaped. Density is relaxed: generous section gaps, short copy, one idea per block. Motion is light: fade-up entrances, short color transitions, page fades, all disabled under reduced motion.

The palette comes from Ikuyo Kita (Kessoku Band): red hair for the primary, yellow-green eyes for success, the gold uniform button for warning, the maroon ribbon for danger. Beyond the palette, the only direct reference is the faint Kita halftone texture behind content.

Rejected directions: square or sharp-cornered framing (4px "museum" frames), gold picture frames and placards, formal gallery wording.

**Key Characteristics:**
- Warm neutrals with a red-tinted hue in dark mode, never cold grey.
- One red accent; status colors only for status.
- Rounded at every scale: 8px controls, 12–16px cards, 24px section washes, full pills for hero actions.
- Content leads: photos and screenshots are the loudest objects on any page.

## Colors

A warm, single-accent palette: cream and maroon neutrals, one vivid red, and Kita-derived status colors.

### Primary
- **Kita Red** (oklch(0.55 0.19 25); dark oklch(0.65 0.19 25)): primary buttons, the visitor's name in the hero, the active nav link, link text, hover color of card titles, focus rings (`primary/50`).

### Neutral
- **Cream Paper** (background): light page background. **Maroon Night** (background-dark) in dark mode.
- **Warm Surface / Raised Surface** (surface, surface-raised): card fills (usually at 30–50% opacity), inputs, image wells, hover fill.
- **Sand** (secondary): secondary button fill.
- **Ink** (content): all text. Hierarchy comes from opacity: 100% headings, 80% body, 60–70% meta, 40% placeholders.
- **Warm Line** (border): card and input borders, usually at 20–50% opacity; dividers at 30–50%.

### Status
- **Eye Green** (success): active/live status. **Button Gold** (warning): in development / maintenance. **Ribbon Maroon** (danger): errors and the Home project section wash (`danger/8`). **Info Blue** (info): informational only.

### Named Rules
**The Stage Light Rule.** Red marks what the visitor should look at or press next. It never fills large areas except as a faint section wash (≤8% alpha).

**The Overlay Scrim Rule.** Controls sitting on photos use fixed black/white scrims (`black/40–70`, `white/50–80`), never theme tokens.

## Typography

**Display / Body Font:** Plus Jakarta Sans (with ui-sans-serif, system-ui)
**Mono Font:** JetBrains Mono, for code, numbers in catalogues and technical data.

**Character:** One friendly geometric sans across the site, with weight carrying the hierarchy (800 for page titles, 700 for section titles, 600 for card titles).

### Hierarchy
- **Display** (800, 2.25rem → 3.75rem at md, 1.25): page titles and the hero role.
- **Headline** (700, 1.5rem → 1.875rem): section titles ("Pinned projects").
- **Title** (600, 1.125rem): card and list item titles.
- **Body** (400, 1rem–1.125rem, 1.625): descriptions, max ~65ch.
- **Label** (600, 0.625–0.75rem, uppercase + tracking for badges): status badges, type chips, footer headings.

## Layout

Centered container with page padding, a sticky header (64px, 80px at md) with blur. Sections are separated by large gaps (80px, 128px at md). Grids: 1 column on mobile, 2 at md, 3–4 at lg. Header filters and search sit right-aligned beside the page title on desktop and stack under it on mobile.

## Elevation & Depth

Mostly tonal: depth comes from translucent warm surfaces and thin borders. Behind the content, faint halftone silhouettes of Ikuyo Kita sit at the page edges (see Kita Texture), so large dark areas are not flat. Shadows are small and appear on buttons (`shadow-sm`, `shadow-md` on hover) and the hero portrait (`shadow-xl`). The hero portrait also has a soft red-and-gold glow.

**The Soft Lift Rule.** Surfaces are flat at rest; hover adds a border/color change and at most a small shadow.

## Shapes

Rounded everywhere. Controls 8px, inputs and image wells 12px, cards 16px, section washes 24px, hero buttons and avatar fully round. Thumbnails inside cards are rounded one step smaller than the card.

## Components

### Buttons
- **Shape:** gently rounded (8px); hero actions are pills.
- **Primary:** Kita Red fill, white text, `shadow-sm`; hover `brightness-110` + `shadow-md`.
- **Secondary:** Sand fill, ink text, thin border; hover raised surface.
- **Focus:** 2px ring in the variant color at 50%.

### Cards / Containers
- **Corner Style:** 16px; inner image well 12px.
- **Background:** surface at 30% with a border at 20% opacity.
- **Hover:** border shifts to `primary/40`, title turns red.
- **Internal Padding:** 12–16px.

### Pinned Project Card (signature)
A rounded card holding a contained screenshot in a rounded well, then a fact label: a status dot with its label and the project's quick links on one line, the project name, the Type row, and a row of stack logo icons pinned to the bottom of the card. The whole card is clickable through a stretched link on the title; quick links and logos sit above it. Without an image, the well shows the project name set large. Its list form (Projects catalogue) is a rounded panel of rows: thumbnail, name, type, a row of stack logo icons, status. The catalogue loads more rows on scroll, with a "load more" button kept for keyboard users and retries.

### Quick Links
Up to 3 icon links per project from its real links, most convincing first: live demo or website, then source (GitHub, GitLab), then stores and packages. 32px rounded hit areas, ink at 70%, red on hover.

### Status Dot
Live projects (active or maintained) get a slow expanding ring around the green dot (2.4s, ease-out), so running work stands out; other states are static. The ring is off under reduced motion.

### Kita Texture
Halftone dot silhouettes made from background-free cut-outs in ssets/kita/ (un run textures writes public/images/kita/halftone/), filled with Kita Red at 7% (light) / 9% (dark) opacity. One piece per ~700px of page height, capped at 5 (2 on small screens), alternating edges, partly off-screen, 12-34rem wide (bigger pieces sit further off-screen), no image repeated on a page. Size, height and tilt are seeded by the route name and positioned in pixels, so each page differs, never jumps, and pieces only get added as the page grows. Decorative only: behind content, ria-hidden, no pointer events.

### Tech Stack Logos
Real logos from the project's stack. Cards and catalogue rows use icon-only tiles with a hover tooltip (cards max 10, rows max 8, then "+N"). In dark mode every logo sits on a light backing so dark marks (GitHub, Express, Next.js) stay visible.

### Project Placeholder
Projects without a screenshot get a frame by project type on a faint dot grid: a terminal window for backend/API (name after a red `$`), a phone frame for mobile, a package window for libraries, an app window otherwise. The window bar's three dots are Kita Red, Button Gold and Eye Green. Large frames show the name and up to 4 real stack logos; catalogue thumbnails show the frame and a type icon only.

### Inputs / Fields
- **Style:** translucent surface fill, thin border, 12px radius, leading search icon.
- **Focus:** border turns primary with a 2px `primary/50` ring.

### Navigation
- Sticky blurred header; links in 70% ink, hover red, active red. Language and theme switches as icon buttons on the right.

## Do's and Don'ts

### Do:
- **Do** keep every container rounded (8px controls, 16px cards, 24px washes).
- **Do** use Kita Red for the next action and for active/hover states only.
- **Do** let photos and screenshots be the most saturated things on the page.
- **Do** write all copy in both English and Indonesian.

### Don't:
- **Don't** use square or near-square corners (4px or less) on cards, frames or filters.
- **Don't** use gold picture frames, placards or museum wording.
- **Don't** use theme tokens for controls on top of photos; use fixed scrims.
- **Don't** add large translate/scale hover motion to new components; hover changes color and border.
