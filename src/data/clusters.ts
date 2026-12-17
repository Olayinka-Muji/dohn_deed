/* ------------------------------------------------------------------
 * THE 8 HARMONIZED CORTICAL CLUSTERS
 * Source of truth: Gemini blueprint (02_HARMONIZED_CORTICAL_CLUSTERS.md)
 * + ChatGPT stage lines (05_CHATGPT_DROP_IN_SPEC.md).
 *
 * To swap in real work: drop files into /public/assets/<cluster-id>/
 * using the exact `file` names below. Anything missing falls back to a
 * styled placeholder automatically, so the site never breaks.
 * ------------------------------------------------------------------ */

export type ThemeGroup = 'analytical' | 'narrative' | 'highVoltage';
export type WorkKind = 'graphic' | 'motion';

export interface Work {
  title: string;
  kind: WorkKind;
  /** path relative to /public/assets/ */
  file: string;
  /** optional poster frame for motion pieces (relative to /public/assets/) */
  poster?: string;
  detail: string;
  /** used for placeholder aspect + gallery layout */
  ratio?: number;
  /** the video has a soundtrack: the reader offers a sound button */
  audio?: boolean;
}

export interface Cluster {
  id: string;
  index: number;
  name: string;
  short: string;
  region: string;
  themeGroup: ThemeGroup;
  /** flagship clusters sit on thick myelinated gold pathways */
  flagship: boolean;
  palette: string[];
  /** 3D position in the brain (x: left− / right+, y: down− / up+, z: front− / back+) */
  pos: { x: number; y: number; z: number };
  writeup: string;
  sideNote: string;
  spark: { brief: string; moodboard: string[] };
  graveyard: { file: string; caption: string }[];
  firing: { label: string; value: string }[];
  works: Work[];
  /** identity worlds: works grouped by brand, shown as names first */
  brands?: Brand[];
  /** what the named groups are called in the header, e.g. BRANDS or EVENTS */
  brandNoun?: string;
}

export interface Brand {
  name: string;
  /** one line under the name: what the brand is */
  what: string;
  about: string;
  /** brand colour, used on hover and in the brand view */
  color: string;
  works: Work[];
}

const g = (cluster: string, slug: string) => `${cluster}/${slug}.jpg`;
const m = (cluster: string, slug: string) => `${cluster}/${slug}.mp4`;

/* Worlds are organised by TYPE OF WORK. Each sits in the brain part whose
   real job matches what that work does. */
const MARK_BRANDS: Brand[] = [
  {
    name: 'SCEM',
    what: 'Services International',
    color: '#1648E8',
    about: "SCEM needed to look like the people you trust with the heavy lifting. So I built everything around one gear with nine teeth, one for each of the nine service arms SCEM offers. It's solid enough to read from across a highway, and I gave it a single loud colour: Signal Blue. Gilroy keeps the type clean and sure of itself. Then I put it to work on caps, vans and billboards.",
    works: [
      { title: 'Identity System', kind: 'graphic', file: g('marks', 'scem-brand-board'), ratio: 3.462, detail: "The whole system on one board: the mark, Gilroy, the three colours (Signal Blue #1648E8, White, Ink #060B1F) and how it all lives on a cap, a van and a billboard. If you only look at one thing here, make it this." },
      { title: 'Primary Logo', kind: 'graphic', file: g('marks', 'scem-logo-primary'), ratio: 2.6, detail: "The one that does most of the work. Blue on white, gear and wordmark locked together, with 'Services International' sitting quietly underneath." },
      { title: 'Reversed Logo', kind: 'graphic', file: g('marks', 'scem-logo-reversed'), ratio: 2.6, detail: "Flip it to white on blue and it still holds its ground. This is the version for signage, uniforms and anything dark." },
      { title: 'Logo Animation', kind: 'motion', file: m('marks', 'scem-logo-animation'), poster: g('marks', 'scem-logo-animation-poster'), ratio: 16 / 9, detail: 'The gear builds itself from one line, tooth by tooth, then the wordmark slides in beside it.' },
    ],
  },
  {
    name: 'Devorah',
    what: "Women's Leadership and Empowerment Initiative",
    color: '#8A3FB8',
    about: "Devorah is named after Deborah, who sat under a palm tree while people came to her for wisdom. So the mark tells her story. A palm frond at the base holds everything up. A woman's calm profile at the centre stands for every woman Devorah serves. At the top, a figure with arms raised is rising from potential to purpose. An open D wraps around it all, because the doors stay open and every woman's story is still being written.",
    works: [
      { title: 'Primary Logo', kind: 'graphic', file: g('marks', 'devorah-logo'), ratio: 2.81, detail: "The full lockup: the mark, the name and the initiative's full title, all in that deep purple." },
      { title: 'Mark Variations', kind: 'graphic', file: g('marks', 'devorah-mark-variations'), ratio: 3.001, detail: "Purple, black and reversed white. A mark like this has to survive a cheap printer, a dark slide and a T-shirt, so I made sure it does." },
      { title: 'Business Card', kind: 'graphic', file: g('marks', 'devorah-business-card'), ratio: 1.749, detail: "My favourite part. The mark turns into a pattern across a lilac checkerboard, and the logo sits right on top. Same mark, new job." },
    ],
  },
  {
    name: 'Dundee',
    what: 'Likes to Party',
    color: '#7B68C8',
    about: "Dundee is a party brand, and the name literally means unconventional, so the logo had to be too. I drew it by hand, then traced it out, so the letters carry the range and restless energy of the crowd it's built for. Then I sent it where the party actually is: the cup, the cap and the DJ booth.",
    works: [
      { title: 'Logo System', kind: 'graphic', file: g('marks', 'dundee-logo-system'), ratio: 1.333, detail: "The wordmark with 'Likes to Party' underneath, in black, lilac and reversed white. Loud letters, calm tagline." },
      { title: 'Merch & DJ Booth', kind: 'graphic', file: g('marks', 'dundee-application'), ratio: 1, detail: "This is where it really lives: on the cup in your hand, the cap on your head and the booth the DJ is standing behind." },
    ],
  },
  {
    name: 'HarborPoint',
    what: 'Urgent Care',
    color: '#19B6B0',
    about: "Urgent care is about someone catching you when you need it most. So the HarborPoint mark arrives like that: a hand sweeps in, an H rises out of it, and the name settles in beside it. I animated it so you see the care happen instead of just reading about it.",
    works: [
      { title: 'Logo Animation', kind: 'motion', file: m('marks', 'harborpoint-logo-animation'), poster: g('marks', 'harborpoint-logo-animation-poster'), ratio: 16 / 9, detail: "6.8 seconds, start to finish. Watch the strokes form the hand first, then the teal H rises, then the wordmark lands." },
    ],
  },
];

const EVENT_SETS: Brand[] = [
  {
    name: "UIMUN '26",
    what: 'University of Ibadan Model United Nations, 2nd session',
    color: '#5F9E98',
    about: "A Model UN conference, with partners UI Students' Representative Council and AIESEC in Ibadan. I gave the whole campaign one look, a dotted teal backdrop, real delegates cut out and a UIMUN 2026 band running along the bottom, so every post reads as part of the same conference.",
    works: [
      { title: 'Step Into The Room', kind: 'graphic', file: g('events', 'uimun-step-into-the-room'), ratio: 0.826, detail: "The main call: a big promise up top, a real committee session in the middle and the three ticket tiers (15K, 25K, 75K) right where your thumb stops." },
      { title: 'Registration Is Ongoing', kind: 'graphic', file: g('events', 'uimun-registration'), ratio: 0.864, detail: 'Two delegates front and centre, one line of copy, and the word that matters underlined: difference.' },
      { title: 'Represent a Country', kind: 'graphic', file: g('events', 'uimun-represent-a-country'), ratio: 0.826, detail: 'Three stacked lines that build up to the point, and a delegate raising the Luxembourg placard to show exactly what you will be doing.' },
      { title: 'The Debate Question', kind: 'graphic', file: g('events', 'uimun-debate-question'), ratio: 0.826, detail: 'A real motion in a speech bubble, so you feel the debate before you have even registered.' },
    ],
  },
  {
    name: "Ibadan Singles' Fiesta",
    what: 'Exes and Oh’s · Creatribe × VerySingleOmoIbadan',
    color: '#E0102A',
    about: "A Valentine's season party for the singles of Ibadan. Red everything, hand-drawn hearts, cupids and a title that looks scribbled in a notebook. The theme, Exes and Oh's, gave me a game to play with, so the whole campaign flirts with you.",
    works: [
      { title: 'The Teaser', kind: 'graphic', file: g('events', 'singles-fiesta-notification'), ratio: 0.864, detail: "Before anything was announced: a giant notification bell and a message from VerySingleOmoIbadan. You can't scroll past a notification." },
      { title: 'Main Flyer', kind: 'graphic', file: g('events', 'singles-fiesta-red'), ratio: 0.864, detail: 'The title stacked loud in the middle, doodles all around it, and the date, time and venue on a torn notebook page held up by two cupids.' },
      { title: 'Night Version', kind: 'graphic', file: g('events', 'singles-fiesta-night'), ratio: 0.864, detail: 'The same flyer turned down to after-dark: deep red going to black, so it hits different on a night feed.' },
      { title: "X's and O's Tickets", kind: 'graphic', file: g('events', 'singles-fiesta-tickets'), ratio: 0.864, detail: "Exes and Oh's became noughts and crosses. The ticket tiers are 'No strings attached' (2K) and 'Love Triangle, gang of 3' (5K)." },
      { title: 'Thank You', kind: 'graphic', file: g('events', 'singles-fiesta-thank-you'), ratio: 0.864, detail: 'The final post after the night: a big thank you, party poppers and the hearts still flying.' },
    ],
  },
];

const RAVE_PARTIES: Brand[] = [
  {
    name: 'escaLAWdizzy',
    what: 'Law Students’ Society, Olabisi Onabanjo University · Souls of Creative',
    color: '#22E39B',
    about: "A party design built to fuel the hype and turn up the FOMO.",
    works: [
      { title: 'Hot Boxing with escaLAWdizzy', kind: 'graphic', file: g('raves', 'escalawdizzy-hot-boxing'), ratio: 0.864, detail: 'The first one. Cyan and violet neon, a jagged wordmark, and the date, time and HBT 000 code on pixel screens around the dance floor.' },
      { title: 'escaLAWdizzy 2.0: The Euphoria Party', kind: 'graphic', file: g('raves', 'escalawdizzy-euphoria-2'), ratio: 0.864, detail: 'Same city, new night. Everything turned acid green, with TEP 201 on the screen so it reads like the next course in the series.' },
    ],
  },
  {
    name: 'GES 401',
    what: 'Class Dismissed · Creatribe × The Tribe',
    color: '#F5A623',
    about: "A sign-out party named like a course, because there's no 401 in the school curriculum. Class dismissed.",
    works: [
      { title: 'Class Dismissed', kind: 'graphic', file: g('raves', 'ges-401-class-dismissed'), ratio: 0.864, detail: 'Big bubble letters, a school bell, comic panels and torn-paper details. It looks like the last day of school feels.' },
    ],
  },
  {
    name: 'Scorpio Rave',
    what: 'The Zodiac Party Series · Arnheim, Ibadan',
    color: '#FF6A1A',
    about: "A rave, exactly as the name implies. The first night of the Zodiac Party Series, and it stings.",
    works: [
      { title: 'One Night Bite', kind: 'graphic', file: g('raves', 'scorpio-rave-flyer'), ratio: 0.863, detail: "The main flyer: 'The Zodiac Begins', 'First Sting', and a DJ in scorpion-tail headphones under dripping Scorpio Rave type." },
      { title: 'Ticket Information', kind: 'graphic', file: g('raves', 'scorpio-rave-tickets'), ratio: 0.863, detail: 'Every tier named after the theme: Sting Pass, Scorpion Table, Venom Table and King Sting Table.' },
    ],
  },
  {
    name: 'The Villain Masked Party',
    what: 'Dewillaims, Akala Express',
    color: '#B0306A',
    about: "A masked party where everyone comes as the bad guy.",
    works: [
      { title: 'Anticipate', kind: 'graphic', file: g('raves', 'villain-masked-party-teaser'), ratio: 0.864, detail: 'The teaser. No date, no venue, just the title and ANTICIPATE tape across the decks.' },
      { title: 'Main Flyer', kind: 'graphic', file: g('raves', 'villain-masked-party-flyer'), ratio: 0.864, detail: 'Everything revealed: the venue, the time and the ticket tiers, from Early Bird to a Table for 4.' },
      { title: 'The Lineup', kind: 'graphic', file: g('raves', 'villain-masked-party-lineup'), ratio: 0.864, detail: 'DJs and hypemen in scratchy hand-drawn type on torn paper, with a CONFIRMED stamp in the corner.' },
    ],
  },
];

const WEB3_SETS: Brand[] = [
  {
    name: 'ActionModel',
    what: "The world's first community-owned Large Action Model",
    color: '#9B4DFF',
    about: 'A launch campaign for an AI that belongs to the people who train it. Deep violet, soft light leaks and a branching emblem that spreads like a network, used big and faint in the corners so the brand is in every frame.',
    works: [
      { title: 'The Reveal', kind: 'graphic', file: g('web3', 'actionmodel-logo'), ratio: 1.773, detail: 'The emblem and wordmark on light pillars: the first thing the community sees.' },
      { title: "World's First", kind: 'graphic', file: g('web3', 'actionmodel-worlds-first'), ratio: 1.773, detail: 'One big claim, with Community-Owned set heaviest because that is the whole point.' },
      { title: 'Owned by All of Us', kind: 'graphic', file: g('web3', 'actionmodel-owned-by-all-of-us'), ratio: 1.773, detail: 'The idea made literal: a ring of people seated around the emblem, all plugged in together.' },
      { title: 'Launch Day', kind: 'graphic', file: g('web3', 'actionmodel-launch-day'), ratio: 1.773, detail: 'The emblem turned into a metal coin for the countdown. Stay tuned.' },
    ],
  },
  {
    name: 'GTRADE-28',
    what: 'Personal brand · X headers',
    color: '#F07BDB',
    about: 'Headers for a Web3 creator who wears four hats: content creator, growth strategist, community builder and degen. I gave him an anime alter ego with pink hair, so he is recognisable before you read the name.',
    works: [
      { title: 'The Roles', kind: 'graphic', file: g('web3', 'gtrade-28-roles'), ratio: 2.999, detail: 'Clean and simple: four gradient pills for the four roles, and a verified polaroid of the character.' },
      { title: 'The City', kind: 'graphic', file: g('web3', 'gtrade-28-city'), ratio: 2.999, detail: 'The full scene: GTRADE 28 on a billboard over a night city, the character watching from the rooftop, the roles floating around him.' },
    ],
  },
  {
    name: 'Dohn da Designer',
    what: 'My own header',
    color: '#4A86E8',
    about: "The header for my own page. Feet up, laptop open, and the sticky notes on the wall say what I believe: designs that function, not just aesthetics alone.",
    works: [
      { title: 'My Header', kind: 'graphic', file: g('web3', 'dohn-da-designer-header'), ratio: 2.999, detail: 'A spotlight on the name card, a relaxed designer at the desk, and the whole message spelled out one note at a time.' },
    ],
  },
];

export const CLUSTERS: Cluster[] = [
  {
    id: 'editorial',
    index: 1,
    name: 'Editorial',
    short: 'Editorial',
    region: 'Temporal Lobe',
    themeGroup: 'narrative',
    flagship: true,
    palette: ['#0A0A0A', '#F4D03F', '#E74C3C'],
    pos: { x: 0.74, y: -0.26, z: -0.12 }, // right temporal lobe: language, memory, story
    writeup: 'Covers and editorial work for Creatribe and The Tribe: culture stories, community campaigns and recaps that make you stop and read.',
    sideNote: 'The goal was always to cook. No matter how little or big, crazy or bipolar, minimal or maximal, I always did!',
    spark: {
      brief: "Ibadan's creative and rave scene was happening loudly but being archived quietly. The brief: document it like it matters, because it does.",
      moodboard: [g('editorial', 'spark-01'), g('editorial', 'spark-02')],
    },
    graveyard: [
      { file: g('editorial', 'graveyard-01'), caption: 'Too clean. Ibadan is not clean.' },
      { file: g('editorial', 'graveyard-02'), caption: 'Lost the grit in the grid.' },
    ],
    firing: [
      { label: 'Brand', value: 'Creatribe yellow on black, The Tribe co-brand' },
      { label: 'Texture', value: 'Film grain, scratches, torn paper, halftone' },
      { label: 'Format', value: 'Covers, carousels and recaps for social' },
      { label: 'Series', value: 'The Tribe: grain, yellow, chat-bubble stickers' },
    ],
    works: [
      { title: 'The Last Quiet City', kind: 'graphic', file: g('editorial', 'the-last-quiet-city'), ratio: 0.864, detail: "Cover 00 of a multi-slide documentary asking whether Ibadan's community rave scene can survive commercial attention. A crowd shot under cracked-glass texture, Cocoa House cut out like torn paper, and an Ibadan taxi, all set on a grid." },
      { title: 'Nigerian Podcast Culture', kind: 'graphic', file: g('editorial', 'nigerian-podcast-culture'), ratio: 0.864, detail: "Creatribe x The Tribe. A vintage mic cut out against a green, yellow and red speech bubble, with real podcast covers taped up like polaroids on a grainy amber gradient. \"It isn't a podcast until it is.\"" },
      { title: 'Fela Kuti: The Journey', kind: 'graphic', file: g('editorial', 'fela-kuti-the-journey'), ratio: 0.864, detail: 'Giant stacked type broken by a silhouette, with the portrait revealed through the letterforms, over a hand-drawn line pattern.' },
      { title: "Homecoming: Class of '26", kind: 'graphic', file: g('editorial', 'homecoming-class-of-26'), ratio: 0.864, detail: 'Collegiate varsity type on a torn notebook page, with a full cast lined up against a flat orange wall like a yearbook photo.' },
      { title: 'Spotlighting Women in Creativity', kind: 'graphic', file: g('editorial', 'spotlighting-women-in-creativity'), ratio: 0.864, detail: "International Women's Day carousel cover (#GiveToGain): yellow headline on charcoal, with illustrated women in profile rising from the bottom." },
      { title: 'February Recap', kind: 'graphic', file: g('editorial', 'february-recap'), ratio: 0.864, detail: "Distressed stencil type stacked into a collage of the month's stories, all in monochrome with a single gold logo." },
      { title: 'Space Talks with Pneuma', kind: 'graphic', file: g('editorial', 'space-talks-with-pneuma'), ratio: 0.826, detail: 'Pneuma x Creatribe. A high-contrast threshold portrait and studio mic, cut by a slanted yellow-and-white title band.' },
      { title: 'Women in TribeCore', kind: 'graphic', file: g('editorial', 'women-in-tribecore'), ratio: 0.864, detail: 'Childhood portraits collaged with checkerboard, red florals and wavy cut-paper shapes.' },
      { title: 'Ibadan Party Animals!', kind: 'graphic', file: g('editorial', 'ibadan-party-animals'), ratio: 0.826, detail: 'The Tribe series: scratched film-grain black, yellow type with a blurred echo, icon-led categories and a "Join the Tribe" sticker.' },
      { title: 'What Tribesmen Get First', kind: 'graphic', file: g('editorial', 'what-tribesmen-get-first'), ratio: 0.826, detail: 'The Tribe series: membership perks stacked as chat bubbles, with a pixel "+1000 AURA" badge.' },
      { title: '362 Tribesmen', kind: 'graphic', file: g('editorial', '362-tribesmen'), ratio: 0.826, detail: 'The Tribe series: a glowing 362 over an anniversary photo collage, with an ADMIT ONE ticket and "Madness Under the Sky" stamps. "One group. Zero dull weekends."' },
    ],
  },
  {
    id: 'marks',
    index: 2,
    name: 'Marks',
    short: 'Marks',
    region: 'Fusiform Face Area',
    themeGroup: 'analytical',
    flagship: true,
    palette: ['#1648E8', '#FFFFFF', '#060B1F'],
    pos: { x: -0.58, y: -0.36, z: 0.62 }, // left fusiform: recognising faces and marks in milliseconds
    writeup: 'Logos and identity systems: marks built to be recognised in milliseconds, from a business card to a highway billboard.',
    sideNote: 'Intentionality is key, the key to doors of possibilities. Hehe.',
    spark: {
      brief: 'One mark, one idea, readable at 16 pixels and still commanding at 16 feet.',
      moodboard: [g('marks', 'spark-01'), g('marks', 'spark-02')],
    },
    graveyard: [
      { file: g('marks', 'graveyard-01'), caption: '12 teeth. Too busy.' },
      { file: g('marks', 'graveyard-02'), caption: 'Beautiful at 400px, dead at 16px.' },
    ],
    firing: [
      { label: 'SCEM', value: '9-tooth gear, Signal Blue #1648E8, Gilroy' },
      { label: 'Devorah', value: 'Palm frond, profile, rising figure and an open D' },
      { label: 'Scale', value: 'Favicon → stationery → fleet → billboard' },
    ],
    brands: MARK_BRANDS,
    brandNoun: 'BRANDS',
    works: MARK_BRANDS.flatMap((b) => b.works),
  },
  {
    id: 'events',
    index: 3,
    name: 'Events',
    short: 'Events',
    region: 'Hippocampus',
    themeGroup: 'analytical',
    flagship: false,
    palette: ['#5F8D8B', '#0984E3', '#0E1A24'],
    pos: { x: -0.36, y: -0.2, z: 0.18 }, // left hippocampus: where events become memories
    writeup: 'Event design: campaigns that take an audience from first look to buying a ticket.',
    sideNote: 'Event success is directly proportional to how much the branding is Dohn. (I’m Dohn.)',
    spark: {
      brief: 'A conference has to sell itself in one scroll, then hold attention until the day.',
      moodboard: [g('events', 'spark-01'), g('events', 'spark-02')],
    },
    graveyard: [
      { file: g('events', 'graveyard-01'), caption: 'Read like a memo, not a moment.' },
      { file: g('events', 'graveyard-02'), caption: 'Three headlines fighting for one poster.' },
    ],
    firing: [
      { label: "UIMUN '26", value: 'Dotted teal, real delegates, one band' },
      { label: 'Singles Fiesta', value: "Red, doodles and X's and O's" },
    ],
    brands: EVENT_SETS,
    brandNoun: 'EVENTS',
    works: EVENT_SETS.flatMap((b) => b.works),
  },
  {
    id: 'raves',
    index: 4,
    name: 'Raves',
    short: 'Raves',
    region: 'Nucleus Accumbens',
    themeGroup: 'highVoltage',
    flagship: true,
    palette: ['#00F0FF', '#9B59B6', '#0B0C10'],
    pos: { x: 0.16, y: -0.12, z: -0.52 }, // nucleus accumbens: anticipation, the rush
    writeup: 'Rave and party flyers: neon type and high-adrenaline visuals built to pack a venue before the doors open.',
    sideNote: 'If your rave is going to be a banger, your design should sell it before your mouth does.',
    spark: {
      brief: 'Sell the night before it happens. The flyer has to feel like the group chat at 11:58 PM.',
      moodboard: [g('raves', 'spark-01'), g('raves', 'spark-02')],
    },
    graveyard: [
      { file: g('raves', 'graveyard-01'), caption: 'Felt like a 9am meeting.' },
      { file: g('raves', 'graveyard-02'), caption: 'Neon, but no pulse.' },
    ],
    firing: [
      { label: 'Parties', value: 'escaLAWdizzy, GES 401, Scorpio Rave, The Villain Masked Party' },
      { label: 'Energy', value: 'Neon, chrome and drip type, built for a phone at midnight' },
    ],
    brands: RAVE_PARTIES,
    brandNoun: 'PARTIES',
    works: RAVE_PARTIES.flatMap((b) => b.works),
  },
  {
    id: 'motion',
    index: 5,
    name: 'Motion',
    short: 'Motion',
    region: 'Motor Cortex',
    themeGroup: 'highVoltage',
    flagship: true,
    palette: ['#00A896', '#FFFFFF', '#111111'],
    pos: { x: 0.32, y: 0.62, z: -0.12 }, // motor cortex strip: movement
    writeup: 'Motion: a product commercial, event teasers and logo animations, cut so every second earns its place.',
    sideNote: 'First law of MOTION: a design at rest stays at rest, unless Dohn animates it.',
    spark: {
      brief: 'Static work says it. Motion makes you feel it. Every cut has to move the story forward.',
      moodboard: [g('motion', 'spark-01'), g('motion', 'spark-02')],
    },
    graveyard: [
      { file: g('motion', 'graveyard-01'), caption: 'Globe spun too fast to read.' },
      { file: g('motion', 'graveyard-02'), caption: 'Ten seconds too long. Cut.' },
    ],
    firing: [
      { label: 'Pvium P2ID', value: '50s product commercial' },
      { label: 'Teasers', value: 'DETENTION Vol. 2 (30s), The Room (16s)' },
      { label: 'Logos', value: 'SCEM and HarborPoint, animated' },
    ],
    works: [
      { title: 'Pvium P2ID', kind: 'motion', file: m('motion', 'pvium-p2id'), poster: g('motion', 'pvium-p2id-poster'), ratio: 16 / 9, audio: true, detail: "A 50-second commercial for P2ID, an app that rewards people, not their wallets. One idea per beat: a messy spreadsheet, batch payouts, a dotted globe where money gets claimed and cashed out, and a record for every payout. Dark mode, calm type, nothing wasted." },
      { title: 'Hall Pass HQ: DETENTION Vol. 2', kind: 'motion', file: m('motion', 'hall-pass-detention-vol2'), poster: g('motion', 'hall-pass-detention-vol2-poster'), ratio: 9 / 16, audio: true, detail: "A 30-second rave teaser told through a phone: party clips, then the group chat starts going off, then the screen flips to blue and DETENTION lands. Vol. 2, coming soon." },
      { title: 'The Room', kind: 'motion', file: m('motion', 'the-room'), poster: g('motion', 'the-room-poster'), ratio: 1080 / 1588, audio: true, detail: "A 16-second teaser for Creatribe. A lock-screen notification, a group chat filling up with 'I have an idea', 'I can help build it', 'Let's do it', then THE ROOM: the builders' reckoning." },
      { title: 'SCEM Logo Animation', kind: 'motion', file: m('motion', 'scem-logo-animation'), poster: g('motion', 'scem-logo-animation-poster'), ratio: 16 / 9, detail: 'The SCEM gear drawn from a single line: a circle, then the teeth lock in one by one, the wordmark slides in, and it settles on Signal Blue.' },
      { title: 'HarborPoint Urgent Care', kind: 'motion', file: m('motion', 'harborpoint-urgent-care'), poster: g('motion', 'harborpoint-urgent-care-poster'), ratio: 16 / 9, detail: 'A 6.8-second logo reveal: white strokes sweep in to form a cradling hand, the teal H rises out of it, and the wordmark settles beside it.' },
    ],
  },
  {
    id: 'web3',
    index: 6,
    name: 'Web3',
    short: 'Web3',
    region: 'Parietal Lobe',
    themeGroup: 'analytical',
    flagship: true,
    palette: ['#6C5CE7', '#00CEC9', '#0D0B14'],
    pos: { x: -0.4, y: 0.62, z: 0.32 }, // left parietal: numbers, space, abstract systems
    writeup: 'Web3, AI and fintech design: complex protocols translated into launch systems, emblems and visuals people actually understand.',
    sideNote: 'Turning messy wallet addresses and whitepapers into visuals humans actually want to look at.',
    spark: {
      brief: 'Protocols and payout rails are hard to see. The job was making them feel obvious in seconds.',
      moodboard: [g('web3', 'spark-01'), g('web3', 'spark-02')],
    },
    graveyard: [
      { file: g('web3', 'graveyard-01'), caption: 'Too many wallet addresses on screen.' },
      { file: g('web3', 'graveyard-02'), caption: 'Looked like every other crypto launch.' },
    ],
    firing: [
      { label: 'ActionModel', value: '4-slide launch, branching emblem' },
      { label: 'GTRADE-28', value: 'Anime alter ego, four roles' },
      { label: 'Dohn da Designer', value: 'Designs that function, not just aesthetics' },
    ],
    brands: WEB3_SETS,
    brandNoun: 'PROJECTS',
    works: WEB3_SETS.flatMap((b) => b.works),
  },
  {
    id: 'side-quests',
    index: 7,
    name: 'Detours',
    short: 'Detours',
    region: 'Ventral Tegmental Area',
    themeGroup: 'narrative',
    flagship: false,
    palette: ['#F5B700', '#E11D48', '#111111'],
    pos: { x: 0.06, y: -0.42, z: 0.12 }, // VTA: dopamine, curiosity, reward
    writeup: 'Detours: the side roads. Student campaign posters, football matchday graphics and anything else that pulled me off course.',
    sideNote: 'When life gives you lemonades, make lemons.',
    spark: {
      brief: 'No fixed lane. Just a brief, or a thought, that would not leave.',
      moodboard: [g('side-quests', 'spark-01'), g('side-quests', 'spark-02')],
    },
    graveyard: [{ file: g('side-quests', 'graveyard-01'), caption: 'Rabbit hole #14. Still down there.' }],
    firing: [
      { label: 'Rule', value: 'Curiosity takes the wheel' },
      { label: 'Status', value: 'Open for paid commissions' },
    ],
    works: [
      { title: 'PREP: Smart · Coordinated', kind: 'graphic', file: g('side-quests', 'prep-smart-coordinated'), ratio: 0.826, detail: "The main poster for David Oyekola's run for UI'SU General Secretary. Instead of only promises, it shows something he actually built: PREP, a free study website with 8+ courses and 1000+ questions, live on two phones. Giant red PREP up top, the candidate thinking it through, and the vote line on a red band." },
      { title: 'Best Wishes in Your Exams', kind: 'graphic', file: g('side-quests', 'prep-david-oyekola'), ratio: 0.826, detail: "A UI'SU General Secretary campaign post that doesn't just ask for votes. It wishes students well in their exams and points them to the campaign's free study website, shown live on a phone. Red, white and one clear promise: stay co-ordinated." },
      { title: 'Vote Eluwole Isaac: Sports Director', kind: 'graphic', file: g('side-quests', 'sports-director-eluwole-isaac'), ratio: 0.862, detail: 'For the Association of Statistics Students, University of Ibadan. A light-streaked portrait, blurred balls flying past, and his nickname RUDIGER stacked behind him, with the table tennis bats and boots hung up like trophies.' },
      { title: 'Matchday: City vs Newcastle', kind: 'graphic', file: g('side-quests', 'man-city-matchday'), ratio: 0.86, detail: 'A fan matchday graphic for the EFL semi-final. Sky-blue grunge type, the manager front and centre with the players behind him, and the date and time stacked down the side.' },
      { title: 'Victory: City 2-0 Newcastle', kind: 'graphic', file: g('side-quests', 'man-city-victory'), ratio: 0.865, detail: 'The full-time follow-up in the same style: VICTORY across the top, the two scorers kneeling over a giant crest, and the score with the goal minutes underneath.' },
    ],
  },
];

/** Undirected anatomical-ish pathways between clusters (drawn as base filaments). */
export const PATHWAYS: [string, string][] = [
  ['side-quests', 'web3'],
  ['events', 'raves'],
  ['events', 'marks'],
  ['events', 'side-quests'],
  ['marks', 'web3'],
  ['marks', 'editorial'],
  ['motion', 'web3'],
  ['motion', 'raves'],
  ['motion', 'editorial'],
  ['raves', 'side-quests'],
  ['raves', 'editorial'],
  ['editorial', 'side-quests'],
];

export const byId = (id: string | null | undefined) => CLUSTERS.find((c) => c.id === id);
