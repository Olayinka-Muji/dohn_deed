/* ------------------------------------------------------------------
 * ALL INTERFACE COPY IN ONE PLACE
 * Rule: Gemini blueprint wins wherever the two AI passes conflict;
 * ChatGPT's additions (stage lines, HUD toasts, overstimulation,
 * closing line) are layered on top.
 * ------------------------------------------------------------------ */

export const COPY = {
  siteTitle: 'INSIDE THE MIND: DONE',
  markNames: ['Dohn', 'Dunni', 'HIM'],
  tagline: 'GETTING THE DEED DOHN.',
  identityMorph: ['Dunni,', 'better known as Dohn,', 'also That guy', 'but always HIM'],
  skip: '[ SKIP STIMULUS // ENTER CORTEX ]',
  newton: { pre: "Who said you can't discover a", a: 'New', b: 'Ton,', prove: 'Prove them wrong.' },
  portraitTooltip: 'Careful. One apple changed physics; this one rewires your brand.',

  heroKicker: "INSIDE DOHN'S HEAD // OMOTOYINBO OLUWADUNNI // DESIGN & MOTION",
  heroSub: "You came in through Dohn's eye. Now you're a signal in his head. Seven worlds of brand, campaign and motion work, wired together. Fire one.",

  entry: {
    headline: "You're inside Dohn's cortex. What deed are we getting Dohn today?",
    choices: [
      { id: 'funded', tag: 'FUNDED PROJECT', label: "I've got a funded project. Let's get the deed Dohn." },
      { id: 'exploring', tag: 'JUST EXPLORING', label: 'Just touring the brain for the art & chaos.' },
      { id: 'hype', tag: 'TESTING THE HYPE', label: 'Checking if the hype is actually real.' },
    ],
    hypeResponse: 'Bold of you. Watch closely.',
    fastTrack: 'FAST-TRACK A BRIEF',
  },

  hemisphere: {
    headline: "Your dopamine levels are spiking. Which side of Dohn's brain do you trust more?",
    choices: [
      { id: 'left', label: 'Pure Structure (Left Brain)', split: 80 },
      { id: 'right', label: 'Controlled Chaos (Right Brain)', split: 20 },
      { id: 'both', label: 'Both', split: 50 },
    ],
  },

  gatekeeper: {
    status: 'STATUS: OPEN FOR PAID COMMISSIONS // NO SPEC WORK',
    headline: 'READY TO GET THE DEED DOHN?',
    sub: "Synapses don't fire on exposure. Bring your brief and your budget, and let's wire something diabolic.",
    serious: '[ SERIOUS BUDGET + BRIEF ]',
    exposure: '[ EXPOSURE / QUICK FAVOR ]',
    ig: '[ GET THE DEED DOHN -> IG ]',
    error402: 'ERROR 402: Dopamine receptors do not accept exposure. Bring a budget to get the deed Dohn.',
    locked: 'Pick a fuel source to unlock the line.',
  },

  stages: [
    { key: 'spark', num: '01', title: 'THE SPARK', line: "Before it was a brand, it was a twitch in Dohn's head." },
    { key: 'pruning', num: '02', title: 'SYNAPTIC PRUNING', line: 'Not every thought made it out alive.', subtitle: 'THE GRAVEYARD // Good ideas that died so the great one could live.' },
    { key: 'firing', num: '03', title: 'THE FIRING', line: 'Threshold crossed. Dohn fires.' },
    { key: 'manifestation', num: '04', title: 'THE MANIFESTATION', line: 'Out of his head. Into the world. Done.' },
  ] as const,

  hud: {
    init: "Dohn's cortex online.",
    forming: 'An idea is forming.',
    impact: 'Impact. Idea received.',
    execution: 'Execution begins.',
    in: "You're in Dohn's head.",
    connected: 'New pathway wired.',
    following: "Following Dohn's train of thought.",
    perspective: 'Perspective updated.',
    easy: 'Easy. Take it in.',
    oops: "That wasn't supposed to happen.",
    wandered: 'Mind wandered.',
    back: 'Back to it.',
    closer: 'Looking closer.',
    pruned: "Some ideas didn't make it.",
    thereItIs: 'There it is.',
    seenWorkings: 'Workings seen. Fire another?',
    daydream: "STATUS: DAYDREAMING // You stopped moving, so Dohn's mind wandered off. Move to bring him back.",
    predictionError: 'PREDICTION ERROR // Slow down. Even synapses need 2 milliseconds to fire.',
    overstim1: 'TOO MANY OPEN THOUGHTS.',
    overstim2: "One at a time. Dohn's getting there.",
    copied: 'Hex copied.',
  },

  split: {
    center: 'STRUCTURE × MOVEMENT',
    left: "DOHN'S LEFT HEMISPHERE // STRUCTURE",
    right: "DOHN'S RIGHT HEMISPHERE // MOVEMENT",
    leftSub: 'Grids, hex codes, brand systems',
    rightSub: 'Kinetic reels, logo motion, loops',
    emptyMotion: 'No reels in this world yet. The static side carries this one.',
  },

  closing: {
    line: 'AN IDEA ENTERS. SOMETHING REAL GETS',
    slashed: 'DONE',
    signature: 'GETTING THE DEED DOHN.',
    footer: 'GETTING THE DEED DOHN © 2026',
  },
};
