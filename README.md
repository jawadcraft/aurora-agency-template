# Aurora &amp; Co. - Free Agency Website Template

[![Download the complete source](https://img.shields.io/badge/Download-Complete_Source_Code-111111?style=flat-square&logo=github)](https://github.com/jawadcraft/aurora-agency-template/archive/refs/heads/main.zip)
Prefer to browse the code? [Open the repository](https://github.com/jawadcraft/aurora-agency-template).
> **Full documentation:** [docs.jawadiftikhar.com/docs/aurora.html](https://docs.jawadiftikhar.com/docs/aurora.html) - setup, customisation, deployment and connecting real data.

![Aurora & Co. agency website template preview](assets/og-image.jpg)

A multipage, responsive agency website template built with **HTML, CSS, JavaScript and Tailwind CSS**.
No React, no Next.js, no TypeScript - just static files you can open, edit, and deploy anywhere.

- **Live demo:** https://aurora-co.jawadiftikhar.com/
- **Download / source:** https://github.com/jawadcraft/aurora-agency-template
- **Author:** [Jawad Iftikhar](https://www.jawadiftikhar.com)

## Want this made yours?

This template is free to use, but if you want a **fully customized website**, premium design,
real integrations, or help turning this into your own brand, I am available for hire.

- **Hire me / contact:** https://www.jawadiftikhar.com#contact
- **Email:** [hello@jawadiftikhar.com](mailto:hello@jawadiftikhar.com)
- **WhatsApp:** [+92 307 698 7496](https://wa.me/923076987496)
- **All my projects:** https://www.jawadiftikhar.com/projects

I can rebuild the design, connect forms, CMS, payments, CRM, analytics, or anything else the
project needs. If you want this template to become your website, start with a message.

## What's inside

- 19 static pages: home, services, work index, 4 case studies, about, process, insights index,
  3 articles, engagements, FAQ, contact, privacy, terms, and a 404 page.
- A warm editorial design system driven by CSS custom properties.
- Fully responsive: tested from 360px to 1920px with no horizontal overflow.
- Accessible: skip links, landmarks, keyboard tabs and menus, focus management, labelled forms,
  reduced-motion support, and axe-core clean (WCAG 2.2 A/AA + best practices).
- SEO-ready: unique titles and descriptions, canonical URLs, Open Graph and Twitter cards,
  JSON-LD (Organization, BreadcrumbList, FAQPage, BlogPosting, Service), `sitemap.xml`, and
  `robots.txt`.
- Performance-minded: no framework runtime, locally hosted fonts and images, compiled Tailwind,
  lazy interaction modules, and no third-party scripts.

## Pages

| Page | File |
| --- | --- |
| Home | `index.html` |
| Services | `services.html` |
| Work index | `work.html` |
| Case studies | `case-novaledger.html`, `case-northline.html`, `case-metricfoundry.html`, `case-atlasrow.html` |
| About / team / careers | `about.html` |
| Process | `process.html` |
| Insights index | `insights.html` |
| Articles | `insight-category-clarity.html`, `insight-website-questions.html`, `insight-launch-narrative.html` |
| Engagements &amp; calculator | `pricing.html` |
| FAQ | `faq.html` |
| Contact | `contact.html` |
| Legal | `privacy.html`, `terms.html` |
| 404 | `404.html` (noindex) |

## Run locally

Any static server works:

```powershell
npx serve .
# or
python -m http.server 4173
```

Then open `http://localhost:4173/`.

## Rebuilding Tailwind

Install dependencies once:

```powershell
npm install
```

Build or watch the utility CSS:

```powershell
npm run build:css
npm run watch:css
```

`styles/tailwind.source.css` scans every root `.html` file. Run the build after adding or
removing Tailwind utility classes.

## CSS architecture

Styles load in this order:

1. `fonts.css` - self-hosted Inter and Fraunces.
2. `tailwind.css` - compiled Tailwind base/components/utilities.
3. `design-system.css` - color, type, spacing, radius, shadow, motion tokens.
4. `global.css` - reset and global defaults.
5. `components.css` - shared components (nav, hero, sections, tabs, carousel, calculator...).
6. `pages.css` - interior-page layouts, footer, article/prose styles.
7. `utilities.css` - small helper classes.
8. `frames.css` - keyframes.
9. `responsive.css` - media queries, touch targets, reduced motion, print.

All visual values should come from tokens in `design-system.css`.

## JavaScript modules

`scripts/` contains three plain IIFEs:

- `utilities.js` - state, DOM helpers, module registry, motion/pointer helpers.
- `visuals.js` - navigation, reveals, tabs, portfolio filters, counters, testimonial carousel,
  accordions, team bios, cursor light, reading progress, TOC scroll spy, back to top.
- `data_modules.js` - investment calculator, telemetry demo, cookie consent, form validation,
  current year.

Modules guard missing elements, so the same scripts are safe on every page.

## Forms

The contact and newsletter forms are client-side validated demos. They do not send data anywhere
until you connect them to an inbox or email platform. Replace the demo status message in
`initLeadForms` (in `scripts/data_modules.js`) with your endpoint, or keep a `mailto:` link as the
working fallback.

## Deploying

The site is deployed with GitHub Pages from the `main` branch. To use your own copy:

1. Fork or download the repository.
2. Push it to your GitHub account.
3. In **Settings → Pages**, deploy from the `main` branch, root folder.
4. Replace the canonical URLs, Open Graph URLs, `sitemap.xml`, and `robots.txt` with your own domain.

## Customizing

- **Colors and type:** edit the tokens in `styles/design-system.css`.
- **Shared header/footer:** duplicated in each page by design (no build server). Keep the same
  markup when editing.
- **Content:** replace the fictional agency copy, client names, testimonials, and metrics with
  real, verified facts before publishing.
- **Images:** replace files in `assets/` and keep the same filenames, or update the references.

## Credits &amp; licenses

- **Code, design, imagery, and icons:** [Jawad Iftikhar](https://www.jawadiftikhar.com), released
  under the MIT License for code. See [ASSET-LICENSES.md](ASSET-LICENSES.md) for the full asset
  breakdown.
- **Fonts:** [Inter](https://github.com/rsms/inter) and
  [Fraunces](https://github.com/undercasetype/Fraunces), both licensed under the SIL Open Font
  License. License text is included in `assets/fonts/`.
- **Icons:** original inline SVG and typographic marks, no icon library dependency.

Content on this demo site (client names, testimonials, metrics) is fictional template copy.

---

## License and asset ownership

The source code is MIT licensed - see [LICENSE](LICENSE).

All custom resources - imagery, brand marks, editorial content and other original assets - are the property of Aurora & Co. and are licensed by [Jawad Iftikhar](https://www.jawadiftikhar.com). They are not covered by the MIT license and may not be reused without written permission.
