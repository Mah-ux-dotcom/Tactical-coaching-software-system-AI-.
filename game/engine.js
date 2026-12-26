/* Football Tactical Chess engine. No screen code here: state + orders + seed always give the same result.
   Metres on a 105x68 pitch. Side 'A' attacks towards x=105. All constants are hand-set and not yet calibrated. */
(function (root) {
'use strict';
const DT = 0.1, STEPS = 12, GOAL = { x: 105, y: 34 }, ACC = 7, BALL = 15, REACT = 0.2, CARRY = 0.8;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const hyp = (x, y) => Math.sqrt(x * x + y * y);
const dist = (a, b) => hyp(a.x - b.x, a.y - b.y);
function rng(seed) { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const get = (s, id) => s.players.find(p => p.id === id);
const outfield = (s, side) => s.players.filter(p => p.side === side && !p.keeper);
const clone = s => ({ ...s, players: s.players.map(p => ({ ...p })), done: s.done ? { ...s.done } : null });

/* Chance of scoring from a point, given who is in the way. */
function xg(s, x, y) {
  const d = Math.max(1, hyp(GOAL.x - x, GOAL.y - y));
  const ang = Math.abs(Math.atan2(37.66 - y, 105 - x) - Math.atan2(30.34 - y, 105 - x));
  let p = 1 / (1 + Math.exp(-(-1.82 + 2.2 * ang - 0.1 * d)));
  const ux = (GOAL.x - x) / d, uy = (GOAL.y - y) / d;
  for (const q of s.players) {
    if (q.side !== 'D') continue;
    const dx = q.x - x, dy = q.y - y, al = dx * ux + dy * uy, pe = Math.abs(dx * uy - dy * ux);
    if (q.keeper) { if (hyp(dx, dy) < 4) p *= 0.75; continue; }
    if (al > 0.3 && al < d) p *= 1 - 0.7 * Math.exp(-((pe / 1.1) ** 2));
    if (hyp(dx, dy) < 1.8) p *= 0.75;
  }
  return p;
}
/* Can a pass from a to b be reached first by a defender? Rough chance it arrives. */
function lane(s, a, b) {
  const L = Math.max(1, dist(a, b)); let ok = 0.96 - Math.max(0, L - 18) * 0.012;
  for (const q of s.players) {
    if (q.side !== 'D' || q.stun > 0.4) continue;
    const t = clamp(((q.x - a.x) * (b.x - a.x) + (q.y - a.y) * (b.y - a.y)) / (L * L), 0, 1);
    const gap = hyp(a.x + t * (b.x - a.x) - q.x, a.y + t * (b.y - a.y) - q.y) - 0.9;
    const m = gap - Math.max(0, t * L / BALL - REACT) * 5;
    ok *= 1 / (1 + Math.exp(-1.8 * m - 0.4));
  }
  return ok;
}
function steer(p, tx, ty, vmax) {
  if (p.stun > 0) { p.stun -= DT; tx = p.x; ty = p.y; }
  const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy), v = Math.min(vmax, d / 0.25);
  let ax = (d ? dx / d * v : 0) - p.vx, ay = (d ? dy / d * v : 0) - p.vy;
  const a = hyp(ax, ay), m = ACC * DT; if (a > m) { ax *= m / a; ay *= m / a; }
  p.vx += ax; p.vy += ay; p.x += p.vx * DT; p.y += p.vy * DT;
}
function offsideLine(s) {
  const xs = s.players.filter(p => p.side === 'D').map(p => p.x).sort((a, b) => b - a);
  return Math.max(xs.length > 1 ? xs[1] : 0, 52.5);
}
/* Play one beat. orders: {id: {t, x, y, to, off}}. opts.delay: seconds the carrier loses to a disguise. */
function resolve(s0, orders, R, rec, delay) {
  const s = clone(s0), P = s.players, ev = [], frames = rec ? [] : null;
  let h = get(s, s.holder), ball = { x: h.x, y: h.y }, flying = null, loose = false;
  const o = orders[h.id] || { t: 'hold' }, tried = {}, from = h;
  const seen = []; // carrier's recent positions, so that defenders react late
  const snap = () => rec && frames.push({ p: P.map(p => [p.x, p.y]), b: [ball.x, ball.y] });
  const lose = (q, how) => { s.done = { type: 'lost', by: q.id, how }; ev.push({ t: how, who: q.id }); };
  snap();
  if (o.t === 'shoot') {
    const v = xg(s, h.x, h.y), goal = R() < v;
    s.done = { type: 'shot', xg: v, goal }; ev.push({ t: 'shot', xg: v, goal }); s.beat++;
    return { state: s, events: ev, frames };
  }
  const max = 26;
  for (let i = 0; i < max; i++) {
    if (i >= STEPS && !flying && !loose) break;
    if (o.t === 'pass' && i === 1 && !flying && !loose) {
      const r = get(s, o.to), ro = orders[r.id] || { t: 'hold' };
      if (s.obj.type === 'goal' && r.x > Math.max(offsideLine(s), h.x) + 0.2) { s.done = { type: 'offside' }; ev.push({ t: 'offside', who: r.id }); snap(); break; }
      let ax = r.x, ay = r.y;
      for (let k = 0; k < 3; k++) {
        const t = hyp(ax - h.x, ay - h.y) / BALL + 0.15, tx = ro.x ?? r.x, ty = ro.y ?? r.y, D = hyp(tx - r.x, ty - r.y);
        const g = Math.min(D, r.vx || r.vy ? 6 * t : 5 * t * Math.min(1, t + 0.35)); ax = r.x + (D ? (tx - r.x) / D * g : 0); ay = r.y + (D ? (ty - r.y) / D * g : 0);
      }
      const L = hyp(ax - h.x, ay - h.y), near = Math.min(...outfield(s, 'D').map(q => dist(q, h)));
      const e = L * 0.03 * (near < 2 ? 1.8 : 1);
      ax += (R() + R() - 1) * e * 1.5; ay += (R() + R() - 1) * e * 1.5;
      const l2 = Math.max(0.1, hyp(ax - h.x, ay - h.y));
      flying = { x: ax, y: ay, ux: (ax - h.x) / l2, uy: (ay - h.y) / l2, left: l2, to: r.id }; s.holder = null; ev.push({ t: 'pass', who: h.id, to: r.id });
    }
    seen.push([ball.x, ball.y]);
    const late = seen[Math.max(0, seen.length - 1 - Math.round(REACT / DT))];
    for (const p of P) {
      const q = orders[p.id] || { t: 'hold' }; let tx = p.x, ty = p.y, v = p.spd;
      if (p.keeper) {
        const d = hyp(GOAL.x - ball.x, GOAL.y - ball.y); let out = clamp(d * 0.16, 0.8, 4.5);
        if (d < 15 && !P.some(z => z.side === 'D' && !z.keeper && z.x > ball.x)) out = d * 0.4;
        tx = GOAL.x + (ball.x - GOAL.x) / Math.max(1, d) * out; ty = GOAL.y + (ball.y - GOAL.y) / Math.max(1, d) * out; v = 5;
        if ((flying || loose) && dist(p, ball) < 8 && ball.x > 93) { tx = ball.x; ty = ball.y; v = 6; }
      } else if (loose) { tx = ball.x; ty = ball.y; }
      else if (flying && p.id === flying.to) { tx = flying.x; ty = flying.y; }
      else if (p.side === 'A') {
        if (p.id === s.holder) { v *= CARRY; if (q.t === 'move' && i * DT >= (delay || 0)) { tx = q.x; ty = q.y; } }
        else if (q.x != null) { tx = q.x; ty = q.y; }
      } else {
        const g = Math.max(1, hyp(GOAL.x - late[0], GOAL.y - late[1])), line = s.obj.type === 'line';
        const ux = line ? 1 : (GOAL.x - late[0]) / g, uy = line ? 0 : (GOAL.y - late[1]) / g;
        if (q.t === 'tackle') { const c = s.holder && get(s, s.holder), k = c ? Math.min(0.45, dist(p, c) / 8) : 0; tx = late[0] + (c ? c.vx * k : 0); ty = late[1] + (c ? c.vy * k : 0); }
        else if (q.t === 'contain') { const c = s.holder && get(s, s.holder), k = 0.22, gap = Math.min(1.5, g * 0.5), f = q.off || 0; tx = late[0] + ux * gap - uy * f + (c ? c.vx * k : 0); ty = late[1] + uy * gap + ux * f + (c ? c.vy * k : 0); }
        else if (q.t === 'drop') { tx = late[0] + ux * Math.min(5.5, g * 0.6); ty = late[1] + uy * Math.min(5.5, g * 0.6); }
        else if (q.t === 'mark' || q.t === 'lane') {
          const m = get(s0, q.to), c = P.find(z => z.id === q.to) || m;
          if (q.t === 'mark') { const mg = Math.max(1, hyp(GOAL.x - c.x, GOAL.y - c.y)); tx = c.x + (line ? 1.5 : (GOAL.x - c.x) / mg * 1.5); ty = c.y + (line ? 0 : (GOAL.y - c.y) / mg * 1.5); }
          else { tx = late[0] + (c.x - late[0]) * 0.55; ty = late[1] + (c.y - late[1]) * 0.55; }
        } else if (q.x != null) { tx = q.x; ty = q.y; }
        if (i * DT < REACT && q.t !== 'hold') { tx = p.x + p.vx * 0.3; ty = p.y + p.vy * 0.3; }
      }
      steer(p, tx, ty, v);
      p.x = clamp(p.x, 0.5, 104.6); p.y = clamp(p.y, s.lane[0], s.lane[1]);
    }
    if (flying) {
      const st = Math.min(BALL * DT, flying.left); ball = { x: ball.x + flying.ux * st, y: ball.y + flying.uy * st }; flying.left -= st;
      const r = get(s, flying.to);
      for (const q of P) if (q.side === 'D' && !(q.stun > 0) && !tried['b' + q.id] && dist(q, ball) < (q.keeper ? 1.5 : 0.95)) { tried['b' + q.id] = 1; if (R() < 0.72) { lose(q, 'intercepted'); break; } }
      if (s.done) { snap(); break; }
      if (dist(r, ball) < 1.1 && flying.left < 4) { if (R() < 0.96) { s.holder = r.id; ev.push({ t: 'received', who: r.id }); flying = null; } else { loose = true; flying = null; } }
      else if (flying.left <= 0.01) { flying = null; loose = true; }
    } else if (loose) {
      const c = P.filter(p => !(p.stun > 0)).sort((a, b) => dist(a, ball) - dist(b, ball))[0];
      if (c && (dist(c, ball) < 0.9 || i === max - 1)) { if (c.side === 'D') { lose(c, 'intercepted'); snap(); break; } s.holder = c.id; loose = false; ev.push({ t: 'received', who: c.id }); }
    }
    h = s.holder ? get(s, s.holder) : null;
    if (h) {
      ball = { x: h.x, y: h.y };
      for (const q of P) {
        if (q.side !== 'D' || q.stun > 0 || tried[q.id]) continue;
        const d = dist(q, h), going = orders[q.id] && orders[q.id].t === 'tackle';
        if (d > (going ? 1.5 : 1.3)) continue;
        tried[q.id] = 1;
        const goalside = hyp(GOAL.x - q.x, GOAL.y - q.y) < hyp(GOAL.x - h.x, GOAL.y - h.y), hv = hyp(h.vx, h.vy);
        const rel = hyp(q.vx - h.vx, q.vy - h.vy), help = P.some(z => z.side === 'D' && z !== q && !z.keeper && dist(z, h) < 3);
        let w = (going ? 0.5 : 0.17) + (q.tkl - h.ctl) * 0.3 + (goalside ? 0.05 : -0.18) + (help ? 0.12 : 0);
        if (going) w += -Math.max(0, rel - 4) * 0.045 + (hv < 2 ? 0.05 : 0) - (o.t === 'hold' && h === from ? 0.14 : 0);
        if (R() < clamp(w, 0.02, 0.85)) { lose(q, 'tackled'); break; }
        if (going) { q.stun = 0.8; q.vx *= 0.3; q.vy *= 0.3; ev.push({ t: 'beaten', who: q.id }); }
        else if (goalside && hv > 1 && ((q.x - h.x) * h.vx + (q.y - h.y) * h.vy) / (d * hv || 1) > 0.5) { h.vx *= 0.35; h.vy *= 0.35; ev.push({ t: 'held up', who: q.id }); }
      }
      if (!s.done && s.obj.type === 'line' && h.x >= s.obj.x) { s.done = { type: 'through' }; ev.push({ t: 'through', who: h.id }); }
    }
    snap();
    if (s.done) break;
  }
  if (!s.done && !s.holder) { const c = P.filter(p => !p.keeper).sort((a, b) => dist(a, ball) - dist(b, ball))[0]; if (c.side === 'D') lose(c, 'intercepted'); else { s.holder = c.id; ev.push({ t: 'received', who: c.id }); } }
  s.beat++;
  if (!s.done && s.beat >= s.beats) s.done = { type: 'time' };
  return { state: s, events: ev, frames };
}

const worth = (s, d) => d.type === 'shot' ? d.xg : d.type === 'through' ? 1 : d.type === 'lost' ? (s.obj.type === 'line' ? -0.15 : -0.02) : 0;
const reach = (s, p) => (s.holder === p.id ? 0.85 : 1) * 5 + hyp(p.vx, p.vy) * 0.35;

/* Direction words from the player's own view: 'L' and 'R' facing the goal (or the line). */
function axes(s, p) {
  if (s.obj.type === 'line') return { fx: 1, fy: 0 };
  const d = Math.max(1, hyp(GOAL.x - p.x, GOAL.y - p.y)); return { fx: (GOAL.x - p.x) / d, fy: (GOAL.y - p.y) / d };
}
function intent(s, order) {
  const h = get(s, s.holder); if (!order || order.t === 'hold') return 'hold';
  if (order.t !== 'move') return order.t;
  const { fx, fy } = axes(s, h), dx = order.x - h.x, dy = order.y - h.y, d = hyp(dx, dy); if (d < 1) return 'hold';
  const f = (dx * fx + dy * fy) / d, l = (-dx * fy + dy * fx) / d;
  return f < -0.35 ? 'back' : l > 0.4 ? 'left' : l < -0.4 ? 'right' : 'forward';
}
const INTENTS = ['left', 'right', 'forward', 'back', 'pass', 'shoot', 'hold'];

function moves(s, p, dirs, far) {
  const { fx, fy } = axes(s, p), r = reach(s, p) * (far || 1);
  return dirs.map(a => { const c = Math.cos(a), n = Math.sin(a); return { t: 'move', x: clamp(p.x + (fx * c - fy * n) * r, 1, 104), y: clamp(p.y + (fy * c + fx * n) * r, s.lane[0], s.lane[1]) }; });
}
function attackRows(s) {
  const h = get(s, s.holder), m = outfield(s, 'A').find(p => p.id !== h.id), rows = [];
  const own = [...moves(s, h, [0, 0.7, -0.7, 1.35, -1.35, Math.PI]), { t: 'hold' }];
  if (s.obj.type === 'goal') rows.push({ [h.id]: { t: 'shoot' } });
  if (!m) return rows.concat(own.map(o => ({ [h.id]: o })));
  const runs = [...moves(s, m, [0, 0.9, -0.9], 1.2)]; const dx = h.x - m.x, dy = h.y - m.y, d = Math.max(1, hyp(dx, dy));
  runs.push({ t: 'move', x: m.x + dx / d * 3, y: m.y + dy / d * 3 });
  for (const o of own) for (const r of runs) rows.push({ [h.id]: o, [m.id]: r });
  for (const r of runs) rows.push({ [h.id]: { t: 'pass', to: m.id }, [m.id]: r });
  return rows;
}
function defendRows(s) {
  const h = get(s, s.holder), m = outfield(s, 'A').find(p => p.id !== h.id), D = outfield(s, 'D');
  const on = [{ t: 'tackle' }, { t: 'contain', off: 0 }, { t: 'contain', off: 1.4 }, { t: 'contain', off: -1.4 }, { t: 'drop' }];
  if (D.length === 1) return on.map(o => ({ [D[0].id]: o }));
  const off = [{ t: 'mark', to: m.id }, { t: 'lane', to: m.id }, { t: 'drop' }, { t: 'tackle' }];
  const [a, b] = dist(D[0], h) <= dist(D[1], h) ? D : [D[1], D[0]], rows = [];
  for (const x of on.slice(0, 4)) for (const y of off) rows.push({ [a.id]: x, [b.id]: y });
  for (const x of [on[0], on[1]]) rows.push({ [b.id]: x, [a.id]: off[0] });
  return rows;
}
/* Quick sensible play, used to look ahead to the end of a round. */
function quickAttack(s, R) {
  const h = get(s, s.holder), m = outfield(s, 'A').find(p => p.id !== h.id), left = s.beats - s.beat, goal = s.obj.type === 'goal';
  const now = goal ? xg(s, h.x, h.y) : 0;
  if (goal && (left <= 1 || now > 0.09 + 0.035 * left)) return { [h.id]: { t: 'shoot' } };
  let best = null, bv = -9; const at = (x, y) => {
    let near = 99; for (const q of s.players) if (q.side === 'D' && !(q.stun > 0.3)) near = Math.min(near, hyp(q.x - x, q.y - y));
    return (goal ? xg(s, x, y) * 3 + x * 0.004 : (x - s.obj.x) * 0.06) - 0.35 * Math.exp(-((near / 1.8) ** 2));
  };
  for (const o of moves(s, h, [0, 0.7, -0.7, 1.35, -1.35])) { const v = at(o.x, o.y) + R() * 0.08; if (v > bv) { bv = v; best = { [h.id]: o }; } }
  if (m) {
    const run = moves(s, m, [0, 0.8, -0.8]).sort((a, b) => at(b.x, b.y) - at(a.x, a.y))[0]; best[m.id] = run;
    if (!goal || m.x <= Math.max(offsideLine(s), h.x)) { const v = at(run.x, run.y) - (1 - lane(s, h, run)) * 0.4 - 0.02 + R() * 0.08; if (v > bv) best = { [h.id]: { t: 'pass', to: m.id }, [m.id]: run }; }
  }
  return best;
}
function quickDefend(s, R) {
  const h = get(s, s.holder), m = outfield(s, 'A').find(p => p.id !== h.id), D = outfield(s, 'D');
  const on = R() < 0.3 ? { t: 'tackle' } : { t: 'contain', off: (R() - 0.5) * 2 };
  if (D.length === 1) return { [D[0].id]: on };
  const [a, b] = dist(D[0], h) <= dist(D[1], h) ? D : [D[1], D[0]];
  return { [a.id]: on, [b.id]: { t: R() < 0.7 ? 'mark' : 'lane', to: m.id } };
}
/* Average result of a pair of choices, played to the end n times. */
function value(s, a, d, n, seed, delay) {
  let sum = 0;
  for (let k = 0; k < n; k++) {
    const R = rng(seed + k * 7919); let r = resolve(s, { ...a, ...d }, R, false, delay).state;
    while (!r.done) r = resolve(r, { ...quickAttack(r, R), ...quickDefend(r, R) }, R).state;
    sum += worth(r, r.done);
  }
  return sum / n;
}
const dot = (a, b) => { let t = 0; for (let i = 0; i < a.length; i++) t += a[i] * b[i]; return t; };
/* Mixed strategies for a hidden-choice game, by regret matching. */
function solve(M, iters) {
  const n = M.length, m = M[0].length, ra = Array(n).fill(0), rd = Array(m).fill(0), sa = Array(n).fill(0), sd = Array(m).fill(0);
  const norm = r => { let t = 0; const o = r.map(v => { v = v > 0 ? v : 0; t += v; return v; }); return t ? o.map(v => v / t) : o.map(() => 1 / o.length); };
  for (let k = 0; k < iters; k++) {
    const p = norm(ra), q = norm(rd), ua = M.map(r => dot(r, q)), ud = q.map((_, j) => { let t = 0; for (let i = 0; i < n; i++) t += p[i] * M[i][j]; return t; });
    const v = dot(p, ua);
    for (let i = 0; i < n; i++) { ra[i] += ua[i] - v; sa[i] += p[i]; } for (let j = 0; j < m; j++) { rd[j] += v - ud[j]; sd[j] += q[j]; }
  }
  return { p: sa.map(v => v / iters), q: sd.map(v => v / iters) };
}
function softmin(v, T) { const lo = Math.min(...v), w = v.map(x => Math.exp(-(x - lo) / T)), t = w.reduce((a, b) => a + b); return w.map(x => x / t); }
const ACCURATE = 0.75, DISGUISED = 0.35;

/* Study a position: every sensible choice for both sides, scored against each other. */
function analyse(s, o) {
  o = o || {}; const n = o.n || 6, seed = o.seed || 1, unit = s.obj.type === 'line' ? 6 : 1;
  const A = attackRows(s).concat(o.attack ? [o.attack] : []), D = defendRows(s).concat(o.defend ? [o.defend] : []);
  const M = A.map((a, i) => D.map(d => value(s, a, d, n, seed, o.attack && i === A.length - 1 ? o.delay : 0)));
  const nA = o.attack ? A.length - 1 : A.length, nD = o.defend ? D.length - 1 : D.length;
  const eq = solve(M.slice(0, nA).map(r => r.slice(0, nD)), 400);
  const kinds = A.map(a => intent(s, a[s.holder]));
  let prior = eq.p.map(p => 0.75 * p + 0.25 / nA);
  if (o.habits) { // lean towards what this person usually does
    const cnt = {}; kinds.slice(0, nA).forEach(k => cnt[k] = (cnt[k] || 0) + 1);
    const tot = INTENTS.reduce((t, k) => t + (o.habits[k] || 0), 0), w = Math.min(0.5, tot / 40);
    if (tot) prior = prior.map((p, i) => (1 - w) * p + w * (o.habits[kinds[i]] || 0) / tot / cnt[kinds[i]]);
  }
  const post = (cue, acc) => { const w = prior.map((p, i) => p * (kinds[i] === cue ? acc : (1 - acc) / 6)), t = w.reduce((a, b) => a + b) || 1; return w.map(v => v / t); };
  const cost = (w, j) => { let t = 0; for (let i = 0; i < nA; i++) t += w[i] * M[i][j]; return t; };
  return { A, D, M, nA, nD, eq, kinds, post, cost, unit, prior };
}
/* How good is each attacking choice, against a defender who reads its cue? */
function gradeAttack(s, an, acc) {
  const T = 0.012 * an.unit, resp = {};
  const reply = c => resp[c] || (resp[c] = softmin(an.D.slice(0, an.nD).map((_, j) => an.cost(an.post(c, ACCURATE), j)), T));
  return an.A.map((a, i) => { const k = i === an.nA ? acc : ACCURATE, r = an.M[i].slice(0, an.nD); return k * dot(r, reply(an.kinds[i])) + (1 - k) * dot(r, an.eq.q); });
}
const gradeDefend = (an, cue) => { const w = an.post(cue, ACCURATE); return an.D.map((_, j) => an.cost(w, j)); };
/* Second, more careful look at the leading options and the one chosen, with fresh random numbers. */
function review(s, an, side, w, chosen, delay, n, acc) {
  const att = side === 'A', rows = att ? an.A : an.D, base = att ? gradeAttack(s, an, acc || ACCURATE) : gradeDefend(an, w.cue);
  const N = att ? an.nA : an.nD, idx = [...Array(N).keys()].sort((a, b) => att ? base[b] - base[a] : base[a] - base[b]).slice(0, 6);
  if (chosen != null && !idx.includes(chosen)) idx.push(chosen);
  const sharp = k => { // weights of the other side's replies, trimmed to those that matter
    let q; if (att) { const c = k === an.nA && (acc || ACCURATE) < 0.5, r = softmin(an.D.slice(0, an.nD).map((_, j) => an.cost(an.post(an.kinds[k], ACCURATE), j)), 0.012 * an.unit), a = c ? DISGUISED : ACCURATE; q = r.map((v, j) => a * v + (1 - a) * an.eq.q[j]); }
    else q = an.post(w.cue, ACCURATE);
    const top = q.map((v, j) => [v, j]).sort((a, b) => b[0] - a[0]).slice(0, 12), t = top.reduce((a, b) => a + b[0], 0); return top.map(([v, j]) => [v / t, j]);
  };
  const out = idx.map(i => { let v = 0; for (const [p, j] of sharp(i)) { const m = Math.max(4, Math.round(n * p * 3)); v += p * (att ? value(s, rows[i], an.D[j], m, 90001, i === an.nA ? delay : 0) : value(s, an.A[j], rows[i], m, 90001, 0)); } return { i, v, o: rows[i] }; });
  out.sort((a, b) => att ? b.v - a.v : a.v - b.v); return out;
}
/* Losses are judged against how much is at stake in this position, with a floor for simulation noise. */
function stake(s, an, side, cue) { const g = (side === 'A' ? gradeAttack(s, an, ACCURATE).slice(0, an.nA) : gradeDefend(an, cue).slice(0, an.nD)).sort((a, b) => a - b); return Math.max(an.unit * 0.03, g[Math.floor(g.length * 0.95)] - g[Math.floor(g.length * 0.05)]); }
function verdict(loss, st) { const l = loss / st; return l < 0.12 ? 'Best' : l < 0.28 ? 'Strong' : l < 0.5 ? 'Playable' : l < 0.8 ? 'Inaccurate' : 'Mistake'; }
function pick(w, R) { let r = R(); for (let i = 0; i < w.length; i++) if ((r -= w[i]) <= 0) return i; return w.length - 1; }
function cueFor(s, order, acc, R) { const k = intent(s, order); if (R() < acc) return k; const o = INTENTS.filter(i => i !== k && !(i === 'pass' && outfield(s, 'A').length < 2) && !(i === 'shoot' && s.obj.type === 'line')); return o[Math.floor(R() * o.length)]; }
const TEMP = { 1: 0.06, 2: 0.022, 3: 0.007 };
function aiAttack(s, level, R, seed) {
  const an = analyse(s, { n: level === 1 ? 3 : 6, seed }), w = level === 1 ? softmin(gradeAttack(s, an, ACCURATE).map(v => -v), TEMP[1] * an.unit) : an.eq.p;
  return { orders: an.A[pick(w, R)] };
}
function aiDefend(s, level, cue, R, habits, seed) {
  const an = analyse(s, { n: level === 1 ? 3 : 6, seed, habits: level === 3 ? habits : null });
  const w = softmin(gradeDefend(an, cue), TEMP[level] * an.unit); return { orders: an.D[pick(w, R)] };
}

/* ---------- Scenarios ---------- */
// [role, x, y, vx]; first attacker has the ball. sp: top speed, sk: skill for the role.
const SP = { Winger: 7.9, Fullback: 7.6, 'Wing-back': 7.7, 'Wide midfielder': 7.4, Striker: 7.6, 'False nine': 7.3, 'Attacking midfielder': 7.2, 'Number 8': 7.1, 'Holding midfielder': 6.9, 'Centre-back': 7.1 };
const SC = [
  { k: 'wf', n: 'Winger against fullback', a: [['Winger', 74, 10, 2]], d: [['Fullback', 82, 13, -1]], beats: 5, b: 'The winger has the ball near the touchline with room to run. Help arrives soon.' },
  { k: 'wc', n: 'Centre-back dragged wide', a: [['Winger', 80, 13, 2]], d: [['Centre-back', 86, 17, 0]], beats: 4, b: 'The centre-back has been pulled out to the wing, away from their usual area.' },
  { k: 'sc', n: 'Striker with back to goal', a: [['Striker', 85, 31, -2]], d: [['Centre-back', 87.6, 31.6, -1]], beats: 4, b: 'The ball has just arrived at the striker’s feet, with the centre-back tight behind.' },
  { k: 'fc', n: 'False nine drops off', a: [['False nine', 75, 34, 0]], d: [['Centre-back', 84, 34, -2]], beats: 5, b: 'The false nine has received between the lines. The centre-back must step out or hold.' },
  { k: 'ad', n: 'Number 10 at the edge of the area', a: [['Attacking midfielder', 76, 39, 1]], d: [['Holding midfielder', 82, 37, 0]], beats: 4, b: 'The number 10 has turned towards goal. Only the holding midfielder is in the way.' },
  { k: 'eh', n: 'Number 8 breaking midfield', a: [['Number 8', 50, 32, 2]], d: [['Holding midfielder', 58, 33, -1]], beats: 4, line: 68, lane: [18, 46], b: 'Beat the holding midfielder and the defence is exposed.' },
  { k: 'cs', n: 'Centre-back carrying out', a: [['Centre-back', 24, 24, 1]], d: [['Striker', 32, 25, -1]], beats: 4, line: 42.5, lane: [10, 38], b: 'The centre-back brings the ball out while the striker tries to stop it.' },
  { k: 'ww', n: 'Wing-back up the line', a: [['Wing-back', 44, 8, 2]], d: [['Wide midfielder', 52, 10, -1]], beats: 4, line: 62.5, lane: [0.5, 22], b: 'The touchline limits the wing-back. The wide midfielder can use it as an extra defender.' },
  { k: 'ov', n: 'Winger and overlapping fullback', a: [['Winger', 76, 15, 1], ['Fullback', 68, 6, 5]], d: [['Fullback', 83, 16, 0], ['Wide midfielder', 74, 23, 1]], beats: 5, b: 'The fullback is running outside the winger. The defenders must decide who goes with whom.' },
  { k: 'ss', n: 'Two strikers, two centre-backs', a: [['Striker', 76, 29, 2], ['Striker', 78, 41, 2]], d: [['Centre-back', 85, 30, 1], ['Centre-back', 85, 39, 1]], beats: 4, b: 'A counter-attack with even numbers. Neither side has cover.' },
  { k: 'ts', n: 'Number 10 and striker', a: [['Attacking midfielder', 73, 32, 1], ['Striker', 83, 37, 0]], d: [['Holding midfielder', 79, 33, 0], ['Centre-back', 85.5, 35.5, 0]], beats: 5, b: 'The number 10 looks for the striker, who is marked by the centre-back.' },
  { k: 'fw', n: 'False nine and winger', a: [['False nine', 75, 32, 0], ['Winger', 80, 16, 2]], d: [['Centre-back', 83, 32, -1], ['Fullback', 85, 19, 0]], beats: 5, b: 'If the centre-back follows the false nine, the winger can run into the space behind.' },
  { k: 'bs', n: 'Playing out against two strikers', a: [['Centre-back', 20, 26, 0], ['Holding midfielder', 29, 36, 0]], d: [['Striker', 27, 27, -2], ['Striker', 30, 33, -1]], beats: 4, line: 40, lane: [12, 52], b: 'Play through the first line of the press. Losing the ball here would be costly.' },
  { k: 'mm', n: 'Midfield pairs', a: [['Number 8', 48, 28, 0], ['Number 8', 51, 41, 1]], d: [['Holding midfielder', 55, 30, -1], ['Number 8', 56, 39, 0]], beats: 4, line: 70, lane: [14, 54], b: 'Two against two in the centre. Use each other to get past the line.' },
];
function build(k, seed) {
  const c = SC.find(z => z.k === k), R = rng(seed), flip = R() < 0.5, J = v => (R() - 0.5) * 2 * v, lane0 = c.lane || [0.5, 67.5];
  const mk = side => ([role, x, y, vx], i) => {
    y += J(1.2); return { id: side + i, side, role, x: x + J(1), y: flip ? 68 - y : y, vx, vy: 0, spd: SP[role] + J(0.25), ctl: 0.5 + J(0.12) + (role === 'Centre-back' ? -0.08 : 0), tkl: 0.5 + J(0.12) + (/Striker|Winger/.test(role) ? -0.12 : 0), stun: 0 };
  };
  const players = [...c.a.map(mk('A')), ...c.d.map(mk('D'))];
  if (!c.line) players.push({ id: 'K', side: 'D', keeper: true, role: 'Goalkeeper', x: 102, y: 34, vx: 0, vy: 0, spd: 5, ctl: 0.5, tkl: 0.55, stun: 0 });
  return { key: k, seed, players, holder: 'A0', beat: 0, beats: c.beats, obj: c.line ? { type: 'line', x: c.line } : { type: 'goal' }, lane: flip ? [68 - lane0[1], 68 - lane0[0]] : lane0.slice(), done: null };
}
const api = { DT, GOAL, rng, get, outfield, dist, hyp, clamp, clone, xg, lane: lane, offsideLine, resolve, worth, reach, intent, INTENTS, attackRows, defendRows, quickAttack, quickDefend, value, solve, analyse, gradeAttack, gradeDefend, review, stake, verdict, cueFor, aiAttack, aiDefend, pick, SCENARIOS: SC, build, axes, ACCURATE, DISGUISED };
if (typeof module !== 'undefined') module.exports = api; else root.Engine = api;
})(typeof self !== 'undefined' ? self : this);
