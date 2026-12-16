# Frame timing on desktop and mobile

## Checking your device

Open **Settings → Graphics & performance → Frame timing on this device** or **Advanced graphics**. All graphics modes support measurement. Stay still for a few seconds, scroll, then visit another page and return. **Measure again** clears the previous readings and starts a fresh round. Changing presets or active custom controls also restarts sampling.

Mobile Auto begins after startup. Other modes start when you visit either settings page and keep measuring across navigation. The sampler pauses when the tab is hidden or reduced motion is on. Samples stay in memory and disappear on reload. Only mobile Auto can adjust effects based on timings.

The readings estimate browser animation callbacks per second. The p95 value is the frame interval that 95% of sampled intervals were at or below. Smaller intervals usually feel smoother. This measurement cannot identify GPU bottlenecks or guarantee a display refresh rate.

Mobile Auto starts at Balanced or Low and caps particle count, canvas scale, trails and glow. It removes expensive blur layers and keeps the gradient. It samples up to two 1.5-second windows per activity. A sample is slow if the rate drops below 45 fps and at least 20% of intervals exceed 25 ms. Two slow samples reduce Auto to Low for the visit. This preserves manual settings, ignores a single long frame, and avoids switching back and forth. Hidden tabs stop sampling.

## Synthetic comparison on 12 December 2026

The baseline was main at `3b0a4f5`. The test used headless Chromium 158 on Linux with a 360 × 780 CSS pixel touch viewport, 2× pixel ratio, 4× CPU throttling, eight reported cores and an 8 GB memory hint. Network calls outside the local preview were blocked. The test skipped the opening animation and used English. A physical Galaxy A24 was unavailable. Results depend on the host, GPU and background load.

Each cell is the median number of animation frame callbacks in a two-second window over three runs. Navigation followed Home → Toolkit → Settings → Home. Each run used a fresh browser context.

| Setting | Home at rest | Scrolling | Navigation |
| --- | ---: | ---: | ---: |
| Previous Auto (Ultra) | 96 | 111 | 97 |
| Previous manual Balanced | 94 | 110 | 95 |
| Previous manual Low | 121 | 121 | 113 |
| Updated mobile Auto | 120 | 119 | 112 |

The median p95 interval under Auto fell from 33 ms to 17 ms in each activity. Balanced alone produced little improvement, so mobile Auto also disables moving blurred layers and the full-page transition blur. The desktop presets are unchanged.

## Reproducing the comparison

Run `npm run build` and `npm run preview -- --host 127.0.0.1`. From another shell, run `node scripts/benchmark-mobile.mjs auto balanced low`. The script uses Playwright Chromium or the executable specified in `CHROMIUM_PATH`. For a baseline, run the same script against the baseline's preview server on port 4173. Keep hardware, browser version, display parameters and background load consistent between runs.

## Moonlit Lake and the cabin

The scene's **Graphics quality** selector shares the preference in Settings. Auto uses the active recommendation. Advanced uses its selected base quality and custom effect controls. The following limits come from [LakeCanvas.jsx](../src/components/lake/LakeCanvas.jsx).

| Active quality | Canvas pixel budget | Target drawing rate | Reflection rows |
| --- | ---: | ---: | ---: |
| Low | 480,000 | 20 fps | 54 |
| Balanced | 1,000,000 | 30 fps | 100 |
| High | 2,100,000 | 45 fps | 180 |
| Ultra | 4,200,000 | 60 fps | 285 |

These are drawing budgets. The frame timing panel measures browser callbacks, so a reading of 60 fps can coexist with a scene drawn at 30 fps. The earlier synthetic comparison covered Home and navigation only.

To compare the cabin on one device, start inside, keep the other channels fixed and try Rain at 0%, 25% and 100%. At zero the renderer skips the blur. Rain softens only the view through the glass. With Ocean, Forest Breeze, Soft Resonance, Lo-Fi and imported audio at zero, the renderer can reuse the filtered background between frames.

Pause freezes animation and muting lets the scene keep moving. With reduced motion, moving a slider updates a still frame. Hidden tabs stop drawing. Test both orientations and check that hiding controls leaves the artwork visible.
