/* Balance check: a bot plays whole runs, alone or racing the rival cousin, turn by turn.
   node sim.js [games]        T='[[300,500,700],...]' overrides the eight markets.
   SEED=6705 repeats a balance run with the same random stream.
   MARK_LIMIT=3 lets the player buy the largest affordable bundle; default 1 for comparison.
   THROUGH=16 continues campaign wins into Endless, stopping after market 16. */
if (process.env.SEED) {
  let seed = Number(process.env.SEED);
  if (!Number.isSafeInteger(seed)) throw Error('Invalid SEED');
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
}
const L = require('../src/logic.js');
if (process.env.T) {
  // Retain the old simulator's flat morning-only input for baseline comparisons.
  const rows = JSON.parse(process.env.T).map(v => Array.isArray(v) ? v : [v, Math.round(v * 1.5 / 10) * 10, v * 2]);
  if (rows.length !== L.TARGETS.length || rows.some(row => row.length !== 3 || !row.every(n => Number.isFinite(n) && n > 0))) throw Error('Invalid targets');
  L.TARGETS.splice(0, rows.length, ...rows);
}
if (process.env.EFF) { const [e, h] = JSON.parse(process.env.EFF); L.RIVAL_MODES.easy.eff = e; L.RIVAL_MODES.hard.eff = h; }   // e.g. EFF='[[0.2,0.5],[0.35,0.75]]'

// one round; the player bot moves first each turn, then the rival (if any)
function playRound(S, R, care) {
  L.startRound(S, !!R);
  if (R) L.rivalStart(R, S);
  for (;;) {
    const me = L.botTurn(S, care);
    if (me.out === 'won') return 'won';
    if (me.out === 'lost') return 'lost';
    if (R && L.finishExchange(S, R)?.out === 'won') return 'rival';
  }
}

const through = Number(process.env.THROUGH || L.TARGETS.length);
if (!Number.isSafeInteger(through) || through < L.TARGETS.length) throw Error('Invalid THROUGH market');
function runGame(care, shop, mode) {
  const S = L.newGame(), R = mode ? L.newRival(mode) : null;
  for (S.round = 1; S.round <= through; S.round++) for (S.stage = 0; S.stage <= L.BOSS_STAGE; S.stage++) {
    const out = playRound(S, R, care);
    if (out !== 'won') return { won: false, round: S.round, stage: S.stage, how: out };
    S.kina += L.roundPayout(S).total;
    if (shop) L.botShop(S, markLimit);
    if (R) L.rivalBetween(R);
    if (S.stage === L.BOSS_STAGE && S.round < through && EVENTS) { const ev = L.pickEvent(); L.applyChoice(S, R, ev, L.botChoose(S, ev)); }   // the PMV ride
  }
  return { won: true };
}

const EVENTS = process.env.NOEVENTS ? false : true;
if (process.env.NOFOOD) for (const k of Object.keys(L.KAIKAI)) L.KAIKAI[k].cost = 999;      // nobody can afford food
if (process.env.NOWANTOK) for (const k of Object.keys(L.REGION_OF)) delete L.REGION_OF[k];  // no regions, no bonus
const markLimit = Number(process.env.MARK_LIMIT || 1);
if (!Number.isInteger(markLimit) || markLimit < 1 || markLimit > L.MARK_LIMIT) throw Error('Invalid MARK_LIMIT');
const N = +process.argv[2] || 400;
const RUNS = [
  ['alone, never discards, no shop', 0, false, null],
  ['alone, casual', 0.8, true, null],
  ['alone, careful', 1.15, true, null],
  ['race vs Easy cousin (careful)', 1.15, true, 'easy'],
  ['race vs Hard cousin (careful)', 1.15, true, 'hard'],
];
for (const [label, care, shop, mode] of RUNS.filter(r => !process.env.ONLY || r[0].includes(process.env.ONLY))) {
  const dist = {}; let wins = 0, byRival = 0; const stageLoss = [0, 0, 0];
  for (let i = 0; i < N; i++) {
    const g = runGame(care, shop, mode);
    if (g.won) { wins++; continue; }
    dist[g.round] = (dist[g.round] || 0) + 1; stageLoss[g.stage]++; if (g.how === 'rival') byRival++;
  }
  const lost = N - wins;
  const bar = Object.keys(dist).sort((a, b) => a - b).map(k => `M${k}:${Math.round(100 * dist[k] / N)}%`).join(' ');
  if (through > L.TARGETS.length) {
    let reached = wins;
    const counts = [];
    for (let r = through; r > L.TARGETS.length; r--) {
      reached += dist[r] || 0;
      if (reached) counts.unshift(`M${r}:${reached}`);
    }
    console.log(`${label}: reached in Endless (of ${N}): ${counts.join(' ') || 'none'}`);
  }
  console.log(`${label.padEnd(34)} win ${(100 * wins / N).toFixed(0).padStart(3)}%   losses -> ${bar}` +
    (lost ? `   at moning ${Math.round(100 * stageLoss[0] / lost)}% apinun ${Math.round(100 * stageLoss[1] / lost)}% boss ${Math.round(100 * stageLoss[2] / lost)}%` : '') +
    (mode && lost ? `   beaten by cousin ${Math.round(100 * byRival / lost)}%` : ''));
}
