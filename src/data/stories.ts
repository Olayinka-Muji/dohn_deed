/* ------------------------------------------------------------------
 * THREE-WAY STORYLINE
 * The visitor's answer to "What deed are we getting Dohn today?" sets
 * the voice of every world:
 *   funded    → CLIENT: serious, conversational, explains the design thinking
 *   exploring → EXPLORER: atmospheric, the art and the culture
 *   hype      → SKEPTIC: short, confident, answers the doubt
 * Visitors can switch lens inside any case study.
 * Facts come from the project catalog; nothing here claims results.
 * ------------------------------------------------------------------ */

export type Lens = 'funded' | 'exploring' | 'hype';

export const LENS_LABEL: Record<Lens, string> = {
  funded: 'Client',
  exploring: 'Explorer',
  hype: 'Skeptic',
};

export const HERO_SUB: Record<Lens, string> = {
  funded:
    "You came in through Dohn's eye. Seven worlds of brand, campaign and motion work, each with the thinking behind it. Fire a neuron to see how a brief becomes the deed done.",
  exploring:
    "You came in through Dohn's eye. Now you're a signal in his head. Seven worlds of brand, campaign and motion work, wired together. Fire one.",
  hype: "You came in through Dohn's eye to check the hype. Seven worlds, no filler. Fire any neuron and judge for yourself.",
};

export const STORIES: Record<string, Record<Lens, string>> = {
  editorial: {
    funded:
      "Editorial covers have to be read, not just seen, in a feed full of noise. For Creatribe, every cover leads with one idea. The Last Quiet City opens a documentary on Ibadan's rave scene with a crowd shot, Cocoa House and an Ibadan taxi cut out like torn paper; elsewhere it's a vintage mic and taped podcast covers for Nigerian Podcast Culture, a portrait revealed through giant letterforms for Fela Kuti: The Journey, collegiate type on a torn notebook page for Homecoming. The Tribe pieces share one system of film grain, yellow type and chat-bubble stickers, so a whole community campaign reads as a single, recognisable voice. If your brand needs consistent, scroll-stopping content, this is the approach.",
    exploring:
      "Ibadan's rave scene asking if it can survive the spotlight, Cocoa House torn out of the sky. A mic cut out of a speech bubble. Fela's face hiding inside his own name. A yearbook cast against an orange wall, childhood photos in checkerboard and flowers, a glowing 362 over a night under the sky. Swipe slowly; every cover is a story.",
    hype: "Eleven covers, eleven different ideas, one unmistakable yellow. A rave documentary, podcasts, Fela, homecoming, a whole community campaign. Still testing the hype? Keep swiping.",
  },
  marks: {
    funded:
      "A logo is a promise in one shape. It's the first thing people meet and the last thing they remember, so I never treat it as just a drawing. Each one starts from one clear idea, is built to be recognised at any size, and gets tested in the real world before I call it done. Tap a name to see the full build.",
    exploring:
      "Think of a logo as your name. It's how people call you, and what comes to mind when they do. Get it right and they feel something before you've said a word. Tap a name and meet four of them.",
    hype: "A logo is just a name, until people start calling it. Then it's a reputation. These four were built to stick the second they're seen. Tap one and try to forget it.",
  },
  events: {
    funded:
      "An event has to be organised, from the very first teaser to the final thank-you graphic, if there is one. Every design released should feel like part of one harmonious set, ready to do its work.",
    exploring:
      "Event graphics show you the whole layout. From the very first design, you should be able to say: okay, yeah, this event was well branded.",
    hype: "An event shouldn't be everything and anything. It should have things that are its own, and nobody else's.",
  },
  raves: {
    funded:
      "If a party is going to be a banger, the design has to sell it before anyone says a word. Every flyer here was built around the message its party was passing across: escaLAWdizzy chases the FOMO, GES 401 sells the joke of a final class, Scorpio Rave stings, and The Villain Masked Party keeps you guessing until the lineup drops.",
    exploring:
      "Four parties, four messages: FOMO, a last class, a sting and a mask. Every flyer speaks before the DJ does. Tap one.",
    hype: "Anyone can hype a party with their mouth. These flyers did it first, each one selling its own night, FOMO and all. Tap one and try not to want to be there.",
  },
  motion: {
    funded:
      "Motion shows what a still image can only describe. Pvium's P2ID is an app that rewards people, not their wallets, and the commercial walks you through it in 50 seconds. The DETENTION Vol. 2 teaser shows a team ready to give it maza. The Room is Creatribe's teaser, told through a group chat filling up with builders. And SCEM and HarborPoint Urgent Care each get a logo intro animation, so the brand arrives with a moment instead of just appearing.",
    exploring:
      "Motion tells a different story. It lets a brand move, speak and react, and that's what makes people feel connected to it instead of just seeing it. Press play on any of these and watch the brand come alive.",
    hype: "Two scrolls, and I promise you'll be interested in what these brands offer.",
  },
  web3: {
    funded:
      "Web3 and AI products are hard to explain, so the design job here is translation. ActionModel needed a community-owned AI to feel simple and exciting, so the launch moves from one reveal to one big claim, one picture of the idea, then the countdown. For people building a name in the space, like GTRADE-28, a strong character and clear roles make them recognisable in a crowded timeline.",
    exploring:
      "An AI owned by everyone, a pink-haired alter ego watching over a city, and my own desk with my feet up. Tap one and look around.",
    hype: "Explaining AI and crypto to normal people is one of the hardest briefs there is. A four-slide launch, a character people remember and zero confusion. Tap one.",
  },
  'side-quests': {
    funded:
      "Detours is where the work that doesn't fit a box lives: student campaign posters built to win votes, and football graphics made for the love of the game. It's also the best place to start a conversation about your own project. Bring a clear brief and a real budget, and it gets the same thinking you've seen in every other world.",
    exploring:
      "The side roads. Two student elections and a Man City matchday, from kick-off to full time. Wander freely.",
    hype: "You made it to the reward centre. Campaign posters that had to win real votes, a matchday that ended 2-0, and room for your project next, if your budget is as real as your doubts.",
  },
};
