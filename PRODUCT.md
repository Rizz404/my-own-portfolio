# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Primary: recruiters and hiring managers evaluating Rizqiansyah Ramadhan as a full-stack engineer. They arrive from a CV, LinkedIn, or a job application, spend a few minutes scanning skills, experience, and selected work, and decide whether to shortlist. Their first action is getting the CV (view or download).

Secondary: potential clients and collaborators reviewing past projects before getting in touch, and developer peers who read the projects, the /uses page, the colophon, and the open-source code.

## Product Purpose

Personal portfolio of Rizqiansyah Ramadhan. It shows what Rizqiansyah builds and how they work, from development to production. Success means a recruiter leaves with the CV and enough confidence to get in touch.

## Positioning

A full-stack engineer who also runs what they build: web and mobile apps, backend APIs, and the Linux infrastructure that serves them. The portfolio is itself evidence: an open-source, typed, bilingual SPA backed by its own content API and admin CMS. Claims about this range are shown with real artifacts, not stated.

## Operating Context

- Public pages: Home (hero, pinned projects), About (bio, skills, experience), Projects with detail pages, Uses with detail pages, Contact, Colophon. Blog exists in code but is disabled.
- Hidden admin (`/admin`, reached by tapping the Home avatar five times) manages profile, projects, skills, experiences, uses, blogs, and users.
- All content comes from the content API (`/api/v1`). Projects can be pinned in admin; pinned projects are the highlighted work, falling back to the most recent.
- Deployed on Vercel (rewrites `/api/v1` to the API). A Docker + nginx setup also exists.

## Capabilities and Constraints

- Vue 3, Vite, TypeScript, Tailwind CSS v4 (custom `@theme`, default colors cleared), TanStack Query, Pinia, vue-i18n, @vueuse/motion, Headless UI, Lucide icons, bun.
- Bilingual: English and Indonesian, locale in the URL (`/en`, `/id`). All copy exists in both languages.
- Light and dark themes plus system preference.
- Projects carry name, rich-text description, status, types, tech stack with logos, images, logo, links, and pin. The profile carries display name, role, hero and about copy, avatar, gallery, and CV URL (a PDF on Cloudinary).
- Project listing is server-side: search, sort, advanced filters, and pagination are API query parameters.

## Brand Commitments

- Name: Rizqiansyah (short) / Rizqiansyah Ramadhan (full).
- The color identity inspired by Ikuyo Kita (Kessoku Band) is binding: red hair (primary), yellow-green eyes, gold uniform button, maroon ribbon and shoes. Beyond the palette, the UI carries only faint halftone textures of Kita behind content (owner's decision, 2026-12-11); the Colophon credits the reference.
- Real photographs of Rizqiansyah: a formal portrait on Home and work-setting photos on About.
- The anime-style avatar logo (`public/images/logo.png`).

## Evidence on Hand

- Real projects and experience through the API.
- Photos in `public/images/` and the profile gallery.
- Absent, and must not be fabricated: testimonials, client logos, usage metrics, performance benchmarks.

## Product Principles

1. Hiring signal first. The CV, skills, experience, and the best work are reachable within seconds.
2. Show, don't claim. Every strength is backed by a real project or the site's own engineering.
3. Real content only. Everything comes from the API and the actual record.
4. Parity across languages and themes. EN/ID and light/dark are equal citizens.
5. Craft is part of the pitch. Performance, accessibility, and polish are evidence of skill.

## Accessibility & Inclusion

Respect `prefers-reduced-motion`. Keyboard and screen-reader usable. WCAG AA contrast in both themes. `<html lang>` follows the active locale.
