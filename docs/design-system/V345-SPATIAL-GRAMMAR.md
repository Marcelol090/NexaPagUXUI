# V3.45 — Spatial Grammar
Baseline V3.44 commit 88611de001df74ef3786c1dad8fe0465c9de527c passed run 46193231675. Reopened original captured Budgetly 09 (Inter Tight; Regular, Medium, Semi Bold), GROWZA 16 (375 width, four columns, 24 margin, 16 gutter; column 69.75), hom.ai 09/11/12 (modular reading surfaces, independent widgets, Sora). Original images are rasterized portfolio boards; no exact CSS shadow, padding or font weight inferred. GROWZA desktop 1440, 12 columns, 120 margin, 24 gutter, column 78. NexaPag uses a mobile shell even at desktop widths, not a desktop dashboard; do not directly apply the 12-column system.
## Design contract
- Shared rail 14–20px via 4.8cqw clamp, internal peer gutter 8–12px, padding 12–16px, related gap 8, section rhythm 24 with existing compact-home exception. Tokens alias the previous spacing variables, no new stylesheet. Four actual tracks in home indicators, each card spans two, row subgrid retains aligned semantic roles. Full-span weekly component keeps seven equal daily tracks.
- Product grid auto-fill, two stable tracks at normal mobile widths; the last filtered result does not stretch across both. Row subgrid aligns media, title, price and CTA in each peer row; square image ratio and source containment preserved. No artificial reorder, no fixed text heights.
- Sora titles 600, Manrope financial values 650 where targeted, DM Sans metadata and descriptions 400–500; section 16/1.35, page 24–28/1.22, body 13/1.5. Real font rendering depends on loading; no assertion that named fonts have downloaded. Reduce heavy competing 740–760 rules in targeted components.
- Shared panel padding and glyph/text gap for review and transactions; preserved actions, 44–48px targets, colors, fixed background, all financial values, wallet/orb geometry.
- Eight additional browser scenarios on 320/390/430/1440 × light/dark. Capture actual geometry, peer amounts, title and CTA alignment, stable filtered width, no overflow. Store JSON artifacts and screenshots. CI and actual image review required.
## Primary sources
GROWZA https://www.behance.net/gallery/258511047/GROWZA-Finance-Solution-Mobile-App/modules/1512057209
Budgetly https://mir-s3-cdn-cf.behance.net/project_modules/1400_webp/008cac256295889.6ab85f8bad683.png
hom.ai https://www.behance.net/gallery/257634173/Smart-home-mobile-app-homai
https://fluent2.microsoft.design/layout
https://fluent2.microsoft.design/typography
https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Subgrid
https://help.figma.com/hc/en-us/articles/31441443713047-Combine-vertical-horizontal-and-grid-auto-layout-flows
NexaPag tokens are a proposed adaptation, not exact extracted design-file values. Figma, native Android, live merchant photos and expressive character artwork not modified. No production merge.
