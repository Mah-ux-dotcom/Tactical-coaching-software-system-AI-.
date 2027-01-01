/* Team engine: any number of players, both sides planned together. State + orders + seed give the same result.
   Team A attacks towards x=105, B towards x=0. Plans are written in each team's own view: u = metres from own goal, v = from its right touchline. */
(function (root) {
'use strict';
const Forms = typeof module !== 'undefined' ? require('./formations.js') : root.Forms;
const DT = .1, T = 15, clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = (x, y) => Math.sqrt(x * x + y * y), sig = x => 1 / (1 + Math.exp(-x));
const rng = seed => { let a = seed >>> 0; return () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
const other = t => t === 'A' ? 'B' : 'A', D = (a, b) => hyp(a.x - b.x, a.y - b.y);
const U = (t, x) => t === 'A' ? x : 105 - x, V = (t, y) => t === 'A' ? y : 68 - y; // the same formula turns them back
const SPEED = { GK: 6.4, SW: 7.3, CB: 7.3, FB: 7.8, WB: 7.9, DM: 7.2, CM: 7.4, WM: 7.6, AM: 7.4, IF: 7.6, W: 8.1, F9: 7.5, ST: 7.9 };
const team = (s, t) => s.p.filter(p => p.t === t), by = (s, id) => s.p.find(p => p.id === id);
const clone = s => ({ ...s, p: s.p.map(p => ({ ...p })), out: null });
const BACK = { SW: 1, CB: 1, FB: 1, WB: 1 }, WIDE = { FB: 1, WB: 1, WM: 1, W: 1 }, FRONT = { ST: 1, F9: 1, W: 1, IF: 1, AM: 1 };

/* Named players carry q (skills, -0.5 to 0.5, 0 = typical for the position) and b (habits). Teams can carry tac.pt (team patterns).
   Without them every formula below is unchanged. has = how strongly this player, in this team, likes something. */
const nil = {}, Q = p => p.q || nil, k0 = x => x || 0, nm = p => p.n || Forms.ROLE[p.r].toLowerCase(), the = p => p.n ? p.n : 'the ' + Forms.ROLE[p.r].toLowerCase();
/* Chance that having the ball here leads to a goal soon. */
function threat(u, v) { const c = Math.exp(-(((v - 34) / 13) ** 2)); return .003 + .045 * sig((u - 46) / 6) + .07 * sig((u - 75) / 5) * (.75 + .25 * c) + .17 * sig((u - 92) / 3.5) * c; } // fitted to the goals that followed in 1,800 simulated phases
function shotValue(s, t, p) {
  const u = U(t, p.x), v = V(t, p.y), dx = 105 - u, d = Math.max(1, hyp(dx, 34 - v)); if (d > 32) return .004;
  const ang = Math.abs(Math.atan2(37.66 - v, dx) - Math.atan2(30.34 - v, dx)); let g = sig(-1.55 + 2.2 * ang - .1 * d);
  const gx = t === 'A' ? 105 : 0, ux = (gx - p.x) / d, uy = (34 - p.y) / d;
  for (const q of s.p) if (q.t !== t) { const ax = q.x - p.x, ay = q.y - p.y, al = ax * ux + ay * uy, pe = Math.abs(ax * uy - ay * ux), dd = hyp(ax, ay); if (q.r === 'GK') { const off = al > -1 ? Math.abs(pe) : 9, out = Math.abs(q.x - gx); g *= dd < 4 ? .7 : 1 - clamp(out - 1, 0, 6) * .02; g = Math.min(.95, g * (1 + clamp(off - 1, 0, 6) * .14)); continue; } if (al > .3 && al < d) g *= 1 - .5 * Math.exp(-((pe / 1.1) ** 2)); if (dd < 1.8) g *= .8; }
  if (p.q) g *= d < 19 ? 1 + .4 * k0(p.q.fin) : 1 + .7 * k0(p.q.long); const gk = s.p.find(q => q.t !== t && q.r === 'GK'); if (gk && gk.q) g *= 1 - .2 * k0(gk.q.read); return g;
}
/* Chance that a pass arrives, from each opponent's time to reach its path. */
function passChance(opp, ax, ay, bx, by, loft) {
  const L = Math.max(1, hyp(bx - ax, by - ay)), sp = loft ? 19 : 16; let ok = loft ? clamp(.9 - (L - 20) * .011, .3, .9) : clamp(.985 - Math.max(0, L - 12) * .009, .2, .985);
  const ix = (bx - ax) / L, iy = (by - ay) / L;
  for (const q of opp) {
    if (q.stun > .5) continue; const qx = q.x + q.vx * .2, qy = q.y + q.vy * .2; let al = (qx - ax) * ix + (qy - ay) * iy; if (al < -3) continue;
    if (loft) { const m = hyp(qx - bx, qy - by) - 1.2 - Math.max(0, L / sp - .5) * 4.5; if (m < 4) ok *= sig(1.1 * m + 1.1); continue; }
    al = clamp(al, 0, L); const gap = hyp(ax + ix * al - qx, ay + iy * al - qy) - .8, m = gap - Math.max(0, al / sp - .25) * 5.5; if (m < 3) ok *= sig(1.9 * m + .9);
  }
  return ok;
}
const nearest = (L, x, y) => { let b = 99, w = null; for (const q of L) { if (q.stun > .5) continue; const d = hyp(q.x + q.vx * .2 - x, q.y + q.vy * .2 - y); if (d < b) { b = d; w = q; } } return [b, w]; };
const open = d => .28 + .8 * (1 - Math.exp(-d / 3.5));
function offside(s, t) { const o = other(t); let a = 105, b = 105; for (const q of s.p) if (q.t === o) { const k = 105 - U(t, q.x); if (k < a) { b = a; a = k; } else if (k < b) b = k; } return Math.max(105 - b, 52.5, U(t, s.b.x)); }

/* ---------- Shape: where each player belongs, from formation + philosophy + where the ball is ---------- */
function home(s, p, ball, inPoss) {
  const t = p.t, k = s.tac[t], bu = U(t, ball.x), bv = V(t, ball.y);
  if (p.r === 'GK') return inPoss ? { u: clamp(bu * .2, 4, 8 + 14 * k.line), v: 34 + (bv - 34) * .15 } : { u: clamp(bu * .16 - 1, 1.5, 4 + 13 * k.line), v: 34 + (bv - 34) * clamp(.3 - bu * .004, .05, .3) };
  let u, v;
  if (inPoss) {
    const line = clamp(bu * .62 - 5 + (k.line - .5) * 12, 9, 56), len = 34 + 12 * (1 - k.compact) + 6 * k.direct; u = line + p.d / 100 * len;
    v = 34 + (p.w - 50) / 100 * (46 + 24 * k.width) + (bv - 34) * .14;
    if (p.r === 'FB' || p.r === 'WB') { if (k.fb === 'overlap') u += 15; else if (k.fb === 'invert' && p.r === 'FB') { u += 12; v = 34 + (v - 34) * .38; } if (Math.sign(v - 34) !== Math.sign(bv - 34) && k.fb === 'overlap') u -= 6; }
    if (p.r === 'F9') u -= 7; if (p.r === 'SW' && k.risk > .5) u += 10;
    if (FRONT[p.r]) u = Math.max(u, Math.min(bu + 4, 88)); u = Math.min(u, offside(s, t) - .6, 100);
  } else {
    const line = Math.min(clamp(bu * .6 - 6 + (k.line - .4) * 20, 5, 30 + 24 * k.line), Math.max(4, bu - 2)), len = 33 - 9 * k.compact; u = line + p.d / 100 * len;
    v = 34 + (p.w - 50) / 100 * (54 - 14 * k.compact) + (bv - 34) * (.3 + .25 * k.compact); if (s.mem && s.mem[t]) v += clamp(s.mem[t], -3, 3);
  }
  return { u: clamp(u, 2, 103), v: clamp(v, 1.5, 66.5) };
}
const place = (t, h) => ({ x: U(t, h.u), y: V(t, h.v) });
function create(o) {
  const s = { p: [], b: { x: 52.5, y: 34 }, h: null, beat: 0, since: 9, tac: { A: { ...o.a.ph }, B: { ...o.b.ph } }, f: { A: o.a.f, B: o.b.f }, mem: { A: 0, B: 0 }, out: null }, R = rng(o.seed || 1);
  for (const t of ['A', 'B']) Forms.parse(s.f[t]).forEach((q, i) => i !== (t === 'A' ? o.a : o.b).drop && s.p.push({ id: t + i, t, r: q.r, d: q.d, w: q.w, x: 0, y: 0, vx: 0, vy: 0, sp: SPEED[q.r] + (R() - .5) * .4, stun: 0 }));
  for (const t of ['A', 'B']) { const xi = (t === 'A' ? o.a : o.b).xi; if (xi) cast(s, t, xi); }
  return s;
}
/* Give a team its real players. xi follows the order of the formation. Partners are players who often look for each other. */
function cast(s, t, xi) {
  const L = team(s, t); for (const p of L) { const x = xi[+p.id.slice(1)]; if (!x) continue; p.n = x.n; p.q = x.q; p.b = x.b || nil; p.sp *= 1 + .09 * k0(x.q.pace); }
  for (const p of L) if (p.q) { const x = xi[+p.id.slice(1)]; p.pal = {}; for (const i of x.pal || []) p.pal[t + i] = 1; }
  if (s.tac[t].pt && s.tac[t].pt.rotate) { const F = L.filter(p => FRONT[p.r]), m = L.filter(p => p.r === 'CM' || p.r === 'AM'); const swap = (a, b) => { if (a && b && a !== b && !a.rp && !b.rp) { a.rp = b.id; b.rp = a.id; } }; F.sort((a, b) => a.w - b.w); swap(F[0], F[1]); swap(F[F.length - 1], m.sort((a, b) => b.w - a.w)[0]); }
  return s;
}
/* Put both teams in the shape they would have with the ball at (u, v) of team t. */
function arrange(s, t, u, v, R, j) {
  s.b = { x: U(t, u), y: V(t, v) }; s.h = null;
  for (const k of [0, 1]) for (const p of s.p) { const q = place(p.t, home(s, p, s.b, p.t === t)); p.x = q.x; p.y = q.y; p.vx = p.vy = 0; p.stun = 0; }
  if (R) for (const p of s.p) if (p.r !== 'GK') { p.x = clamp(p.x + (R() - .5) * 2 * (j || 1.5), 1, 104); p.y = clamp(p.y + (R() - .5) * 2 * (j || 1.5), 1, 67); }
  return apart(s);
}
function apart(s, fix) { // real teams: two teammates never start on the same spot
  for (let n = 0; n < 3; n++) for (const t of ['A', 'B']) { const L = team(s, t).filter(p => p.r !== 'GK'); if (!L.some(p => p.n)) continue; L.forEach((p, i) => L.slice(0, i).forEach(q => { const d = D(p, q), need = 5.5; if (d >= need) return; const k = p.y >= q.y ? 1 : -1, m = need - d; if (p === fix) q.y = clamp(q.y - k * m, 1, 67); else if (q === fix) p.y = clamp(p.y + k * m, 1, 67); else { p.y = clamp(p.y + k * m / 2, 1, 67); q.y = clamp(q.y - k * m / 2, 1, 67); } })); }
  return s;
}
const give = (s, p) => { s.h = p.id; s.b = { x: p.x, y: p.y }; return s; };
function restart(s, t, kind) { arrange(s, t, kind === 'kick' ? 51 : 9, 34); const L = team(s, t), g = kind === 'kick' ? L.slice().sort((a, b) => D(a, s.b) - D(b, s.b))[0] : L.find(p => p.r === 'GK'); if (kind === 'kick') { g.x = 52.5; g.y = 34; for (const p of s.p) if (p !== g) { p.x = p.t === 'A' ? Math.min(p.x, 51.5) : Math.max(p.x, 53.5); if (p.t !== t && hyp(p.x - 52.5, p.y - 34) < 9.5) p.x = p.t === 'A' ? 43 : 62; } apart(s, g); } s.since = 5; return give(s, g); }

/* ---------- Habits: what this player likes to do, added to what the situation is worth ---------- */
function passLike(h, m, k, L, loft, ahead, pr, hu, v, tu, tv) {
  const a = h.b || nil, t = k.pt || nil, has = x => (a[x] ? 1 : 0) + (t[x] ? .5 : 0), wide = v < 16 || v > 52; let w = 0;
  if (ahead) w += .006 * has('through') + .003 * has('vertical') + .003 * has('counter') + .002 * has('risk'); if (m.b && m.b.runs && ahead) w += .004;
  if (loft && L > 26) w += .006 * has('longpass') + .006 * has('longball'); if (Math.abs(tv - v) > 28 && hu > 35) w += .008 * has('switch'); if (t.build && hu < 45 && L > 26) w -= .012;
  if (L < 17) w += .004 * has('shortpass') + .004 * has('onetwo') + .002 * has('tempo') + .002 * has('thirdman'); 
  if (wide && hu > 70 && tu > 84 && Math.abs(tv - 34) < 14) w += .010 * has('crosser') + .010 * has('cross') + (m.b && m.b.header ? .005 : 0);
  if (t.wing && (tv < 14 || tv > 54)) w += .004; if (t.f9 && m.r === 'F9') w += .004; if (h.pal && h.pal[m.id]) w += .005; if (t.playmaker && m.b && m.b.vision) w += .004; if (a.risk && pr > 8) w += .003; if (a.calm && pr < 0) w += .001; return w;
}
function carryLike(h, k, a, v, v1, hu, press) {
  const b = h.b || nil, t = k.pt || nil, fwd = Math.cos(a), wide = Math.abs(v - 34) > 13, inside = Math.abs(v1 - 34) < Math.abs(v - 34) - 2, outside = Math.abs(v1 - 34) > Math.abs(v - 34) + 2; let w = 0;
  if (fwd > -.1) { if (b.dribbler) w += press < 5 ? .008 : .004; if (b.carry) w += press > 3 ? .008 : .003; if (b.stepout && press > 5) w += .007; if (t.dribble) w += .002; if (wide && inside) w += .012 * (b.cutin ? 1 : 0) + (t.cutin ? .003 : 0); if (wide && outside && hu > 45) w += b.outside ? .012 : 0; if (wide && !inside && b.pace && hu > 50) w += .003; }
  if (b.pressres && press < 3) w += .004; if (b.poacher || b.shortpass && !b.carry && !b.dribbler) w -= .004; if (b.slow) w -= .002; return w;
}

/* ---------- On the ball ---------- */
function options(s, lite) {
  const h = by(s, s.h), t = h.t, k = s.tac[t], opp = team(s, other(t)), ol = offside(s, t), hu = U(t, h.x), out = [], [press] = nearest(opp, h.x, h.y), back = U(t, h.x), dir = k.pt ? k.direct * .62 : k.direct; // real teams: fewer hopeful long passes
  const lose = (x, y) => threat(105 - U(t, x), V(t, y)) * (.9 - .5 * k.risk) + .006;
  for (const m of s.p) {
    if (m.t !== t || m === h) continue; const mu = U(t, m.x); if (mu > ol + .2 && mu > hu && mu > 52.5) continue;
    const L0 = D(h, m); if (L0 < 4 || L0 > 55) continue;
    const pts = [[m.x + m.vx * .5, m.y + m.vy * .5, 0]]; if (!lite || FRONT[m.r]) if (m.r !== 'GK' && mu + 9 < 101 && mu > hu - 12) pts.push([m.x + (t === 'A' ? 8 : -8), m.y, 1]);
    for (const [x0, y0, ahead] of pts) {
      const x = clamp(x0, 1, 104), y = clamp(y0, 1, 67), L = hyp(x - h.x, y - h.y); let P = passChance(opp, h.x, h.y, x, y, 0) , loft = 0;
      if (L > 20) { const q = passChance(opp, h.x, h.y, x, y, 1); if (q > P) { P = q; loft = 1; } }
      if (press < 2) P *= .95; const [near] = nearest(opp, x, y); if (ahead) P *= clamp(near / 5, .35, 1) * (loft ? .88 : .92); else if (loft) P = Math.min(.98, P * 1.07); // calibrated against played-out beats (test/calibrate.js)
      const g = threat(U(t, x), V(t, y)) * open(near), pr = (U(t, x) - hu); if (h.q || m.q) { const q = h.q || nil, sk = ahead ? k0(q.thr) : loft ? k0(q.lng) : k0(q.pas); P = 1 - (1 - P) * (1 - .55 * sk) * (1 - .25 * k0(Q(m).tec)) * (ahead ? 1 - .35 * k0(Q(m).pace) : 1); P = clamp(P, .02, .985); } const ev = P * g - (1 - P) * lose((h.x + x) / 2, (h.y + y) / 2), like = h.b || k.pt ? passLike(h, m, k, L, loft, ahead, pr, hu, V(t, h.y), U(t, x), V(t, y)) : 0;
      out.push({ t: 'pass', to: m.id, x, y, loft, ahead, P, near, ev, w: ev + .0016 * pr * (dir - .3) + (L < 20 ? .009 * (P - .6) * (1 - dir) : 0) + (m.r === 'GK' ? -.004 : 0) + like });
    }
  }
  const sh = shotValue(s, t, h); if (back > 72) out.push({ t: 'shoot', P: sh, ev: sh, w: sh * (1 + .25 * k.direct) + (h.b ? (h.b.longshot && back < 88 && back > 74 ? .066 * open(press) : 0) + (h.b.finisher || h.b.poacher ? .008 : 0) : 0) });
  for (const a of lite ? [0, .8, -.8] : [0, .7, -.7, 1.5, -1.5, Math.PI]) {
    const x = clamp(h.x + (t === 'A' ? 1 : -1) * Math.cos(a) * 6.5, 1, 104), y = clamp(h.y + Math.sin(a) * 6.5, 1, 67); const [near] = nearest(opp, x, y), mid = nearest(opp, (h.x + x) / 2, (h.y + y) / 2)[0]; const P = h.r === 'GK' ? .5 : clamp(1 - .62 * Math.exp(-((Math.min(near, mid + 1) / 2.6) ** 2)), .3, .985) * (1 - (near > 6.5 ? .05 : .13) * sig((3.1 - press) * 2.2));
    const Pc = h.q ? clamp(1 - (1 - P) * (1 - 1.1 * k0(h.q.drb)), .2, .99) : P, ev = Pc * threat(U(t, x), V(t, y)) * open(near) - (1 - Pc) * lose(x, y); out.push({ t: 'carry', a, x, y, P: Pc, near, ev, w: ev - (k.direct > .7 ? .002 : 0) + (h.b || k.pt ? carryLike(h, k, a, V(t, h.y), V(t, y), hu, press) : 0) });
  }
  const Ph = clamp(1 - .35 * Math.exp(-((press / 2) ** 2)), .5, .97); const eh = Ph * threat(hu, V(t, h.y)) * open(press) - (1 - Ph) * lose(h.x, h.y); out.push({ t: 'hold', P: Ph, near: press, ev: eh, w: eh - .003 + (h.b && (h.b.tempo || h.b.holdup) ? .002 : 0) });
  return out.sort((a, b) => b.w - a.w);
}
function pickBall(s, R, lite) { const L = options(s, lite), T0 = (lite ? .0025 : .0018) * (s.h && by(s, s.h).q ? 2.3 - 1.4 * k0(by(s, s.h).q.calm) : 1); let w = L.slice(0, 6).map(o => Math.exp((o.w - L[0].w) / T0)), r = R() * w.reduce((a, b) => a + b); for (let i = 0; i < w.length; i++) if ((r -= w[i]) <= 0) return L[i]; return L[0]; }

/* ---------- Attackers without the ball ---------- */
function habit(s, p, H, hu, hv, press, ol) { // bends the team position of a named player towards their own way of moving
  const b = p.b, pt = s.tac[p.t].pt || nil, mine = Math.sign(H.v - 34) === Math.sign(hv - 34) || Math.abs(hv - 34) < 8, out = H.v < 34 ? 5 : 63; if (p.r === 'GK') return;
  if (b.drop && FRONT[p.r] && hu < 74) { H.u = Math.max(H.u - 11, Math.min(H.u, hu + 5)); H.v += (34 - H.v) * .2; }
  if (b.roam || pt.free && FRONT[p.r]) H.v += (hv - H.v) * (b.roam ? .32 : .12);
  if (b.wide && hu > 35) H.v += (out - H.v) * .7; else if (b.cutin && hu > 62) H.v += (34 - H.v) * .3;
  if ((b.overlap || pt.overlap) && (p.r === 'FB' || p.r === 'WB' || p.r === 'CB' && b.overlap && Math.abs(H.v - 34) > 10) && mine && hu > 42) { H.u = Math.min(H.u + (b.overlap ? 12 : 7), ol - .6, 97); H.v += (out - H.v) * .5; }
  if (b.stepout && BACK[p.r] && press > 3 && hu > 25) { H.u += 7; }
  if ((b.late || pt.laterun && !BACK[p.r]) && !FRONT[p.r] && hu > 68) { H.u = Math.min(Math.max(H.u, b.late ? 89 : 82), ol - .5); H.v += (34 - H.v) * .4; }
  if (b.poacher && hu > 62) { H.u = Math.min(ol - .5, 96); H.v += (34 - H.v) * .5; }
  H.u = clamp(H.u, 2, 103); H.v = clamp(H.v, 1.5, 66.5);
}
function planAttack(s, R, lite, noBall) {
  const h = by(s, s.h), t = h.t, k = s.tac[t], o = {}, opp = team(s, other(t)), ol = offside(s, t), [press] = nearest(opp, h.x, h.y), hu = U(t, h.x), dir = t === 'A' ? 1 : -1; let runs = 0;
  const depth = U(other(t), h.x) , maxRuns = press > 3 ? 2 : 1, quick = s.since < 4 && k.counter > .5, near = team(s, t).filter(p => p !== h && p.r !== 'GK').sort((a, b) => D(a, h) - D(b, h)).slice(0, 3);
  const turn = k.pt && k.pt.rotate && Math.floor(s.beat / 3) % 2; // rotating teams swap neighbours every few moves
  for (const p of s.p) {
    if (p.t !== t || p === h) continue; const H = home(s, turn && p.rp && by(s, p.rp) ? by(s, p.rp) : p, s.b, true); if (p.b) habit(s, p, H, hu, V(t, h.y), press, ol); let q = { ...place(t, H), why: 'keeps the team shape', k: 'shape' }; const pu = U(t, p.x);
    if (p.r !== 'GK') {
      if (FRONT[p.r] && runs < maxRuns && ol < 90 && pu < ol + .3 && pu > ol - 14 && (quick || R() < .25 + .35 * k.direct + (press > 4 ? .15 : 0) + (p.b ? (p.b.runs ? .3 : 0) - (p.b.drop || p.b.rest ? .2 : 0) - (p.b.holdup ? .1 : 0) : 0))) { runs++; q = { x: U(t, Math.min(ol + 13, 99)), y: p.y + (34 - p.y) * .25, why: 'runs behind the defence', k: 'run' }; }
      else if (quick && FRONT[p.r]) q = { x: p.x + dir * 9, y: p.y, why: 'joins the counter-attack', k: 'run' };
      else if (!lite && near.includes(p) || lite && near[0] === p) { // offer a clear passing lane near home
        let best = -9, b = q; for (const [dx, dy] of [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]]) { const x = clamp((q.x + p.x) / 2 + dx, 1, 104), y = clamp((q.y + p.y) / 2 + dy, 1.5, 66.5), P = passChance(opp, h.x, h.y, x, y, 0), e = P * threat(U(t, x), V(t, y)) * open(nearest(opp, x, y)[0]) + P * .012 - hyp(x - q.x, y - q.y) * .0004; if (e > best) { best = e; b = { x, y, why: 'offers a clear passing angle', k: 'support' }; } } q = b;
      } else if (hu > 78 && (p.r === 'ST' || p.r === 'W' || p.r === 'AM' || p.r === 'IF')) { const far = V(t, h.y) < 34 ? 1 : -1; q = { x: U(t, Math.min(95, Math.max(ol - .5, hu))), y: V(t, 34 + (p.r === 'ST' ? 0 : far * 7)), why: 'attacks the penalty area', k: 'box' }; }
    }
    o[p.id] = { t: 'move', x: clamp(q.x, 1, 104), y: clamp(q.y, 1, 67), why: q.why, k: q.k };
  }
  if (!noBall) { const b = pickBall(s, R, lite); o[h.id] = b; if (b.t === 'pass') o[b.to] = { t: 'move', x: b.x, y: b.y, why: 'moves to receive', k: 'receive' }; }
  return o;
}

/* ---------- Defending as a unit ---------- */
function planDefend(s, R, lite, fix) { // fix: orders already given by the user, which teammates work around
  const h = by(s, s.h), a = h.t, t = other(a), k = s.tac[t], o = {}, us = team(s, t), them = team(s, a), ball = s.b, bu = U(t, ball.x), dir = t === 'A' ? -1 : 1, gx = t === 'A' ? 0 : 105; // dir: towards own goal
  const H = {}, free = new Set(); let fast = s.since < 3;
  const [pd] = nearest(us, h.x, h.y), facing = h.vx * (a === 'A' ? 1 : -1), closed = pd < 2.6 || facing < -1.5;
  for (const p of us) { const Z = home(s, p, ball, false); if (p.b && p.b.rest && FRONT[p.r]) Z.u = Math.min(Z.u + 13, 62); H[p.id] = place(t, Z); if (fix && fix[p.id]) continue; if (p.r !== 'GK') free.add(p); else o[p.id] = { t: 'move', ...H[p.id], why: 'guards the goal and the space behind', k: 'shape' }; }
  // 1. Read the attack: who would hurt us most if the ball got there?
  const danger = them.filter(m => m !== h && m.r !== 'GK').map(m => { const x = m.x + m.vx * .6, y = m.y + m.vy * .6, P = passChance(us, h.x, h.y, x, y, 0), L = hyp(x - h.x, y - h.y), P2 = L > 20 ? passChance(us, h.x, h.y, x, y, 1) : 0; const hab = s.habit && s.habit[m.r] ? 1 + Math.min(.6, s.habit[m.r]) : 1; return { m, x, y, P: Math.max(P, P2), g: threat(U(a, x), V(a, y)) * hab, v: Math.max(P, P2, .25) * threat(U(a, x), V(a, y)) * hab }; }).sort((p, q) => q.v - p.v);
  const wide = V(t, ball.y) < 13 || V(t, ball.y) > 55, trap = wide && bu > 25 && k.press > .45, engage = bu < 42 + 62 * k.press;
  const gd = Math.max(1, hyp(gx - h.x, 34 - h.y)), gix = (gx - h.x) / gd, giy = (34 - h.y) / gd;
  const take = (f) => { let b = 1e9, w = null; for (const p of free) { const c = f(p); if (c < b) { b = c; w = p; } } if (w) free.delete(w); return w; };
  // 2. One player goes to the ball, on a path that hides the most dangerous pass
  const userPress = fix && Object.values(fix).some(q => q.t === 'jockey' || q.t === 'tackle'), marked = new Set(fix ? Object.values(fix).map(q => q.mark) : []); const P1 = userPress ? null : take(p => { const late = (p.x - h.x) * (a === 'A' ? 1 : -1) < 0 ? 3 : 0; return hyp(p.x + p.vx * .35 - h.x, p.y + p.vy * .35 - h.y) + late + (p.r === 'CB' || p.r === 'SW' ? (bu < 30 ? 1 : 6) : 0) + .15 * hyp(H[p.id].x - h.x, H[p.id].y - h.y) + (p.b ? (p.b.rest ? 5 : 0) - (p.b.press ? 1.6 : 0) - (p.b.tackler ? .6 : 0) : 0); });
  if (P1) {
    const near = D(P1, h);
    if (engage || near < 6) {
      const th = danger.find(d => hyp(d.x - h.x, d.y - h.y) < 24) || danger[0]; let sx = gix, sy = giy; if (th) { const L = Math.max(1, hyp(th.x - h.x, th.y - h.y)); sx = gix * .65 + (th.x - h.x) / L * .5; sy = giy * .65 + (th.y - h.y) / L * .5; const n = hyp(sx, sy) || 1; sx /= n; sy /= n; }
      const cover = us.some(q => q !== P1 && q.r !== 'GK' && D(q, h) < 9 && (q.x - h.x) * (gx - h.x) > 0), box = bu < 24, go = near < (box ? 4 : 3.2) && (box || hyp(h.vx, h.vy) < 2.5 || facing < 0 || trap) && cover && R() < (box ? .8 : .35 + .5 * k.press);
      o[P1.id] = { t: go ? 'tackle' : 'jockey', sx, sy, gap: go ? 0 : clamp(near * .35, 1.1, 2.2), fast: 1, why: go ? 'tackles now, because a teammate covers' : th ? `closes the ball and hides the pass to ${the(th.m)}` : 'closes the ball', k: go ? 'tackle' : 'press', see: th && th.m.id };
    } else o[P1.id] = { t: 'move', x: (H[P1.id].x + h.x + gix * 9) / 2, y: (H[P1.id].y + h.y + giy * 9) / 2, why: 'screens the centre and waits for the moment to press', k: 'screen' };
  }
  // 3. Cover behind the first defender
  const P2 = take(p => hyp(p.x - h.x - gix * 6, p.y - h.y - giy * 6) + (p.r === 'ST' ? 5 : 0) + (p.b ? (p.b.rest ? 6 : 0) - (p.b.reader ? 1.2 : 0) : 0));
  if (P2) { const b = H[P2.id], cx = h.x + gix * 6.5, cy = h.y + giy * 6.5, w = hyp(P2.x - cx, P2.y - cy) < 14 ? .75 : .25; o[P2.id] = bu < 20 && D(P2, h) < 4 ? { t: 'jockey', sx: gix, sy: giy, gap: 1.1, fast: 1, why: 'blocks the shot', k: 'press' } : { t: 'move', x: b.x + (cx - b.x) * w, y: b.y + (cy - b.y) * w, fast: fast || w > .5, why: 'covers behind the first defender', k: 'cover' }; }
  // 4. Counter-press or wide trap: two more close the nearest exits
  if ((fast && k.counterpress > .5 && bu > 30) || trap) for (const d of danger.filter(d => hyp(d.x - h.x, d.y - h.y) < 20).sort((p, q) => q.P - p.P).slice(0, k.counterpress > .8 && fast ? 3 : 2)) {
    const ix = h.x + (d.x - h.x) * .62, iy = h.y + (d.y - h.y) * .62, p = take(p => hyp(p.x - ix, p.y - iy) + (p.r === 'CB' ? 6 : 0)); if (!p) break; if (hyp(p.x - ix, p.y - iy) > 15) { free.add(p); continue; }
    o[p.id] = { t: 'move', x: ix, y: iy, fast: 1, why: trap ? `springs the trap by closing the exit to ${the(d.m)}` : `counter-presses and closes ${the(d.m)}`, k: 'trap', see: d.m.id };
  }
  // 5. Mark the most dangerous receivers, goal-side and close enough to intercept
  const reachM = k.mark === 'man' ? 24 : k.mark === 'mixed' ? 15 : 10.5;
  for (const d of danger.slice(0, lite ? 5 : 8)) {
    if (marked.has(d.m.id)) continue; const m = d.m, mu = U(t, m.x), dg = Math.max(1, hyp(gx - d.x, 34 - d.y)), bl = hyp(d.x - h.x, d.y - h.y), tight = k.mark === 'man' ? 1.4 : clamp(1.2 + bl * .07 + Math.max(0, mu - 25) * .04, 1.3, 4.5);
    const tx = d.x + (gx - d.x) / dg * tight + (h.x - d.x) / Math.max(1, bl) * .5, ty = d.y + (34 - d.y) / dg * tight + (h.y - d.y) / Math.max(1, bl) * .8;
    const p = take(p => hyp(p.x - tx, p.y - ty) + .7 * hyp(H[p.id].x - tx, H[p.id].y - ty) + (FRONT[p.r] && mu < 35 ? 6 : 0)); if (!p) break;
    if (hyp(H[p.id].x - tx, H[p.id].y - ty) > reachM || (mu > bu + 14 && k.mark !== 'man')) { free.add(p); continue; }
    o[p.id] = { t: 'move', x: tx, y: ty, mark: m.id, fast: fast || d.v > .02 || hyp(m.vx, m.vy) > 4, why: `marks ${the(m)}, staying between them and the goal`, k: 'mark', see: m.id };
  }
  // 6. Everyone else holds the block but leans into the likeliest passing lane
  for (const p of free) { const b = H[p.id]; let x = b.x, y = b.y, why = 'holds the block', kk = 'shape', see;
    if (!BACK[p.r]) for (const d of danger.slice(0, 3)) { const L = Math.max(1, hyp(d.x - h.x, d.y - h.y)), al = clamp(((b.x - h.x) * (d.x - h.x) + (b.y - h.y) * (d.y - h.y)) / (L * L), .25, .85), ix = h.x + al * (d.x - h.x), iy = h.y + al * (d.y - h.y); if (hyp(ix - b.x, iy - b.y) < 7) { x = ix; y = iy; why = `blocks the passing lane to ${the(d.m)}`; kk = 'lane'; see = d.m.id; break; } }
    o[p.id] = { t: 'move', x, y, fast, why, k: kk, see }; }
  // 7. The back line moves together: step up when the ball is closed down, drop when it is free
  const line = us.filter(p => BACK[p.r]); if (line.length > 1) {
    const step = closed ? 1.5 : pd > 5 && facing > -.5 && bu > 25 ? -3.5 * (1.2 - k.line * .5) : 0; const hold = line.filter(p => o[p.id] && o[p.id].t === 'move'); if (hold.length > 1) {
      const us_ = hold.map(p => U(t, o[p.id].x)).sort((x, y) => x - y), base = us_[Math.floor(us_.length / 2)];
      for (const p of hold) { const q = o[p.id], uu = U(t, q.x); if (q.k === 'shape' || (q.k === 'mark' && uu > base && bu > 20)) { q.x = U(t, clamp(uu * .45 + base * .55 + step, 2, 60)); if (q.k === 'shape') q.why = step > 0 ? 'steps up with the line, because the ball is under pressure' : step < 0 ? 'drops with the line, because the passer has time' : 'holds the line with the other defenders'; } }
    } }
  for (const id in o) { const q = o[id]; if (q.x != null) { q.x = clamp(q.x, 1, 104); q.y = clamp(q.y, 1, 67); } }
  return o;
}

/* ---------- One beat ---------- */
function steer(p, tx, ty, v) { if (p.stun > 0) { p.stun -= DT; tx = p.x; ty = p.y; } const dx = tx - p.x, dy = ty - p.y, d = hyp(dx, dy), sp = Math.min(v, d / .3); let ax = (d ? dx / d * sp : 0) - p.vx, ay = (d ? dy / d * sp : 0) - p.vy; const a = hyp(ax, ay), m = (ax * p.vx + ay * p.vy < 0 ? 9.5 : 6.5) * DT; // players brake harder than they accelerate
  if (a > m) { ax *= m / a; ay *= m / a; } p.vx += ax; p.vy += ay; p.x = clamp(p.x + p.vx * DT, .5, 104.5); p.y = clamp(p.y + p.vy * DT, .5, 67.5); }
function resolve(s0, o, R, rec) {
  const s = clone(s0), P = s.p, ev = [], fr = rec ? [] : null; let h = by(s, s.h), t = h.t, fly = null, loose = false; const ho = o[h.id] || { t: 'hold' }, tried = {}; s.b = { x: h.x, y: h.y };
  const snap = () => rec && fr.push({ p: P.map(p => [p.x, p.y]), b: [s.b.x, s.b.y] }); snap();
  const won = (q, how) => { ev.push({ t: how, who: q.id }); s.h = q.id; h = q; t = q.t; fly = null; loose = false; s.since = -1; s.b = { x: q.x, y: q.y }; };
  if (ho.t === 'shoot') { const v = shotValue(s, t, h), goal = R() < v; s.out = { type: 'shot', xg: v, goal, t, who: h.id }; s.beat++; return { state: s, events: [{ t: goal ? 'goal' : 'shot', who: h.id, xg: v }], frames: fr }; }
  const start = h.id; let turned = false;
  for (let i = 0; i < 34; i++) {
    if (i >= T && !fly && !loose) break;
    if (ho.t === 'pass' && i === 2 && s.h === start && !fly) {
      const r = by(s, ho.to), ru = U(t, r.x); if (ru > offside(s, t) + .3 && ru > 52.5) { s.out = { type: 'offside', t, who: r.id }; ev.push({ t: 'offside', who: r.id }); break; }
      const near = nearest(P.filter(q => q.t !== t), h.x, h.y)[0], L = hyp(ho.x - h.x, ho.y - h.y), e = L * (ho.loft ? .05 : .028) * (near < 2 ? 1.7 - .8 * k0(Q(h).tec) : 1) * (1 - .9 * k0(ho.ahead ? Q(h).thr : ho.loft ? Q(h).lng : Q(h).pas)), x = clamp(ho.x + (R() + R() - 1) * e * 1.5, .5, 104.5), y = clamp(ho.y + (R() + R() - 1) * e * 1.5, .5, 67.5), l = Math.max(.1, hyp(x - h.x, y - h.y)), sp = ho.loft ? 19 : 16;
      fly = { x, y, ux: (x - h.x) / l, uy: (y - h.y) / l, left: l, L: l, sp, loft: ho.loft, to: r.id, at: i, cut: {} }; s.h = null; ev.push({ t: 'pass', who: h.id, to: r.id, loft: ho.loft });
      for (const q of P) if (q.t !== t && !(q.stun > 0)) { // can this defender read the pass and get there?
        let b = null; for (let a = ho.loft ? l : 2; a <= l; a += 1.5) { const px = h.x + fly.ux * a, py = h.y + fly.uy * a, m = a / sp - .25 - Math.max(0, hyp(q.x - px, q.y - py) - .7) / 5.8; if (m > -.12 && (!b || m > b.m + .05)) b = { x: px, y: py, m }; } if (b) fly.cut[q.id] = b; }
      let close = null, cd = 12; for (const q of P) if (q.t !== t && q.r !== 'GK' && !fly.cut[q.id]) { const d = hyp(q.x - x, q.y - y); if (d < cd) { cd = d; close = q; } } if (close) fly.cut[close.id] = { x: x + (U(close.t, 0) - x) / 60, y };
    }
    const h0 = s.h && by(s, s.h), hp = h0 && { id: h0.id, x: h0.x, y: h0.y, vx: h0.vx, vy: h0.vy }; // everyone reacts to the same moment
    for (const p of P) { p.ox = p.x; p.oy = p.y; }
    for (const p of P) {
      const q = o[p.id] || { t: 'hold' }; let tx = p.x, ty = p.y, v = p.sp * (q.fast || q.k === 'run' || q.k === 'receive' || q.k === 'user' ? 1 : .78);
      if (loose) { if (D(p, s.b) < 14) { tx = s.b.x; ty = s.b.y; v = p.sp; } } else if (fly && p.id === fly.to) { tx = fly.x; ty = fly.y; v = p.sp; }
      else if (fly && fly.cut[p.id] && i > fly.at + 2) { tx = fly.cut[p.id].x; ty = fly.cut[p.id].y; v = p.sp; }
      else if (p.id === s.h) { v = p.sp * .78; if (q.t === 'carry' && !turned) { tx = q.x; ty = q.y; } else if (turned) { tx = p.x + (p.t === 'A' ? 3 : -3); } }
      else if (q.go && i > 3) { tx = p.x + (p.t === 'A' ? 4 : -4); ty = p.y + (34 - p.y) * .05; v = p.sp; } // one-two: pass and go
      else if (q.t === 'jockey' || q.t === 'tackle') { const b = hp || s.b, lead = hp ? Math.min(.45, D(p, hp) / 9) : 0; tx = b.x + (hp ? hp.vx * lead : 0) + q.sx * q.gap; ty = b.y + (hp ? hp.vy * lead : 0) + q.sy * q.gap; v = p.sp; }
      else if (q.mark) { const m = by(s, q.mark); tx = q.x + (m.ox - by(s0, q.mark).x); ty = q.y + (m.oy - by(s0, q.mark).y); } else if (q.x != null) { tx = q.x; ty = q.y; }
      if (i < 2 && p.t !== t) { tx = p.x + p.vx * .3; ty = p.y + p.vy * .3; } steer(p, tx, ty, v);
    }
    if (fly) {
      const st = Math.min(fly.sp * DT, fly.left); s.b = { x: s.b.x + fly.ux * st, y: s.b.y + fly.uy * st }; fly.left -= st; const r = by(s, fly.to), low = !fly.loft || fly.left < 2.5; let cut = null;
      if (low) for (const q of P) if (q.t !== t && !(q.stun > 0) && !tried['b' + q.id] && D(q, s.b) < (q.r === 'GK' ? 1.6 : 1)) { tried['b' + q.id] = 1; if (R() < (fly.loft ? (D(q, s.b) < D(r, s.b) ? .85 : .5) : .7) * (q.q || r.q ? 1 + .4 * k0(Q(q).read) + (fly.loft ? .3 * (k0(Q(q).air) - k0(Q(r).air)) : 0) - .15 * k0(Q(r).tec) : 1)) { cut = q; break; } }
      if (cut) { won(cut, 'intercepted'); turned = true; } else if (low && D(r, s.b) < 1.2 && fly.left < 4) { fly = null; s.h = r.id; turned = true; ev.push({ t: 'received', who: r.id }); } else if (fly.left <= .01) { fly = null; loose = true; }
    } else if (loose) { let c = null, cd = 1.1; for (const p of P) if (!(p.stun > 0)) { const d = D(p, s.b); if (d < cd) { cd = d; c = p; } } if (c) { if (c.t !== t) won(c, 'intercepted'); else { s.h = c.id; loose = false; ev.push({ t: 'received', who: c.id }); } turned = true; } }
    if (s.h && !fly && !loose) { h = by(s, s.h); s.b = { x: h.x, y: h.y };
      for (const q of P) { if (q.t === h.t || q.stun > 0 || tried[q.id] || turned && i > T) continue; const d = D(q, h), go = (o[q.id] || {}).t === 'tackle'; if (d > (go ? 1.5 : 1.25)) continue; tried[q.id] = 1;
        const goal = Math.abs(q.x - U(q.t, 0)) < Math.abs(h.x - U(q.t, 0)), hv = hyp(h.vx, h.vy), help = P.some(z => z.t === q.t && z !== q && z.r !== 'GK' && D(z, h) < 3.5); const w = (go ? .33 : .06) + (goal ? .05 : -.1) + (help ? .08 : 0) + (hv < 2 && go ? .06 : 0) - ((o[h.id] || {}).t === 'hold' && go ? .1 : 0) + (h.r === 'GK' ? .25 : 0) + (q.q || h.q ? (go ? .3 : .09) * (k0(Q(q).tck) - k0(Q(h).drb)) - .06 * k0(Q(h).str) : 0);
        if (R() < w) { won(q, 'tackled'); turned = true; break; } if (go) { q.stun = .8; q.vx *= .3; q.vy *= .3; ev.push({ t: 'beaten', who: q.id }); } else if (goal && hv > 1) { h.vx *= .5; h.vy *= .5; } } }
    snap();
  }
  if (!s.h && !s.out) { const c = P.slice().sort((a, b) => D(a, s.b) - D(b, s.b))[0]; if (c.t !== t) won(c, 'intercepted'); else { s.h = c.id; s.b = { x: c.x, y: c.y }; } }
  s.beat++; s.since = s.since < 0 ? 0 : s.since + 1; return { state: s, events: ev, frames: fr };
}
function plan(s, R, lite, noBall, fix) { const d = fix && by(s, s.h) ? Object.fromEntries(Object.entries(fix).filter(([id]) => by(s, id).t !== by(s, s.h).t)) : null; return { ...planAttack(s, R, lite, noBall), ...planDefend(s, R, lite, d && Object.keys(d).length ? d : null), ...fix }; }
/* Worth of a position for one team: what the side on the ball can expect next. */
function worth(s, t) {
  if (s.out) { const v = s.out.type === 'shot' ? s.out.xg : 0; return s.out.t === t ? v : -v; }
  const h = by(s, s.h), opp = team(s, other(h.t)), [n] = nearest(opp, h.x, h.y), base = threat(U(h.t, h.x), V(h.t, h.y)) * open(n), L = options(s, true), v = Math.max(base * .9, base * .4 + .6 * Math.max(L[0].ev, 0)); return h.t === t ? v : -v;
}
function look(s, orders, t, n, seed, deep) { let sum = 0; for (let i = 0; i < n; i++) { const R = rng(seed + i * 7919); let z = resolve(s, plan(s, R, true, false, orders), R).state, g = 1; for (let d = 0; d < deep && !z.out; d++) z = resolve(z, plan(z, R, true), R).state; const v = worth(z, t); sum += v < 0 ? v * (s.care || 1) : v; } return sum / n; }

/* ---------- Match flow and opponent manager ---------- */
function after(s, score) { // continue play after a shot, goal or offside
  if (!s.out) return s; const o = s.out, n = clone(s), t = other(o.t); if (o.goal) { score && score[o.t]++; return restart(n, t, 'kick'); } return restart(n, t, 'gk');
}
const blank = () => ({ A: { xg: 0, shots: 0, goals: 0, poss: 0, pass: 0, ok: 0, win: 0, high: 0, lanes: [0, 0, 0] }, B: { xg: 0, shots: 0, goals: 0, poss: 0, pass: 0, ok: 0, win: 0, high: 0, lanes: [0, 0, 0] } });
function tally(st, s0, r) {
  const t = by(s0, s0.h).t, x = st[t]; x.poss++; const s = r.state; for (const e of r.events) { if (e.t === 'pass') x.pass++; if (e.t === 'received') x.ok++; if (e.t === 'shot' || e.t === 'goal') { x.shots++; x.xg += e.xg; if (e.t === 'goal') x.goals++; } if (e.t === 'intercepted' || e.t === 'tackled') { const w = by(s, e.who); if (w.t !== t) { st[w.t].win++; if (U(w.t, w.x) > 60) st[w.t].high++; } } }
  if (!s.out && s.h && by(s, s.h).t === t && U(t, s.b.x) > 66 && U(t, s0.b.x) <= 66) x.lanes[V(t, s.b.y) < 23 ? 0 : V(t, s.b.y) > 45 ? 2 : 1]++;
  return st;
}
/* A match is a chain of phases, like highlights: each starts somewhere that matters. */
function phase(s, R, t) {
  const k = R(), kind = k < .1 ? 'build' : k < .68 ? 'attack' : 'break', u = kind === 'build' ? 14 + R() * 16 : kind === 'attack' ? 77 + R() * 15 : 42 + R() * 22, v = 6 + R() * 56, lost = kind === 'break'; // after a turnover both teams still stand as if the other side had the ball
  const n = lost ? arrange(clone(s), other(t), 105 - u, 68 - v, R, 3) : arrange(clone(s), t, u, v, R, 2), h = n.p.filter(p => p.t === t && p.r !== 'GK').sort((a, b) => D(a, n.b) - D(b, n.b))[0]; h.x = n.b.x; h.y = n.b.y; for (const q of n.p) if (q.t !== t && q.r !== 'GK' && D(q, h) < 2.5) q.x += t === 'A' ? 3 : -3;
  n.since = lost ? 0 : 6; n.kind = kind; return give(n, h);
}
/* Simulate many short attacks to compare two systems. */
function lab(a, b, beats, seed) { let s = restart(create({ a, b, seed }), seed % 2 ? 'A' : 'B', 'kick'); const st = blank(), R = rng(seed * 31 + 7); for (let i = 0; i < beats; i++) { const r = resolve(s, plan(s, R, true), R); tally(st, s, r); s = after(r.state); } return st; }
/* The rival manager reads the numbers and changes one thing, with a reason. */
function adapt(s, t, st, score, leftShare) {
  const k = s.tac[t], o = other(t), x = st[o].lanes, sum = x[0] + x[1] + x[2], msg = [];
  if (sum > 3) { const i = x.indexOf(Math.max(...x)); if (x[i] / sum > .5) { const side = i === 1 ? 0 : i === 0 ? 2.5 : -2.5; if (i === 1 && k.compact < .95) { k.compact = Math.min(1, k.compact + .2); msg.push('They squeeze the centre, because you keep coming through it.'); } else if (i !== 1 && s.mem[t] !== side) { s.mem[t] = side; msg.push(`They shift their block to their ${i === 0 ? 'left' : 'right'}, where you have been getting through.`); } } }
  if (!msg.length && score[t] < score[o] && leftShare < .5 && k.press < .95) { k.press = Math.min(1, k.press + .25); k.line = Math.min(.9, k.line + .2); k.risk = Math.min(.9, k.risk + .2); msg.push('They are behind, so they press higher and take more risks.'); }
  if (!msg.length && score[t] > score[o] && leftShare < .4 && k.line > .3) { k.line -= .2; k.press = Math.max(.15, k.press - .2); k.counter = 1; msg.push('They are ahead, so they drop deeper and wait for a counter.'); }
  if (!msg.length && st[o].xg - st[t].xg > .35 && k.line > .35) { k.line -= .2; k.compact = Math.min(1, k.compact + .1); msg.push('They drop their line to protect the space behind.'); }
  if (!msg.length && st[t].pass > 12 && st[t].ok / st[t].pass < .68 && k.direct < .85) { k.direct = Math.min(1, k.direct + .3); msg.push('Their short passing is failing, so they go longer.'); } return msg[0] || null;
}
/* Where does each side have more players? Three thirds by three lanes, seen from team A. */
function numbers(s) { const g = []; for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const c = { i, j, A: 0, B: 0 }; for (const p of s.p) if (p.r !== 'GK' && Math.min(2, Math.floor(p.x / 35)) === i && (p.y < 20 ? 0 : p.y > 48 ? 2 : 1) === j) c[p.t]++; g.push(c); } return g; }
/* What is on the mind of the player with the ball: each option with the chance that this player picks it. */
function mind(s) { const L = options(s).slice(0, 6), h = by(s, s.h), T0 = .0018 * (h.q ? 2.3 - 1.4 * k0(h.q.calm) : 1), w = L.map(o => Math.exp((o.w - L[0].w) / T0)), n = w.reduce((a, b) => a + b); return L.map((o, i) => ({ ...o, p: w[i] / n })); }
const api = { mind, cast, the, rng, DT, other, U, V, D, hyp, clamp, team, by, clone, threat, shotValue, passChance, nearest, offside, home, place, create, arrange, give, restart, options, planAttack, planDefend, plan, resolve, worth, look, after, blank, tally, phase, lab, adapt, numbers, BACK, WIDE, FRONT, ROLE: Forms.ROLE };
if (typeof module !== 'undefined') module.exports = api; else root.Team = api;
})(typeof self !== 'undefined' ? self : this);
