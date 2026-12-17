# GETTING THE DEED DOHN: *Inside the Mind: DONE*

Interactive design & motion portfolio for **Omotoyinbo Oluwadunni (Dohn)**.
Vite + React + TypeScript · GSAP · Three.js (WebGL) · HTML5 Canvas · Web Audio API.

---

## Run it

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build → /dist
npm run preview    # serve the production build locally
```

- Add `?skip` to the URL to jump past the intro while you work: `http://localhost:5173/?skip`
- Needs Node 18+.

## Deploy

`npm run build` and upload `/dist` to any static host. On **Vercel** or **Netlify**: import the repo, build command `npm run build`, output folder `dist`. No server is needed.

---

## Drop in your real work

Everything lives in **`/public/assets/`**. Open **`public/assets/README.md`** for the full list of filenames.
Save a file with the exact name listed and it replaces the placeholder automatically. Anything still missing keeps showing its styled placeholder, so the site never breaks while you're filling it in.

**After swapping the portrait**, open `src/config.ts` and set two points (0–1, measured from the top-left of the image):

```ts
crown: { x: 0.5, y: 0.165 },   // where the glass apple lands on your head
eye:   { x: 0.457, y: 0.269 }, // centre of the pupil the camera dives into
irisRadius: 0.0075,            // iris radius ÷ image height (the rendered iris takes over from here)
```

Example: if your image is 2000×2500 and your pupil sits at pixel (910, 680), use `{ x: 910/2000, y: 680/2500 }`.

---

## Where to change things

| What | File |
|---|---|
| Instagram handle / DM link, portrait points, idle + glitch thresholds | `src/config.ts` |
| Every line of interface copy (prompts, HUD, gatekeeper, stages, closing) | `src/data/copy.ts` |
| The 8 clusters: projects, palettes, writeups, side notes, brain positions | `src/data/clusters.ts` |
| Theme palettes for SUBCONSCIOUS/CLARITY, REM/LUCID, NOCTURNAL/DOPAMINE | `src/lib/themes.ts` |
| Sound design (synth specs) | `src/lib/sound.ts` |
| All styling | `src/styles/global.css` |

### ⚠️ Stand-in copy to review

The handoff didn't include these, so I wrote placeholders in your voice. Rewrite them in `src/data/clusters.ts`:
- `spark.brief`: the one-line "stimulus" for each cluster (Stage 01)
- `graveyard[].caption`: the killed-draft captions (Stage 02)
- `firing[]`: spec rows (Stage 03), built from the catalog descriptions; add real typefaces where you know them
- Side Quests `works`: "Off-Brief Experiment 01" and "Loop Study 01" are placeholders
- The REM/LUCID and NOCTURNAL/DOPAMINE palettes were derived from the Creatribe and Nightlife colours (the blueprint only specified SUBCONSCIOUS/CLARITY)

---

## Architecture

```
src/
├─ App.tsx                         boot → brain, overlays
├─ config.ts                       IG, portrait points, mechanics thresholds
├─ store.ts                        zustand: theme, path, fire/spike/look requests, overlays
├─ data/clusters.ts                the 8 worlds + their 3D positions in the brain
├─ data/copy.ts                    all copy (Gemini wins conflicts; ChatGPT additions layered)
├─ hooks/useNeuroMechanics.ts      theme resolver · Prediction Error · Daydream idle
├─ lib/brain.ts                    procedural anatomy: gyri point cloud, axons, visual pathway, callosum, dendrites
├─ lib/themes.ts · lib/sound.ts
└─ components/
   ├─ BootSequence.tsx             portrait → glass apple → light sinks in → DONE → New Ton → iris → pupil
   ├─ Brain3D.tsx                  the 3D brain: journey, orbit/dive, firing, travel, synapses, Hebbian wiring
   ├─ BioGraphics.tsx              live biology for each case-study stage
   ├─ CaseStudyModal.tsx           drawer that opens like a membrane + Dohn's Side Note
   ├─ CorpusCallosumDivider.tsx    split view, opened from the corpus callosum
   ├─ SideQuestCTA.tsx             gatekeeper with dopamine release / receptor rejection
   ├─ Sections.tsx                 the cortical map (index of worlds + closing)
   ├─ CortexPrompts.tsx · DaydreamLayer.tsx · Media.tsx · TopBar.tsx · Hud.tsx · Cursor.tsx
```

### The experience

**Intro: the Newton moment.**
1. Your B&W portrait renders in WebGL with cursor depth parallax.
2. A glass apple hangs and sways, then lets go and falls under real gravity, using a constant-acceleration curve.
3. It lands on your crown and doesn't bounce. A refraction shockwave runs through the image, and the apple's light sinks down through your head to your eye.
4. The name morph runs: `OMOTOYINBO OLUWADUNNI → DOHN → THAT GUY → HIM → DONE`.
5. "Who said you can't discover a NewTon," splits into "New Ton,", then **Prove them wrong.** lands in gold.
6. The camera zooms into your eye. A rendered iris takes over from the photo, then the pupil dilates and you fall through.

**Arrival: the visual pathway.** You ride the route light really takes: retina → optic nerve → optic chiasm (where signals cross) → thalamus (LGN relay) → visual cortex V1. Then you surface above the whole brain.

**Free roam.** Drag to rotate, scroll or pinch to dive, and click a neuron to fire.
- The cortex is about 16k points sampled on folded gyri. It breathes, and depolarisation waves ripple through it.
- Each of the 8 worlds is a neuron in its brand colour: soma, dendrites and halo.
- Flagship worlds sit on myelinated axons, where signals hop between nodes of Ranvier (saltatory conduction). The rest use slow, unmyelinated fibres.

**Firing a neuron.**
1. The current neuron spikes.
2. A spark travels the axon to the target, hopping if the axon is myelinated, and the camera rides behind it.
3. At the target the neuron fires: a shockwave, vesicles released across the synapse, and a wave through the cortex.
4. The case study opens like a membrane on the other side.
5. A glowing Hebbian axon stays behind for every connection you make.

**Case study biology.**
- Spark: sensory input converging on a soma.
- Pruning: weak branches retract and turn red.
- Firing: a live action-potential trace (−70 mV → threshold → +40 mV → undershoot).
- Manifestation: motor output down a myelinated axon to the terminals.

**Corpus callosum.** The arched fibre bundle between the hemispheres is clickable and opens the graphic/motion split view.

**Mechanics carried over from v1:**
- Lateral inhibition on hover (dendrites reach out, neighbours dim and blur).
- Prediction Error on cursor whips or hard dives.
- Daydream Mode: after 5s idle the camera drifts and floating sketches appear.
- Overstimulation easter egg.
- Dynamic SUBCONSCIOUS/CLARITY · REM/LUCID · NOCTURNAL/DOPAMINE themes.
- Entry calibration and the mid-session hemisphere check.

**Commission gate.**
- A serious budget releases dopamine from the SN-VTA and unlocks the IG DM (`ig.me/m/dohn_ym`).
- Exposure fails to bind at the receptor: the box shakes and ERROR 402 shows.

**Accessibility and performance:**
- Every neuron is a real labelled button.
- The MAP lists every world for keyboard and screen-reader users.
- `prefers-reduced-motion` skips the journey and the heavy motion.
- Three.js only loads with the intro.
