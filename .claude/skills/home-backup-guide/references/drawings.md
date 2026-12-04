# The setup drawings

Each setup card opens with a drawing of where that setup sits and what it powers (H-007). The drawings are image-model illustrations, not SVG: David picked them over hand-built shapes on 2026-12-03.

## How they're held

- Masters: `art/setups/<setup type>-<light|dark>.png`, 1536 x 1024 RGBA with a transparent background, as the image model made them, with one exception (below). These are the source; never edit a WebP by hand.
- The exception: in `whole-home-battery-dark.png` and `standby-generator-dark.png` the model drew the central air's airflow lines in a dark grey that nearly vanished on the dark card (1.6:1). Their pixels were repainted #AEB5BA, keeping each pixel's alpha (7.6:1, the dark twin of the light version's #3F454A). The repainted areas, in master pixels: x 1312 to 1362 and 1452 to 1500 for y 655 to 706, plus the arcs' inner tips, x 1363 to 1380 and 1434 to 1451 for y 655 to 690, which stop above the condenser's lid. If either master is redrawn, check that its airflow lines show on the dark card, and repaint them the same way if not. A power cue must reach at least 3:1 against its card, as any graphic needed to read the picture does (WCAG 1.4.11).
- The other exception: `three-home-batteries-light.png` and `-dark.png` are the approved `whole-home-battery` masters with pixels copied, not image-model output. The image model drew a good three-battery scene but painted a haze over the transparent background in all three attempts (run `run-20261204-three-batteries`). So in each master the left battery and the link bar to its right (x 183 to 280, y 694 to 848) were copied 98 px to the left, the pad's left end (x 168 to 265, y 849 to 884) was copied 98 px to the left, and a plain stretch of pad (x 190 to 287) filled x 168 to 265. Every other pixel is the approved drawing. If the two-battery masters are ever redrawn, redo these copies from the new ones.
- Served files: `site/img/setups/<same name>.webp`, made by `node tools/images.mjs`. The tool crops every master to one shared box (the union of their drawn areas plus a 2% margin), so the house sits at the same size and place on every card, then scales each to 800 px wide and saves WebP with alpha. It prints each file's size and the shared pixel size.
- The tool stops when any master has anything opaque in its top tenth. That band is sky above the roof and must be clear; the image model sometimes paints a near-black backdrop or a faint haze there, which would show as a band or shadow on the card.
- Markup: `site/ui/setup-art.js` builds the `<picture>` with a dark `<source>`, the alt text per setup (a `satisfies Record<SetupType, string>` map, so a new setup type fails the type check until it has alt text), and the shared `WIDTH` and `HEIGHT`. When `images.mjs` prints a new size, update `HEIGHT` there.
- Layout: the card head is a grid with the drawing in a 400 px column beside the name and summary. It stacks (name, drawing, summary) when the card is under 760 px wide, by a container query on `.setup`, because beside the drawing a narrower card leaves the summary too thin a column.

## What holds them

- `page-check.js` rule 10: every card has a picture with a dark source; the alt text is non-empty and differs from the summary (G15); width and height are set and match the file's shape; the picture loads once scrolled to; dark mode serves `-dark.webp` and light serves `-light.webp`.
- `check.mjs` image gate (`results.images`): every file under `site/img/` is at most 150 KB. The current files are 29 to 42 KB.

## Worked example: redrawing one setup

Five of the other scenes were made as edits of the approved standby-generator image, so they share its house, palette and line weight. Redo one the same way.

1. Open a solo orc run with one GPT `ui-implementer` seat, `approve-solo` scoped to the run's `evidence/**`, and a task file that names: the reference image (`art/setups/standby-generator-light.png`), what stays the same (the house, transparent background, the light palette #202427, #3F454A, #2F6699, #C9DAEC, #D9DDDA, #EEF0F1, warm yellow only on a lit lamp, no text, logos or people), and the numbered scene list. The power cues are fixed: with power, the fridge shows a blue dot, the lamp glows and the condenser has motion lines; without power, none of these. The dark version is a recolor of the new light one with #ECEEEC, #AEB5BA, #7FB0E0, #2A3B4C, #343A3F, #262B2E.
2. `orc consult --run-id <id> --persona ui-implementer --sandbox workspace-write --image <reference> --task-file <task>`. A second dispatch to the same seat needs `--round 2`. The seat saves its output in `~/.codex/generated_images/` and copies it into the run's evidence folder.
3. View each image against its numbered list. Things the seat's own report has missed before: a backdrop behind the scene, and equipment floating instead of standing on the ground or hanging on a wall. Send specific fixes back in a revise round.
4. Copy the passing pair into `art/setups/`, run `node tools/images.mjs`, update `HEIGHT` in `setup-art.js` if the printed size changed, and update the alt text if the scene changed.
5. Run `npm run check`, then `node tools/shoot.mjs --widths 1400,700,390` and `--dark`, and look at the card at real size.
6. Record the evidence review on the run with `--actor orchestrator`, and move the run to final.

The general shape: master in `art/`, export through `images.mjs`, markup and alt text in one `ui` module keyed by the domain type, a page-check rule for presence, alt, shape and scheme, and a size gate.
