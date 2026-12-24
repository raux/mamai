/* ------------------------------------------------------------------
   MAMAI game logic. No DOM in here, so it can be run and tested in Node.
------------------------------------------------------------------- */
const SUITS = [
  { id: 'pis',   name: 'Pis',   en: 'Fisher' },
  { id: 'hanta', name: 'Hanta', en: 'Hunter' },
  { id: 'pik',   name: 'Pik',   en: 'Pig keeper' },
  { id: 'gaden', name: 'Gaden', en: 'Gardener' },
];
const RANK_LABEL = { 11: 'J', 12: 'Q', 13: 'K', 14: 'A' };
const rankLabel = r => RANK_LABEL[r] || String(r);
const chipVal = r => (r === 14 ? 11 : r >= 10 ? 10 : r);

/* Poker hands. chips x mult, plus what each level adds. tp = Tok Pisin flavour name. */
const HANDS = {
  sf:       { name: 'Straight Flush',  tp: 'Rot Kala',      chips: 100, mult: 8, lc: 40, lm: 4 },
  four:     { name: 'Four of a Kind',  tp: 'Foapela',       chips: 60,  mult: 7, lc: 30, lm: 3 },
  fh:       { name: 'Full House',      tp: 'Haus Pulap',    chips: 40,  mult: 4, lc: 25, lm: 2 },
  flush:    { name: 'Flush',           tp: 'Wanpela Kala',  chips: 35,  mult: 4, lc: 15, lm: 2 },
  straight: { name: 'Straight',        tp: 'Rot',           chips: 30,  mult: 4, lc: 30, lm: 3 },
  three:    { name: 'Three of a Kind', tp: 'Tripela',       chips: 30,  mult: 3, lc: 20, lm: 2 },
  twopair:  { name: 'Two Pair',        tp: 'Tupela Tupela', chips: 20,  mult: 2, lc: 20, lm: 1 },
  pair:     { name: 'Pair',            tp: 'Tupela',        chips: 10,  mult: 2, lc: 15, lm: 1 },
  high:     { name: 'High Card',       tp: 'Wanpela',       chips: 5,   mult: 1, lc: 10, lm: 1 },
};
const HAND_ORDER = ['sf', 'four', 'fh', 'flush', 'straight', 'three', 'twopair', 'pair', 'high'];

function handStats(type, level) {
  const h = HANDS[type];
  return { chips: h.chips + h.lc * (level - 1), mult: h.mult + h.lm * (level - 1) };
}

function makeDeck() {
  const d = [];
  for (let s = 0; s < 4; s++) for (let r = 2; r <= 14; r++) d.push({ id: s * 20 + r, rank: r, suit: s });
  return d;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* Work out what a set of 1 to 5 cards is, and which of them score. */
function evaluate(cs) {
  const n = cs.length;
  const counts = {};
  cs.forEach(c => { counts[c.rank] = (counts[c.rank] || 0) + 1; });
  const groups = Object.entries(counts).map(([r, k]) => ({ r: +r, k })).sort((a, b) => b.k - a.k || b.r - a.r);
  const flush = n === 5 && [0, 1, 2, 3].some(s => cs.every(c => hasSuit(c, s)));
  const ranks = [...new Set(cs.map(c => c.rank))].sort((a, b) => a - b);
  let straight = false;
  if (n === 5 && ranks.length === 5) {
    if (ranks[4] - ranks[0] === 4) straight = true;
    else if (ranks.join() === '2,3,4,5,14') straight = true; // ace low
  }
  const of = r => cs.filter(c => c.rank === r);
  if (straight && flush) return { type: 'sf', scoring: cs };
  if (groups[0].k === 4) return { type: 'four', scoring: of(groups[0].r) };
  if (groups[0].k === 3 && groups[1] && groups[1].k === 2) return { type: 'fh', scoring: cs };
  if (flush) return { type: 'flush', scoring: cs };
  if (straight) return { type: 'straight', scoring: cs };
  if (groups[0].k === 3) return { type: 'three', scoring: of(groups[0].r) };
  if (groups[0].k === 2 && groups[1] && groups[1].k === 2) return { type: 'twopair', scoring: [...of(groups[0].r), ...of(groups[1].r)] };
  if (groups[0].k === 2) return { type: 'pair', scoring: of(groups[0].r) };
  const top = cs.reduce((a, b) => (b.rank > a.rank ? b : a));
  return { type: 'high', scoring: [top] };
}

/* The Bubus (grandparents; Bubu Ama is grandfather, Bubu Ina is grandmother; called Chiefs in older code): loud, proud and a little ridiculous (the jokers of this game).
   Each is a comic take on the "big man", and wears the icon of one province.
   Internally still called WANTOK.  Every Chief has two powers.
   card(c, x)  runs for each scoring card.   hand(x)  runs once per hand.
   passive: handSize, hands, discards, interestCap, discardPay, spareBonus.   payout: money each round.
   Effects: c = +chips, m = +mult, x = xmult.  x also carries S, type, played, scoring. */
const PAIRISH = ['pair', 'twopair', 'three', 'fh', 'four'];
const mix = (...es) => {
  const o = {};
  for (const e of es) if (e) { if (e.c) o.c = (o.c || 0) + e.c; if (e.m) o.m = (o.m || 0) + e.m; if (e.x) o.x = (o.x || 1) * e.x; }
  return Object.keys(o).length ? o : null;
};
const sumPassive = (S, key) => S.wantok.reduce((n, id) => n + ((WANTOK[id].passive && WANTOK[id].passive[key]) || 0), 0);
const isFace = r => r >= 11 && r <= 13;
/* a card with the Olkala mark counts as every suit */
const hasSuit = (c, s) => c.suit === s || c.mod === 'olkala';
const firstHand = S => S.handsLeft === derived(S).hands;
const PIS = 0, HANTA = 1, PIK = 2, GADEN = 3;

/* Each province has two Bubus: a Bubu Ama (grandfather) and a Bubu Ina (grandmother), with different powers.
   Ama powers are loud: big Mult and multipliers on certain hands. Ina powers are canny: Chips, cards held,
   cards that trigger twice, tusks and bending the house rules. They share the province, name, jokes and colour.
   PROVINCE_BUBU holds what the pair shares; BUBU_POWERS holds each one's power. Ids are <province>_m and <province>_f. */
const PROVINCE_BUBU = {
  kundu:    { name: 'Bikmaus',     tint: '#8a3b1d', quip: 'Talks louder than the drum.',
              shouts: ['The drum is jealous of me!', 'This is my quiet voice.', 'Even the crocodile stops to listen.'] },
  kumul:    { name: 'Kumul',       tint: '#b8860b', quip: '{His} feathers need their own seat.',
              shouts: ['Mind the feathers!', 'Do not stand behind me. I am wide.', 'This is my small headdress.'] },
  kokonas:  { name: 'Kokonas',     tint: '#2c7a4b', quip: 'Sits in the shade and takes the credit.',
              shouts: ['I planted that. In my head.', 'Shade is a form of leadership.', 'The garden grows by itself. I supervise.'] },
  famili:   { name: 'Famili',      tint: '#a3283c', quip: 'Brought all fourteen cousins.',
              shouts: ['Cousins, line up!', 'I have a cousin for that.', 'Everyone here is related to me.'] },
  mumu:     { name: 'Ston Hot',    tint: '#6b4a2b', quip: 'Guards the stones. Shares nothing.',
              shouts: ['Hands off the stones!', 'It is not done. It is never done.', 'Nobody opens the mumu until I say.'] },
  singsing: { name: 'Singsing',    tint: '#7a3d8c', quip: 'Rehearsed for three days. Will perform for three more.',
              shouts: ['Again from the top!', 'The feathers are warming up.', 'Wait, I have a second verse.'] },
  kaukau:   { name: 'Kaukau',      tint: '#8a5a2b', quip: 'Has loud opinions about sweet potato.',
              shouts: ['Kaukau is not a side dish!', 'My grandfather ate kaukau. Respect.', 'Smell that? That is leadership.'] },
  saksak:   { name: 'Saksak',      tint: '#4d6a73', quip: 'Counts every discard like a miser counts shells.',
              shouts: ['Keep the discards. Keep everything.', 'Never throw away a card you can sulk over.', 'I will save it for a feast. Another feast.'] },
  tackle:   { name: 'Sixth Tackle', tint: '#2f5d8a', quip: 'Only wakes up in the last minute.',
              shouts: ['Now it is my minute!', 'I was only stretching until now.', 'Referee, I would like to speak.'] },
  lakatoi:  { name: 'Lakatoi',     tint: '#1f6f78', quip: '{His} boat always has room for one more card.',
              shouts: ['Room for one more!', 'The sea is a road. I drive slowly.', 'The cargo is fine. The cargo is always fine.'] },
  kopi:     { name: 'Kopi',        tint: '#5a3a28', quip: 'Cup number nine. Hands are shaking, in a good way.',
              shouts: ['One more cup and I will explain everything.', 'I am not shaking. The world is.', 'Cup number ten. I feel great.'] },
  toksave:  { name: 'Tok Save',    tint: '#c47a12', quip: 'Knows everything. Will tell you twice.',
              shouts: ['I already knew that.', 'As I told you earlier. And before.', 'Let me explain, slowly, three times.'] },
  kina:     { name: 'Kina',        tint: '#9a7b2f', quip: 'Charges a small fee. Always small.',
              shouts: ['A small fee. Very small.', 'Shells add up, my friend.', 'I accept kina, shells, and respect.'] },
  panpaip:  { name: 'Panpaip',     tint: '#a0522d', quip: 'Plays one tune, in steps, all day.',
              shouts: ['Listen: the pipes are in order.', 'Small pipe, big pipe, big feelings.', 'One tune. I only need one tune.'] },
  sakkol:   { name: 'Sak Kol',     tint: '#4a7d9b', quip: 'Whistles at fish. The fish do not know what to do.',
              shouts: ['Come, fish, come!', 'I called a shark once. It apologised.', 'The fish know my voice. They ignore it.'] },
  riif:     { name: 'Riif',        tint: '#2a8f9d', quip: 'Slow, colourful, and very protective of the fish.',
              shouts: ['Everything grows slowly. I am not slow.', 'The fish have rights too.', 'Colour is a lifestyle.'] },
  kanu:     { name: 'Kanu',        tint: '#5a7d3a', quip: 'The river is long. So is {his} story.',
              shouts: ['The river told me a story.', 'We are almost there. We are not almost there.', 'Paddle, paddle, the cards will come.'] },
  tapa:     { name: 'Tapa',        tint: '#b5651d', quip: 'Everything {he} wears matches. Everything.',
              shouts: ['Notice how my hat matches my belt.', 'Pattern is a personality.', 'Everything I own has a twin.'] },
  muruk:    { name: 'Muruk',       tint: '#3d3d5c', quip: 'Kicks first. Asks later. Is a bird.',
              shouts: ['I do not run, I travel quickly.', 'That was a warning kick.', 'I am a bird and I am furious.'] },
  trikangaru: { name: 'Tri Kangaru', tint: '#8a4a3a', quip: 'Hangs around. Is paid for it.',
              shouts: ['Hanging on is a skill.', 'I did not fall. I descended.', 'Nobody can see me up here.'] },
  karkar:   { name: 'Karkar',      tint: '#c4531a', quip: 'Rumbles all morning. Erupts at the right time.',
              shouts: ['Do not mind the smoke.', 'I am only rumbling, so far.', 'It is under control. Mostly.'] },
  wev:      { name: 'Wev',         tint: '#2a8fbd', quip: 'Surfs the table. Nobody asked {him} to.',
              shouts: ['Catch the wave!', 'Big set coming. Big, big set.', 'Surf is up. The table is not water.'] },
};
/* Hooks a power can use:
   card(c, x)   each scoring card.    held(c, x)  each card left in your hand.    hand(x)  once per hand.
   retrig(c, x) true = this scoring card counts twice.    payout  tusks after a round (a number, or a function of S).
   passive: handSize, hands, discards, interestCap, discardPay, spareBonus, foodSlots, feastX, shopOff.
   Effects: c = +Chips, m = +Mult, x = times Mult. x carries S, type, played, scoring. */
const usedHands = S => derived(S).hands - S.handsLeft;
const usedDiscards = S => derived(S).discards - S.discardsLeft;
const BUBU_POWERS = {
  // Highlands
  kumul_m:    { cost: 5, text: 'Each scored Ace gives +8 Mult.', card: c => (c.rank === 14 ? { m: 8 } : null) },
  kumul_f:    { cost: 5, text: 'Each scored J, Q or K gives +15 Chips and +1 Mult.', card: c => (isFace(c.rank) ? { c: 15, m: 1 } : null) },
  famili_m:   { cost: 6, text: 'A Pair or better of one kind scores x1.5 Mult.', hand: x => (PAIRISH.includes(x.type) ? { x: 1.5 } : null) },
  famili_f:   { cost: 5, text: '+10 Chips for every other Bubu you have, and +2 Mult for every Bubu Ina.',
                hand: x => mix({ c: 10 * (x.S.wantok.length - 1) }, { m: 2 * x.S.wantok.filter(id => genderOf(x.S, id) === 'f').length }) },
  mumu_m:     { cost: 7, text: 'Full House and Four of a Kind score x2 Mult.', hand: x => (x.type === 'fh' || x.type === 'four' ? { x: 2 } : null) },
  mumu_f:     { cost: 5, text: 'Carry one more kaikai. A Mumu feast scores x3 Mult instead of x2. +3 Mult.', passive: { foodSlots: 1, feastX: 1 }, hand: () => ({ m: 3 }) },
  singsing_m: { cost: 5, text: '+80 Chips when you play exactly 5 cards.', hand: x => (x.played.length === 5 ? { c: 80 } : null) },
  singsing_f: { cost: 6, text: 'Earn $1 every time you discard. +3 Mult for every discard used this round.', passive: { discardPay: 1 }, hand: x => { const n = usedDiscards(x.S); return n > 0 ? { m: 3 * n } : null; } },
  kaukau_m:   { cost: 5, text: 'Each scored 2, 3, 4 or 5 gives +4 Mult.', card: c => (c.rank <= 5 ? { m: 4 } : null) },
  kaukau_f:   { cost: 5, text: '+1 Chip for every card left in the draw pile. Each 2, 3, 4 or 5 left in your hand gives +2 Mult.', hand: x => ({ c: x.S.deck.length }), held: c => (c.rank <= 5 ? { m: 2 } : null) },
  kopi_m:     { cost: 7, text: '+1 Hand every round. Your first hand each round gets +6 Mult.', passive: { hands: 1 }, hand: x => (firstHand(x.S) ? { m: 6 } : null) },
  kopi_f:     { cost: 6, text: '+1 hand size. Spare hands pay $2 each after a round.', passive: { handSize: 1, spareBonus: 1 } },
  muruk_m:    { cost: 6, text: 'Three of a Kind scores x2 Mult.', hand: x => (x.type === 'three' ? { x: 2 } : null) },
  muruk_f:    { cost: 6, text: 'Each scored Hanta card gives +5 Mult.', card: c => (hasSuit(c, HANTA) ? { m: 5 } : null) },
  // Momase
  kundu_m:    { cost: 5, text: '+5 Mult. A single card played scores x1.5 Mult.', hand: x => mix({ m: 5 }, x.played.length === 1 ? { x: 1.5 } : null) },
  kundu_f:    { cost: 6, text: 'The first scoring card of every hand counts twice.', retrig: (c, x) => x.scoring[0] && c.id === x.scoring[0].id },
  trikangaru_m: { cost: 7, text: 'Each Q or K left in your hand gives x1.3 Mult.', held: c => (c.rank === 12 || c.rank === 13 ? { x: 1.3 } : null) },
  trikangaru_f: { cost: 6, text: '+2 hand size, but 1 less discard.', passive: { handSize: 2, discards: -1 } },
  karkar_m:   { cost: 7, text: 'Your first hand each round scores x2 Mult.', hand: x => (firstHand(x.S) ? { x: 2 } : null) },
  karkar_f:   { cost: 5, text: 'Your first hand each round gets +60 Chips. Two Pair gets +8 Mult.', hand: x => mix(firstHand(x.S) ? { c: 60 } : null, x.type === 'twopair' ? { m: 8 } : null) },
  wev_m:      { cost: 6, text: '+3 Mult for every hand you already played this round.', hand: x => { const n = usedHands(x.S); return n > 0 ? { m: 3 * n } : null; } },
  wev_f:      { cost: 5, text: '+1 Discard every round. +15 Chips for every discard used this round.', passive: { discards: 1 }, hand: x => { const n = usedDiscards(x.S); return n > 0 ? { c: 15 * n } : null; } },
  // Southern
  saksak_m:   { cost: 5, text: '+25 Chips for every discard you have left.', hand: x => (x.S.discardsLeft > 0 ? { c: 25 * x.S.discardsLeft } : null) },
  saksak_f:   { cost: 5, text: 'Unused discards pay $1 each after a round. +4 Mult.', payout: S => S.discardsLeft || 0, hand: () => ({ m: 4 }) },
  tackle_m:   { cost: 7, text: 'Your last hand of a round scores x2.5 Mult.', hand: x => (x.S.handsLeft === 1 ? { x: 2.5 } : null) },
  tackle_f:   { cost: 5, text: 'High Card and Pair get +7 Mult.', hand: x => (x.type === 'high' || x.type === 'pair' ? { m: 7 } : null) },
  lakatoi_m:  { cost: 7, text: '+1 hand size. Each scored Pis card gives +2 Mult.', passive: { handSize: 1 }, card: c => (hasSuit(c, PIS) ? { m: 2 } : null) },
  lakatoi_f:  { cost: 6, text: 'Bubus in the Stoa cost $1 less. Earn $1 after every round.', passive: { shopOff: 1 }, payout: 1 },
  toksave_m:  { cost: 5, text: '+1 Discard every round. A Flush gets +6 Mult.', passive: { discards: 1 }, hand: x => (x.type === 'flush' || x.type === 'sf' ? { m: 6 } : null) },
  toksave_f:  { cost: 5, text: 'The interest cap rises from $5 to $10.', passive: { interestCap: 5 } },
  kanu_m:     { cost: 6, text: '+2 Mult for every market you have reached.', hand: x => ({ m: 2 * x.S.round }) },
  kanu_f:     { cost: 5, text: '+15 Chips for every market you have reached. Play 4 or more cards for +3 Mult.', hand: x => mix({ c: 15 * x.S.round }, x.played.length >= 4 ? { m: 3 } : null) },
  tapa_m:     { cost: 6, text: 'Two Pair scores x2 Mult.', hand: x => (x.type === 'twopair' ? { x: 2 } : null) },
  tapa_f:     { cost: 5, text: 'Each scored 7 counts twice. A Pair gets +20 Chips.', retrig: c => c.rank === 7, hand: x => (x.type === 'pair' ? { c: 20 } : null) },
  // Islands
  kokonas_m:  { cost: 6, text: 'Each scored Gaden card gives +4 Mult.', card: c => (hasSuit(c, GADEN) ? { m: 4 } : null) },
  kokonas_f:  { cost: 5, text: 'Earn $2 after every round. Each Gaden card left in your hand gives +8 Chips.', payout: 2, held: c => (hasSuit(c, GADEN) ? { c: 8 } : null) },
  kina_m:     { cost: 6, text: '+1 Mult for every $3 you have, up to +15.', hand: x => { const n = Math.min(15, Math.floor(x.S.kina / 3)); return n > 0 ? { m: n } : null; } },
  kina_f:     { cost: 5, text: 'Earn $3 after every round. Cards with the Kina mark pay $2 instead of $1.', payout: 3, passive: { kinaMark: 1 } },
  panpaip_m:  { cost: 7, text: 'A Straight scores x2 Mult.', hand: x => (x.type === 'straight' || x.type === 'sf' ? { x: 2 } : null) },
  panpaip_f:  { cost: 7, text: 'Every scored card gives +2 Mult.', card: () => ({ m: 2 }) },
  sakkol_m:   { cost: 5, text: 'Each scored Pis card gives +20 Chips.', card: c => (hasSuit(c, PIS) ? { c: 20 } : null) },
  sakkol_f:   { cost: 6, text: 'Play 3 cards or fewer for x1.5 Mult.', hand: x => (x.played.length <= 3 ? { x: 1.5 } : null) },
  riif_m:     { cost: 7, text: 'A Flush scores x2 Mult.', hand: x => (x.type === 'flush' || x.type === 'sf' ? { x: 2 } : null) },
  riif_f:     { cost: 5, text: '+3 Chips for every card in the discard pile.', hand: x => (x.S.discard.length ? { c: 3 * x.S.discard.length } : null) },
};
// A descriptive label only: it does not affect prices, shop odds, or powers.
const SPECIAL_RARE_BUBUS = new Set(['kina_m', 'kina_f', 'kanu_m', 'kanu_f', 'kokonas_m', 'kokonas_f']);
const WANTOK = {};
for (const [id, pw] of Object.entries(BUBU_POWERS)) {
  const base = id.slice(0, -2), g = id.slice(-1), p = PROVINCE_BUBU[base];
  WANTOK[id] = { name: p.name, tint: p.tint, art: base, base, g, quip: p.quip, shouts: p.shouts.slice(), ...pw, specialRare: SPECIAL_RARE_BUBUS.has(id) };
}

/* Each Chief wears the icon of one province, so all 22 are here. Comic, affectionate, and still to be
   checked with people from those provinces. Some items are ceremonial, so the portraits stay light. */
const PROVINCE = {
  kundu:    { name: 'East Sepik',        icon: 'the Sepik crocodile' },
  kumul:    { name: 'Western Highlands', icon: 'bird of paradise plumes' },
  kokonas:  { name: 'Manus',             icon: 'palms and the sea turtle' },
  famili:   { name: 'Hela',              icon: 'the Huli wig' },
  mumu:     { name: 'Simbu',             icon: 'Mount Wilhelm' },
  singsing: { name: 'Enga',              icon: 'the Enga wig and the Sing-sing' },
  kaukau:   { name: 'Eastern Highlands', icon: 'the Asaro mudman mask' },
  saksak:   { name: 'Gulf',              icon: 'the painted hevehe mask' },
  tackle:   { name: 'Port Moresby',      icon: 'the Parliament gable and rugby league' },
  lakatoi:  { name: 'Central',           icon: 'the Hiri trade canoe' },
  kopi:     { name: 'Jiwaka',            icon: 'coffee cherries' },
  toksave:  { name: 'Milne Bay',         icon: 'the Kula shells' },
  kina:     { name: 'East New Britain',  icon: 'tabu shell money' },
  panpaip:  { name: 'Bougainville',      icon: 'panpipes and the Buka basket' },
  sakkol:   { name: 'New Ireland',       icon: 'the shark callers' },
  riif:     { name: 'West New Britain',  icon: 'the Kimbe Bay reef' },
  kanu:     { name: 'Western',           icon: 'the river canoe' },
  tapa:     { name: 'Oro',               icon: 'tapa cloth' },
  muruk:    { name: 'Southern Highlands', icon: 'the cassowary' },
  trikangaru: { name: 'Morobe',          icon: 'the Huon tree kangaroo' },
  karkar:   { name: 'Madang',            icon: 'Karkar volcano' },
  wev:      { name: 'West Sepik',        icon: 'the Vanimo surf' },
};
for (const w of Object.values(WANTOK)) { w.prov = PROVINCE[w.base].name; w.icon = PROVINCE[w.base].icon; }
/* Lepei is the starter Chief. No powers, no sale value. It only fills a seat, so it never turns up in the market. */
WANTOK.lepei = { name: 'Lepei', cost: 0, tint: '#6f6a64', art: 'lepei', prov: 'the village', icon: 'an empty seat', starter: true,
  text: 'Does nothing and sells for nothing. It just takes up a seat.',
  quip: '{He} came to the market and sat down.',
  shouts: ['Zzz. Is it my turn?', 'I am supporting the seat.', 'Nobody asked me, and I like it that way.'] };
const STARTER = 'lepei';
const WANTOK_IDS = Object.keys(WANTOK).filter(id => !WANTOK[id].starter);

/* ---- the Wantok bonus: Chiefs from the same region of PNG back each other up ----
   Two or more Chiefs from one region turn on that region's bonus, and it grows with each extra Chief. */
const REGIONS = {
  hailans: { name: 'Hailans', en: 'Highlands', text: '+1 Mult for each Highlands Bubu',
             ids: ['kumul_m', 'kumul_f', 'famili_m', 'famili_f', 'mumu_m', 'mumu_f', 'singsing_m', 'singsing_f', 'kaukau_m', 'kaukau_f', 'kopi_m', 'kopi_f', 'muruk_m', 'muruk_f'] },
  momase:  { name: 'Momase', en: 'Momase', text: '+10 Chips for each Momase Bubu',
             ids: ['kundu_m', 'kundu_f', 'trikangaru_m', 'trikangaru_f', 'karkar_m', 'karkar_f', 'wev_m', 'wev_f'] },
  saut:    { name: 'Saut', en: 'Southern', text: '+1 tusk after every round for each Southern Bubu',
             ids: ['saksak_m', 'saksak_f', 'tackle_m', 'tackle_f', 'lakatoi_m', 'lakatoi_f', 'toksave_m', 'toksave_f', 'kanu_m', 'kanu_f', 'tapa_m', 'tapa_f'] },
  ailans:  { name: 'Ailans', en: 'Islands', text: 'x1.1 Mult with two Island Bubus, x1.25 with three or more',
             ids: ['kokonas_m', 'kokonas_f', 'kina_m', 'kina_f', 'panpaip_m', 'panpaip_f', 'sakkol_m', 'sakkol_f', 'riif_m', 'riif_f'] },
};
const REGION_OF = {};
for (const [r, def] of Object.entries(REGIONS)) for (const id of def.ids) { REGION_OF[id] = r; WANTOK[id].region = r; }
/* which bonuses are on: { region: count } for regions with two or more Chiefs */
function wantokSets(S) {
  const n = {};
  for (const id of S.wantok) { const r = REGION_OF[id]; if (r) n[r] = (n[r] || 0) + 1; }
  for (const r of Object.keys(n)) if (n[r] < 2) delete n[r];
  return n;
}
function wantokEffect(region, count) {
  if (region === 'hailans') return { m: count };
  if (region === 'momase') return { c: 10 * count };
  if (region === 'ailans') return { x: count >= 3 ? 1.25 : 1.1 };
  return null;   // Saut pays tusks instead (see roundPayout)
}

/* ---- marks: power-ups painted onto single cards in your bilum. They stay on that card for the whole run. ---- */
const MARKS = {
  bilas:  { name: 'Bilas',  en: 'Face paint',  cost: 4, text: '+30 Chips when this card scores.' },
  paia:   { name: 'Paia',   en: 'Fire',        cost: 5, text: '+4 Mult when this card scores.' },
  kina:   { name: 'Kina',   en: 'Shell money', cost: 4, text: 'Earn $1 when this card scores.' },
  olkala: { name: 'Olkala', en: 'All colours', cost: 5, text: 'Counts as every suit, so it fits any Flush.' },
  laki:   { name: 'Laki',   en: 'Lucky',       cost: 5, text: 'When this card scores: 1 in 4 chance of +20 Mult, 1 in 12 chance of $10.' },
};
const MARK_IDS = Object.keys(MARKS);
const markPay = S => 1 + sumPassive(S, 'kinaMark');
/* the dice for Laki cards. The bot swaps in a never-lucky roll while it weighs up its options, so it does not chase luck. */
let luck = Math.random;
const setLuck = fn => { const old = luck; luck = fn || Math.random; return old; };
/* what a mark adds when its card scores (Olkala works in evaluate instead) */
function markEffect(c, S, ignoreLuck = false) {
  if (c.mod === 'bilas') return { c: 30 };
  if (c.mod === 'paia') return { m: 4 };
  if (c.mod === 'kina') return { earn: markPay(S) };
  if (c.mod === 'laki' && !ignoreLuck) { const e = {}; if (luck() < 1 / 4) e.m = 20; if (luck() < 1 / 12) e.earn = 10; return e.m || e.earn ? { ...e, lucky: true } : null; }
  return null;
}

/* ---- kaikai: food you carry (two at most) and eat during a round, one use each ---- */
const FOOD_SLOTS = 2;
const foodSlots = S => FOOD_SLOTS + sumPassive(S, 'foodSlots');
const KAIKAI = {
  sago:   { name: 'Sago',   en: 'Sago starch',  cost: 5, text: '+1 hand this round.' },
  kaukau: { name: 'Kaukau', en: 'Sweet potato', cost: 4, text: '+1 discard this round.' },
  kulau:  { name: 'Kulau',  en: 'Green coconut', cost: 4, text: 'Swap your whole hand for new cards, free.' },
  mumu:   { name: 'Mumu',   en: 'Earth-oven feast', cost: 8, text: 'Your next hand scores x2 Mult.' },
};
const FOOD_IDS = Object.keys(KAIKAI);
function canEat(S, i) {
  const f = S.food && S.food[i]; if (!f) return false;
  if (f === 'kulau') return S.hand.length > 0 && canReplace(S, S.hand.length);
  if (f === 'mumu') return !S.feast;
  return true;
}
function eatFood(S, i) {
  if (!canEat(S, i)) return null;
  const f = S.food[i];
  S.food.splice(i, 1);
  if (f === 'sago') S.handsLeft += 1;
  else if (f === 'kaukau') S.discardsLeft += 1;
  else if (f === 'kulau') { S.discard.push(...S.hand); S.hand = []; S.sel = new Set(); drawUp(S); }
  else if (f === 'mumu') S.feast = true;
  return f;
}

/* Every Bubu is fixed as an Ama or an Ina (see BUBU_POWERS). Only Lepei, the starter, is rolled at random. */
const PRON = { m: { he: 'he', his: 'his', him: 'him', He: 'He', His: 'His' }, f: { he: 'she', his: 'her', him: 'her', He: 'She', His: 'Her' } };
const quipFor = (w, g) => (w.quip || '').replace(/\{(\w+)\}/g, (_, k) => PRON[g === 'f' ? 'f' : 'm'][k]);
const genderOf = (S, id) => (WANTOK[id] && WANTOK[id].g) || (S && S.gender && S.gender[id]) || 'm';
const rollGender = () => (Math.random() < 0.5 ? 'f' : 'm');

/* The challenge: eight big markets in Port Moresby, one after another. Each has a sales target.
   The one-line descriptions are light flavour and still to be checked with people who know the city. */
const MARKETS = [
  { name: 'Tokarara Market', short: 'Tokarara', line: 'A neighbourhood market. Friendly prices, small crowds.' },
  { name: 'Gerehu Market',   short: 'Gerehu',   line: 'The north side. Everyone knows everyone.' },
  { name: 'Waigani Market',  short: 'Waigani',  line: 'Near the government offices. Public servants on their lunch break.' },
  { name: 'Lareva Market',   short: 'Lareva',   line: 'Out at Hohola. New sheds, and the vendors want them full.' },
  { name: 'Boroko Market',   short: 'Boroko',   line: 'In the middle of town. Busy from early morning.' },
  { name: 'Koki Market',     short: 'Koki',     line: 'On the waterfront, where the fish come in.' },
  { name: '9-Mile Market',   short: '9-Mile',   line: 'Out on the highway. The PMVs stop here on the way into town.' },
  { name: 'Gordons Market',  short: 'Gordons',  line: 'The big one. Everybody in Moresby is here.' },
];
/* Each market is a day of three rounds: Moning (morning), Apinun (afternoon), then the Bos, the boss vendor.
   TARGETS is each market's base sales target; the rounds multiply it, like Balatro's small, big and boss blinds. */
const TARGETS = [300, 550, 1100, 2000, 3800, 7000, 12000, 19500];
const LEVELS = [
  { id: 'moning', name: 'Moning', en: 'Morning', x: 1,   pay: 3 },
  { id: 'apinun', name: 'Apinun', en: 'Afternoon', x: 1.5, pay: 4 },
  { id: 'bos',    name: 'Bos',    en: 'The boss', x: 2,  pay: 5 },
];
const BOSS_STAGE = LEVELS.length - 1;
const MAX_ROUND = TARGETS.length; // campaign length; round numbers keep rising in Endless
const ENDLESS_GROWTH = 1.5;
const marketAt = round => MARKETS[(round - 1) % MARKETS.length];
function targetOf(S, round = S.round, stage = S.stage || 0) {
  const factor = LEVELS[stage].x;
  if (round <= MAX_ROUND) return Math.round(TARGETS[round - 1] * factor / 10) * 10;
  // Scale from the original final market and round only once, after the stage multiplier.
  const base = TARGETS[MAX_ROUND - 1] * ENDLESS_GROWTH ** (round - MAX_ROUND);
  return Math.min(Number.MAX_VALUE, Math.round(base * factor));
}
/* Every market has a boss vendor with one house rule (Balatro's boss blind).
   Rule keys: debuff (a suit scores nothing), debuffFace (J, Q, K score nothing), hands, discards, handSize.
   why = the short word stamped on a card that does not score. Names and lines are to be checked. */
const BOSSES = [
  { id: 'bkaukau', g: 'f', name: 'Aunty Kaukau', role: 'Sweet potato seller', discards: -1,
    text: 'Haggles over every toea. One less discard.', says: 'That is my best price. That is also my worst price.',
    taunts: ['Three hundred kina target and you brought small change?', 'Go home, eat some kaukau, try again tomorrow.', 'My grandson plays better than this, and he is four.'] },
  { id: 'bpikjoe', g: 'm', name: 'Pikman Joe', role: 'Pig seller', debuff: PIK, why: 'loose',
    text: 'His pigs got loose. Pik cards score nothing.', says: 'Has anyone seen a pig? Big one. Answers to Joe.',
    taunts: ['You lost to a man who cannot find his own pig.', 'Even my pig did better, and my pig ran away.', 'Come back when you can catch something.'] },
  { id: 'bambrela', g: 'm', name: 'Mista Ambrela', role: 'Umbrella seller', debuff: HANTA, why: 'wet',
    text: 'It is raining and he is the only one smiling. Hanta cards are soaked and score nothing.', says: 'Rain is my best friend.',
    taunts: ['You should have bought an umbrella. And better cards.', 'Ten kina for an umbrella. You can cry under it.', 'The rain stopped. Your luck did not start.'] },
  { id: 'baibika', g: 'f', name: 'Mama Aibika', role: 'Greens seller', debuff: GADEN, why: 'wilted',
    text: 'Says hers are the only greens worth buying. Gaden cards score nothing.', says: 'Your greens are tired. Mine are fresh.',
    taunts: ['Your hand wilted faster than my greens.', 'Fresh greens, tired player.', 'Go plant something. Maybe that will grow better.'] },
  { id: 'bolgeta', g: 'f', name: 'Mama Olgeta', role: 'Sells everything', handSize: -1,
    text: 'Her stall spills into yours. Your hand holds one card less.', says: 'Move over, I need room for the soap.',
    taunts: ['I sell everything except a winning hand. You needed one.', 'Move over, the next customer is better.', 'No refunds, no returns, no second chances. Okay, one.'] },
  { id: 'bkapten', g: 'm', name: 'Kapten Pis', role: 'Fish boss', debuff: PIS, why: 'off',
    text: 'Nobody sells fish at Koki but him. Pis cards score nothing.', says: 'My fish. My wharf. My rules.',
    taunts: ['You came all the way to Koki and the fish beat you.', 'Throw this one back. Too small.', 'My wharf, my rules, your loss.'] },
  { id: 'bsikon', g: 'f', name: 'Mama Sikon', role: 'Scone seller', debuffFace: true, why: 'no change',
    text: 'Only takes small change. J, Q and K score nothing.', says: 'No big notes. Small coins only.',
    taunts: ['Small change, small hand, small score.', 'Here, take a scone. You look like you need it.', 'That game was half-baked.'] },
  { id: 'bkwin', g: 'f', name: 'Kwin Bilong Gordons', role: 'Market queen', discards: -99,
    text: 'Gordons is packed and she runs it. No discards.', says: 'Everything here goes through me.',
    taunts: ['So close to the crown. Close is not a crown.', 'Gordons is too big for you, liklik.', 'Everybody in Moresby saw that. Everybody.'] },
];
MARKETS.forEach((m, i) => { m.boss = BOSSES[i]; });
const TWISTS = Object.fromEntries(MARKETS.map((m, i) => [i + 1, m.boss]));
const isDebuffed = (S, c) => { const tw = S && S.twist; return !!(tw && ((tw.debuff !== undefined && c.suit === tw.debuff) || (tw.debuffFace && c.rank >= 11 && c.rank <= 13))); };

function derived(S) {
  // Each mode can swap up to 15 cards per round: 5 × 3 in battle, 3 × 5 in Solo.
  let handSize = S.shared ? 6 : 8, hands = 4, discards = S.shared ? 5 : 3;
  for (const id of S.wantok) {
    const p = WANTOK[id].passive;
    if (p) { handSize += p.handSize || 0; hands += p.hands || 0; discards += p.discards || 0; }
  }
  const tw = S.twist;
  if (tw) { hands += tw.hands || 0; discards += tw.discards || 0; handSize += tw.handSize || 0; }
  return { handSize, hands: Math.max(1, hands), discards: Math.max(0, discards) };
}

/* Score a played set. Returns every step, so the screen can tick through them. */
function computeScore(played, S, { ignoreLuck = false } = {}) {
  const ev = evaluate(played);
  const level = S.levels[ev.type] || 1;
  const hs = handStats(ev.type, level);
  let chips = hs.chips, mult = hs.mult;
  const steps = [{ k: 'base', chips, mult, label: HANDS[ev.type].name, level }];
  const scoringIds = new Set(ev.scoring.map(c => c.id));
  const apply = (e, base) => {
    if (e.c) chips += e.c;
    if (e.m) mult += e.m;
    if (e.x) mult *= e.x;
    steps.push({ ...base, ...e, chips, mult });
  };
  let earn = 0;
  const x0 = { S, type: ev.type, played, scoring: ev.scoring };
  for (const c of played) {
    if (!scoringIds.has(c.id)) continue;
    if (isDebuffed(S, c)) { steps.push({ k: 'card', id: c.id, debuffed: true, chips, mult }); continue; }
    const again = S.wantok.filter(w => WANTOK[w].retrig && WANTOK[w].retrig(c, x0));
    for (let rep = 0; rep <= again.length; rep++) {
      if (rep > 0) steps.push({ k: 'again', id: c.id, by: again[rep - 1], chips, mult });
      const cv = chipVal(c.rank);
      chips += cv;
      steps.push({ k: 'card', id: c.id, c: cv, chips, mult });
      const me = markEffect(c, S, ignoreLuck);
      if (me) {
        if (me.c || me.m) apply({ c: me.c, m: me.m }, { k: 'mark', id: c.id, mark: c.mod, lucky: me.lucky });
        if (me.earn) { earn += me.earn; steps.push({ k: 'mark', id: c.id, mark: c.mod, earn: me.earn, lucky: me.lucky, chips, mult }); }
      }
      for (const w of S.wantok) {
        const d = WANTOK[w].card && WANTOK[w].card(c, x0);
        if (d) apply(d, { k: 'wantok', id: w, cardId: c.id });
      }
    }
  }
  const playedIds = new Set(played.map(c => c.id));
  for (const c of S.hand) {
    if (playedIds.has(c.id) || isDebuffed(S, c)) continue;
    for (const w of S.wantok) {
      const d = WANTOK[w].held && WANTOK[w].held(c, x0);
      if (d) apply(d, { k: 'wantok', id: w, cardId: c.id, held: true });
    }
  }
  for (const w of S.wantok) {
    const d = WANTOK[w].hand && WANTOK[w].hand(x0);
    if (d) apply(d, { k: 'wantok', id: w });
  }
  const sets = wantokSets(S);
  for (const r of Object.keys(sets)) { const d = wantokEffect(r, sets[r]); if (d) apply(d, { k: 'region', region: r, count: sets[r] }); }
  if (S.feast) apply({ x: 2 + sumPassive(S, 'feastX') }, { k: 'food', id: 'mumu' });
  return { type: ev.type, level, scoring: ev.scoring, steps, chips, mult, total: Math.floor(chips * mult), earn };
}

/* Use the real scoring path without rolling Laki: previews must not consume or predict luck. */
function previewScore(privateCards, S) {
  const result = computeScore(playedCards(S, privateCards), S, { ignoreLuck: true });
  const uncertain = result.scoring.some(c => c.mod === 'laki' && !isDebuffed(S, c));
  return { ...result, uncertain };
}

/* ---- game flow ---- */
function newGame() {
  return {
    phase: 'play', round: 1, stage: 0, kina: 4, food: [], feast: false, road: null, wantok: [STARTER], gender: { [STARTER]: rollGender() }, slots: 5, levels: {}, mods: {},
    deck: [], hand: [], discard: [], sel: new Set(), handsLeft: 0, discardsLeft: 0,
    score: 0, twist: null, shop: null, last: null, sort: 'rank', payout: null, stats: { handsPlayed: 0, bestHand: 0 },
  };
}
function sortHand(S) {
  if (S.sort === 'manual') return;
  S.hand.sort(S.sort === 'suit' ? (a, b) => a.suit - b.suit || b.rank - a.rank : (a, b) => b.rank - a.rank || a.suit - b.suit);
}
function canReplace(S, count) {
  if (!S.shared) return S.deck.length > 0;
  return S.deck.filter(c => !S.shared.some(s => s.id === c.id)).length >= count;
}
function drawUp(S) {
  const d = derived(S);
  // Market cards have no owner. Leave any matching personal card (including its mark)
  // in the deck until that market card rotates out.
  let i = S.deck.length - 1;
  while (S.hand.length < d.handSize && i >= 0) {
    if (!S.shared) S.hand.push(S.deck.pop());
    else if (!S.shared.some(c => c.id === S.deck[i].id)) S.hand.push(S.deck.splice(i, 1)[0]);
    i--;
  }
  sortHand(S);
}
function startRound(S, battle = false) {
  S.shared = battle ? [] : null;
  S.twist = (S.stage || 0) === BOSS_STAGE ? marketAt(S.round).boss : null;   // the boss rule only in the boss round
  const d = derived(S);
  S.deck = shuffle(makeDeck().map(c => (S.mods && S.mods[c.id] ? { ...c, mod: S.mods[c.id] } : c)));
  S.hand = []; S.discard = []; S.sel = new Set();
  S.handsLeft = d.hands; S.discardsLeft = d.discards; S.score = 0; S.last = null; S.feast = false;
  if (S.road) { S.handsLeft = Math.max(1, S.handsLeft + (S.road.hands || 0)); S.discardsLeft = Math.max(0, S.discardsLeft + (S.road.discards || 0)); S.road = null; }
  S.phase = 'play';
  drawUp(S);
}
const selectionLimit = S => S.shared ? 3 : 5;
const playedCards = (S, cards) => S.shared ? cards.concat(S.shared) : cards;
function privateSelection(S) {
  if (!S.sel.size || S.sel.size > selectionLimit(S)) return null;
  const cards = S.hand.filter(c => S.sel.has(c.id));
  return cards.length === S.sel.size ? cards : null;
}
function playHand(S) {
  const cards = privateSelection(S);
  if (!cards || S.handsLeft < 1 || (S.shared && S.shared.length !== 2)) return null;
  const played = playedCards(S, cards);
  const res = computeScore(played, S);
  return { played, res };
}
function commitHand(S, played, res) {
  S.hand = S.hand.filter(c => !S.sel.has(c.id));
  S.discard.push(...played.filter(c => S.sel.has(c.id)));
  S.sel = new Set();
  S.score += res.total;
  S.kina += res.earn || 0;
  S.handsLeft -= 1;
  S.feast = false;
  S.stats.handsPlayed += 1;
  S.stats.bestHand = Math.max(S.stats.bestHand, res.total);
  S.last = { type: res.type, total: res.total };
  drawUp(S);
  if (S.score >= targetOf(S)) return 'won';
  if (S.handsLeft < 1 || !S.hand.length) return 'lost';
  return 'continue';
}
function discardSel(S) {
  const cards = privateSelection(S);
  if (S.discardsLeft < 1 || !cards || (S.shared && !canReplace(S, cards.length))) return false;
  S.discard.push(...cards);
  S.hand = S.hand.filter(c => !S.sel.has(c.id));
  S.sel = new Set();
  S.discardsLeft -= 1;
  S.lastDiscardPay = sumPassive(S, 'discardPay');
  S.kina += S.lastDiscardPay;
  drawUp(S);
  return true;
}
/* after a round is won: next round in the same market, or on to the next market after the boss */
function nextRound(S, battle = !!S.shared) {
  if ((S.stage || 0) < BOSS_STAGE) S.stage = (S.stage || 0) + 1;
  else { S.round += 1; S.stage = 0; }
  startRound(S, battle);
}
// Offer the choice to continue only at the campaign finale, never on later laps.
const isLastRound = S => S.round === MAX_ROUND && S.stage === BOSS_STAGE;
function roundPayout(S) {
  const base = LEVELS[S.stage || 0].pay;
  const spare = S.handsLeft * (1 + sumPassive(S, 'spareBonus'));
  const interest = Math.min(5 + sumPassive(S, 'interestCap'), Math.floor(S.kina / 5));
  const sets = wantokSets(S);
  const shell = S.wantok.reduce((n, id) => { const p = WANTOK[id].payout; return n + ((typeof p === 'function' ? p(S) : p) || 0); }, 0) + (sets.saut || 0);
  return { base, spare, interest, shell, total: base + spare + interest + shell };
}

/* ---- market ---- */
const SHOP_WANTOK = 3;
function genShop(S) {
  const owned = new Set(S.wantok);
  const pool = shuffle(WANTOK_IDS.filter(id => !owned.has(id)));
  const off = sumPassive(S, 'shopOff');
  const items = pool.slice(0, SHOP_WANTOK).map(id => ({ kind: 'wantok', id, cost: Math.max(1, WANTOK[id].cost - off), g: WANTOK[id].g }));
  const type = HAND_ORDER[Math.floor(Math.random() * HAND_ORDER.length)];
  items.push({ kind: 'stori', type, cost: 3 });
  if (Math.random() < 0.5) { const food = FOOD_IDS[Math.floor(Math.random() * FOOD_IDS.length)]; items.push({ kind: 'food', id: food, cost: KAIKAI[food].cost }); }   // kaikai is on sale half the time
  if (Math.random() < 0.6) {
    const mod = MARK_IDS[Math.floor(Math.random() * MARK_IDS.length)], cards = markChoices(S);
    if (cards.length) items.push({ kind: 'mark', mod, cost: MARKS[mod].cost, cards });
  }
  if (S.slots < 7 && Math.random() < 0.4) items.push({ kind: 'bilum', cost: 8 });
  return items;
}
/* Choose up to three unmarked cards from the offer. Each extra card costs 3, capped at 10 total. */
const MARK_LIMIT = 3;
function markPrice(item, count) {
  if (count === 0) return 0;
  if (!Number.isInteger(count) || count < 1 || count > MARK_LIMIT) return Infinity;
  return Math.min(10, item.cost + 3 * (count - 1));
}
function markChoices(S, n = 5) { return shuffle(makeDeck().filter(c => !(S.mods && S.mods[c.id]))).slice(0, n).map(c => c.id); }
const cardById = id => { const s = Math.floor(id / 20), r = id % 20; return { id, rank: r, suit: s }; };
function sellPrice(id) { return Math.floor(WANTOK[id].cost / 2); }
/* kaikai you are carrying can be sold back at the Stoa for half its price */
const foodSellPrice = f => Math.max(1, Math.floor(KAIKAI[f].cost / 2));
function sellFood(S, i) { const f = S.food && S.food[i]; if (!f) return null; S.food.splice(i, 1); const n = foodSellPrice(f); S.kina += n; return { f, n }; }
function canBuy(S, item, ids) {
  if (item.sold || S.kina < item.cost) return false;
  if (item.kind === 'wantok' && S.wantok.length >= S.slots) return false;
  if (item.kind === 'mark') {
    if (!MARK_IDS.includes(item.mod) || !item.cards?.length) return false;
    const available = id => item.cards.includes(id) && !S.mods[id];
    if (ids === undefined) return item.cards.some(available); // shop tile, before selection
    return Array.isArray(ids) && ids.length > 0 && ids.length <= MARK_LIMIT &&
      new Set(ids).size === ids.length && ids.every(available) && S.kina >= markPrice(item, ids.length);
  }
  if (item.kind === 'food' && (S.food || []).length >= foodSlots(S)) return false;
  return true;
}
function buy(S, item, cardIds) {
  const ids = Array.isArray(cardIds) ? cardIds : [cardIds];
  if (!canBuy(S, item, ids)) return false;
  S.kina -= item.kind === 'mark' ? markPrice(item, ids.length) : item.cost;
  item.sold = true;
  if (item.kind === 'wantok') { S.wantok.push(item.id); S.gender = S.gender || {}; S.gender[item.id] = genderOf(S, item.id); }
  else if (item.kind === 'mark') { for (const id of ids) S.mods[id] = item.mod; }
  else if (item.kind === 'stori') S.levels[item.type] = (S.levels[item.type] || 1) + 1;
  else if (item.kind === 'food') { S.food = S.food || []; S.food.push(item.id); }
  else if (item.kind === 'bilum') S.slots += 1;
  return true;
}

/* ---- the PMV ride: something always happens on the bus between markets ----
   Each event offers two choices. ok() says whether a choice is possible right now. */
function giveChief(S) {
  const free = shuffle(WANTOK_IDS.filter(id => !S.wantok.includes(id)));
  if (!free.length || S.wantok.length >= S.slots) return null;
  S.wantok.push(free[0]); S.gender = S.gender || {}; S.gender[free[0]] = genderOf(S, free[0]);
  return free[0];
}
const PMV_EVENTS = [
  { id: 'rodblok', name: 'Rodblok', text: 'Young men have blocked the road and want a "road fee".',
    choices: [{ label: 'Pay $3', ok: S => S.kina >= 3, run: S => { S.kina -= 3; } },
              { label: 'Wait it out', note: '-1 hand next round', run: S => { S.road = { hands: -1 }; } }] },
  { id: 'pinat', name: 'Pikinini selling kaikai', text: 'A kid runs alongside the window with food for sale.',
    choices: [{ label: 'Buy one for $2', note: 'random kaikai', ok: S => S.kina >= 2 && S.food.length < foodSlots(S), run: S => { S.kina -= 2; S.food.push(FOOD_IDS[Math.floor(Math.random() * FOOD_IDS.length)]); } },
              { label: 'No thanks', run: () => {} }] },
  { id: 'wantok', name: 'A Bubu gets on', text: 'A Bubu from your line squeezes in and offers to guide you. Your cousin is on this bus too.',
    choices: [{ label: 'Make room', note: 'free Bubu for you, and one for your cousin', ok: S => S.wantok.length < S.slots, run: (S, R) => { giveChief(S); if (R) giveChief(R); } },
              { label: 'Pretend to sleep', run: () => {} }] },
  { id: 'bagarap', name: 'PMV bagarap', text: 'The bus breaks down. Everyone gets out to push.',
    choices: [{ label: 'Push', note: '-1 discard next round, driver pays $2', run: S => { S.road = { discards: -1 }; S.kina += 2; } },
              { label: 'Take another bus', ok: S => S.kina >= 2, note: 'costs $2', run: S => { S.kina -= 2; } }] },
  { id: 'singsing', name: 'Singsing on board', text: 'A singsing group fills the bus with drums and song.',
    choices: [{ label: 'Sing along', note: '+1 hand next round', run: S => { S.road = { hands: 1 }; } },
              { label: 'Sleep through it', note: '+1 discard next round', run: S => { S.road = { discards: 1 }; } }] },
  { id: 'tusk', name: 'Something under the seat', text: 'You find a pig tusk rolling around under the seat.',
    choices: [{ label: 'Keep it', note: '+$2', run: S => { S.kina += 2; } },
              { label: 'Give it to the driver', note: '+1 hand next round', run: S => { S.road = { hands: 1 }; } }] },
];
const pickEvent = () => PMV_EVENTS[Math.floor(Math.random() * PMV_EVENTS.length)];
function applyChoice(S, R, ev, i) {
  const c = ev.choices[i]; if (!c || (c.ok && !c.ok(S))) return false;
  c.run(S, R); return true;
}
function botChoose(S, ev) { return ev.choices[0].ok && !ev.choices[0].ok(S) ? 1 : 0; }

/* the bot eats when food would rescue or boost the round */
function botEat(S, eff = 1) {
  if (!S.food || !S.food.length) return null;
  const target = targetOf(S), need = target - S.score;
  const best = botBest(S), weak = best.res.total * eff < need / Math.max(1, S.handsLeft);
  const has = f => S.food.indexOf(f);
  if (has('mumu') >= 0 && !S.feast && (S.handsLeft <= 2 || best.res.total * eff * 2 >= need)) return eatFood(S, has('mumu'));
  if (has('sago') >= 0 && S.handsLeft === 1 && best.res.total * eff < need) return eatFood(S, has('sago'));
  if (weak && S.discardsLeft === 0 && has('kaukau') >= 0) return eatFood(S, has('kaukau'));
  if (weak && S.discardsLeft === 0 && has('kulau') >= 0) return eatFood(S, has('kulau'));
  return null;
}

/* ---- the AI vendor ----------------------------------------------------------------
   One bot plays every AI seat: the rival cousin in the race, and the balance tests.
   It tries every legal private selection with any mandatory shared cards, discards when its best
   play is too weak for the hands it has left, and shops for Chiefs it likes. */
const AI_CHIEFS = ['famili_m', 'panpaip_f', 'kundu_m', 'wev_m', 'karkar_m', 'sakkol_f', 'kanu_m', 'tackle_m', 'kina_m', 'famili_f', 'kopi_m', 'mumu_f', 'saksak_f',
  'tapa_m', 'karkar_f', 'kundu_f', 'saksak_m', 'mumu_m', 'riif_m', 'muruk_m', 'kanu_f', 'singsing_f', 'tackle_f', 'kaukau_m', 'toksave_m', 'wev_f', 'panpaip_m',
  'kumul_f', 'kopi_f', 'trikangaru_m', 'riif_f', 'singsing_m', 'muruk_f', 'kokonas_m', 'tapa_f', 'kaukau_f', 'lakatoi_m', 'sakkol_m', 'kumul_m', 'trikangaru_f',
  'toksave_f', 'kokonas_f', 'kina_f', 'lakatoi_f'];
const AI_STORI = ['pair', 'twopair', 'three', 'flush', 'straight', 'fh', 'high', 'four', 'sf'];
function botBest(S) {
  const h = S.hand, n = h.length; let best = null;
  const old = setLuck(() => 1);   // weigh hands without counting on luck
  try {
  for (let m = 1; m < (1 << n); m++) {
    let bits = 0; for (let i = 0; i < n; i++) if (m & (1 << i)) bits++;
    if (bits > selectionLimit(S)) continue;
    const cards = h.filter((_, i) => m & (1 << i)), res = computeScore(playedCards(S, cards), S);
    if (!best || res.total > best.res.total) best = { cards, res };
  }
  } finally { setLuck(old); }
  return best;
}
/* one turn: discard as needed (care = how picky: 0 never discards), then play one hand.
   eff scales the score, which sets how strong a rival is. Returns what happened, for the screen. */
function botTurn(S, care = 1.15, eff = 1) {
  const target = targetOf(S), tossed = [], ate = [], swaps = [];
  for (let f; (f = botEat(S, eff)); ) {
    ate.push(f);
    if (f === 'kulau') swaps.push(S.hand.length);
  }
  for (;;) {
    const best = botBest(S);
    const need = (target - S.score) / Math.max(1, S.handsLeft);
    if (care > 0 && S.discardsLeft > 0 && S.deck.length && best.res.total * eff < need * care) {
      const keep = new Set(best.res.scoring.map(c => c.id));
      const toss = S.hand.filter(c => !keep.has(c.id)).sort((a, b) => a.rank - b.rank).slice(0, selectionLimit(S));
      if (toss.length) {
        S.sel = new Set(toss.map(c => c.id));
        if (discardSel(S)) { tossed.push(...toss); swaps.push(toss.length); continue; }
      }
    }
    S.sel = new Set(best.cards.map(c => c.id));
    const p = playHand(S);
    if (eff !== 1) p.res = { ...p.res, efficiency: eff, total: Math.floor(p.res.total * eff) };
    const out = commitHand(S, p.played, p.res);
    return { tossed, swaps, ate, played: p.played, res: p.res, out };
  }
}
function botShop(S, markLimit = 1) { // simulations may opt into bundles; rivals still buy singles
  const shop = genShop(S);
  const rank = x => x.kind === 'wantok' ? AI_CHIEFS.indexOf(x.id) / 2 : x.kind === 'stori' ? 5 + AI_STORI.indexOf(x.type) * 0.1 : x.kind === 'food' ? 15 : x.kind === 'mark' ? 18 : 20;
  const order = [...shop].sort((a, b) => rank(a) - rank(b)), bought = [];
  if (S.wantok.includes('lepei') && S.wantok.length >= S.slots && shop.some(x => x.kind === 'wantok' && x.cost <= S.kina)) S.wantok = S.wantok.filter(w => w !== 'lepei');
  for (const it of order) {
    if (it.kind === 'bilum' && S.wantok.length < S.slots) continue;
    if (it.kind === 'stori' && !['pair', 'twopair', 'three', 'flush', 'straight', 'fh', 'high'].includes(it.type)) continue;
    let ids;
    if (it.kind === 'mark') {
      let count = Math.min(markLimit, MARK_LIMIT, it.cards.length);
      while (count > 0 && markPrice(it, count) > S.kina) count--;
      ids = it.cards.slice(0, count);
    }
    if (buy(S, it, ids)) bought.push(it);
  }
  return bought;
}

/* ---- the rival: one of the Kazens (your cousins) runs a stall at the same markets, one hand per turn ---- */
const RIVAL_MODES = {
  off:  null,
  easy: { label: 'Easy', care: 0.8,  eff: [0.18, 0.36] },    // strength at the first market, and at Gordons
  hard: { label: 'Hard', care: 1.15, eff: [0.28, 0.9] },
};
const RIVALS = { m: { name: 'Kazen Kev', he: 'he' }, f: { name: 'Kazen Kat', he: 'she' } };
function newRival(mode, g = rollGender()) {
  const m = RIVAL_MODES[mode]; if (!m) return null;
  const R = newGame();
  Object.assign(R, { mode, care: m.care, effRange: m.eff, g, name: RIVALS[g].name, id: 'rival' });
  return R;
}
/* Both seats see the same two unmarked market cards. Only rotate after an exchange,
   never after a discard. Exclude both private hands and the departing market card. */
function rotateShared(S, R) {
  const blocked = new Set([...S.hand, ...R.hand, ...S.shared].map(c => c.id));
  const available = shuffle(makeDeck().filter(c => !blocked.has(c.id)));
  const pair = S.shared.length ? [S.shared[1], available[0]] : available.slice(0, 2);
  S.exchange = S.shared.length ? S.exchange + 1 : 1;
  S.shared = R.shared = pair;
}
function rivalStart(R, S) {
  R.round = S.round; R.stage = S.stage || 0; R.sort = 'rank';
  startRound(R, true);
  // Also support callers attaching a rival to an already dealt solo round.
  if (!S.shared) {
    const soloDiscards = derived(S).discards;
    S.shared = [];
    S.discardsLeft += derived(S).discards - soloDiscards;
    S.deck.push(...shuffle(S.hand).splice(derived(S).handSize));
    shuffle(S.deck); sortHand(S);
  }
  S.shared = [];
  rotateShared(S, R);
}
/* the rival's turn; out is 'won' when they reach the target first */
function rivalTurn(R) {
  if (R.handsLeft < 1 || R.score >= targetOf(R) || !R.hand.length) return null;
  const [e0, e1] = R.effRange, eff = e0 + (e1 - e0) * (Math.min(R.round, MAX_ROUND) - 1) / (MAX_ROUND - 1);   // keep final-market skill in Endless
  return botTurn(R, R.care, eff);
}
// Called only if the player did not already finish the round. A spent rival watches.
function finishExchange(S, R) {
  const turn = rivalTurn(R);
  if (turn?.out !== 'won') rotateShared(S, R);
  return turn;
}
/* between rounds the rival is paid and shops too */
function rivalBetween(R) { R.kina += roundPayout(R).total; return botShop(R); }

if (typeof module !== 'undefined') {
  module.exports = { evaluate, computeScore, previewScore, newGame, startRound, playHand, commitHand, discardSel,
    roundPayout, genShop, nextRound, setLuck, foodSellPrice, sellFood, MARKS, MARK_IDS, MARK_LIMIT, markPrice, markChoices, cardById, foodSlots, hasSuit, PROVINCE_BUBU, BUBU_POWERS, REGIONS, REGION_OF, wantokSets, wantokEffect, KAIKAI, FOOD_IDS, FOOD_SLOTS, canEat, eatFood, PMV_EVENTS, pickEvent, applyChoice, botEat, botChoose, botBest, botTurn, botShop, newRival, rivalStart, rivalTurn, rivalBetween, rotateShared, finishExchange, selectionLimit, privateSelection, RIVAL_MODES, RIVALS, isLastRound, marketAt, targetOf, LEVELS, BOSS_STAGE, MARKETS, BOSSES, isDebuffed, buy, canBuy, sellPrice, derived, WANTOK, WANTOK_IDS, quipFor, genderOf, rollGender, TARGETS, HANDS, HAND_ORDER, makeDeck, chipVal, TWISTS };
}
