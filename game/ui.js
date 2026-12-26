{
const E = Engine, $ = i => document.getElementById(i), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KEY = 'ftc1', blank = () => ({ rounds: 0, skill: {}, habits: {}, last: '' });
let rec = blank(); try { rec = { ...blank(), ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {} };
let G = null, view = null, sel = null, orders = {}, busy = false, show = false, disguise = false, ghost = null, look = null, token = 0;
const ROLES = [...new Set(E.SCENARIOS.flatMap(c => [...c.a, ...c.d].map(p => p[0])))].sort();
$('pos').innerHTML = '<option value="any">Any position</option>' + ROLES.map(r => `<option>${r}</option>`).join('');
const low = r => r.replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()), mine = p => p.side === G.side && !p.keeper;
const SCORE = { Best: 100, Strong: 82, Playable: 60, Inaccurate: 35, Mistake: 10 };
const sx = y => 68 - y, sy = x => 105 - x;

/* ---------- Words ---------- */
const name = id => 'the ' + low(E.get(G.s, id).role) + (twin(id) ? (E.get(G.s, id).id.endsWith('0') ? ' (1)' : ' (2)') : '');
const twin = id => { const p = E.get(G.s, id); return G.s.players.filter(q => q.side === p.side && q.role === p.role).length > 1; };
const cap = t => t[0].toUpperCase() + t.slice(1);
const DIR = { left: 'to the left', right: 'to the right', forward: 'straight on', back: 'back', hold: '' };
function runWord(s, id, o) { return E.intent({ ...s, holder: id }, o); }
function words(s, side, o) {
  const h = s.holder;
  if (side === 'A') {
    const a = o[h] || { t: 'hold' }, m = E.outfield(s, 'A').find(p => p.id !== h), k = E.intent(s, a);
    let t = k === 'shoot' ? 'Shoot' : k === 'hold' ? 'Hold and shield the ball' : k === 'pass' ? `Pass to ${name(a.to)}` : `Carry ${DIR[k]}`;
    if (m && k !== 'shoot') { const r = o[m.id] ? runWord(s, m.id, o[m.id]) : 'hold'; t += r === 'hold' ? ', partner stays' : r === 'back' ? ', partner comes short' : `, partner runs ${DIR[r]}`; }
    return t;
  }
  const one = d => { const q = o[d.id] || { t: 'hold' }; return q.t === 'tackle' ? 'tackle' : q.t === 'contain' ? (q.off > 0 ? 'contain, forcing play right' : q.off < 0 ? 'contain, forcing play left' : 'contain') : q.t === 'drop' ? 'drop off' : q.t === 'mark' ? `mark ${name(q.to)}` : q.t === 'lane' ? 'block the pass' : q.t === 'hold' ? 'stand still' : 'move to a chosen spot'; };
  const D = E.outfield(s, 'D'); return D.length === 1 ? cap(one(D[0])) : D.map(d => `${cap(name(d.id).replace('the ', ''))}: ${one(d)}`).join('. ');
}
const CUE = { left: 'They shape to go left', right: 'They shape to go right', forward: 'They push the ball straight on', back: 'They start to turn back', pass: 'They look up for a pass', shoot: 'They draw back to shoot', hold: 'They slow down and shield it' };
const rate = v => G.s.obj.type === 'line' ? Math.round(E.clamp((v + .15) / 1.15, 0, 1) * 100) : Math.round(E.clamp(v, 0, 1) * 1000) / 10;
const unit = () => G.s.obj.type === 'line' ? 'getting through' : 'scoring';

/* ---------- Drawing ---------- */
function frame(s) {
  const xs = s.players.filter(p => !p.keeper), my = xs.reduce((t, p) => t + p.y, 0) / xs.length, line = s.obj.type === 'line';
  const w = line ? E.clamp(s.lane[1] - s.lane[0] + 6, 34, 46) : 50, top = line ? s.obj.x + 5 : 107, bot = Math.min(...xs.map(p => p.x)) - (line ? 7 : 8);
  const c = line ? (s.lane[0] + s.lane[1]) / 2 : my * .55 + 34 * .45, h = Math.max(top - bot, w * .72);
  return { x: E.clamp(sx(c) - w / 2, -2, 70 - w), y: sy(top), w, h };
}
function man(p, x, y, me, on, num) {
  const c = me ? 'var(--you)' : 'var(--opp)', d = me ? '#8a6a00' : '#8f1610', t = p.side === 'A' ? 0 : 180, k = p.keeper;
  return `<g transform="translate(${x} ${y})" data-id="${p.id}"><ellipse cx=".5" cy=".7" rx="1.75" ry="1.05" fill="#0b3b22" opacity=".5"/>${on ? '<circle r="2.5" fill="none" stroke="#fff" stroke-width=".28" stroke-dasharray="1 .6"/>' : ''}<g transform="rotate(${t})"><path d="M-.9-.5C-1.2-1.5-.8-1.8-.5-1.6L-.1-.4ZM.9-.5C1.2-1.3.9-1.7.6-1.5L.2-.4Z" fill="#c68c63"/><path d="M-1.7.1C-1.6-.8-.8-.9 0-.9S1.6-.8 1.7.1 1 .95 0 .95-1.8 1-1.7.1Z" fill="${k ? '#9aa7ff' : c}" stroke="#10130f" stroke-width=".16"/><path d="M0 .95C1 .95 1.8 1 1.7.1L.7.3Z" fill="${k ? '#5863c4' : d}"/><circle r=".72" cy="-.1" fill="#4a2c1a" stroke="#10130f" stroke-width=".12"/></g>${num ? `<text y="4" font-size="1.9" font-weight="700" text-anchor="middle" fill="#fff" stroke="#0b3b22" stroke-width=".5" paint-order="stroke" font-family="Barlow">${num}</text>` : ''}</g>`;
}
function arrow(a, b, c, dash) {
  const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < .8) return '';
  const ux = (b[0] - a[0]) / d, uy = (b[1] - a[1]) / d, e = [b[0] - ux, b[1] - uy];
  return `<g stroke="${c}" fill="${c}"><path d="M${a[0] + ux * 1.8} ${a[1] + uy * 1.8}L${e}" fill="none" stroke-width=".42" ${dash ? 'stroke-dasharray="1.1 .7"' : ''}/><path stroke="none" d="M${b}L${e[0] - uy * .8} ${e[1] + ux * .8}L${e[0] + uy * .8} ${e[1] - ux * .8}Z"/></g>`;
}
function plan(s, o, c, dash) {
  let t = ''; const h = E.get(s, s.holder), H = [sx(h.y), sy(h.x)];
  for (const [id, q] of Object.entries(o)) {
    const p = E.get(s, id), P = [sx(p.y), sy(p.x)]; if (!p) continue;
    if (q.t === 'move') t += arrow(P, [sx(q.y), sy(q.x)], c, dash);
    else if (q.t === 'pass') { const m = E.get(s, q.to), r = o[q.to]; t += arrow(P, r && r.x != null ? [sx((m.y + r.y) / 2), sy((m.x + r.x) / 2)] : [sx(m.y), sy(m.x)], '#fff', true); }
    else if (q.t === 'shoot') t += arrow(P, [sx(34), 0], '#fff', dash);
    else if (q.t === 'tackle') t += arrow(P, H, c, dash);
    else if (q.t === 'contain' || q.t === 'drop') { const { fx, fy } = E.axes(s, h), g = q.t === 'drop' ? 5.5 : 1.6, f = q.off || 0; t += arrow(P, [sx(h.y + fy * g + fx * f), sy(h.x + fx * g - fy * f)], c, dash); }
    else if (q.t === 'mark') { const m = E.get(s, q.to); t += arrow(P, [sx(m.y), sy(m.x + 1.5)], c, dash); }
    else if (q.t === 'lane') { const m = E.get(s, q.to); t += arrow(P, [sx(h.y + (m.y - h.y) * .55), sy(h.x + (m.x - h.x) * .55)], c, dash); }
    else t += `<circle cx="${P[0]}" cy="${P[1]}" r="2.4" fill="none" stroke="${c}" stroke-width=".35"/>`;
  }
  return t;
}
function control(s, v) {
  let t = ''; const g = 2; for (let a = v.x; a < v.x + v.w; a += g) for (let b = v.y; b < v.y + v.h; b += g) {
    const y = 68 - a - g / 2, x = 105 - b - g / 2; if (x < 0 || x > 105 || y < 0 || y > 68) continue; const q = { A: 99, D: 99 };
    for (const p of s.players) { const k = E.hyp(p.x + p.vx * .4 - x, p.y + p.vy * .4 - y) / p.spd + Math.max(0, p.stun); if (k < q[p.side]) q[p.side] = k; }
    const d = q[G.side === 'A' ? 'D' : 'A'] - q[G.side]; t += `<rect x="${a}" y="${b}" width="${g}" height="${g}" fill="${d > 0 ? '#ffd43b' : '#ff5a4f'}" opacity="${E.clamp(Math.abs(d) * .55, .04, .42).toFixed(2)}"/>`;
  } return t;
}
function draw(s, o) {
  o = o || {}; const v = view, W = 'fill="none" stroke="#e9f6ea" stroke-width=".3"'; let t = '';
  for (let i = 0; i < 20; i++) t += `<rect x="-6" y="${i * 6 - 6}" width="80" height="6" fill="${i % 2 ? '#2f8f55' : '#2a8450'}"/>`;
  t += `<g ${W}><rect width="68" height="105"/><path d="M0 52.5H68"/><circle cx="34" cy="52.5" r="9.15"/><rect x="13.84" width="40.32" height="16.5"/><rect x="24.84" width="18.32" height="5.5"/><path d="M26.7 16.5A9.15 9.15 0 0 0 41.3 16.5"/><rect x="13.84" y="88.5" width="40.32" height="16.5"/></g><path d="M30.34 0V-1.7H37.66V0" fill="#fff" fill-opacity=".25" stroke="#fff" stroke-width=".45"/>`;
  if (s.obj.type === 'line') { const a = sx(s.lane[1]), b = sx(s.lane[0]), y = sy(s.obj.x); t += `<path d="M${a} ${y}H${b}" stroke="#fff" stroke-width=".6" stroke-dasharray="1.6 1"/><text x="${(a + b) / 2}" y="${y - 1}" font-size="2.1" font-weight="700" text-anchor="middle" fill="#fff" font-family="Barlow">Target line</text><path d="M${a} ${v.y}V${v.y + v.h}M${b} ${v.y}V${v.y + v.h}" stroke="#fff" stroke-width=".2" stroke-dasharray=".6 1"/>`; }
  if (show && !o.f) t += control(s, v);
  if (o.ghost) t += plan(s, o.ghost, '#fff', true); if (o.orders) t += plan(s, o.orders, 'var(--you)'); if (o.them) t += plan(s, o.them, 'var(--opp)');
  if (o.pick) { const p = E.get(s, o.pick), r = E.reach(s, p); t += `<circle cx="${sx(p.y)}" cy="${sy(p.x)}" r="${r}" fill="#fff" fill-opacity=".07" stroke="#fff" stroke-width=".18" stroke-dasharray=".5 .5"/>`; }
  const pos = o.f ? o.f.p : s.players.map(p => [p.x, p.y]); s.players.forEach((p, i) => t += man(p, sx(pos[i][1]), sy(pos[i][0]), p.side === G.side, o.pick === p.id, twin(p.id) ? (p.id.endsWith('0') ? '1' : '2') : ''));
  const h = s.holder && E.get(s, s.holder), b = o.f ? o.f.b : [h.x, h.y]; t += `<g transform="translate(${sx(b[1]) + .9} ${sy(b[0]) - 1.2})"><circle r=".72" fill="#fff" stroke="#111" stroke-width=".18"/><path d="M0-.3L.3-.05.18.28H-.18L-.3-.05Z" fill="#111"/></g>`;
  $('pitch').setAttribute('viewBox', `${v.x} ${v.y} ${v.w} ${v.h}`); $('pitch').innerHTML = t;
}
const redraw = () => { if (G && !busy) look != null ? drawLook() : draw(G.s, { orders, ghost, pick: sel }); };

/* ---------- A round ---------- */
function choose() {
  const pos = $('pos').value, f = $('fmt').value;
  let L = E.SCENARIOS.flatMap(c => ['A', 'D'].map(side => ({ c, side }))).filter(z => (f === 'any' || z.c.a.length == f) && (pos === 'any' || (z.side === 'A' ? z.c.a : z.c.d).some(p => p[0] === pos)));
  if (!L.length) { $('fmt').value = 'any'; return choose(); }
  const w = L.map(z => { const k = rec.skill[z.c.k + z.side]; return (k ? 1.6 - k.s / k.n / 100 : 1.3) * (z.c.k + z.side === rec.last ? .15 : 1); }); // practise weaker situations more
  const z = L[E.pick(w.map(x => x / w.reduce((a, b) => a + b)), Math.random)]; start(z.c.k, z.side, Math.floor(Math.random() * 1e9));
}
function start(k, side, seed) {
  const s = E.build(k, seed); token++; G = { k, side, seed, s, log: [], par: null, hinted: false, R: E.rng(seed ^ 77), c: E.SCENARIOS.find(z => z.k === k) };
  rec.last = k + side; view = frame(s); busy = false; $('end').hidden = true; $('live').hidden = false; turn();
}
function turn() {
  orders = {}; ghost = null; look = null; disguise = false; G.cue = null; G.ai = null; const s = G.s;
  sel = G.side === 'A' ? s.holder : E.outfield(s, 'D').slice().sort((a, b) => E.dist(a, E.get(s, s.holder)) - E.dist(b, E.get(s, s.holder)))[0].id;
  if (G.side === 'D') { think(() => { const L = +$('lvl').value; G.ai = E.aiAttack(s, L, G.R, G.seed + s.beat).orders; G.cue = E.cueFor(s, G.ai[s.holder], E.ACCURATE, G.R); panel(); redraw(); }); } else { panel(); redraw(); }
}
function think(f) { busy = true; const t = token; $('say').textContent = 'The opponent is thinking.'; lock(true); setTimeout(() => { if (t !== token) return; busy = false; lock(false); f(); }, 40); }
const lock = b => ['commit', 'hint'].forEach(i => $(i).disabled = b) || $('acts').querySelectorAll('button').forEach(x => x.disabled = b);
function panel() {
  const s = G.s, att = G.side === 'A', me = G.s.players.filter(mine).map(p => p.role);
  $('ttl').textContent = G.c.n; $('brief').textContent = `${G.c.b} You play ${[...new Set(me)].map(r => 'the ' + low(r)).join(' and ')}${me.length > 1 && new Set(me).size === 1 ? ' pair' : ''}.`;
  $('goal').textContent = s.obj.type === 'line' ? (att ? 'Get past the target line' : 'Stop them crossing the line') : (att ? 'Create the best shot you can' : 'Keep the chance small'); $('beat').textContent = `Beat ${s.beat + 1} of ${s.beats}`;
  $('cue').hidden = !G.cue; if (G.cue) $('cue').textContent = `${CUE[G.cue]}. It could be a trick.`;
  const pl = E.get(s, sel), hold = sel === s.holder; let B = [];
  if (att) {
    const mv = [['Left', .9], ['Straight on', 0], ['Right', -.9], ['Back', Math.PI]].map(([n, a]) => [n, { a }]);
    B = hold ? [...mv, ...(E.outfield(s, 'A').length > 1 ? [['Pass', { t: 'pass' }]] : []), ...(s.obj.type === 'goal' ? [['Shoot', { t: 'shoot' }]] : []), ['Shield', { t: 'hold' }], ['Disguise', 'dis']] : [...mv, ['Stay', { t: 'hold' }]];
  } else B = [['Tackle', { t: 'tackle' }], ['Contain', { t: 'contain', off: 0 }], ['Force left', { t: 'contain', off: -1.4 }], ['Force right', { t: 'contain', off: 1.4 }], ['Drop off', { t: 'drop' }], ...(E.outfield(s, 'A').length > 1 ? [['Mark partner', { t: 'mark' }], ['Block pass', { t: 'lane' }]] : [])];
  G.B = B; const two = s.players.filter(mine).length > 1;
  $('acts').innerHTML = (two ? `<div class="two" style="margin-bottom:8px">${s.players.filter(mine).map(p => `<button data-p="${p.id}" aria-pressed="${p.id === sel}">${cap(name(p.id).replace('the ', ''))}${orders[p.id] ? ', set' : ''}</button>`).join('')}</div>` : '') + `<div class="acts">${B.map((b, i) => `<button data-b="${i}" aria-pressed="${b[1] === 'dis' ? disguise : same(orders[sel], b[1])}">${b[0]}</button>`).join('')}</div>`;
  const need = s.players.filter(mine).filter(p => !orders[p.id]), main = att ? orders[s.holder] : need.length < s.players.filter(mine).length;
  $('commit').disabled = !main; $('hint').disabled = false;
  $('say').textContent = !main ? (att ? 'Choose an action, or tap the pitch where you want to go.' : 'Choose how to defend, or tap the pitch to move there.') : need.length ? `${cap(name(need[0].id))} has no order and will stay.` : `Your order: ${words(s, G.side, orders)}.${disguise ? ' Disguised, so slightly slower.' : ''}`;
}
const same = (o, b) => !!o && (b.a != null ? o.a === b.a : o.t === b.t && (o.off || 0) === (b.off || 0));
$('acts').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || busy) return; const s = G.s;
  if (b.dataset.p) sel = b.dataset.p;
  else { const o = G.B[b.dataset.b][1]; if (o === 'dis') disguise = !disguise; else if (o.a != null) { const p = E.get(s, sel), { fx, fy } = E.axes(s, p), r = E.reach(s, p), c = Math.cos(o.a), n = Math.sin(o.a); orders[sel] = { t: 'move', a: o.a, x: E.clamp(p.x + (fx * c - fy * n) * r, 1, 104), y: E.clamp(p.y + (fy * c + fx * n) * r, ...s.lane) }; } else { orders[sel] = { ...o }; if (['pass', 'mark', 'lane'].includes(o.t)) orders[sel].to = E.outfield(s, 'A').find(p => p.id !== s.holder).id; } }
  panel(); redraw();
});
$('pitch').addEventListener('click', e => {
  if (busy || !G || look != null) return; const m = $('pitch').getScreenCTM(); if (!m) return; const q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse()), x = 105 - q.y, y = 68 - q.x, s = G.s;
  const hit = s.players.filter(mine).find(p => p.id !== sel && E.hyp(p.x - x, p.y - y) < 2.2); if (hit) { sel = hit.id; panel(); return redraw(); }
  const p = E.get(s, sel), r = E.reach(s, p), d = Math.max(.01, E.hyp(x - p.x, y - p.y)), k = Math.min(1, r / d); orders[sel] = { t: 'move', x: E.clamp(p.x + (x - p.x) * k, 1, 104), y: E.clamp(p.y + (y - p.y) * k, ...s.lane) }; panel(); redraw();
});
const depth = s => s.players.length > 3 ? [4, 24] : [8, 80];
$('hint').onclick = () => { if (busy) return; think(() => { const s = G.s, [n, m] = depth(s), an = E.analyse(s, { n, seed: 3 }); G.hinted = true; const r = E.review(s, an, G.side, { cue: G.cue }, null, 0, m)[0]; ghost = r.o; panel(); $('say').textContent = `Consider: ${words(s, G.side, r.o)}. It is drawn in white.`; redraw(); }); };
$('space').onclick = () => { show = !show; $('space').setAttribute('aria-pressed', show); redraw(); };
$('skip').onclick = choose; for (const i of ['pos', 'fmt']) $(i).onchange = choose;
$('commit').onclick = () => {
  if (busy) return; const s = G.s, mineO = {}; for (const p of s.players.filter(mine)) { const o = orders[p.id] ? { ...orders[p.id] } : { t: 'hold' }; delete o.a; mineO[p.id] = o; }
  think(() => {
    const [n, m] = depth(s), L = +$('lvl').value, att = G.side === 'A', delay = disguise && att ? .2 : 0, acc = delay ? E.DISGUISED : E.ACCURATE;
    const an = E.analyse(s, att ? { n, seed: 3, attack: mineO, delay } : { n, seed: 3, defend: mineO }); let ai, cue = G.cue;
    if (att) { cue = E.cueFor(s, mineO[s.holder], acc, G.R); ai = E.aiDefend(s, L, cue, G.R, rec.habits, G.seed + s.beat).orders; const k = E.intent(s, mineO[s.holder]); rec.habits[k] = (rec.habits[k] || 0) + 1; save(); } else ai = G.ai;
    const me = att ? an.nA : an.nD, rv = E.review(s, an, G.side, { cue }, me, delay, m, acc), own = rv.find(z => z.i === me), loss = Math.max(0, att ? own.v - rv[0].v : rv[0].v - own.v, att ? rv[0].v - own.v : own.v - rv[0].v), v = E.verdict(loss, E.stake(s, an, G.side, cue));
    const seen = new Set([words(s, G.side, mineO)]), alt = []; for (const z of rv) { const t = words(s, G.side, z.o); if (z !== own && !seen.has(t) && alt.length < 3) { seen.add(t); alt.push({ o: z.o, v: z.v, t }); } }
    const r = E.resolve(s, { ...mineO, ...ai }, G.R, true, delay);
    G.log.push({ s, me: mineO, ai, cue, v, own: own.v, alt, ev: r.events, frames: r.frames, after: r.state, disguise: !!delay });
    play(s, r, () => { G.s = r.state; if (r.state.done) finish(); else turn(); });
  });
};
function play(s, r, then, quick) {
  busy = true; lock(true); const t = token, F = r.frames, end = r.state.done; $('say').textContent = '';
  if (end && end.type === 'shot') { const b = F[F.length - 1].b, bl = end.goal ? [104.9, 34 + (b[1] > 34 ? -2.4 : 2.4)] : [102, 34 + (b[1] > 34 ? -1 : 1)]; for (let i = 1; i <= 7; i++) F.push({ p: F[0].p, b: [b[0] + (bl[0] - b[0]) * i / 7, b[1] + (bl[1] - b[1]) * i / 7] }); }
  const T0 = performance.now(), go = now => {
    if (t !== token) return; const k = calm ? F.length : (now - T0) / 105, i = Math.min(F.length - 1, Math.max(0, Math.floor(k))), j = Math.min(F.length - 1, i + 1), z = k - Math.floor(k), mix = (a, b) => [a[0] + (b[0] - a[0]) * z, a[1] + (b[1] - a[1]) * z];
    draw(s, { f: { p: F[i].p.map((a, n) => mix(a, F[j].p[n])), b: mix(F[i].b, F[j].b) } }); if (i < F.length - 1) requestAnimationFrame(go); else setTimeout(() => { if (t === token) { busy = false; then(); } }, calm ? 0 : 250);
  }; requestAnimationFrame(go);
}

/* ---------- The coach ---------- */
function facts(L) {
  const s = L.s, h = E.get(s, s.holder), D = E.outfield(s, 'D'), near = Math.min(...D.map(d => E.dist(d, h))), room = [['left', .9], ['straight ahead', 0], ['right', -.9]].map(([n, a]) => { const { fx, fy } = E.axes(s, h), c = Math.cos(a), k = Math.sin(a), x = h.x + (fx * c - fy * k) * 5, y = E.clamp(h.y + (fy * c + fx * k) * 5, ...s.lane); return { n, d: Math.min(...D.map(d => E.hyp(d.x + d.vx * .4 - x, d.y + d.vy * .4 - y))) }; }).sort((a, b) => b.d - a.d);
  const m = E.outfield(s, 'A').find(p => p.id !== h.id); return { s, h, near, room, m, xg: s.obj.type === 'goal' ? E.xg(s, h.x, h.y) : null, pass: m ? E.lane(s, h, m) : null, left: s.beats - s.beat };
}
function why(L, o, better) { // reasons read from the position itself, for one choice
  const f = facts(L), k = E.intent(L.s, o[L.s.holder]);
  if (G.side === 'A') {
    if (k === 'shoot') return `The shot from here is worth about ${Math.round(f.xg * 100)}%, with ${f.left} beat${f.left > 1 ? 's' : ''} left.`;
    if (k === 'pass') return f.pass > .75 ? 'The passing lane is open, and the ball moves faster than any defender.' : 'A defender can reach the passing lane, so the pass carries risk.';
    if (k === 'hold') return f.near < 2.5 ? 'Shielding keeps the ball under pressure, but uses up a beat.' : 'Nobody is close, so standing still only helps the defence get organised.';
    if (k === 'back') return 'Going back protects the ball but gives up ground and time.';
    const r = f.room.find(r => r.n.startsWith(k === 'forward' ? 'straight' : k)); return `The nearest defender would be about ${r.d.toFixed(1)} m from that space${r === f.room[0] ? ', the most room available' : ''}.`;
  }
  const t = Object.values(o).map(q => q.t), hv = E.hyp(f.h.vx, f.h.vy);
  if (t.includes('tackle') && better) return f.near > 3.5 ? 'Closing the ball quickly takes away the attacker’s time to choose.' : `The attacker was within reach, ${f.near.toFixed(1)} m away${t.length > 1 ? ', and your partner could cover a missed tackle' : ''}. Here the model thinks winning the ball now is worth the risk.`;
  if (t.includes('tackle')) return f.near > 3.5 ? `The ball was about ${f.near.toFixed(1)} m away, so a tackle takes time to arrive and can leave you beaten.` : hv < 2 ? 'The attacker was close and slow, which is a good moment to tackle.' : 'The attacker was close but moving. A missed tackle takes you out of play.';
  if (t.includes('mark') && t.includes('contain')) return 'One defender slows the ball while the other removes the pass.';
  if (t.includes('lane')) return 'Standing in the lane makes the pass hard, but leaves the runner freer.';
  if (t.includes('contain')) return 'Staying between ball and goal slows the attack without risking being beaten.';
  if (t.includes('drop')) return f.near < 3 ? 'Dropping protects the space behind but gives the attacker an easy few metres.' : 'Dropping keeps the play in front of you.';
  return 'Your position decides which route is left open.';
}
function lesson(L) {
  const f = facts(L), a = E.intent(L.s, L.me[L.s.holder]), b = L.alt[0] && E.intent(L.s, L.alt[0].o[L.s.holder]), good = L.v === 'Best' || L.v === 'Strong';
  if (G.side === 'A') {
    if (good) return a === 'pass' ? 'Release the ball when the lane is open, not when it is about to close.' : a === 'shoot' ? 'Take the shot when waiting would not improve it.' : 'Move into the space the defender cannot cover in time.';
    if (a === 'shoot') return 'Before shooting, ask if one more touch or pass gives a clearly better chance.';
    if (b === 'shoot') return 'Recognise when the chance is already there. An extra touch lets the defence recover.';
    if (b === 'pass') return 'When defenders focus on the ball, look for your partner before you carry.';
    if (a === 'pass') return 'A pass should gain something: space, time or a better angle.';
    if (a === 'hold' || a === 'back') return 'Standing still is safe for the ball, but tempo is an advantage too.';
    return `Check where the room is before moving. Here it was ${f.room[0].n === 'straight ahead' ? f.room[0].n : 'on the ' + f.room[0].n}.`;
  }
  const t = o => Object.values(o).map(q => q.t), m = t(L.me), n = L.alt[0] ? t(L.alt[0].o) : [];
  if (good) return m.includes('tackle') ? 'Tackle when you can truly reach the ball. Your timing was right.' : 'Patience is an action. Delaying makes the attacker solve the problem.';
  if (m.includes('tackle') && !n.includes('tackle')) return 'Do not dive in. Slow the attacker first and tackle on a heavy touch.';
  if (n.includes('tackle') && !m.includes('tackle')) return (E.hyp(f.h.vx, f.h.vy) < 2 ? 'When the attacker is close and slow, step in. Waiting gives them the next choice.' : 'When you are within reach and have cover, step in before the attacker chooses.');
  if (n.includes('mark') && !m.includes('mark')) return 'With two attackers, someone must stay with the player who does not have the ball.';
  if (m.includes('drop')) return 'Do not back off for free. Give ground only to protect something.';
  return 'Use the cue as a clue, not a fact. Guard the most dangerous route first.';
}
function result() {
  const d = G.s.done, a = G.side === 'A', w = t => ({ t: t[0], good: t[1] });
  if (d.type === 'shot') return w([(d.goal ? 'Goal.' : 'No goal.') + ` The shot was a ${(d.xg * 100).toFixed(0)}% chance.`, a ? d.goal : !d.goal]);
  if (d.type === 'through') return w([a ? 'You broke through.' : 'They broke through.', a]); if (d.type === 'lost') return w([a ? `You lost the ball: ${d.how}.` : `You won the ball: ${d.how}.`, !a]);
  if (d.type === 'offside') return w([a ? 'Offside.' : 'You caught them offside.', !a]); return w([a ? 'Time ran out and help arrived.' : 'You held them until help arrived.', !a]);
}
function finish() {
  const n = G.log.length, avg = G.log.reduce((t, l) => t + SCORE[l.v], 0) / n;
  if (!G.hinted && !G.again) { const k = G.k + G.side, z = rec.skill[k] || (rec.skill[k] = { s: 0, n: 0 }); z.s += avg; z.n++; rec.rounds++; save(); }
  look = G.log.reduce((b, l, i) => SCORE[l.v] < SCORE[G.log[b].v] ? i : b, 0); $('live').hidden = true; $('end').hidden = false; debrief(); record(); if (innerWidth < 680) $('end').scrollIntoView({ block: 'start' });
}
function drawLook() { const L = G.log[look]; draw(L.s, { orders: L.me, them: L.ai, ghost: L.alt[0] && !['Best'].includes(L.v) ? L.alt[0].o : null }); }
function debrief() {
  const R = result(), L = G.log[look], f = facts(L), good = ['Best', 'Strong'].includes(L.v), avg = G.log.reduce((t, l) => t + SCORE[l.v], 0) / G.log.length, a = G.side === 'A', b = L.alt[0];
  const luck = avg >= 75 && !R.good ? 'Good decisions, unlucky ending. Keep choosing like this.' : avg < 50 && R.good ? 'It worked, but your choices were risky. Do not trust the result alone.' : avg >= 75 ? 'Your decisions deserved it.' : 'There were better choices available.';
  const all = [{ t: words(L.s, G.side, L.me), v: L.own, me: 1 }, ...L.alt].sort((x, y) => a ? y.v - x.v : x.v - y.v), top = Math.max(.1, ...all.map(z => rate(z.v)));
  $('end').innerHTML = `<div><h2>${R.t}</h2><p class="soft" style="margin-top:6px">${luck}</p></div><div class="beats">${G.log.map((l, i) => `<button data-i="${i}" aria-pressed="${i === look}">Beat ${i + 1}<small>${l.v}</small></button>`).join('')}</div>
<div><h3>${L.v}: ${words(L.s, G.side, L.me)}</h3><p style="margin-top:6px">${why(L, L.me)}</p></div>
<dl><div><dt>What the opponent wanted</dt><dd>${words(L.s, a ? 'D' : 'A', L.ai)}.${!a ? (L.cue === E.intent(L.s, L.ai[L.s.holder]) ? ' The cue was honest.' : ' The cue was a trick.') : ''}</dd></div>
<div><dt>Where the space was</dt><dd>${f.room[0].n === 'straight ahead' ? 'Straight ahead' : 'On the ' + f.room[0].n} of the ball carrier, about ${f.room[0].d.toFixed(1)} m from a defender.</dd></div>
${b ? `<div><dt>${good ? 'Another good option' : 'A better answer'}</dt><dd>${b.t}. ${why(L, b.o, true)}</dd></div>` : ''}
<div><dt>Remember</dt><dd>${lesson(L)}</dd></div></dl>
<div><h3>Estimated chance of ${unit()}</h3>${a ? '' : '<p class="soft">You are defending, so lower is better.</p>'}${good && all[0].v !== L.own ? '<p class="soft">These gaps are too small to matter much.</p>' : ''}${all.map(z => `<div class="opt ${z.me ? 'me' : ''}"><span>${z.me ? 'You: ' : ''}${z.t}, ${rate(z.v)}%</span><i style="width:${Math.max(1, rate(z.v) / top * 100)}%"></i></div>`).join('')}</div>
<button class="go" data-x="next">Next situation</button><div class="two"><button data-x="retry">Try this beat again</button><button data-x="swap">Play the other side</button><button data-x="watch">Watch this beat</button><button data-x="no">I disagree</button></div><div id="code" hidden></div>
<p class="soft" style="font-size:14px">These grades come from a simplified model that no coach has checked yet.</p>`; redraw();
}
$('end').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || busy) return; if (b.dataset.i) { look = +b.dataset.i; return debrief(); } const L = G.log[look];
  switch (b.dataset.x) {
    case 'next': choose(); $('pitch').scrollIntoView({ block: 'nearest' }); break;
    case 'swap': start(G.k, G.side === 'A' ? 'D' : 'A', G.seed); $('pitch').scrollIntoView({ block: 'nearest' }); break;
    case 'retry': { const g = G; token++; G = { ...g, s: E.clone(L.s), log: g.log.slice(0, look), again: true, R: E.rng(Math.floor(Math.random() * 1e9)) }; $('end').hidden = true; $('live').hidden = false; turn(); if (G.side === 'D') { } $('pitch').scrollIntoView({ block: 'nearest' }); break; }
    case 'watch': play(L.s, { frames: L.frames.slice(), state: { done: L.after.done && L.after.done.type !== 'shot' ? L.after.done : null } }, () => redraw()); $('pitch').scrollIntoView({ block: 'nearest' }); break;
    case 'no': { const t = JSON.stringify({ scenario: G.k, side: G.side, seed: G.seed, beat: look + 1, mine: L.me, theirs: L.ai, grade: L.v, better: b && L.alt[0] && L.alt[0].t }); const c = $('code'); c.hidden = false; c.innerHTML = '<label for="ta">Paste this to Claude and say what you would do instead.</label><textarea id="ta" rows="4" readonly></textarea><button id="cp">Copy</button>'; $('ta').value = t; $('cp').onclick = ev => { ev.stopPropagation(); navigator.clipboard.writeText(t).then(() => $('cp').textContent = 'Copied', () => { $('ta').select(); $('cp').textContent = 'Select the text and copy it'; }); }; }
  }
});
function record() {
  const K = Object.entries(rec.skill).map(([k, z]) => ({ n: E.SCENARIOS.find(c => c.k === k.slice(0, -1)), side: k.slice(-1), v: z.s / z.n, c: z.n })).filter(z => z.n).sort((a, b) => a.v - b.v);
  $('skills').innerHTML = `<h3>Decision quality</h3>` + (K.length ? `<p class="soft">Weakest first. These come up more often.</p>` + K.slice(0, 8).map(z => `<div class="row"><span>${z.n.n}, ${z.side === 'A' ? 'attacking' : 'defending'}</span><i style="width:${z.v}%"></i><span>${Math.round(z.v)} (${z.c}x)</span></div>`).join('') : '<p class="soft">Finish a round without hints and your scores appear here.</p>');
  const H = Object.entries(rec.habits).sort((a, b) => b[1] - a[1]), t = H.reduce((a, b) => a + b[1], 0), N = { left: 'Go left', right: 'Go right', forward: 'Go straight on', back: 'Turn back', pass: 'Pass', shoot: 'Shoot', hold: 'Shield' };
  $('habits').innerHTML = `<h3>What the opponent knows about you</h3>` + (t ? `<p class="soft">Used only at the “Reads your habits” level.</p>` + H.map(([k, v]) => `<div class="row"><span>${N[k]}</span><i style="width:${v / t * 100}%"></i><span>${Math.round(v / t * 100)}%</span></div>`).join('') : '<p class="soft">Your attacking habits appear here once you have attacked.</p>');
}
let sure = 0; $('wipe').onclick = () => { if (!sure) { sure = 1; $('wipe').textContent = 'Tap again to erase'; setTimeout(() => { sure = 0; $('wipe').textContent = 'Erase my record'; }, 3000); return; } rec = blank(); save(); record(); $('wipe').textContent = 'Erased'; };
$('lvl').onchange = () => { try { localStorage.setItem(KEY + 'lvl', $('lvl').value); } catch (e) {} }; try { $('lvl').value = localStorage.getItem(KEY + 'lvl') || '2'; } catch (e) {}
const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => G && { k: G.k, side: G.side, seed: G.seed });
const boot = d => { record(); d && d.k && E.SCENARIOS.some(c => c.k === d.k) ? start(d.k, d.side, d.seed) : choose(); };
hot && hot.ready ? hot.ready(boot) : boot(hot && hot.data);
window.FTC = { start, get G() { return G; } };
}
