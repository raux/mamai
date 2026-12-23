/* ------------------------------------------------------------------
   THE BOARD. A real card table: a deck on the right, a discard pile on the left,
   a play zone in the middle and your hand fanned along the bottom.
   Cards are real elements that glide between places, so you see them deal,
   sort, rise when picked, fly to the play zone and then to the discard pile.
   Picked cards fidget. Hover tilts a card. You can drag cards to re-order your hand.
------------------------------------------------------------------- */
const board = { felt: null, els: new Map(), out: new Set(), W: 0, H: 0, cw: 80, ch: 112, drag: null, dragOrder: null, ro: null, zone: null };
const clampN = (v, a, b) => Math.max(a, Math.min(b, v));

function boardMeasure() {
  const f = board.felt;
  const W = f.clientWidth || 640;
  // phones get bigger cards that overlap in the fan, and slimmer piles so the play zone stays wide
  const narrow = W < 560;
  let cw = narrow ? clampN(Math.round(W / 5.1), 54, 78) : clampN(Math.round(W / 9), 54, 90);
  if (narrow) {
    // the table gets whatever height is left between it and the Play button, and the cards shrink to fit
    const top = f.getBoundingClientRect().top + (window.scrollY || 0);
    const act = document.getElementById('actions'), actH = act ? act.offsetHeight : 64;
    const vh = (window.visualViewport && window.visualViewport.height) || window.innerHeight;
    const avail = vh - top - actH - 10;
    const maxCh = (avail - 64) / 2.44;              // felt height is 2.44 card heights plus 62px of fixed gaps
    cw = clampN(Math.min(cw, Math.floor(maxCh / 1.4)), 44, 78);
  }
  const ch = Math.round(cw * 1.4);
  const pw = narrow ? Math.round(cw * 0.66) : cw, ph = Math.round(pw * 1.4), gap = narrow ? 8 : 14;
  Object.assign(board, { W, cw, ch, pw, narrow });
  board.zoneY = 20 + ch / 2;
  board.handY = 20 + ch + (narrow ? 30 : 44) + ch * 0.34 + ch / 2;
  board.H = Math.round(board.handY + ch / 2 + ch * 0.1 + (narrow ? 12 : 18));
  board.deck = { x: W - pw / 2 - gap, y: 20 + ph / 2 };
  board.disc = { x: pw / 2 + gap, y: 20 + ph / 2 };
  board.zoneW = Math.max(120, W - 2 * (pw + gap + (narrow ? 8 : 16)));
  f.style.height = board.H + 'px';
  f.style.setProperty('--cw', cw + 'px'); f.style.setProperty('--pw', pw + 'px');
  const z = board.zone;
  z.style.left = (pw + gap + (narrow ? 8 : 16)) + 'px'; z.style.width = board.zoneW + 'px';
  z.style.top = '12px'; z.style.height = (ch + 16) + 'px';
}

function pose(el, x, y, r, s, z) {
  el._pos = { x, y };
  // piles can be slimmer than cards on phones, so centre each element on its own size
  const w = el.classList.contains('pile') ? board.pw : board.cw, h = Math.round(w * 1.4);
  el.style.transform = `translate3d(${(x - w / 2).toFixed(1)}px, ${(y - h / 2).toFixed(1)}px, 0) rotate(${r.toFixed(2)}deg) scale(${s})`;
  if (z !== undefined) el.style.zIndex = z;
}

function handSlots(n) {
  const { W, cw, ch, handY } = board, mid = (n - 1) / 2;
  const spacing = n > 1 ? Math.min(cw * 1.06, (W - cw - 28) / (n - 1)) : 0;
  const step = clampN(15 / Math.max(n, 1), 1.1, 2.6);
  return Array.from({ length: n }, (_, i) => {
    const t = mid ? (i - mid) / mid : 0;
    return { x: W / 2 + (i - mid) * spacing, y: handY + t * t * ch * 0.1, r: (i - mid) * step };
  });
}
function zoneSlots(m) {
  const { W, cw, zoneY } = board;
  const spacing = m > 1 ? Math.min(cw * 1.1, (board.zoneW - cw - 10) / (m - 1)) : 0, mid = (m - 1) / 2;
  return Array.from({ length: m }, (_, j) => ({ x: W / 2 + (j - mid) * spacing, y: zoneY, r: (j - mid) * 1.2 }));
}

function makeCardEl(c) {
  const el = document.createElement('button');
  el.type = 'button'; el.className = 'bc fd'; el.dataset.id = c.id;
  el.setAttribute('aria-label', cardName(c)); el.setAttribute('aria-pressed', 'false');
  el.innerHTML = `<div class="fid"><div class="tilt"><div class="card s${c.suit}">${cardFace(c)}</div></div></div>`;
  el._card = el.querySelector('.card'); el._tilt = el.querySelector('.tilt');
  el._tag = document.createElement('div'); el._tag.className = 'tag-pill'; el._tag.setAttribute('aria-hidden', 'true'); el.appendChild(el._tag);
  const rnd = (a, b) => a + Math.random() * (b - a);
  el.style.setProperty('--fd', rnd(0.42, 0.72).toFixed(2) + 's');
  el.style.setProperty('--fdel', (-rnd(0, 0.7)).toFixed(2) + 's');
  el.style.setProperty('--sd', rnd(5, 8).toFixed(1) + 's');
  el.style.setProperty('--sdel', (-rnd(0, 6)).toFixed(1) + 's');
  return el;
}

/* make the board match the game: deal new cards, send gone cards to the discard pile, lay everyone out */
function syncBoard() {
  if (!board.felt || !document.body.contains(board.felt) || !S) return;
  boardMeasure();
  const handIds = new Set(S.hand.map(c => c.id));
  for (const [id, el] of [...board.els]) if (!handIds.has(id)) exitCard(id, el);
  let k = 0;
  for (const c of S.hand) {
    if (board.els.has(c.id)) continue;
    const el = makeCardEl(c);
    board.els.set(c.id, el);
    el.style.transition = 'none';
    pose(el, board.deck.x, board.deck.y, 9, 0.92, 90 + k);
    board.cards.appendChild(el);
    void el.offsetWidth;
    el.style.transition = '';
    if (REDUCED) el.classList.remove('fd');
    else {
      const delay = Math.min(k * 60, 600);
      el.style.transitionDelay = delay + 'ms';
      setTimeout(() => { el.classList.add('flipping'); setTimeout(() => el.classList.remove('fd'), 150); setTimeout(() => el.classList.remove('flipping'), 360); }, delay + 170);
      setTimeout(() => { el.style.transitionDelay = ''; }, delay + 520);
    }
    k++;
  }
  layoutBoard();
}

function exitCard(id, el) {
  board.els.delete(id); board.out.add(el);
  el.classList.add('exiting'); el.classList.remove('sel', 'hit', 'dragging', 'in-zone');
  el.style.transition = ''; el.style.transitionDelay = '';
  if (REDUCED) { el.remove(); board.out.delete(el); return; }
  pose(el, board.disc.x, board.disc.y, (Math.random() * 34 - 17), 0.82, 5);
  el.style.opacity = '0';
  setTimeout(() => { el.remove(); board.out.delete(el); }, 850);
}

function layoutBoard() {
  if (!board.felt || !S) return;
  const a = ui.anim, tw = S.twist;
  const stepNow = a && a.res.steps[a.i];
  const onCard = st => (st.k === 'card' || st.k === 'mark' || st.k === 'again' ? st.id : st.cardId);   // which card a scoring step belongs to
  const lit = stepNow ? onCard(stepNow) : null;
  const playedIds = a ? new Set(a.played.map(c => c.id)) : new Set();
  const scoringIds = a ? new Set(a.res.scoring.map(c => c.id)) : null;
  const order = (board.dragOrder || S.hand.map(c => c.id)).filter(id => !playedIds.has(id));
  const slots = handSlots(order.length);
  order.forEach((id, i) => {
    const el = board.els.get(id); if (!el) return;
    const sel = S.sel.has(id), s = slots[i];
    el.classList.toggle('sel', sel); el.classList.remove('in-zone', 'dim'); el.classList.toggle('hit', lit === id);   // a card held in hand lights up when a Bubu uses it
    el.setAttribute('aria-pressed', String(sel));
    if (board.drag && board.drag.moved && board.drag.id === id) return;
    pose(el, s.x, s.y - (sel ? board.ch * 0.34 : 0), sel ? s.r * 0.4 : s.r, sel ? 1.05 : 1, 20 + i + (sel ? 40 : 0));
  });
  if (a) {
    const zs = zoneSlots(a.played.length);
    a.played.forEach((c, j) => {
      const el = board.els.get(c.id); if (!el) return;
      el.classList.remove('sel'); el.classList.add('in-zone');
      el.classList.toggle('hit', lit === c.id);
      el.classList.toggle('dim', !scoringIds.has(c.id));
      pose(el, zs[j].x, zs[j].y, zs[j].r, lit === c.id ? 1.14 : 1.04, 80 + j);
    });
  }
  // what each played card has added so far, shown as a tag above it
  const adds = new Map();
  if (a) for (let k = 0; k <= Math.min(a.i, a.res.steps.length - 1); k++) {
    const st = a.res.steps[k], id = onCard(st);
    if (id == null || st.debuffed) continue;
    const t = adds.get(id) || { c: 0, m: 0, x: 1 };
    t.c += st.c || 0; t.m += st.m || 0; if (st.x) t.x *= st.x; adds.set(id, t);
  }
  for (const [id, el] of board.els) {
    const t = adds.get(id);
    const html = t ? `${t.c ? `<span class="c">+${t.c}</span>` : ''}${t.m ? `<span class="m">+${t.m}</span>` : ''}${t.x > 1 ? `<span class="m">x${t.x}</span>` : ''}` : '';
    if (el._tag && el._tag.innerHTML !== html) { el._tag.innerHTML = html; el._tag.classList.toggle('on', !!html); if (html) { el._tag.classList.remove('bump'); void el._tag.offsetWidth; el._tag.classList.add('bump'); } }
  }
  layoutTally();
  turnBanner();
  for (const c of S.hand) {
    const el = board.els.get(c.id); if (!el) continue;
    const off = isDebuffed(S, c); el._card.classList.toggle('soaked', off); if (off) el._card.dataset.why = (tw && tw.why) || 'no score';
  }
  // piles and play-zone label
  // the piles double as buttons: the red one discards (its number is discards left), the draw pile sorts
  const pile = (id, n, label, extra) => { const p = $(id); if (!p) return; p.classList.toggle('empty', n < 1); p.title = label; p.setAttribute('aria-label', label); p.innerHTML = `<i></i><i></i><i></i>${extra || ''}`; return p; };
  const busy = ui.busy || !!a, nSel = S.sel.size;
  pile('#deckpile', S.deck.length, t('deckPile', { n: S.deck.length, by: S.sort === 'suit' ? t('byRank') : t('bySuit') }),
    `<b>${S.deck.length}</b><em class="sorti" aria-hidden="true">${S.sort === 'suit' ? SUIT_ICON(0) + SUIT_ICON(2) : IC('rank')}</em>`);
  const xpile = pile('#discpile', S.discard.length + 1, t('discPile', { n: S.discardsLeft }), `${IC('disc', 'dxi')}<b>${S.discardsLeft}</b>`);
  if (xpile) { xpile.classList.toggle('ready', !busy && nSel > 0 && S.discardsLeft > 0); xpile.classList.toggle('none', S.discardsLeft < 1); xpile.classList.toggle('empty', S.discard.length < 1); }
  const zg = $('#zgo'); if (zg) zg.innerHTML = S.feast ? FOOD_ICON('mumu') : IC('play');
  if (board.zone) {
    board.zone.classList.toggle('ready', !busy && nSel > 0 && S.handsLeft > 0);
    board.zone.classList.toggle('feast', !!S.feast);
    board.zone.setAttribute('aria-label', S.feast ? t('playFeast') : t('playPicked'));
  }
  const dp = $('#deckpile'), xp = $('#discpile');
  if (dp) pose(dp, board.deck.x, board.deck.y, 0, 1);
  if (xp) pose(xp, board.disc.x, board.disc.y, 0, 1);
  const zl = $('#zlabel');
  if (zl) {
    const sel = S.hand.filter(c => S.sel.has(c.id));
    zl.removeAttribute('title');
    if (a) zl.textContent = t('handLevelDot', { hand: HANDS[a.res.type].name, n: a.res.level });
    else if (sel.length) {
      const pv = previewScore(sel, S), mult = Number.isInteger(pv.mult) ? pv.mult : pv.mult.toFixed(1);
      zl.innerHTML = `${HANDS[pv.type].name} <span class="zc">${pv.chips}</span><span class="zx">x</span><span class="zm">${mult}</span>${pv.uncertain ? ` <small>${esc(t('previewLuckShort'))}</small>` : ''}`;
      if (pv.uncertain) zl.title = t('previewLuck');
    }
    else zl.textContent = '';
    board.zone.classList.toggle('live', !!a);
  }
}

function boardNope(id) {
  const el = board.els.get(id); if (!el) return;
  el.classList.remove('nope'); void el.offsetWidth; el.classList.add('nope');
  setTimeout(() => el.classList.remove('nope'), 420);
}

/* ---- the rival's turn: their cards slide in from their side, face up, then leave ---- */
function showRivalPlay(t, R) {
  return new Promise(done => {
    if (!board.felt || !document.body.contains(board.felt)) return done();
    const zs = zoneSlots(t.played.length), offX = board.W + board.cw, els = [];
    t.played.forEach((c, j) => {
      const el = makeCardEl(c);
      el.classList.add('rival'); el.dataset.id = 'r' + c.id; el.tabIndex = -1; el.setAttribute('aria-hidden', 'true');
      el.style.transition = 'none'; pose(el, offX, board.zoneY - board.ch * 0.3, 24, 0.9, 200 + j);
      board.cards.appendChild(el); void el.offsetWidth; el.style.transition = '';
      els.push(el);
      setTimeout(() => { pose(el, zs[j].x, zs[j].y, zs[j].r, 1.04, 200 + j); }, REDUCED ? 0 : 60 + j * 90);
      setTimeout(() => el.classList.remove('fd'), REDUCED ? 0 : 260 + j * 90);
    });
    const rt = $('#rtally');
    if (rt) {
      rt.innerHTML = `<span class="rf">${chiefArt('rival', R.g, '')}</span><span>${tr('rivalPlayed', { name: esc(R.name), hand: HANDS[t.res.type].name })}</span><span class="rs">+${t.res.total}</span>`;
      rt.style.top = (board.zoneY + board.ch / 2 + 22) + 'px';
      setTimeout(() => rt.classList.add('on'), REDUCED ? 0 : 420);
    }
    setTimeout(() => {
      if (rt) rt.classList.remove('on');
      els.forEach((el, j) => { el.classList.add('exiting'); pose(el, offX, board.zoneY - board.ch * 0.4, -18, 0.85, 200 + j); });
      setTimeout(() => { els.forEach(el => el.remove()); done(); }, REDUCED ? 0 : 520);
    }, REDUCED ? 500 : 1900);
  });
}
function turnBanner() {
  const tb = $('#turnb'); if (!tb) return;
  if (!R || ui.screen !== 'play') { tb.className = 'turnb'; return; }
  tb.style.top = (12 + board.ch + 16) + 'px';      // sits on the bottom edge of the play zone
  tb.className = 'turnb on ' + (ui.turn === 'rival' ? 'them' : 'you');
  tb.innerHTML = ui.turn === 'rival' ? `${chiefArt('rival', R.g, 'tf')}${esc(t('theirTurn', { name: R.name }))}` : t('yourTurn');
}

/* ---- the scoreboard: hand, Chips x Mult, running total and what just happened ---- */
function layoutTally() {
  const tl = $('#tally'); if (!tl) return;
  const a = ui.anim;
  if (!a) { tl.classList.remove('on'); return; }
  const last = a.i >= a.res.steps.length, st = a.res.steps[Math.max(0, a.i)] || a.res.steps[0];
  const chips = last ? a.res.chips : st.chips, mult = last ? a.res.mult : st.mult;
  const fm = v => Number.isInteger(v) ? v : v.toFixed(1);
  const total = Math.floor(chips * mult);
  const note = a.i < 0 ? 'Counting...' : last ? `Scored ${a.res.total}` : stepText(st, a.res, a.played);
  const set = (sel, v) => { const e = tl.querySelector(sel); if (e && e.textContent !== String(v)) { e.textContent = v; e.classList.remove('bump'); void e.offsetWidth; e.classList.add('bump'); } };
  if (!tl.firstChild) tl.innerHTML = `<div class="t-hand"></div><div class="t-sum"><span class="c"></span><span class="x">x</span><span class="m"></span><span class="eq">=</span><span class="t"></span></div><div class="t-step"></div>`;
  tl.querySelector('.t-hand').innerHTML = `${HANDS[a.res.type].name} <small>${t('level', { n: a.res.level })}</small>`;
  set('.t-sum .c', chips); set('.t-sum .m', fm(mult)); set('.t-sum .t', total);
  tl.querySelector('.t-step').textContent = note;
  tl.classList.toggle('done', last);
  tl.style.top = (board.zoneY + board.ch / 2 + 22) + 'px';
  tl.classList.add('on');
}

/* ---- floating numbers and speech bubbles ---- */
function floatAt(target, text, cls, delay = 0) {
  if (!target || REDUCED) return;
  const r = target.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'float ' + cls; f.textContent = text;
  f.style.left = (r.left + r.width / 2) + 'px'; f.style.top = (r.top + r.height * 0.25) + 'px';
  f.style.animationDelay = delay + 'ms';
  $('#fx').appendChild(f);
  setTimeout(() => f.remove(), 1300 + delay);
}
function bubbleAt(target, text) {
  if (!target || REDUCED || !text) return;
  const r = target.getBoundingClientRect();
  const b = document.createElement('div');
  document.querySelectorAll('#fx .bubble').forEach(x => x.remove());   // one voice at a time
  b.className = 'bubble'; b.textContent = '“' + text + '”';
  b.style.left = clampN(r.left + r.width / 2, 110, innerWidth - 110) + 'px'; b.style.top = (r.bottom + 6) + 'px';
  $('#fx').appendChild(b);
  setTimeout(() => b.remove(), 1500);
}
// the numbers now live on the scoreboard and the card tags; Chiefs just speak up
function fxStep(st, res) {
  if (st.k === 'again') return bubbleAt(document.querySelector(`.wt[data-id="${st.by}"]`), shoutOf({ id: st.by, chips: st.chips }, res));
  if (st.k !== 'wantok') return;
  bubbleAt(document.querySelector(`.wt[data-id="${st.id}"]`), shoutOf(st, res));
}
function fxTotal(res) {
  const z = board.zone; if (!z || REDUCED) return;
  board.felt.classList.remove('shake'); void board.felt.offsetWidth; board.felt.classList.add('shake');
  setTimeout(() => board.felt && board.felt.classList.remove('shake'), 450);
}

/* ---- pointer: tap to pick, drag to re-order, hover to tilt ---- */
function boardIds() {
  const playedIds = ui.anim ? new Set(ui.anim.played.map(c => c.id)) : new Set();
  return S.hand.map(c => c.id).filter(id => !playedIds.has(id));
}
/* ---- touch: fingers are big and wobbly, so touch works differently from the mouse ----
   - every card owns an equal lane across the whole hand area, so a touch picks the nearest card
   - a tap stays a tap even if the finger wobbles a little
   - swiping along the hand picks (or un-picks) every card the finger passes, up to five
   - press and hold a card, then drag, to move it
   The card under the finger lifts, and Android phones give a tiny buzz on each pick. */
const buzz = ms => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) {} };
function laneAt(clientX, clientY) {
  if (!board.felt || ui.busy || !S) return null;
  const r = board.felt.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
  const handTop = board.zoneY + board.ch / 2 + 6;
  if (y < handTop || y > r.height || x < 0 || x > r.width) return null;
  const ids = boardIds(), slots = handSlots(ids.length);
  let best = -1, bd = 1e9;
  slots.forEach((s, i) => { const dx = Math.abs(s.x - x); if (dx < bd) { bd = dx; best = i; } });
  return best < 0 ? null : ids[best];
}
function peek(id) {
  for (const [k, el] of board.els) el.classList.toggle('peek', k === id);
}
function setSel(id, on) {
  if (on === S.sel.has(id)) return false;
  if (on && S.sel.size >= 5) { if (!board.touch || !board.touch.warned) { boardNope(id); say(t('fiveMax')); if (board.touch) board.touch.warned = true; } return false; }
  if (on) S.sel.add(id); else S.sel.delete(id);
  const el = board.els.get(id);
  if (el) { el._card.classList.remove('popin'); void el._card.offsetWidth; el._card.classList.add('popin'); }
  buzz(on ? 8 : 4);
  return true;
}
function onTouchDown(e) {
  const id = laneAt(e.clientX, e.clientY);
  if (id == null) return;
  e.preventDefault();
  const t = board.touch = { id, sx: e.clientX, sy: e.clientY, mode: null, painted: new Set([id]), add: !S.sel.has(id), pid: e.pointerId };
  peek(id);
  t.hold = setTimeout(() => {                         // held still: pick the card up to move it
    if (board.touch !== t || t.mode) return;
    const el = board.els.get(id); if (!el) return;
    t.mode = 'move'; peek(null); buzz(18);
    const r = board.felt.getBoundingClientRect(), p = el._pos || { x: 0, y: 0 };
    board.drag = { id, el, sx: t.sx, sy: t.sy, moved: false, gx: t.sx - r.left - p.x, gy: t.sy - r.top - p.y, lx: t.sx, rot: 0 };
    onBoardMove({ clientX: t.sx + 8, clientY: t.sy });   // lift it straight away
  }, 360);
  document.addEventListener('pointermove', onTouchMove, { passive: false });
  document.addEventListener('pointerup', onTouchUp);
  document.addEventListener('pointercancel', onTouchUp);
}
function onTouchMove(e) {
  const t = board.touch; if (!t || e.pointerId !== t.pid) return;
  if (t.mode === 'move') { onBoardMove(e); return; }
  if (!t.mode) {
    const dx = e.clientX - t.sx, dy = e.clientY - t.sy;
    if (Math.hypot(dx, dy) < 14) return;                               // still a tap
    clearTimeout(t.hold);
    if (Math.abs(dy) > Math.abs(dx) * 1.2) {                          // a flick: up picks the card, down drops it
      t.mode = dy < 0 ? 'up' : 'down'; t.add = dy < 0;
      if (setSel(t.id, t.add)) render();
    } else { t.mode = 'paint'; setSel(t.id, t.add); }
  }
  if (t.mode === 'up') aimAt(t, e.clientX, e.clientY);
  else if (t.mode === 'paint') setAim(t, S.sel.size > 0 ? dropTarget(e.clientX, e.clientY, true) : null);   // a sweep that ends on the pile or the middle counts too
  const id = laneAt(e.clientX, e.clientY);
  peek(id);
  if (id != null && !t.painted.has(id)) { t.painted.add(id); if (setSel(id, t.add)) render(); }
}
/* Swiping up: the picked cards follow the finger, and once it is well inside the play zone, letting go plays them */
/* where a finger or a dragged card is pointing: the red pile (discard), the middle (play) or nowhere */
function dropTarget(clientX, clientY, strict) {
  const r = board.felt.getBoundingClientRect(), x = clientX - r.left, y = clientY - r.top;
  const d = board.disc, w = board.pw / 2 + 22, h = board.pw * 0.7 + 22;
  if (S.discardsLeft > 0 && Math.abs(x - d.x) < w && Math.abs(y - d.y) < h) return 'discard';
  if (y < board.zoneY + board.ch * (strict ? 0.25 : 0.5)) return 'play';
  return null;
}
function setAim(t, target) {
  if (target === t.aim) return;
  t.aim = target;
  board.zone.classList.toggle('aim', target === 'play');
  const xp = $('#discpile'); if (xp) xp.classList.toggle('aim', target === 'discard');
  if (target) buzz(14);
}
function aimAt(t, clientX, clientY) {
  const room = board.handY - board.zoneY;
  const pull = clampN(t.sy - clientY - 14, 0, room);
  board.felt.classList.toggle('pulling', pull > 0);
  board.felt.style.setProperty('--pull', Math.round(pull * 0.85) + 'px');
  setAim(t, S.sel.size > 0 ? dropTarget(clientX, clientY, true) : null);
}
function endAim() {
  if (!board.felt) return;
  board.felt.classList.remove('pulling'); board.felt.style.removeProperty('--pull');
  if (board.zone) board.zone.classList.remove('aim');
  const xp = $('#discpile'); if (xp) xp.classList.remove('aim');
}
function onTouchUp(e) {
  const t = board.touch; if (!t || (e && e.pointerId !== t.pid)) return;
  clearTimeout(t.hold);
  endAim();
  document.removeEventListener('pointermove', onTouchMove);
  document.removeEventListener('pointerup', onTouchUp);
  document.removeEventListener('pointercancel', onTouchUp);
  peek(null);
  if (t.mode === 'move') { board.touch = null; onBoardUp(); return; }
  if (!t.mode && e && e.type === 'pointerup') setSel(t.id, !S.sel.has(t.id));
  board.touch = null;
  if ((t.mode === 'up' || t.mode === 'paint') && t.aim && e && e.type === 'pointerup' && S.sel.size) { if (t.aim === 'discard') doDiscard(); else doPlay(); return; }
  render();
  // the first time someone plays by touch, show the gestures once
  try { if (!localStorage.getItem('mamai-touchtip2')) { localStorage.setItem('mamai-touchtip2', '1'); say(tr('tipTouch')); } } catch (err) {}
}

function onBoardDown(e) {
  if (e.button > 0) return;
  if (e.pointerType === 'touch' || e.pointerType === 'pen') return onTouchDown(e);
  const el = e.target.closest('.bc');
  if (!el || ui.busy || el.classList.contains('exiting') || el.classList.contains('rival')) return;
  const id = +el.dataset.id, r = board.felt.getBoundingClientRect();
  const p = el._pos || { x: 0, y: 0 };
  board.drag = { id, el, sx: e.clientX, sy: e.clientY, moved: false, gx: e.clientX - r.left - p.x, gy: e.clientY - r.top - p.y, lx: e.clientX, rot: 0 };
  document.addEventListener('pointermove', onBoardMove);
  document.addEventListener('pointerup', onBoardUp);
  document.addEventListener('pointercancel', onBoardUp);
}
function onBoardMove(e) {
  const d = board.drag; if (!d) return;
  if (!d.moved) {
    if (Math.hypot(e.clientX - d.sx, e.clientY - d.sy) < 7) return;
    d.moved = true;
    d.el.classList.add('dragging');
    d.el.style.transition = 'none';
    d.el._tilt.style.setProperty('--rx', '0deg'); d.el._tilt.style.setProperty('--ry', '0deg'); d.el._tilt.style.setProperty('--sh', '0');
    board.dragOrder = boardIds();
  }
  const r = board.felt.getBoundingClientRect();
  const cx = e.clientX - r.left - d.gx, cy = e.clientY - r.top - d.gy;
  d.rot = d.rot * 0.7 + clampN((e.clientX - d.lx) * 1.2, -16, 16) * 0.3; d.lx = e.clientX;
  pose(d.el, cx, cy, d.rot, 1.1, 300);
  d.ly = e.clientY; d.lxx = e.clientX;
  const tgt = (S.sel.size || 1) <= 5 ? dropTarget(e.clientX, e.clientY, false) : null;
  if (tgt !== d.aim) { d.aim = tgt; board.zone.classList.toggle('aim', tgt === 'play'); const xp = $('#discpile'); if (xp) xp.classList.toggle('aim', tgt === 'discard'); }
  const ids = boardIds(), slots = handSlots(ids.length);
  let best = 0, bd = 1e9;
  slots.forEach((s, i) => { const dx = Math.abs(s.x - cx); if (dx < bd) { bd = dx; best = i; } });
  const order = ids.filter(i => i !== d.id); order.splice(best, 0, d.id);
  if (order.join() !== board.dragOrder.join()) { board.dragOrder = order; layoutBoard(); }
}
function onBoardUp() {
  document.removeEventListener('pointermove', onBoardMove);
  document.removeEventListener('pointerup', onBoardUp);
  document.removeEventListener('pointercancel', onBoardUp);
  const d = board.drag; board.drag = null;
  if (!d) return;
  if (!d.moved) { toggleSel(d.id); return; }
  d.el.classList.remove('dragging'); d.el.style.transition = '';
  endAim();
  if (d.aim) {
    // dropped on the middle or the red pile: the dragged card joins the picked ones, then play or discard them
    if (!S.sel.has(d.id) && S.sel.size < 5) S.sel.add(d.id);
    board.dragOrder = null;
    if (d.aim === 'discard') doDiscard(); else tablePlay();
    if (!ui.busy) render();
    return;
  }
  const map = new Map(S.hand.map(c => [c.id, c]));
  const order = board.dragOrder || [];
  S.hand = order.map(id => map.get(id)).concat(S.hand.filter(c => !order.includes(c.id)));
  S.sort = 'manual'; board.dragOrder = null;
  render();
}
function onBoardHover(e) {
  if (e.pointerType && e.pointerType !== 'mouse') return;
  if (board.drag) return;
  const el = e.target.closest && e.target.closest('.bc');
  if (!el || el.classList.contains('exiting')) return;
  const r = el.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
  const t = el._tilt;
  t.style.setProperty('--ry', ((px - 0.5) * 26).toFixed(1) + 'deg');
  t.style.setProperty('--rx', (-(py - 0.5) * 26).toFixed(1) + 'deg');
  t.style.setProperty('--gx', (px * 100).toFixed(0) + '%'); t.style.setProperty('--gy', (py * 100).toFixed(0) + '%');
  t.style.setProperty('--sh', '1');
}
function onBoardLeave(e) {
  const el = e.target;
  if (!el || !el.classList || !el.classList.contains('bc')) return;
  const t = el._tilt; if (!t) return;
  t.style.setProperty('--rx', '0deg'); t.style.setProperty('--ry', '0deg'); t.style.setProperty('--sh', '0');
}
function onBoardClick(e) {
  if (e.detail !== 0) return;               // a real mouse or touch click was already handled on pointer up
  const el = e.target.closest('.bc'); if (el && !el.classList.contains('rival')) toggleSel(+el.dataset.id);
}
function onBoardKey(e) {
  if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
  const el = e.target.closest && e.target.closest('.bc'); if (!el) return;
  const ids = boardIds(), i = ids.indexOf(+el.dataset.id), j = clampN(i + (e.key === 'ArrowRight' ? 1 : -1), 0, ids.length - 1);
  const nx = board.els.get(ids[j]); if (nx) { nx.focus(); e.preventDefault(); }
}

function toggleSel(id) {
  if (board.touch) return;
  if (ui.busy || !S) return;
  if (S.sel.has(id)) S.sel.delete(id);
  else if (S.sel.size < 5) S.sel.add(id);
  else { boardNope(id); say(t('fiveMax')); return; }
  const el = board.els.get(id);
  if (el) { el._card.classList.remove('popin'); void el._card.offsetWidth; el._card.classList.add('popin'); }
  render();
}

function boardInit() {
  board.felt = $('#felt'); board.cards = $('#cards'); board.zone = $('#zone');
  board.els = new Map(); board.out = new Set(); board.drag = null; board.dragOrder = null;
  if (board.ro) board.ro.disconnect();
  const f = board.felt;
  f.addEventListener('pointerdown', onBoardDown);
  f.addEventListener('pointermove', onBoardHover);
  f.addEventListener('pointerleave', onBoardLeave, true);
  f.addEventListener('click', onBoardClick);
  f.addEventListener('keydown', onBoardKey);
  f.classList.toggle('rm', !!REDUCED);
  if (window.ResizeObserver) {
    board.ro = new ResizeObserver(() => { if (board.felt === f && S && ui.screen === 'play') { boardMeasure(); layoutBoard(); } });
    board.ro.observe(f);
  }
}
