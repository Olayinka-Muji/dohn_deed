/* ------------------------------------------------------------------
 * SITE CONFIG: the few values you'll most likely tweak.
 * ------------------------------------------------------------------ */

export const CONFIG = {
  instagram: {
    handle: 'dohn_ym',
    /** ig.me opens a DM thread directly on mobile + desktop */
    dmUrl: 'https://ig.me/m/dohn_ym',
    profileUrl: 'https://instagram.com/dohn_ym',
  },

  portrait: {
    file: 'portrait-bw.jpg',
    /**
     * Normalized coordinates INSIDE THE IMAGE (0..1, top-left origin).
     * When you drop your real portrait in, nudge these so the sphere lands
     * on your crown and the camera dives into your pupil.
     * Tip: open the image in any editor, read the pixel (x, y), divide by width/height.
     */
    crown: { x: 0.45, y: 0.156 },
    eye: { x: 0.392, y: 0.304 },
    /** radius of your iris as a fraction of the image HEIGHT (pupil-dive detail fades in from here) */
    irisRadius: 0.0074,
  },

  mechanics: {
    idleMs: 5000, // Daydream Mode after this much inactivity
    pointerWhipPxPerSec: 5200, // Prediction Error threshold (cursor)
    scrollWhipPxPerSec: 5200, // Prediction Error threshold (scroll)
    glitchCooldownMs: 4500,
    hemispherePromptAfter: 3, // distinct clusters opened before mid-session prompt
  },
};

export const asset = (path: string) => `${import.meta.env.BASE_URL}assets/${path}`;
