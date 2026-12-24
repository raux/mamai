const L = require('../src/logic.js');
const assert = require('assert');
let fails = 0;
const t = (name, fn) => { try { fn(); console.log('  ok   ' + name); } catch (e) { fails++; console.log('  FAIL ' + name + ' :: ' + e.message); } };
const C = (rank, suit) => ({ id: suit * 20 + rank, rank, suit });
const hand = (...a) => a.map(([r, s]) => C(r, s));

console.log('hand recognition');
t('pair', () => assert.equal(L.evaluate(hand([5,0],[5,1],[9,2])).type, 'pair'));
t('two pair scores 4 cards', () => { const e = L.evaluate(hand([5,0],[5,1],[9,2],[9,3],[2,0])); assert.equal(e.type, 'twopair'); assert.equal(e.scoring.length, 4); });
t('three of a kind', () => assert.equal(L.evaluate(hand([7,0],[7,1],[7,2],[2,3])).type, 'three'));
t('straight', () => assert.equal(L.evaluate(hand([5,0],[6,1],[7,2],[8,3],[9,0])).type, 'straight'));
t('ace-low straight', () => assert.equal(L.evaluate(hand([14,0],[2,1],[3,2],[4,3],[5,0])).type, 'straight'));
t('ace-high straight', () => assert.equal(L.evaluate(hand([10,0],[11,1],[12,2],[13,3],[14,0])).type, 'straight'));
t('no wrap-around straight', () => assert.notEqual(L.evaluate(hand([12,0],[13,1],[14,2],[2,3],[3,0])).type, 'straight'));
t('flush', () => assert.equal(L.evaluate(hand([2,1],[5,1],[9,1],[11,1],[13,1])).type, 'flush'));
t('full house', () => assert.equal(L.evaluate(hand([4,0],[4,1],[4,2],[8,3],[8,0])).type, 'fh'));
t('four of a kind scores 4', () => { const e = L.evaluate(hand([9,0],[9,1],[9,2],[9,3],[3,0])); assert.equal(e.type, 'four'); assert.equal(e.scoring.length, 4); });
t('straight flush', () => assert.equal(L.evaluate(hand([5,2],[6,2],[7,2],[8,2],[9,2])).type, 'sf'));
t('4 same suit is not a flush', () => assert.equal(L.evaluate(hand([2,1],[5,1],[9,1],[11,1])).type, 'high'));
t('4 in a row is not a straight', () => assert.equal(L.evaluate(hand([5,0],[6,1],[7,2],[8,3])).type, 'high'));
t('high card scores only the top card', () => { const e = L.evaluate(hand([3,0],[9,1],[6,2])); assert.equal(e.scoring.length, 1); assert.equal(e.scoring[0].rank, 9); });

console.log('scoring');
const S0 = () => { const S = L.newGame(); S.deck = L.makeDeck(); return S; };
t('pair of 5s, no wantok: (10+5+5) x 2 = 40', () => { const S = S0(); assert.equal(L.computeScore(hand([5,0],[5,1],[9,2]), S).total, 40); });
t('ace chips are 11', () => assert.equal(L.chipVal(14), 11));
t('face chips are 10', () => assert.equal(L.chipVal(12), 10));
t('Bikmaus Ama adds +5 mult', () => { const S = S0(); S.wantok = ['kundu_m']; assert.equal(L.computeScore(hand([5,0],[5,1]), S).total, (10+10)*(2+5)); });
t('Kumul Ama: +8 mult per scored Ace only', () => { const S = S0(); S.wantok = ['kumul_m']; assert.equal(L.computeScore(hand([14,0],[14,1],[3,2]), S).total, (10+22)*(2+16)); });
t('Kumul Ama ignores an unscored Ace', () => { const S = S0(); S.wantok = ['kumul_m']; assert.equal(L.computeScore(hand([5,0],[5,1],[14,2]), S).total, (10+10)*2); });
t('Riif Ama doubles a flush', () => { const S = S0(); S.wantok = ['riif_m']; assert.equal(L.computeScore(hand([2,1],[5,1],[9,1],[11,1],[13,1]), S).total, (35+2+5+9+10+10)*4*2); });
t('Sixth Tackle Ama only on the last hand', () => { const S = S0(); S.wantok = ['tackle_m']; S.handsLeft = 2; const a = L.computeScore(hand([5,0],[5,1]), S).total; S.handsLeft = 1; const b = L.computeScore(hand([5,0],[5,1]), S).total; assert.equal(b, a * 2.5); });
t('Singsing Ama needs exactly 5 cards', () => { const S = S0(); S.wantok = ['singsing_m']; assert.equal(L.computeScore(hand([5,0],[5,1]), S).total, 40); assert.equal(L.computeScore(hand([5,0],[5,1],[2,2],[3,3],[7,0]), S).total, (10+10+80)*2); });
t('Saksak Ama scales with discards left', () => { const S = S0(); S.wantok = ['saksak_m']; S.discardsLeft = 2; assert.equal(L.computeScore(hand([5,0],[5,1]), S).total, (10+10+50)*2); });
t('rain debuffs Hanta cards', () => { const S = S0(); S.twist = L.TWISTS[3]; assert.equal(L.computeScore(hand([5,1],[5,1 + 1]), S).total, (10+5)*2); });
t('hand level raises base', () => { const S = S0(); S.levels.pair = 2; assert.equal(L.computeScore(hand([5,0],[5,1]), S).total, (25+10)*3); });
t('steps end at the final tally', () => { const S = S0(); S.wantok = ['kundu_m', 'mumu_m', 'kundu_f']; const r = L.computeScore(hand([2,1],[5,1],[9,1],[11,1],[13,1]), S); const last = r.steps[r.steps.length - 1]; assert.equal(Math.floor(last.chips * last.mult), r.total); });

console.log('derived stats');
t('base 8 cards, 4 hands, 3 discards', () => { const d = L.derived(S0()); assert.deepEqual(d, { handSize: 8, hands: 4, discards: 3 }); });
t('Lakatoi Ama, Kopi Ama, Tok Save Ama stack', () => { const S = S0(); S.wantok = ['lakatoi_m', 'kopi_m', 'toksave_m']; assert.deepEqual(L.derived(S), { handSize: 9, hands: 5, discards: 4 }); });
t('boss rules: Aunty Kaukau takes a discard, Mama Olgeta a card, the Kwin all discards', () => { const S = S0(); S.twist = L.TWISTS[1]; assert.equal(L.derived(S).discards, 2); S.twist = L.TWISTS[5]; assert.equal(L.derived(S).handSize, 7); S.twist = L.TWISTS[8]; assert.equal(L.derived(S).discards, 0); });
t('Mama Sikon: J, Q and K score nothing', () => { const S = S0(); S.twist = L.TWISTS[7]; assert.equal(L.computeScore(hand([12,0],[12,1]), S).total, 10*2); assert.ok(L.isDebuffed(S, { rank: 11, suit: 0 })); assert.ok(!L.isDebuffed(S, { rank: 14, suit: 0 })); });
t('Kapten Pis and Pikman Joe debuff their suits', () => { const S = S0(); S.twist = L.TWISTS[6]; assert.ok(L.isDebuffed(S, { rank: 5, suit: 0 })); S.twist = L.TWISTS[2]; assert.ok(L.isDebuffed(S, { rank: 5, suit: 2 })); assert.ok(!L.isDebuffed(S, { rank: 5, suit: 0 })); });
t('every market has a boss with a name, a role, a rule and a line', () => { assert.equal(L.MARKETS.length, 8); for (const m of L.MARKETS) { const b = m.boss; assert.ok(b && b.name && b.role && b.text && b.says && b.id, m.name); assert.ok(['debuff','debuffFace','hands','discards','handSize'].some(k => b[k] !== undefined), b.name); } });

console.log('flow');
t('round deals a full hand from a 52 card deck', () => { const S = L.newGame(); L.startRound(S); assert.equal(S.hand.length, 8); assert.equal(S.deck.length, 44); });
t('playing draws back up', () => { const S = L.newGame(); L.startRound(S); S.sel = new Set(S.hand.slice(0, 3).map(c => c.id)); const p = L.playHand(S); L.commitHand(S, p.played, p.res); assert.equal(S.hand.length, 8); assert.equal(S.handsLeft, 3); });
t('discard uses a discard', () => { const S = L.newGame(); S.round = 3; L.startRound(S); S.sel = new Set(S.hand.slice(0, 2).map(c => c.id)); assert.ok(L.discardSel(S)); assert.equal(S.discardsLeft, 2); assert.equal(S.hand.length, 8); });
t('cannot discard with none left', () => { const S = L.newGame(); L.startRound(S); S.discardsLeft = 0; S.sel = new Set([S.hand[0].id]); assert.equal(L.discardSel(S), false); });
t('payout: base + spare hands + interest + shell', () => { const S = L.newGame(); S.round = 1; S.kina = 10; S.handsLeft = 2; S.wantok = ['kina_f']; assert.deepEqual(L.roundPayout(S), { base: 3, spare: 2, interest: 2, shell: 3, total: 10 }); });
t('interest caps at $5', () => { const S = L.newGame(); S.kina = 100; S.handsLeft = 0; assert.equal(L.roundPayout(S).interest, 5); });
t('market never offers an owned Bubu', () => { const S = L.newGame(); S.wantok = ['kundu_m', 'kumul_f', 'mumu_m']; for (let i = 0; i < 50; i++) { const ids = L.genShop(S).filter(x => x.kind === 'wantok').map(x => x.id); assert.ok(!ids.some(id => S.wantok.includes(id))); assert.equal(new Set(ids).size, ids.length); } });
t('cannot buy into a full bilum', () => { const S = L.newGame(); S.kina = 50; S.wantok = ['kundu_m','kumul_m','mumu_m','kopi_m','toksave_m']; assert.equal(L.canBuy(S, { kind: 'wantok', id: 'famili_f', cost: 5 }), false); });
t('a bigger bilum makes room', () => { const S = L.newGame(); S.kina = 50; const it = { kind: 'bilum', cost: 8 }; assert.ok(L.buy(S, it)); assert.equal(S.slots, 6); assert.equal(S.kina, 42); });
t('a Stori levels a hand', () => { const S = L.newGame(); S.kina = 10; assert.ok(L.buy(S, { kind: 'stori', type: 'flush', cost: 3 })); assert.equal(S.levels.flush, 2); });
t('cannot buy what you cannot afford', () => { const S = L.newGame(); S.kina = 2; assert.equal(L.canBuy(S, { kind: 'wantok', id: 'kundu_m', cost: 4 }), false); });

console.log('44 Bubus: an Ama and an Ina for every province');
const sc = (ids, cards, mod) => { const S = S0(); S.wantok = ids; S.hand = cards.slice(); if (mod) mod(S); return L.computeScore(cards, S).total; };
t('44 Bubus, 22 provinces, one Ama and one Ina each, each with a power, a joke and shouts', () => {
  assert.equal(L.WANTOK_IDS.length, 44);
  const provs = {};
  for (const id of L.WANTOK_IDS) { const w = L.WANTOK[id]; assert.ok(w.prov && w.quip && w.shouts.length >= 3 && w.text && w.region, id);
    assert.ok(w.g === 'm' || w.g === 'f', id); (provs[w.prov] = provs[w.prov] || []).push(w.g);
    const n = ['card', 'hand', 'held', 'retrig', 'passive', 'payout'].filter(k => w[k]).length; assert.ok(n >= 1, id); }
  assert.equal(Object.keys(provs).length, 22); for (const [p, gs] of Object.entries(provs)) assert.deepEqual(gs.sort(), ['f', 'm'], p);
});
t('only the six Kina, Kanu and Kokonas Bubus have the Special Rare label', () => {
  assert.deepEqual(L.WANTOK_IDS.filter(id => L.WANTOK[id].specialRare).sort(), ['kanu_f', 'kanu_m', 'kina_f', 'kina_m', 'kokonas_f', 'kokonas_m']);
});
t('no two Bubus share the same power text', () => { const seen = new Set(); for (const id of L.WANTOK_IDS) { assert.ok(!seen.has(L.WANTOK[id].text), id); seen.add(L.WANTOK[id].text); } });
t('Ama and Ina of one province score differently', () => { const h = () => hand([14,0],[14,1],[12,2],[12,3],[7,1]); let differ = 0; for (const b of Object.keys(L.PROVINCE_BUBU)) if (sc([b + '_m'], h()) !== sc([b + '_f'], h())) differ++; assert.ok(differ >= 15, String(differ)); });
t('Bikmaus Ama: lone card x1.5', () => assert.equal(sc(['kundu_m'], hand([9,0])), Math.floor((5+9)*(1+5)*1.5)));
t('Bikmaus Ina: the first scoring card counts twice', () => assert.equal(sc(['kundu_f'], hand([9,0])), (5+9+9)*1));
t('Tapa Ina: each 7 counts twice, pair +20 chips', () => assert.equal(sc(['tapa_f'], hand([7,0],[7,1])), (10+28+20)*2));
t('Kumul Ina: face card +15 chips +1 mult', () => assert.equal(sc(['kumul_f'], hand([13,0])), (5+10+15)*2));
t('Famili Ama: pair x1.5; Famili Ina: chips per Bubu and mult per Ina', () => { assert.equal(sc(['famili_m'], hand([5,0],[5,1])), 60); assert.equal(sc(['famili_f','kundu_m','kina_f'], hand([5,0],[5,1])), (10+10+20)*(2+5+4)); });
t('Kaukau Ina: low cards left in hand +2 mult each', () => assert.equal(sc(['kaukau_f'], hand([9,0]), S => { S.hand = hand([9,0],[2,1],[3,1],[12,1]); S.deck = []; }), (5+9)*(1+4)));
t('Tri Kangaru Ama: Q or K left in hand x1.3 each', () => assert.equal(sc(['trikangaru_m'], hand([9,0]), S => { S.hand = hand([9,0],[12,1],[13,1]); }), Math.floor((5+9)*1*1.3*1.3)));
t('Karkar Ama: first hand x2, not later', () => { assert.equal(sc(['karkar_m'], hand([5,0],[5,1]), S => { S.handsLeft = L.derived(S).hands; }), 80); assert.equal(sc(['karkar_m'], hand([5,0],[5,1]), S => { S.handsLeft = 2; }), 40); });
t('Wev Ama: +3 mult per hand already played', () => assert.equal(sc(['wev_m'], hand([9,0]), S => { S.handsLeft = 2; }), (5+9)*(1+6)));
t('Kina Ama: +1 mult per $3, at most +15', () => { assert.equal(sc(['kina_m'], hand([9,0]), S => { S.kina = 10; }), (5+9)*4); assert.equal(sc(['kina_m'], hand([9,0]), S => { S.kina = 99; }), (5+9)*16); });
t('Sak Kol Ina: 3 cards or fewer x1.5, not on 4', () => { assert.equal(sc(['sakkol_f'], hand([5,0],[5,1])), 60); assert.equal(sc(['sakkol_f'], hand([5,1],[5,2],[9,1],[9,2])), (20+28)*2); });
t('Riif Ina: +3 chips per discarded card', () => assert.equal(sc(['riif_f'], hand([9,0]), S => { S.discard = new Array(5); }), (5+9+15)*1));
t('Singsing Ina pays $1 per discard and adds mult per discard used', () => { const S = L.newGame(); S.wantok = ['singsing_f']; L.startRound(S); S.kina = 0; S.sel = new Set([S.hand[0].id]); assert.ok(L.discardSel(S)); assert.equal(S.kina, 1); assert.ok(L.computeScore([S.hand[0]], S).steps.some(s => s.k === 'wantok' && s.m === 3)); });
t('Kopi Ina: spare hands pay double, +1 hand size', () => { const S = L.newGame(); S.round = 1; S.kina = 0; S.handsLeft = 2; S.wantok = ['kopi_f']; assert.equal(L.roundPayout(S).spare, 4); assert.equal(L.derived(S).handSize, 9); });
t('Tok Save Ina raises the interest cap to $10', () => { const S = L.newGame(); S.kina = 100; S.handsLeft = 0; S.wantok = ['toksave_f']; assert.equal(L.roundPayout(S).interest, 10); });
t('Saksak Ina: unused discards pay after a round', () => { const S = L.newGame(); S.kina = 0; S.handsLeft = 0; S.discardsLeft = 2; S.wantok = ['saksak_f']; assert.equal(L.roundPayout(S).shell, 2); });
t('Kokonas Ina and Lakatoi Ina pay $2 and $1', () => { const S = L.newGame(); S.round = 1; S.kina = 0; S.handsLeft = 0; S.wantok = ['kokonas_f', 'lakatoi_f']; assert.equal(L.roundPayout(S).shell, 3); });
t('Lakatoi Ina: Bubus in the Stoa cost $1 less', () => { const S = L.newGame(); S.wantok = ['lakatoi_f']; for (let i = 0; i < 20; i++) for (const it of L.genShop(S)) if (it.kind === 'wantok') assert.equal(it.cost, Math.max(1, L.WANTOK[it.id].cost - 1)); });
t('Ston Hot Ina: one more kaikai slot and a x3 feast', () => { const S = L.newGame(); S.wantok = ['mumu_f']; S.kina = 50; S.food = ['sago', 'mumu']; assert.ok(L.canBuy(S, { kind: 'food', id: 'kulau', cost: 3 })); L.startRound(S); S.feast = true; assert.ok(L.computeScore([S.hand[0]], S).steps.some(s => s.k === 'food' && s.x === 3)); });
t('Tri Kangaru Ina and Wev Ina change the hand size and discards', () => { const S = L.newGame(); S.wantok = ['trikangaru_f', 'wev_f']; assert.deepEqual(L.derived(S), { handSize: 10, hands: 4, discards: 3 }); });

console.log('Ama or Ina');
t('every Bubu in the market comes as their own Ama or Ina', () => { const S = L.newGame(); const gs = new Set(); for (let i = 0; i < 80; i++) for (const it of L.genShop(S)) if (it.kind === 'wantok') { assert.equal(it.g, L.WANTOK[it.id].g); gs.add(it.g); } assert.deepEqual([...gs].sort(), ['f', 'm']); });
t('genderOf follows the Bubu, whatever is stored', () => { const S = L.newGame(); S.kina = 50; assert.ok(L.buy(S, { kind: 'wantok', id: 'famili_f', cost: 5, g: 'm' })); assert.equal(L.genderOf(S, 'famili_f'), 'f'); assert.equal(L.genderOf(S, 'kundu_m'), 'm'); });
t('jokes use the right pronoun', () => { assert.equal(L.quipFor(L.WANTOK.kumul_m, 'm'), 'His feathers need their own seat.'); assert.equal(L.quipFor(L.WANTOK.kumul_f, 'f'), 'Her feathers need their own seat.'); assert.equal(L.quipFor(L.WANTOK.wev_f, 'f'), 'Surfs the table. Nobody asked her to.'); });
t('no joke leaves a placeholder behind', () => { for (const id of L.WANTOK_IDS) for (const g of ['m', 'f']) assert.ok(!/[{}]/.test(L.quipFor(L.WANTOK[id], g)), id); });
t('the game starts with Lepei: no power, sells for nothing, never in the market', () => {
  const S = L.newGame(); assert.deepEqual(S.wantok, ['lepei']); assert.equal(L.sellPrice('lepei'), 0);
  const h = () => hand([9,0],[9,1],[3,2]); const S2 = L.newGame(); S2.wantok = [];
  assert.equal(L.computeScore(h(), S).total, L.computeScore(h(), S2).total);
  for (let i = 0; i < 200; i++) assert.ok(!L.genShop(S).some(it => it.id === 'lepei'));
  assert.equal(L.roundPayout(S).shell, 0);
  S.kina = 50; assert.ok(L.canBuy(S, { kind: 'wantok', id: 'kundu_m', cost: 5 })); S.wantok = ['lepei','a','b','c','d']; assert.ok(!L.canBuy(S, { kind: 'wantok', id: 'kundu_m', cost: 5 }));
  assert.ok(!/[{}]/.test(L.quipFor(L.WANTOK.lepei, 'f')));
});

t('every boss vendor has at least three taunts for a losing player', () => { for (const b of L.BOSSES) { assert.ok(b.taunts && b.taunts.length >= 3, b.name); for (const x of b.taunts) assert.ok(x.length > 10 && !/[{}]/.test(x), b.name); } });
t('isDebuffed always answers true or false, never undefined', () => { const S = L.newGame(); for (let r = 0; r <= 8; r++) { S.twist = r ? L.TWISTS[r] : null; for (const c of [{ rank: 5, suit: 0 }, { rank: 12, suit: 3 }, { rank: 14, suit: 2 }]) assert.equal(typeof L.isDebuffed(S, c), 'boolean'); } });
t('three rounds per market: Moning, Apinun, then the boss', () => {
  const S = L.newGame(); L.startRound(S);
  assert.equal(S.stage, 0); assert.equal(S.twist, null); assert.equal(L.targetOf(S), 300);
  L.nextRound(S); assert.equal(S.round, 1); assert.equal(S.stage, 1); assert.equal(S.twist, null); assert.equal(L.targetOf(S), 500);
  L.nextRound(S); assert.equal(S.stage, 2); assert.equal(S.twist.name, 'Aunty Kaukau'); assert.equal(L.targetOf(S), 700);
  L.nextRound(S); assert.equal(S.round, 2); assert.equal(S.stage, 0); assert.equal(S.twist, null);
  assert.ok(!L.isLastRound(S)); S.round = 8; S.stage = 2; assert.ok(L.isLastRound(S));
});
t('Endless scales each stage from Gordons without compounding rounding errors', () => {
  const S = L.newGame();
  for (const [round, ...targets] of [
    [1, 300, 500, 700], [2, 550, 950, 1400], [3, 1200, 1950, 2700], [4, 2200, 3500, 5000],
    [5, 4200, 6700, 9300], [6, 7600, 12100, 16500], [7, 13100, 20000, 26500], [8, 21000, 33000, 45000],
    [9, 31500, 49500, 67500], [10, 47250, 74250, 101250],
    [11, 70875, 111375, 151875], [12, 106313, 167063, 227813]]) {
    assert.deepEqual(L.LEVELS.map((_, i) => L.targetOf(S, round, i)), targets);
  }
  assert.equal(L.targetOf(S, 17, 0), Math.round(21000 * 1.5 ** 9));
});
t('only the campaign finale offers victory; later laps repeat all boss rules and rival targets', () => {
  const S = L.newGame(), R = L.newRival('easy');
  S.round = 8; S.stage = L.BOSS_STAGE; assert.ok(L.isLastRound(S));
  for (let round = 9; round <= 25; round++) for (let stage = 0; stage <= L.BOSS_STAGE; stage++) {
    L.nextRound(S); L.rivalStart(R, S);
    assert.equal(S.round, round); assert.equal(S.stage, stage); assert.ok(!L.isLastRound(S));
    const market = L.MARKETS[(round - 1) % 8];
    assert.strictEqual(L.marketAt(round), market);
    assert.strictEqual(S.twist, stage === L.BOSS_STAGE ? market.boss : null);
    assert.strictEqual(R.twist, S.twist); assert.equal(L.targetOf(R), L.targetOf(S));
  }
});
t('entering Endless retains the run while dealing a fresh hand', () => {
  const S = L.newGame(); S.round = 8; S.stage = 2; S.score = L.targetOf(S);
  S.wantok.push('kanu_m'); S.levels.pair = 4; S.kina = 22; S.mods[9] = 'paia'; S.stats.handsPlayed = 70;
  L.nextRound(S);
  assert.equal(S.score, 0); assert.equal(S.round, 9); assert.equal(S.stats.handsPlayed, 70);
  assert.ok(S.wantok.includes('kanu_m')); assert.equal(S.levels.pair, 4); assert.equal(S.kina, 22);
  assert.equal(S.hand.concat(S.deck).find(c => c.id === 9).mod, 'paia');
});
t('payout grows through the day: $3, $4, then $5 for the boss', () => { const S = L.newGame(); S.handsLeft = 0; S.kina = 0; S.wantok = []; for (const [st, pay] of [[0, 3], [1, 4], [2, 5]]) { S.stage = st; assert.equal(L.roundPayout(S).base, pay); } });
t('the boss rule only applies in the boss round', () => { const S = L.newGame(); S.round = 3; S.stage = 0; L.startRound(S); assert.ok(!L.isDebuffed(S, { rank: 5, suit: 1 })); S.stage = 2; L.startRound(S); assert.ok(L.isDebuffed(S, { rank: 5, suit: 1 })); });
t('the Kazens: off means no rival; easy and hard race on the same round and target', () => {
  assert.equal(L.newRival('off'), null);
  const S = L.newGame(); S.round = 2; S.stage = 1; L.startRound(S);
  const R = L.newRival('easy', 'f'); assert.equal(R.name, 'Kazen Kat'); L.rivalStart(R, S);
  assert.equal(R.round, 2); assert.equal(R.stage, 1); assert.equal(L.targetOf(R), L.targetOf(S)); assert.equal(R.hand.length, 6); assert.equal(S.hand.length, 6);
  assert.strictEqual(S.shared, R.shared); assert.equal(S.shared.length, 2);
  assert.notStrictEqual(R.deck, S.deck);
});
t('a rival turn plays exactly one hand and can win the race', () => {
  const S = L.newGame(); L.startRound(S); const R = L.newRival('hard', 'm'); L.rivalStart(R, S);
  const t0 = L.rivalTurn(R); assert.ok(t0.played.length >= 3 && t0.played.length <= 5); assert.deepEqual(t0.played.slice(-2), S.shared); assert.equal(R.handsLeft, 3); assert.ok(R.score > 0);
  R.score = L.targetOf(R) - 1; const t1 = L.rivalTurn(R); assert.equal(t1.out, 'won');
  assert.equal(L.rivalTurn(R), null);   // done once they have sold out
});
t('the rival gets paid and shops between rounds', () => { const R = L.newRival('easy'); R.kina = 30; R.handsLeft = 2; R.round = 1; R.stage = 0; const bought = L.rivalBetween(R); assert.ok(Array.isArray(bought)); assert.ok(R.wantok.length >= 1); });
t('the Kazens get stronger market by market', () => { const m = L.RIVAL_MODES.hard; assert.ok(m.eff[1] > m.eff[0]); assert.ok(L.RIVAL_MODES.easy.eff[1] < m.eff[1]); });
t('every province Chief belongs to exactly one of the four regions', () => { const seen = new Set(); for (const r of Object.values(L.REGIONS)) for (const id of r.ids) { assert.ok(L.WANTOK[id], id); assert.ok(!seen.has(id), id); seen.add(id); } assert.equal(seen.size, 44); assert.equal(L.REGION_OF.lepei, undefined); });
t('Wantok bonus: two of a region turns it on, one does not', () => {
  const S = L.newGame(); S.wantok = ['kumul_m', 'kundu_m']; assert.deepEqual(L.wantokSets(S), {});
  S.wantok = ['kumul_m', 'kumul_f']; assert.deepEqual(L.wantokSets(S), { hailans: 2 });
  assert.equal(sc(['mumu_m', 'kopi_m'], hand([9, 0])) > sc(['mumu_m'], hand([9, 0])), true);
  assert.deepEqual(L.wantokEffect('hailans', 3), { m: 3 }); assert.deepEqual(L.wantokEffect('momase', 2), { c: 20 });
  assert.deepEqual(L.wantokEffect('ailans', 2), { x: 1.1 }); assert.deepEqual(L.wantokEffect('ailans', 3), { x: 1.25 });
});
t('Saut Chiefs pay 1 tusk each after a round', () => { const S = L.newGame(); S.kina = 0; S.handsLeft = 0; S.wantok = ['tackle_m', 'kanu_m']; assert.equal(L.roundPayout(S).shell, 2); });
t('kaikai: sago, kaukau, kulau and mumu each do their thing, once', () => {
  const S = L.newGame(); L.startRound(S); S.food = ['sago', 'kaukau', 'kulau'];
  const h = S.handsLeft, d = S.discardsLeft, before = S.hand.map(c => c.id).join();
  L.eatFood(S, 0); assert.equal(S.handsLeft, h + 1);
  L.eatFood(S, 0); assert.equal(S.discardsLeft, d + 1);
  L.eatFood(S, 0); assert.notEqual(S.hand.map(c => c.id).join(), before); assert.equal(S.hand.length, 8); assert.equal(S.food.length, 0);
  S.food = ['mumu']; L.eatFood(S, 0); assert.ok(S.feast);
  S.sel = new Set(S.hand.slice(0, 1).map(c => c.id)); const p = L.playHand(S); assert.ok(p.res.steps.some(s => s.k === 'food' && s.x === 2));
  L.commitHand(S, p.played, p.res); assert.equal(S.feast, false);
});
t('you carry at most two kaikai', () => { const S = L.newGame(); S.kina = 50; S.food = ['sago', 'mumu']; assert.equal(L.canBuy(S, { kind: 'food', id: 'kulau', cost: 3 }), false); S.food = ['sago']; assert.ok(L.buy(S, { kind: 'food', id: 'kulau', cost: 3 })); assert.deepEqual(S.food, ['sago', 'kulau']); });
t('the Stoa has at most one kaikai, often enough', () => { let n = 0; for (let i = 0; i < 200; i++) { const f = L.genShop(L.newGame()).filter(x => x.kind === 'food').length; assert.ok(f <= 1); n += f; } assert.ok(n > 60 && n < 140, String(n)); });
t('PMV events: every choice works, road effects land on the next round', () => {
  for (const ev of L.PMV_EVENTS) for (let i = 0; i < ev.choices.length; i++) {
    const S = L.newGame(); S.kina = 10; const R = L.newRival('easy'); assert.ok(L.applyChoice(S, R, ev, i), ev.id + i);
  }
  const S = L.newGame(); S.road = { hands: 1, discards: -1 }; L.startRound(S); const d = L.derived(S);
  assert.equal(S.handsLeft, d.hands + 1); assert.equal(S.discardsLeft, d.discards - 1); assert.equal(S.road, null);
  const P = L.newGame(); P.kina = 1; const rb = L.PMV_EVENTS.find(e => e.id === 'rodblok'); assert.equal(L.applyChoice(P, null, rb, 0), false); assert.equal(L.botChoose(P, rb), 1);
});
console.log('marks on cards');
const M = (rank, suit, mod) => ({ id: suit * 20 + rank, rank, suit, mod });
t('Bilas +30 chips, Paia +4 mult when the card scores', () => { assert.equal(sc([], [M(9,0,'bilas')]), (5+9+30)*1); assert.equal(sc([], [M(9,0,'paia')]), (5+9)*5); });
t('a mark on an unscored card does nothing', () => assert.equal(sc([], [M(5,0), M(5,1), M(9,2,'paia')]), 40));
t('Kina mark earns $1 when scored, paid when the hand is played; Kina Ina makes it $2', () => {
  const S = L.newGame(); L.startRound(S); S.kina = 0; S.hand[0].mod = 'kina'; S.sel = new Set([S.hand[0].id]); const p = L.playHand(S); assert.equal(p.res.earn, 1); assert.equal(S.kina, 0); L.commitHand(S, p.played, p.res); assert.equal(S.kina, 1);
  const T = S0(); T.wantok = ['kina_f']; T.hand = [M(9,0,'kina')]; assert.equal(L.computeScore(T.hand, T).earn, 2); });
t('Olkala counts as every suit: a flush with one Olkala card', () => { assert.equal(L.evaluate([M(2,1),M(5,1),M(9,1),M(11,1),M(13,0,'olkala')]).type, 'flush'); assert.equal(L.evaluate([M(2,1),M(5,1),M(9,1),M(11,1),M(13,0)]).type, 'high'); });
t('Olkala counts for suit powers too', () => assert.equal(sc(['muruk_f'], [M(9,0,'olkala')]), (5+9)*(1+5)));
t('a retriggered card also repeats its mark', () => assert.equal(sc(['kundu_f'], [M(9,0,'bilas')]), (5+9+30+9+30)*1));
t('buying a mark paints one of the offered cards, and it stays for the next rounds', () => {
  const S = L.newGame(); S.kina = 20; const it = { kind: 'mark', mod: 'paia', cost: 5, cards: L.markChoices(S) }; assert.equal(it.cards.length, 5);
  assert.equal(L.buy(S, it, 999), false); assert.ok(L.buy(S, it, it.cards[2])); assert.equal(S.mods[it.cards[2]], 'paia'); assert.equal(S.kina, 15);
  L.startRound(S); const all = [...S.deck, ...S.hand]; assert.equal(all.filter(c => c.mod).length, 1); assert.equal(all.find(c => c.mod).id, it.cards[2]);
  assert.ok(!L.markChoices(S, 52).includes(it.cards[2]));
});
t('mark bundles cost 4/7/10 or 5/8/10, charge once and persist across rounds', () => {
  for (const mod of L.MARK_IDS) for (const count of [1, 2, 3]) {
    const S = L.newGame(), cost = L.MARKS[mod].cost;
    const item = { kind: 'mark', mod, cost, cards: L.markChoices(S) }, ids = item.cards.slice(0, count);
    const total = (cost === 4 ? [4, 7, 10] : [5, 8, 10])[count - 1];
    S.kina = total;
    assert.equal(L.markPrice(item, count), total);
    assert.ok(L.canBuy(S, item, ids)); assert.ok(L.buy(S, item, ids));
    assert.equal(S.kina, 0); assert.ok(item.sold); assert.equal(Object.keys(S.mods).length, count);
    S.kina = 20; assert.ok(!L.buy(S, item, [item.cards[4]])); assert.equal(S.kina, 20);
    L.startRound(S); L.nextRound(S);
    const deck = S.hand.concat(S.deck);
    for (const id of ids) assert.equal(deck.find(c => c.id === id).mod, mod);
    assert.ok(!L.markChoices(S, 52).some(id => ids.includes(id)));
  }
});
t('reject invalid or unaffordable mark bundles without partial charges or marks', () => {
  const S = L.newGame(), item = { kind: 'mark', mod: 'paia', cost: 5, cards: [2, 3, 4, 5, 6] };
  S.mods[6] = 'kina'; S.kina = 20;
  for (const ids of [undefined, [], [2, 2], [2, 3, 4, 5], [2, 7], [2, 6]]) assert.ok(!L.buy(S, item, ids));
  assert.equal(S.kina, 20); S.kina = 9;
  assert.ok(!L.canBuy(S, item, [2, 3, 4])); assert.ok(!L.buy(S, item, [2, 3, 4]));
  assert.deepEqual(S.mods, { 6: 'kina' }); assert.equal(S.kina, 9); assert.ok(!item.sold);
  assert.ok(L.buy(S, item, [2, 3])); assert.equal(S.kina, 1);
});
t('mark offers shrink to the remaining cards and disappear when the deck is fully marked', () => {
  const S = L.newGame(); S.kina = 10;
  for (const c of L.makeDeck()) if (c.id !== 2) S.mods[c.id] = 'bilas';
  const item = { kind: 'mark', mod: 'kina', cost: 4, cards: L.markChoices(S) };
  assert.deepEqual(item.cards, [2]); assert.ok(L.buy(S, item, [2])); assert.equal(S.kina, 6);
  assert.deepEqual(L.markChoices(S), []); assert.ok(!L.genShop(S).some(it => it.kind === 'mark'));
});
t('Laki: +20 mult on a 1-in-4 roll, $10 on a 1-in-12 roll, nothing otherwise', () => {
  const rolls = v => { let i = 0; return () => v[i++ % v.length]; };
  let old = L.setLuck(rolls([0.1, 0.5])); assert.equal(sc([], [M(9,0,'laki')]), (5+9)*21);
  L.setLuck(rolls([0.9, 0.05])); const S = S0(); S.hand = [M(9,0,'laki')]; const r = L.computeScore(S.hand, S); assert.equal(r.earn, 10); assert.equal(r.total, 14);
  L.setLuck(rolls([0.9, 0.9])); assert.equal(sc([], [M(9,0,'laki')]), 14);
  L.setLuck(old);
});
t('the bot never counts on luck when it picks a hand', () => { const S = L.newGame(); L.startRound(S); S.hand.forEach(c => { c.mod = 'laki'; }); const old = L.setLuck(() => 0); const b = L.botBest(S); L.setLuck(old); assert.ok(!b.res.steps.some(s => s.lucky)); });
console.log('Kazen battle');
function duel(round = 1, stage = 0) {
  const S = L.newGame(), R = L.newRival('hard', 'm');
  S.round = round; S.stage = stage; L.startRound(S, true); L.rivalStart(R, S);
  return [S, R];
}
t('battle rejects empty, oversized, shared and stale selections without consuming a turn', () => {
  const [S] = duel(); const ids = S.hand.map(c => c.id);
  for (const selection of [[], ids.slice(0, 4), [S.shared[0].id], [ids[0], -1]]) {
    S.sel = new Set(selection); assert.strictEqual(L.playHand(S), null); assert.ok(!L.discardSel(S));
  }
  assert.deepEqual([S.handsLeft, S.discardsLeft, S.exchange, S.discard.length], [4, 5, 1, 0]);
  assert.deepEqual(S.hand.map(c => c.id), ids);
});
t('all legal sizes include both shared cards; only the scoring combination earns card points', () => {
  const [S] = duel(); S.wantok = []; S.shared = hand([9,0],[13,2]); S.hand = [M(9,1,'bilas'), C(9,2), C(13,3)];
  for (let n = 1; n <= 3; n++) {
    const cards = S.hand.slice(0,n); S.sel = new Set(cards.map(c => c.id));
    const { played, res } = L.playHand(S);
    assert.deepEqual(played, cards.concat(S.shared)); assert.equal(res.type, ['pair','three','fh'][n-1]);
    assert.equal(res.scoring.length, [2,3,5][n-1]); assert.equal(L.previewScore(cards,S).total, res.total);
    assert.ok(res.steps.some(step => step.k === 'mark' && step.id === cards[0].id));
  }
  S.twist = L.TWISTS[3]; S.shared = hand([9,1],[13,2]); S.hand[0] = C(9,0); S.sel = new Set([9]);
  const { res } = L.playHand(S);
  assert.ok(res.steps.some(s => s.id === 29 && s.debuffed)); assert.equal(res.total, L.previewScore([S.hand[0]],S).total);
});
t('discards and Kulau replace only private cards, even with a marked shared twin on top of the deck', () => {
  const [S,R] = duel(), pair = S.shared;
  const index = S.deck.findIndex(c => c.id === pair[0].id), twin = S.deck.splice(index,1)[0];
  twin.mod = 'laki'; S.deck.push(twin); S.sel = new Set(S.hand.slice(0,3).map(c => c.id));
  assert.ok(L.discardSel(S)); S.food = ['kulau']; assert.equal(L.eatFood(S,0), 'kulau');
  assert.strictEqual(S.shared, pair); assert.strictEqual(R.shared, pair); assert.equal(pair[0].mod, undefined);
  assert.ok(S.deck.includes(twin)); assert.equal(S.hand.length, 6); assert.equal(S.discard.length, 9);
  assert.deepEqual([S.discardsLeft, S.exchange, S.handsLeft, R.handsLeft], [4,1,4,4]);
  S.deck = [twin]; S.food = ['kulau']; S.sel.add(S.hand[0].id);
  assert.ok(!L.discardSel(S)); assert.ok(!L.canEat(S,0));
});
t('both bots use the same pair, rotate once and preserve every private deck card', () => {
  const [S,R] = duel(7);
  for (let i = 1; i <= 3; i++) {
    const old = S.shared, me = L.botTurn(S), reply = L.finishExchange(S,R);
    for (const turn of [me, reply]) {
      assert.deepEqual(turn.played.slice(-2), old); assert.ok(turn.played.length >= 3 && turn.played.length <= 5);
      assert.ok(turn.swaps.every(n => n <= 3));
    }
    assert.strictEqual(S.shared, R.shared); assert.strictEqual(S.shared[0], old[1]); assert.equal(S.exchange, i+1);
    assert.ok(!old.some(c => c.id === S.shared[1].id));
    for (const p of [S,R]) {
      assert.equal(new Set([...p.hand, ...p.deck, ...p.discard].map(c => c.id)).size, 52);
      assert.equal(new Set([...p.hand, ...p.shared].map(c => c.id)).size, p.hand.length+2);
    }
  }
});
t('all eight boss budgets apply to both seats and only at the boss stage', () => {
  const budgets = [[6,4,4],[6,4,5],[6,4,4],[6,4,3],[5,4,5],[5,4,5],[6,3,5],[5,4,0]];
  for (const [i, expected] of budgets.entries()) {
    for (const stage of [0,1,2]) {
      for (const p of duel(i+1,stage)) {
        assert.deepEqual([p.hand.length,p.handsLeft,p.discardsLeft],stage === 2 ? expected : [6,4,5]);
        assert.equal(p.shared.length,2);
      }
    }
  }
});
t('Gordons blocks bonus discards and swaps without consuming food', () => {
  const S = L.newGame(); S.round = 8; S.stage = 2; S.wantok = ['wev_f']; S.road = {discards:1};
  L.startRound(S); S.food = ['kaukau','kulau'];
  assert.equal(S.discardsLeft,0); assert.equal(S.hand.length,7);
  assert.equal(L.eatFood(S,0),null); assert.equal(L.eatFood(S,1),null);
  assert.deepEqual(S.food,['kaukau','kulau']);
});
t('passives and bosses change private capacity and discards, never the shared pair', () => {
  const [S,R] = duel(5,1); S.wantok = ['trikangaru_f']; L.nextRound(S); L.rivalStart(R,S);
  assert.deepEqual([S.hand.length, R.hand.length, S.shared.length, S.discardsLeft], [7,5,2,4]);
  R.handsLeft = 0; const kept = S.shared[1]; assert.strictEqual(L.finishExchange(S,R),null); assert.strictEqual(S.shared[0],kept);
  const [Q] = duel(8,2); assert.equal(Q.discardsLeft,0);
});
t('a winning rival ends the exchange without rotating or replaying', () => {
  const [S,R] = duel(), pair = S.shared; R.score = L.targetOf(R)-1;
  assert.equal(L.finishExchange(S,R).out,'won'); assert.strictEqual(S.shared,pair); assert.equal(R.stats.handsPlayed,1);
});
console.log('score preview');
t('preview matches deterministic scoring with upgrades, marks, retriggers, held cards, regions and feast', () => {
  const S = S0(); S.wantok = ['kundu_f', 'kaukau_f', 'famili_f', 'mumu_f']; S.levels.pair = 3; S.feast = true;
  const played = [M(5,0,'bilas'), M(5,1,'paia')]; S.hand = [...played, M(2,2), M(3,3)];
  const before = JSON.stringify(S), preview = L.previewScore(played, S), actual = L.computeScore(played, S);
  assert.deepEqual([preview.type, preview.chips, preview.mult, preview.total], [actual.type, actual.chips, actual.mult, actual.total]);
  assert.equal(preview.uncertain, false); assert.equal(JSON.stringify(S), before);
});
t('preview handles boss debuffs and does not count unscored cards', () => {
  const S = S0(); S.wantok = ['kundu_f', 'muruk_f']; S.twist = L.TWISTS[3];
  const played = [M(5,1,'bilas'), M(5,2), M(14,0,'laki')]; S.hand = played;
  const preview = L.previewScore(played, S), actual = L.computeScore(played, S);
  assert.deepEqual([preview.chips, preview.mult, preview.total, preview.uncertain], [actual.chips, actual.mult, actual.total, false]);
});
t('Laki preview reports uncertainty without consuming luck or changing the next play', () => {
  const S = S0(), played = [M(9,0,'laki')]; S.wantok = ['kundu_f']; S.hand = played;
  let calls = 0; const old = L.setLuck(() => { calls++; return 0; });
  try {
    const preview = L.previewScore(played, S); assert.equal(preview.uncertain, true); assert.equal(calls, 0);
    assert.equal(preview.total, (5+9+9)*1);
    const actual = L.computeScore(played, S); assert.equal(calls, 4); assert.ok(actual.total > preview.total); assert.equal(actual.earn, 20);
    S.twist = L.TWISTS[6]; assert.equal(L.previewScore(played, S).uncertain, false); assert.equal(calls, 4);
  } finally { L.setLuck(old); }
});
t('kaikai sells back for half its price, at least $1', () => { const S = L.newGame(); S.kina = 0; S.food = ['mumu', 'kulau']; assert.deepEqual(L.sellFood(S, 0), { f: 'mumu', n: 4 }); assert.equal(S.kina, 4); assert.deepEqual(S.food, ['kulau']); assert.equal(L.sellFood(S, 5), null); for (const f of L.FOOD_IDS) assert.ok(L.foodSellPrice(f) >= 1 && L.foodSellPrice(f) < L.KAIKAI[f].cost); });
t('the Stoa offers a mark on most visits', () => { let n = 0; for (let i = 0; i < 200; i++) n += L.genShop(L.newGame()).filter(x => x.kind === 'mark').length; assert.ok(n > 90 && n < 150, String(n)); });
console.log(fails ? `\n${fails} FAILED` : '\nall passed');
process.exit(fails ? 1 : 0);
