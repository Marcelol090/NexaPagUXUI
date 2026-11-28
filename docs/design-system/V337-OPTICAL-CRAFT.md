# V3.37 — Optical Craft / Motion

Scope: v2.html (Quiet Precision lineage V3.28–3.36); no Android or V9 changes. Preserve five tabs, pinned green atmosphere, all financial numbers and existing orb/card choreography.

## Root causes identified in source
- Navigation declarations exist in inline CSS and at least 325/326/328/329 layers. SVG symbols hard-code 1.85 stroke, independent of the outer SVG CSS declarations. Change the actual symbol geometry and stroke, not only outer CSS.
- V330 optical film uses opaque hex colors; ordinary reading panels therefore do not implement the intended translucent film. Change scoped panels to a tinted 91–92% film, 14px backdrop blur, restrained two-stage elevation and fallback. Do not blur the data or animated hero. Dark mode remains forest.
- V336 tab entry was nearly imperceptible opacity-only feedback; use a 3px/180ms arrival and single 260ms selection indicator with fixed tab geometry. No extra bounce or stagger. Reduced motion must still update the active indicator position.
- 9–10px dock labels were too small for the chosen layout; use 10–11px, 23px SVG canvas, 48px minimum control. Five slots, no reflow.

## Tokens / design intent (proposed, not usability validated)
4px baseline; 8/12px related gaps; 16px card padding; 24px section rhythm. Existing 22px card radius retained; navigation outer 22, inner 17. One elevation per ordinary panel, not nested colored halos. Preserve role-specific semantic pigments and brand cards. New icons custom paths inspired by outline grid conventions, not an official Heroicons import. 24x24 coordinate system, 1.65 stroke, rounded caps/joins, clear safe area; optical balance still requires screenshot review. 
Navigation labels stay present and aria-current is retained. Focus visible with contrasting outline. Opaque fallback for no backdrop-filter and reduced transparency. No change to existing 540/440/420 orb timing, shared wallet flight or expression state machine; these need frame-level review separately.

## References / how used
- Figma icon grid: https://help.figma.com/hc/en-us/articles/18770195788951-Create-a-reusable-icon-grid
- Bonnie Kate Wolf optical grid: https://www.designsystems.com/iconography-guide/
- Heroicons visual convention: https://heroicons.com/
- Behance FinData case: https://www.behance.net/gallery/253964153/FinData-App-Motion-UX-User-Experience-%28Case-Study%29
- Dribbble Purrweb tab bar concept: https://dribbble.com/shots/6118404-Banking-App-Tab-Bar-Navigation-Concept
- NN/g animation timing: https://www.nngroup.com/articles/animation-duration/
- W3C contrast: https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum and https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast
Portfolio references are inspiration, not evidence of usability; no Figma Community file was opened (robots denied). No user study, visual equivalence, measured frame rate or WCAG conformance claimed.

## Release gate
Added Playwright cases for both themes and 320/390/430/1440 widths; five tabs, icon bounding boxes, alignment, labels, active indicator, translucent material, reduced-motion handoff and screenshots. Keep prior tests. CI and visual screenshot review required before merge; no deploy from this branch. Next pass: screenshot-based optical QA, full source cascade consolidation, contrast on actual composited colors, frame-by-frame orb / wallet / category motion and native device performance. Graphify repository was not available in current workspace.
