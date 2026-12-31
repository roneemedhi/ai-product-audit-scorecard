# Changelog

All notable changes to AI Product Audit Scorecard are documented here.

## [1.1.0] - 2026-12-31
- Inline CSS and JavaScript moved to src/styles.css and src/app.js, external pre-paint theme.js (legacy audit-theme choice still honoured), WCAG AA text in both themes.
- CSP in _headers with external scripts only, no inline script or style block.
- Answer values clamped through 0 to 1,000,000 then the 0 to 4 scale, stored answers and product details repaired and capped, never NaN.


## [1.0.0] - 2026-12-28

- First release: 24 questions across six lenses, a score out of 100, gaps and next-30-days actions, entirely in the browser.
- Repository standardisation: documentation, community files, CI and smoke tests.


