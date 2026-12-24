/* Two-seat table. logic.js owns the deals, score, bot decisions and rotation.
   The animation replays a resolved exchange; skipping never rolls or commits twice. */
const battle = (() => {
  const num = n => n.toLocaleString('en-US', { maximumFractionDigits: 2 });
  const lock = '<svg aria-hidden="true" viewBox="0 0 20 20"><path d="M5 8V6a5 5 0 0 1 10 0v2h-2V6a3 3 0 0 0-6 0v2Z" fill="currentColor"/><rect x="3" y="8" width="14" height="10" rx="2" fill="currentColor"/><circle cx="10" cy="13" r="1.7" fill="#ffcf57"/></svg>';
  let running, detail;

  function face(c, kind = '', angle = 0) {
    const fixed = kind === 'shared', privateCard = kind === 'private';
    const picked = privateCard && S.sel.has(c.id), blocked = kind && isDebuffed(S, c);
    const attrs = privateCard ? `data-act="duelCard" data-id="${c.id}" aria-pressed="${picked}"` : 'disabled';
    const label = cardName(c) + (fixed ? ` · ${t('duelShared')}` : '') + (blocked ? ` · ${S.twist.why}` : '');
    return `<button class="card s${c.suit}${fixed ? ' fixed' : ''}${blocked ? ' soaked' : ''}" style="--a:${angle}deg" ${attrs} aria-label="${esc(label)}" data-why="${blocked ? esc(S.twist.why) : ''}">${cardFace(c)}${fixed || picked ? `<span class="check">${fixed ? lock : IC('tick')}</span>` : ''}</button>`;
  }
  const back = i => `<span aria-hidden="true" class="back" style="--a:${i * -3}deg"></span>`;
  function lineup(who, scoring) {
    const theirs = who === R;
    return Array.from({ length: who.slots }, (_, i) => {
      const id = who.wantok[i], w = WANTOK[id];
      if (!w) return `<span class="vacant" aria-hidden="true">${IC('guides')}</span>`;
      const lit = scoring?.steps.some(step => step.id === id || step.by === id);
      const label = esc(`${bubuName(who, id)}: ${w.text}`);
      return `<button class="bubu${lit ? ' lit' : ''}" data-act="duelInfo" data-id="${id}" data-side="${theirs ? 'away' : 'home'}" style="--tint:${w.tint}" aria-label="${label}" title="${label}">${chiefArt(w.art, genderOf(who, id), 'art')}<span>${esc(w.name)}</span></button>`;
    }).join('');
  }
  function team(who, scoring) {
    const theirs = who === R, name = theirs ? R.name : t('duelYou'), target = targetOf(who);
    const group = theirs ? t('rivalBubus', { name }) : t('guidesTitle');
    return `<div class="seat">${chiefArt(theirs ? 'rival' : 'singsing', theirs ? R.g : 'f', 'avatar')}
      <div class="ledger"><div class="totals">${esc(name)}<b>${num(who.score)}</b></div>
      <div class="track" role="meter" aria-label="${esc(name)}" aria-valuenow="${Math.min(who.score, target)}" aria-valuemin="0" aria-valuemax="${target}"><i style="width:${Math.min(100, who.score * 100 / target)}%"></i></div>
      <div class="counts"><span>${IC('hand')} ${who.handsLeft} ${t('duelHands')}</span><span>${IC('disc')} ${who.discardsLeft} ${t('duelDrops')}</span></div></div></div>
      <div class="crew" role="group" aria-label="${esc(group)}" style="--slots:${who.slots}">${lineup(who, scoring)}</div>`;
  }
  function piles(who, count = who.discard.length, deck = who.deck.length, top = who.discard.at(-1)) {
    const prefix = who === R ? '#away' : '#home';
    $(prefix + 'Bin').innerHTML = `<div class="stack">${top ? face(top) : IC('disc')}<b>${count}</b></div><small>${t('duelDrop')}</small>`;
    $(prefix + 'Draw').innerHTML = `<div class="stack"><b>${deck}</b></div><small>${t('duelDeck')}</small>`;
  }
  function turn(theirs, exchange, gap) {
    const lead = t(gap > 0 ? 'gapAhead' : gap < 0 ? 'gapBehind' : 'gapLevel', { name: R.name });
    return `<small>${t('duelTurn', { n: exchange })}</small><strong>${esc(theirs ? t('theirTurn', { name: R.name }) : t('yourTurn'))}</strong>
      <span>${esc(lead)} ${gap ? `<b>${num(Math.abs(gap))}</b>` : ''}</span>`;
  }
  function numbers(title, result, stage = result) {
    if (!stage) return `<small>${title}</small><strong>${t('duelPick')}</strong>`;
    const total = stage.total ?? Math.floor(stage.chips * stage.mult);
    return `<small>${title}</small><strong>${esc(HANDS[result.type].name)}</strong>
      <div class="math"><span>${num(stage.chips)}</span>×<span>${num(stage.mult)}</span></div>
      <div class="amount">+${num(total)}</div>${result.uncertain ? `<small>${t('previewLuckShort')}</small>` : ''}`;
  }
  function move(act, key, icon, disabled = false, main = false) {
    return `<button class="move${main ? ' main' : ''}" data-act="${act}" ${disabled ? 'disabled' : ''}>${icon || ''} ${t(key)}</button>`;
  }
  function draw() {
    ui.boardBuilt = false;
    const picked = privateSelection(S), preview = picked && previewScore(picked, S);
    const market = marketAt(S.round), boss = market.boss, n = S.hand.length;
    const label = `${S.round > MAX_ROUND ? '∞ ' : ''}${S.round} · ${market.short} · ${LEVELS[S.stage].name}`;
    const commons = S.shared.map((c, i) => `<div class="common">${face(c, 'shared')}<small>${IC(i ? 'tick' : 'clock')} ${t(i ? 'duelStays' : 'duelLeaves')}</small></div>`).join('');
    $('#app').innerHTML = headerHTML() + `<section class="duel" aria-label="${esc(t('table'))}">
      <div class="match"><button data-act="duelInfo" aria-label="${esc(roundLabel())}">${chiefArt(boss.id, boss.g, 'boss-icon')}${esc(label)} ${S.twist ? ruleIcon(boss) : ''}</button>
      <strong title="${t('salesTarget')}"><span class="target-label">${t('duelTarget')} </span>${IC('target')} ${num(targetOf(S))}</strong>${S.food.length ? pocketHTML() : ''}</div>
      <div class="arena">
        <section class="bench" id="away">${team(R)}</section>
        <section class="green">
          <div class="holds" id="opponent" style="--count:${R.hand.length}">${R.hand.map((_, i) => back(i - (R.hand.length - 1) / 2)).join('')}</div>
          <div class="leadbox" aria-live="polite">${turn(false, S.exchange, S.score - R.score)}</div>
          <div class="middle"><small>${t('duelShared')}</small><div class="pair">${commons}</div></div>
          <div class="estimate" aria-live="polite">${numbers(`${t('duelPrivate')} · ${S.sel.size}/3`, preview)}</div>
          <div class="holds private" style="--count:${n};--overlap:${n > 6 ? -(17 * (n - 6)) / (2 * n) : 0}%">${S.hand.map((c, i) => face(c, 'private', (i - (n - 1) / 2) * 1.6)).join('')}</div>
          <div class="pack top bin" id="awayBin"></div><div class="pack top draw" id="awayDraw"></div>
          <div class="pack bin" id="homeBin"></div><div class="pack draw" id="homeDraw"></div>
        </section>
        <section class="bench active" id="home">${team(S, preview)}</section>
      </div>
      <div class="duel-actions">${move('duelClear','duelClear','',!picked)}${move('discard','duelDrop',IC('disc'),!picked || !S.discardsLeft || !canReplace(S,picked.length))}${move('play','duelPlay',S.feast ? FOOD_ICON('mumu') : IC('play'),!picked || !S.handsLeft,true)}${move('sortnext','duelSort',IC('shuffle'))}</div>
      <div class="note-line" role="status">${esc(S.twist ? `${boss.name}: ${boss.text}` : t('duelHint'))}</div>
    </section>`;
    piles(S); piles(R);
  }
  function info() {
    const { who, id } = detail, w = WANTOK[id], boss = curBoss();
    const title = w ? bubuName(who, id) : marketAt(S.round).name;
    const content = w ? `${w.specialRare ? `<span class="special-rare">${t('specialRare')}</span>` : ''}<p>${tuskify(esc(w.text))}</p>
      ${w.region ? `<p>${esc(REGIONS[w.region].name)} · ${wantokSets(who)[w.region] || 1} — ${esc(REGIONS[w.region].text)}</p>` : ''}
      ${who === S ? `<button class="btn small" data-act="sell" data-id="${id}">${t('sellFor', { tk: TK(sellPrice(id)) })}</button>` : ''}` :
      `<p>${esc(roundLabel())}</p><p>${esc(t('duelRules'))}</p><p>${esc(t('bossInfo', { later: S.twist ? '' : t('laterToday'), name: boss.name, text: boss.text }))}</p>`;
    return `<div class="veil" data-act="closeov"><div class="modal sheet" data-keep role="dialog" aria-modal="true" aria-label="${esc(title)}"><h3>${esc(title)}</h3>${content}<button class="btn go" data-act="closeov">${t('close')}</button></div></div>`;
  }
  function handle(act, el) {
    if (ui.busy) { if (act === 'duelSkip') skip(); return true; }
    if (act === 'duelInfo') {
      detail = { who: el.dataset.side === 'away' ? R : S, id: el.dataset.id };
      if (detail.id) chiefTalks(detail.who, detail.id);
      ui.overlay = 'duelInfo'; render(); $('.modal [data-act=closeov]')?.focus(); return true;
    }
    if (act === 'sell' && ui.overlay === 'duelInfo') { ui.overlay = null; return false; }
    if (ui.overlay) return false;
    if (act === 'eat' && S.food[+el.dataset.i] === 'kulau') { exchange('kulau', +el.dataset.i); return true; }
    if (act === 'duelClear') { S.sel.clear(); render(); return true; }
    if (act !== 'duelCard') return false;
    const id = +el.dataset.id;
    if (S.sel.has(id)) S.sel.delete(id);
    else if (S.sel.size < selectionLimit(S)) S.sel.add(id);
    else { $('.duel .note-line').textContent = t('duelMax'); return true; }
    render(); $(`.private [data-id="${id}"]`)?.focus({ preventScroll:true }); return true;
  }

  // Every transient node and animation is scoped to this exchange. The Skip button
  // and Escape cancel only the presentation; the engine has already resolved the move.
  function skip() {
    if (!running) return;
    running.abort();
    for (const a of running.effects) a.cancel();
  }
  function pause(ms) {
    const { signal } = running;
    signal.throwIfAborted();
    return new Promise((resolve, reject) => {
      const timer = setTimeout(() => { signal.removeEventListener('abort', cancel); resolve(); }, ms);
      function cancel() { clearTimeout(timer); reject(signal.reason); }
      signal.addEventListener('abort', cancel, { once:true });
    });
  }
  async function animate(el, frames, duration, delay = 0) {
    const run = running;
    run.signal.throwIfAborted();
    const a = el.animate(frames, { duration, delay, easing:'ease-in-out', fill:'both' });
    run.effects.add(a);
    try { await a.finished; } finally { run.effects.delete(a); a.cancel(); }
  }
  const pulse = el => animate(el, [{ scale:'1' }, { scale:'1.13' }, { scale:'1' }], 220);
  function line(message) { $('.duel .reading').innerHTML = tuskify(esc(message)); }
  async function pop(el, txt) {
    const r = el.getBoundingClientRect(), node = document.createElement('div');
    node.className = 'deal-bonus'; node.textContent = txt; document.body.append(node);
    const x = Math.max(4, Math.min(innerWidth-node.offsetWidth-4, r.left+(r.width-node.offsetWidth)/2));
    node.style.cssText = `left:${x}px;top:${r.top < 65 ? r.bottom : r.top-20}px`;
    try { await animate(node, [{ opacity:0 }, { opacity:1, offset:.2 }, { opacity:1, transform:'translateY(-9px)', offset:.8 }, { opacity:0, transform:'translateY(-18px)' }], 320); }
    finally { node.remove(); }
  }
  async function fly(from, to, card, kind, index = 0, quick = false) {
    const a = from.getBoundingClientRect(), b = to.getBoundingClientRect();
    const wrap = document.createElement('div'); wrap.innerHTML = card ? face(card) : back(0);
    const clone = wrap.firstChild, bin = kind === 'bin';
    clone.classList.add('deal-flight'); clone.setAttribute('aria-hidden','true');
    const x = a.left+a.width/2-b.left-b.width/2, y = a.top+a.height/2-b.top-b.height/2, s = a.width/b.width;
    clone.style.cssText = `left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;
    document.body.append(clone);
    const lift = bin && Math.abs(y) < 50 ? Math.min(innerHeight*.09,80) : 16;
    try {
      await animate(clone, [
        { transform:`translate(${x}px,${y}px) scale(${s}) rotate(${bin ? 14 : -8}deg)` },
        { transform:`translate(${x*.47}px,${y*.48-lift}px) scale(${(s+1)*.55})` },
        { transform:`rotate(${bin ? -5 : 0}deg)` }
      ], quick ? 155 : bin ? 360 : 290, index * (quick ? 24 : 52));
    } finally { clone.remove(); }
  }
  async function countUp(theirs, before, res) {
    const side = $(theirs ? '#away' : '#home'), label = side.querySelector('.totals b'), bar = side.querySelector('.track');
    const start = performance.now(), run = running;
    await new Promise((done, fail) => {
      function tick(time) {
        if (run.signal.aborted) return fail(run.signal.reason);
        const p = Math.min(1, Math.max(0,(time-start)/510)), value = before + Math.round(res.total*(1-(1-p)**3));
        label.textContent = num(value); bar.firstElementChild.style.width = `${Math.min(100,value*100/targetOf(S))}%`;
        if (p < 1) requestAnimationFrame(tick); else done();
      }
      requestAnimationFrame(tick);
    });
  }
  // Hidden rival swaps show only card backs; the face of a card is revealed only on play.
  async function cycle(theirs, sources, slots, leaving, draws, counts) {
    const owner = theirs ? R : S, prefix = theirs ? '#away' : '#home';
    const bin = $(prefix+'Bin .stack');
    const hiddenSwap = theirs && !leaving;
    line(hiddenSwap ? t('rivalSwaps', { name:R.name, n:sources.length }) : `${t('duelDrop')} · ${sources.length}`);
    sources.forEach(el => el.style.visibility = 'hidden');
    await Promise.all(sources.map((el,i) => fly(el,bin,leaving?.[i],'bin',i,hiddenSwap)));
    counts.discard += sources.length; counts.deck -= draws.length;
    piles(owner, counts.discard, counts.deck, leaving?.at(-1) || null);
    if (!hiddenSwap && draws.length) line(t('duelDeal'));
    const deck = $(prefix+'Draw .stack');
    await Promise.all(draws.map(async (card,i) => {
      await fly(deck,slots[i],theirs ? null : card,'deal',i,hiddenSwap);
      if (theirs) slots[i].style.removeProperty('visibility');
      else slots[i].outerHTML = face(card);
    }));
  }
  function bonus(step) {
    if (step.debuffed) return t('blocked');
    return [step.c && t('plusChips',{n:step.c}),step.m && t('plusMult',{n:step.m}),step.x && t('timesMult',{n:step.x}),step.earn && t('plusTusk',{n:step.earn})].filter(Boolean).join(' · ');
  }
  async function scoreHand(theirs, play, before) {
    const { played, res } = play, side = $(theirs ? '#away' : '#home'), title = theirs ? R.name : t('duelYou');
    const green = $('.duel .green'), common = [...green.querySelectorAll('.common .card')];
    const privateCards = played.slice(0,-2), slots = privateCards.map((c,i) => theirs ? $('#opponent').children[i] : $(`.private [data-id="${c.id}"]`));
    const sources = slots.concat(common), row = document.createElement('div');
    row.className = 'show-row'; row.innerHTML = played.map(c => face(c, before.shared.includes(c) ? 'shared' : 'played')).join('');
    side.querySelectorAll('.lit').forEach(el => el.classList.remove('lit'));
    green.append(row); green.classList.add('scoring');
    const plays = [...row.children];
    line(HANDS[res.type].name); $('.duel .estimate').innerHTML = numbers(title,res,res.steps[0]);
    [...sources,...plays].forEach(el => el.style.visibility = 'hidden');
    await Promise.all(plays.map(async(el,i) => { await fly(sources[i],el,played[i],'play',i); el.style.visibility = 'visible'; }));
    played.forEach((c,i) => { if (!res.scoring.includes(c)) plays[i].classList.add('spent'); });
    for (const step of res.steps) {
      const note = bonus(step), at = played.findIndex(c => c.id === step.id);
      line(step.k === 'wantok' ? `${WANTOK[step.id].name} · ${note}` : stepText(step,res,played));
      $('.duel .estimate').innerHTML = numbers(title,res,step);
      const focus = step.k === 'region' ? [...side.querySelectorAll('.bubu')].filter(el => WANTOK[el.dataset.id].region === step.region)
        : step.k === 'wantok' || step.k === 'again' ? [side.querySelector(`[data-id="${step.by || step.id}"]`)] : [plays[at]];
      const targets = focus.filter(Boolean);
      targets.forEach(el => { el.classList.add('now'); if (el.classList.contains('bubu')) el.classList.add('lit'); });
      await Promise.all([pause(step.k === 'card' ? 330 : 410),...targets.map(pulse),pulse($('.duel .amount')), ...(note && targets.length ? [pop(targets[0],note)] : [])]);
      targets.forEach(el => el.classList.remove('now'));
    }
    // Rival difficulty scales the final total, not the card or Bubu contributions.
    line(res.efficiency ? t('duelRate',{mode:RIVAL_MODES[R.mode].label,score:num(Math.floor(res.chips*res.mult)),rate:num(res.efficiency*100),total:num(res.total)})
      : `${num(res.chips)} × ${num(res.mult)} = ${num(res.total)}`);
    $('.duel .estimate').innerHTML = numbers(title,res,res);
    const owner = theirs ? R : S;
    await Promise.all([countUp(theirs,before.score,res),pop(side.querySelector('.totals b'),'+'+num(res.total))]);
    side.innerHTML = team(owner,res);
    $('.duel .leadbox').innerHTML = turn(theirs,before.exchange,S.score-(theirs ? R.score : before.opponent));
    await pause(180);
    const draws = theirs ? Array(before.deck - R.deck.length).fill(null) : S.hand.filter(c => !before.hand.includes(c));
    await cycle(theirs,plays.slice(0,-2),slots,privateCards,draws,before);
    await Promise.all(common.map((el,i) => {
      const src = plays[privateCards.length+i]; src.style.visibility = 'hidden';
      return fly(src,el,before.shared[i],'return',i);
    }));
    row.remove(); green.classList.remove('scoring'); common.forEach(el => el.style.removeProperty('visibility'));
  }
  async function rotate() {
    line(t('duelRotate'));
    const [left,right] = document.querySelectorAll('.duel .common .card');
    const a = left.getBoundingClientRect(), b = right.getBoundingClientRect();
    await animate(left,[{opacity:1},{opacity:0,transform:'translate(-80%,-30%) rotate(-20deg) scale(.65)'}],290);
    left.style.visibility = 'hidden';
    await animate(right,[{transform:'none'},{transform:`translateX(${a.left-b.left}px)`}],290);
    left.innerHTML = right.innerHTML; left.className = right.className; left.style.removeProperty('visibility'); right.style.visibility='hidden';
    const edge = { getBoundingClientRect:() => ({left:b.right+30,top:b.top-15,width:b.width*.55,height:b.height*.55}) };
    await fly(edge,right,S.shared[1],'deal');
  }
  function snapshot(who) {
    return { score:who.score, hand:who.hand.slice(), discard:who.discard.length, deck:who.deck.length,
      exchange:S.exchange, shared:S.shared, opponent:R.score };
  }
  async function exchange(kind, foodIndex) {
    if (ui.busy || ui.screen !== 'play' || !R) return;
    const before = snapshot(S), opponent = snapshot(R), manual = kind !== 'play';
    const selected = kind === 'kulau' ? before.hand : privateSelection(S);
    if (!selected) return;
    let play, reply, out = 'continue';
    if (kind === 'kulau') {
      if (!eatFood(S,foodIndex)) return;
      sfx.eat();
    } else if (manual) {
      if (!discardSel(S)) return;
    } else {
      play = playHand(S); if (!play) return;
      out = commitHand(S,play.played,play.res);
      if (out === 'continue') reply = finishExchange(S,R);
      if (reply?.out === 'won') { ui.lostTo = 'rival'; out = 'lost'; }
    }
    ui.busy = true; ui.picked = null; ui.toast = ''; $('#layer').innerHTML = '';
    const run = running = new AbortController(); run.effects = new Set();
    try {
      if (REDUCED) return;
      $('.bar').inert = $('.arena').inert = $('.match').inert = true;
      $('.duel-actions').innerHTML = `<div class="reading" role="status"></div>${move('duelSkip','duelSkip',IC('arrow'))}`;
      $('[data-act=duelSkip]').focus({preventScroll:true});
      if (manual) {
        const slots = selected.map(c => $(`.private [data-id="${c.id}"]`));
        await cycle(false,slots,slots,selected,S.hand.filter(c => !before.hand.includes(c)),before);
        return;
      }
      await scoreHand(false,play,before);
      if (reply) {
        ui.turn = 'rival'; $('.duel').classList.add('reply'); $('#home').classList.remove('active'); $('#away').classList.add('active');
        $('.leadbox').innerHTML = turn(true,before.exchange,S.score-opponent.score);
        $('.note-line').textContent = t('theirTurn',{name:R.name});
        if (reply.ate.length) {
          line(t('rivalEats',{name:R.name,foods:reply.ate.map(f => KAIKAI[f].name).join(t('and'))})); await pause(480);
        }
        for (const n of reply.swaps) {
          const slots = [...$('#opponent').children].slice(0,n);
          await cycle(true,slots,slots,null,Array(slots.length).fill(null),opponent);
        }
        await scoreHand(true,reply,opponent);
      }
      if (out === 'continue') await rotate();
    } catch (err) {
      if (!run.signal.aborted) { skip(); console.error('Battle animation:',err); }
    } finally {
      running = null; ui.busy = false; ui.turn = 'you';
      if (out !== 'continue') finishRound(out);
      else if (kind === 'discard' && S.lastDiscardPay) say(t('discardPay',{n:S.lastDiscardPay}));
      else render();
    }
  }
  return { render:draw, handle, info, exchange, skip };
})();
