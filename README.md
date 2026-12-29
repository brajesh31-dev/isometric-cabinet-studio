# Isometric Cabinet Studio

![Original virtual cabinet sculpture](site/art/cover.svg)

Independent fictional miniature sculpture gallery and actual symbolic 3×3×3 block arrangement workbench. Manipulate twenty-seven virtual cells and inspect projected cube-face geometry through four viewpoints. This is not engineering, physical construction, material selection, structural guidance or fabrication.

## Contents
- [Live site](https://brajesh31-dev.github.io/isometric-cabinet-studio/)
- [Object archive](site/work.html)
- [Cabinet bench](site/bench.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact symbolic geometry
The original occupancy lattice has unique integer x,y,z coordinates0…2. Horizontal view orientations are (x,y), (2−y,x), (2−x,2−y), (y,2−x). Project viewed coordinates (u,v,z) with source SVG (200+38(u−v),220+19(u+v)−38z). This is a stylized isometric-like equal grid illustration, not precision physical camera projection.

For each occupied viewed cell, only positive u/v/z faces are camera-facing. A face is omitted when that immediate neighbor is occupied. Four actual projected corners define each retained polygon. Cubes are emitted in ascending u+v+z (far-to-near in this projection), deterministic ties, then u/v/top order. Reported face count is the number of camera-facing neighbor-exposed candidate faces, **not** fully unoccluded screen-pixel count. Distant cells may cover portions in painter rendering.

Default Stair has6 occupied cells and12 exposed candidates. Remove original (0,0,0), rotate90°:5 cells and10 candidates, first viewed face belongs to cube(2,1,0) positive u, source SVG corners(276,296),(238,315),(238,277),(276,258). Archive Arch has7 cells and15 candidates. Full 27-cell block has27 camera-facing exposed candidates; empty has0. No structural stability, weight or materials implied.

## Interaction
Choose scene, then an original Z layer. Each of nine native buttons toggles one of its cells; layers use original coordinates independent of viewpoint. Rotate90° changes draft orientation only. Apply commits occupancy and view; Undo restores up to30 prior states; Reset returns Stair0°, layer0 and clears history. Archive links use one allowlisted scene key. Draft and history are local memory only.

```mermaid
flowchart LR
 A[Scene and cell edits] --> B[Draft view rotation]
 B --> C[Apply and history]
 C --> D[Rotate coordinates]
 D --> E[Neighbor face filter]
 E --> F[Projected polygons]
 E --> G[Exact candidate count]
```

## Verification
Native HTML/CSS/ES modules/SVG; no runtime dependencies. Node24 fixture exhaustively checks four original scenes, unchanged plus every one-cell edit, four orientations (448 settings), plus empty/full/normalization/history. Independent oracle rotates coordinates by repeated quarter turns, checks adjacent occupancy directly and computes face corners from independently derived offsets. It compares exact emitted face keys, all vertex coordinates, count and depth ordering.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted browser verifies rendered SVG points, fill and stroke, exact first/last face and depth order, count receipts, native keyboard cell toggle and focus, draft/apply/undo/reset, different layer and archive preset, touch, original artwork, canonical routes, 404, no errors/overflow at four widths in both motion preferences. Pages deploys only after tests and CodeQL scans JavaScript/Actions; actual final hosted results must be observed.

## Provenance
Official Framer [Stillroom](https://www.framer.com/marketplace/templates/stillroom/) informed broad object-first editorial portfolio hierarchy only. All artwork, source, layout and text are independently authored. No actual furniture, product photographs, real clients, copied code, fonts, assets, physical construction claims, audio, licensing grant, releases or registry packages.

## Observed publication evidence (2026-12-29 UTC)
Exact source commit `7c9bb0afd2fdd92a479a40c74e048b5595ce783c` passed [GitHub Pages](https://github.com/brajesh31-dev/isometric-cabinet-studio/actions/runs/52548618726), including both Node tests, eight full Chromium cabinet journeys and deployment, and [CodeQL](https://github.com/brajesh31-dev/isometric-cabinet-studio/actions/runs/52548618674), scanning four of four JavaScript files and two of two Actions files. A second independent oracle obtained camera-facing candidate faces by enumerating all six faces of every voxel and cancelling shared neighbor faces before extracting outward-positive orientations. It used trigonometric quarter-turn rotations around the lattice center and independent corner projection. Across 5,631 distinct occupancy masks and four rotations, all 22,524 states, 507,648 candidate faces and 2,030,592 projected polygon vertices matched (1,613,040 assertions). This is not a full ray-traced visibility computation.

Direct deployed browser verified Stair six occupied cells and twelve polygons, native Space on X0/Y0/layer0 retains focus and reduces draft count to five without changing the applied six; rotation is still draft-only until Apply. The applied 90° view has five blocks and ten faces, first polygon `276,296 238,315 238,277 276,258`, last `200,182 238,201 200,220 162,201`, with actual distinct fill/stroke. Undo restores Stair; keyboard End selects layer2 and Reset returns layer0. All four archive SVGs loaded, and Arch archive opens with seven occupied cells/fifteen candidate faces. No application console errors or document overflow were observed. Main only, zero open PRs/issues and zero open code-scanning, Dependabot, malware and secret-scanning alerts at inspection time; these are observed checkpoint results, not a future security guarantee.
