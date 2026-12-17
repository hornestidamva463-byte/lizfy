# Environment (LIZ-MVP-019)

- Branch: `feat/liz-mvp-019-sticky-topic-title-and-k2-k6-guides-20261217`
- Feature Commit: `780fb91d49d060ad16b8c07d2eb7dd582c8a6903`
- Parent Commit: `ad36d611b9435b5d372ba2d8621ff0eb159104cc`
- Verified Remote Base: `316429a4ba642bc23ceaa5a2ac7b1c18e0f29a28`
- Node: v22.22.2
- npm: 10.9.7
- OS: Linux 6.12.105+ x86_64
- Visual Verification (Headless Chromium 1440x900):
  - `/learn/k2` sticky navbar docking: `topbarBottom=64px, navTop=64px, scrollY=760px` (zero overlap)
  - `/learn/k5` 4-step decision flow (`写 → 拆 → 删 → 查`) & structured cards verified
