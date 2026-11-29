# FreelancersBix — Design System

Last updated: 2026-11-30

## 1. Design source of truth

The production UI is based on the approved Stitch export in:

`design/stitch_freelancersbix_corporate_homepage/`

It contains 16 screen folders with `code.html` and `screen.png`, plus `nocturne_glass/DESIGN.md`. The original export used a dark “Nocturne Glass” theme with Anton display type and Material Symbols. The production implementation intentionally re-themes that structure into the FreelancersBix brand: deep green, cream, and charcoal.

Approved content and layout structure come from those exports. Production tokens are implemented in:

- `tailwind.config.ts`
- `app/globals.css`
- `lib/design/site.ts`
- `lib/design/seo.ts`
- `lib/design/icons.ts`

## 2. Brand theme

### Palette

| Token                        | Value     | Use                                     |
| ---------------------------- | --------- | --------------------------------------- |
| `primary`                    | `#0D5F40` | Primary brand green                     |
| `brand-deep`                 | `#0D5F40` | Dark section/footer background          |
| `secondary` / `signal-green` | `#167A52` | Accents, focus rings, selection         |
| `surface`                    | `#FBF8F1` | Main page background                    |
| `surface-dim`                | `#F2ECDF` | Muted cream surfaces                    |
| `surface-container`          | `#F6F0E4` | Cards and raised areas                  |
| `surface-container-highest`  | `#EBE3D1` | Stronger cream contrast                 |
| `on-surface` / `ink`         | `#202722` | Primary text, charcoal                  |
| `on-surface-variant`         | `#4C5449` | Secondary text                          |
| `tertiary`                   | `#8A7550` | Earth-tone accent                       |
| `outline`                    | `#5F6B63` | Borders                                 |
| `outline-variant`            | `#E2D8C4` | Subtle dividers                         |
| `error`                      | `#B3261E` | Error states                            |
| `whiteout`                   | `#FFFFFF` | On-dark text and high-contrast surfaces |

### Typography

Fonts are loaded through `next/font/google` in `app/layout.tsx` and exposed as CSS variables:

- `Fraunces` → `--font-fraunces`, used for display/headline families.
- `Inter` → `--font-inter`, used for body and label families.

Tailwind type scale includes:

- Headlines: `headline-xl` (80/88), `headline-lg` (52/60), `headline-md` (24/32), `headline-sm` (20/28).
- Body: `body-lg` (18/28), `body-md` (16/24), `body-sm` (14/20).
- Labels: `label-lg` (14/20), `label-md` (12/16), `label-sm` (11/14).

Mobile headline variants reduce the large sizes to 44/50 and 32/38.

### Spacing and radius

- `space-xs` through `space-4xl`: `0.25rem`, `0.5rem`, `1rem`, `1.5rem`, `2rem`, `3.25rem`, `5rem`, `7.5rem`.
- `gutter`: `1.5rem`; `gutter-sm`: `1rem`.
- `margin`: `3.25rem`; `margin-mobile`: `1rem`.
- Radius: `0.25rem`, `0.5rem`, `0.75rem`, `9999px`.

## 3. Layout system

### Root layout

`app/layout.tsx` sets:

- `<html lang="en">`
- body classes: `bg-surface font-body-md text-on-surface antialiased`
- metadata base, title template, Open Graph, Twitter card, and canonical default.

### Site layout

`app/(site)/layout.tsx` renders in this order:

1. Skip link to `#main-content`.
2. `Header`.
3. `PageTransition` wrapping `main#main-content`.
4. `Footer`.
5. `ChatBot`.
6. `GoogleAnalytics`.
7. `StructuredData`.

The main region uses a cream top gradient and reserves `pt-24` for the fixed header.

## 4. Shared UI components

### Header

`components/layout/Header.tsx`

- Client component using `usePathname()` for active state.
- Desktop navigation from `lg` upward; full-screen mobile overlay below `lg`.
- Services dropdown links to all seven service detail pages.
- Manages scroll lock, Escape key close, outside click close, and `aria-expanded`/`aria-haspopup`/`aria-controls`.
- Uses `/images/freelancersbix-logo.png`.

### Footer

`components/layout/Footer.tsx` and `FooterClient.tsx`

- Dark green `bg-brand-deep` section.
- Uses `/images/freelancersbix-logo-light.png`.
- Displays email, secondary email, phone, and contact CTA.
- Navigation columns come from `footerColumns` in `data/navigation.ts`.

### Brand geometry

`components/brand/Geometry.tsx` and `Backdrop.tsx` provide:

- `HeroBackdrop`
- `LinePattern`
- `GreenStrip`
- `CornerAccent`
- `AngularDivider`

These create the geometric visual language used on hero and section headers.

### Section primitives

- `SectionHeading`
- `ServiceCard`
- `ProcessSteps`
- `CTASection`
- `TestimonialCard`
- `Reveal`
- `PageTransition`
- `ServiceBreadcrumb`
- `ServiceFAQ`
- `ServiceRelated`

## 5. Page composition

Page files are thin composition layers under `app/(site)/**`. Each page imports section components from `components/sections/**`.

Examples:

- `/` composes hero, value strip, intro, service matrix, featured accounting, why, approach, audience, stats, testimonials, and CTA sections.
- Service detail pages compose long-form section groups from their matching folders: `academic`, `business`, `foreign`, `startup`, `content`, `data`, and `digital`.
- `/contact` composes contact info, `ContactWizard`, `ContactMessage`, channels, tips, FAQ, trust, and CTA sections.
- `/careers` composes career content and `CareerForm`.
- Placeholder routes use `components/ui/RoutePlaceholder.tsx`.

## 6. Forms

### Quote wizard

`components/sections/contact/ContactWizard.tsx`

Six steps:

1. Service
2. Requirement
3. Details
4. Files
5. Contact
6. Review

The wizard stores only display file metadata. It posts to `/api/quote` and shows a tracker ID on success.

### Contact and career forms

- `ContactMessage.tsx` posts to `/api/contact`.
- `CareerForm.tsx` posts to `/api/careers`; only resume filename is sent.
- Both include a hidden `website` honeypot and user-facing error codes.

## 7. Admin UI

`components/admin/**`

- `AdminShell` gives the admin area a light surface, header, sidebar, and sign-out control.
- `SideNav` links to dashboard, quotes, contacts, and careers.
- `StatusBadge` styles: `NEW`, `IN_REVIEW`, `CONTACTED`, `COMPLETED`, `CANCELLED`, `RESPONDED`, `ARCHIVED`.
- `StatusSelect` issues PATCH requests through `components/admin/StatusSelect.tsx`.
- `AcceptQuoteButton` on quote details sets `NEW` → `IN_REVIEW` through the same PATCH endpoint and shows **Accepted** once processed.
- Admin pages set `robots: { index: false, follow: false }`.

Admin UI should remain functionally plain and data-dense; it is not part of the public brand design system.

## 8. Icons and assets

- `lib/design/icons.ts` contains 204 inline Material Symbols paths.
- `components/icons/MaterialIcon.tsx` renders accessible inline SVG icons with `aria-hidden="true"`.
- `public/icons` contains 203 Material SVG files.
- `public/images` contains logos and the default Open Graph image.
- `public/googlebe8a921b82a1a412.html` is the Google site verification file.

Prefer the inline `MaterialIcon` component in React UI. Keep asset filenames stable because metadata and layout components reference them directly.

## 9. Motion and accessibility

`app/globals.css` defines reusable animation classes including `fbx-fade`, `fbx-rise`, `fbx-hero-in`, `fbx-reveal`, `fbx-card`, `fbx-btn`, `fbx-underline`, `fbx-typing-dots`, and `fbx-faq-body`.

`components/motion/Reveal.tsx`:

- Uses a shared `IntersectionObserver`.
- Threshold `0.15`, root margin `0px 0px -8% 0px`.
- Adds hidden/reveal classes client-side only, so no-JS markup remains visible.
- Supports `up`/`scale`, delay, and stagger.

Accessibility conventions:

- Skip link on public pages.
- Visible focus outline: `2px solid #167a52` with 2px offset.
- Labelled form controls and ARIA state on menus/chat.
- `<details>`/`<summary>` for FAQ accordions.
- Reduced-motion rules disable or simplify decorative animation.
- Mobile reveal states are forced visible at `max-width: 767px`.

## 10. SEO design

- `lib/design/site.ts` centralizes site constants, routes, and noindex routes.
- `lib/design/seo.ts` provides `pageMetadata()`, Open Graph defaults, and noindex robots.
- `app/robots.ts` allows `/` and disallows `/admin` and `/api`.
- `app/sitemap.ts` excludes `NOINDEX_ROUTES`.
- `StructuredData.tsx`, `BreadcrumbJsonLd.tsx`, and the FAQ page emit JSON-LD.

## 11. Known design inconsistencies

- `lib/design/site.ts` describes `/services/digital-support` as placeholder-only, but the route is fully implemented.
- `/services/digital-support` uses a custom breadcrumb instead of `ServiceBreadcrumb`.
- `/services/foreign-accounting` has no visible breadcrumb.
- `ChatBot` contains a `/foreign-accounting` link; the canonical route is `/services/foreign-accounting`.
- `public/icons` has 203 SVGs while `lib/design/icons.ts` has 204 path definitions.

Treat the rendered app and `data/services.ts` as the implementation source of truth when these comments conflict with code.
