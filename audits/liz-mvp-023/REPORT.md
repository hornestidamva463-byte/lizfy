# LIZ-MVP-023 Audit Report — Chemical Subscripts & Superscripts Formatting

## Summary
- Created reusable `ChemText` component (`src/components/ui/ChemText.tsx` & `ChemText.module.css`) that parses chemical formulas and ionic equations into semantic HTML `<sub>` and `<sup>` elements:
  - Element & parenthesis subscripts: `Na2SO4`, `BaCl2`, `Ba(OH)2`, `CaCO3`, `H2O`, `CO2↑`, `Fe(OH)3↓`
  - Explicit caret charges: `SO4^2-`, `CO3^2-`, `Fe^2+`
  - Implicit ionic charges: `Ba2+`, `Ca2+`, `Fe3+`, `Na+`, `Cl-`, `OH-`, `H+`
  - Polyatomic monovalent ions with subscripts: `HCO3-`, `NO3-`, `HSO4-`, `MnO4-`, `NH4+`
  - Leading stoichiometric coefficients (`2 Na+`, `2 Cl-`, `2 H2O`) preserved cleanly
- Wired `ChemText` into `EquationBuilderPage.tsx` (steps 1–4 banners, species list, ion token buttons) and `TopicPage.tsx` (reaction comparison cards for chemical, complete ionic, net ionic equations and spectator ions).
- Fixed `EquationBuilderPage.tsx` bottom link from `/learn/k5` (`复习 K5 书写步骤`) to `/learn/k6` (`复习 K6 书写步骤`).
- Added unit tests in `ChemText.test.tsx` and updated `labs.test.tsx` + `e2e/desktop-shell.spec.ts` assertions.

## Quality Gates (6/6 PASS)
1. `npm run format:check` — PASS
2. `npm run lint` — PASS (0 warnings)
3. `npm run typecheck` — PASS
4. `npm run test` — PASS (13 test files, 98/98 tests)
5. `npm run build` — PASS
6. `npm run test:e2e` — PASS (16/16 Chromium E2E tests)
