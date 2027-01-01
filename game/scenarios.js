/* Scenario generator. (position, situation, seed) always rebuilds the same moment, so the library stores only accepted seeds.
   The user's team is always A. */
(function (root) {
'use strict';
const N = typeof module !== 'undefined', T = N ? require('./team.js') : root.Team, Forms = N ? require('./formations.js') : root.Forms;
const { U, V, D, hyp, clamp } = T, OUT = 'SW CB FB WB DM CM WM AM IF W F9 ST'.split(' '), ATT = 'AM IF W F9 ST'.split(' ');
/* side: on = you have the ball, off = a teammate has it, def = they have it. u = ball distance from your own goal. */
const S = [
 { k: 'build', side: 'on', n: 'Start the attack', r: 'GK SW CB FB WB DM', u: [8, 32], play: 'salida', h: ['ajax95', 'barca11', 'liverpool77'],
  ask: 'You have time. How do you start the attack?', learn: 'Look for the free player first. If nobody presses you, carry the ball until someone must leave their player.', pro: 'Good builders wait for an opponent to jump, then play into the space that opponent left.' },
 { k: 'pressed', side: 'on', n: 'Pressed near your goal', r: 'GK SW CB FB WB DM CM', u: [8, 42], press: 1, opp: ['gegen', 'vertical', 'sacchi', 'total'], play: 'thirdman', h: ['dortmund12', 'milan89', 'city23'],
  ask: 'They are on you. Get your team out.', learn: 'Know your exit before the ball arrives. Losing it here costs much more than losing it upfield.', pro: 'Look at the shoulder of the presser. The pass they hide is closed, so the free player is usually on the other side or beyond the first line.' },
 { k: 'middle', side: 'on', n: 'Time in midfield', r: 'SW CB FB WB DM CM WM AM IF F9', u: [38, 64], play: 'switch', h: ['spain12', 'madrid17', 'liverpool77'],
  ask: 'Where does the attack go next?', learn: 'With time, threaten to go forward. If the forward pass is closed, move the block before you try again.', pro: 'Good midfielders scan before receiving and already know the far side.' },
 { k: 'tight', side: 'on', n: 'Marked tightly', r: 'DM CM WM AM IF W F9 ST', u: [45, 78], press: 1, play: 'onetwo', h: ['barca11', 'arsenal04'],
  ask: 'Your marker is close. What now?', learn: 'A tight marker leaves space behind them. Use one touch, or protect the ball until help comes.', pro: 'Set the ball back to a player facing forward, then spin into the space behind the marker.' },
 { k: 'wing', side: 'on', n: 'Out wide with the ball', r: 'FB WB WM IF W', u: [58, 90], v: 'wide', play: 'overlap', h: ['united99', 'celtic67', 'bayern13'],
  ask: 'Beat them, cross, cut in or keep it?', learn: 'Count who is in the box before you cross. If you are one against one with space behind, attack it.', pro: 'Top wide players change speed when the defender’s feet are square, and look for the cut-back before the high cross.' },
 { k: 'pocket', side: 'on', n: 'Between their lines', r: 'CM WM AM IF W F9 ST', u: [62, 84], v: 'in', play: 'f9', h: ['hungary53', 'barca11', 'roma07', 'milan07'],
  ask: 'You are behind their midfield. Hurt them.', learn: 'Turn if you can. A defender must step out to you, and that opens the space behind.', pro: 'Receive half-turned, run at the nearest centre-back and release the pass when they commit.' },
 { k: 'box', side: 'on', n: 'In and around the box', r: 'CM WM AM IF W F9 ST', u: [83, 99], play: 'cutback', h: ['bayern75', 'madrid60'],
  ask: 'Shoot, or make a better chance?', learn: 'Shoot when the lane is open and central. From a tight angle, a teammate in front of goal is often worth more.', pro: 'The best finishers check the goalkeeper’s position before the ball arrives.' },
 { k: 'break', side: 'on', n: 'You just won the ball', r: 'SW CB FB WB DM CM WM AM IF W F9 ST', u: [28, 68], since: 0, play: 'counter', h: ['leicester16', 'inter65', 'dortmund12'],
  ask: 'They are open for a few seconds. Go, or keep it?', learn: 'The first look goes forward. Counter if you have runners and space. If not, secure the ball.', pro: 'The first pass should leave the crowd where the ball was won.' },
 { k: 'packed', side: 'on', n: 'Against a packed defence', r: 'CB FB WB DM CM WM AM IF W F9 ST', u: [62, 88], opp: ['lowblock', 'catenaccio'], play: 'switch', h: ['celtic67', 'inter10', 'spain12'],
  ask: 'They protect the middle. How do you open them?', learn: 'Patience and tempo. Move the block from side to side and attack as it shifts.', pro: 'Keep players in every lane so that each pass asks a defender a new question.' },
 { k: 'support', side: 'off', n: 'Offer yourself', r: OUT.join(' '), u: [22, 62], play: 'triangle', h: ['liverpool77', 'ajax72'],
  ask: 'Your teammate needs help. Where do you go?', learn: 'Move where the passer can see you and no opponent stands between you.', pro: 'Move after the defender looks at the ball. Two or three metres can open the lane.' },
 { k: 'behind', side: 'off', n: 'Their line is high', r: 'FB WB CM WM AM IF W F9 ST', u: [38, 66], opp: ['sacchi', 'gegen', 'total', 'positional', 'vertical'], line: 1, play: 'runbehind', h: ['dutch14', 'madrid60', 'leicester16'],
  ask: 'There is space behind them. Time your movement.', learn: 'Run when the passer can play it, not before. Even if the ball does not come, you push their line back.', pro: 'Start on the blind side of the defender, and bend the run to stay onside.' },
 { k: 'arrive', side: 'off', n: 'Support the final attack', r: 'FB WB DM CM WM AM IF W F9 ST', u: [62, 86], play: 'thirdman', h: ['ajax72', 'brazil82', 'city23'],
  ask: 'The attack is close to goal. What do you add?', learn: 'Ask what is missing: width, a runner, a short option or protection behind the ball.', pro: 'Late runs are hard to mark, because defenders watch the ball first.' },
 { k: 'cross', side: 'off', n: 'A cross is coming', r: 'FB WB CM WM AM IF W F9 ST', u: [78, 97], v: 'wide', play: 'cutback', h: ['united99', 'greece04'],
  ask: 'Choose your run into the box.', learn: 'Spread the runs: near post, far post and the cut-back zone. Do not stand where a teammate already is.', pro: 'Move away from the defender first, then attack the space.' },
 { k: 'join', side: 'off', n: 'Join the counter', r: 'FB WB DM CM WM AM IF W F9 ST', u: [30, 66], since: 0, play: 'counter', h: ['leicester16', 'dortmund12', 'arsenal04'],
  ask: 'Your team has just won it. Do you go?', learn: 'Run into a different lane from the ball carrier, so one defender cannot stop two of you.', pro: 'The widest runners stretch the defence and the ball carrier attacks the middle.' },
 { k: 'rest', side: 'off', n: 'Protect your own attack', r: 'SW CB FB WB DM CM', u: [64, 90], play: 'restdef', h: ['city23', 'chelsea05'],
  ask: 'Your team attacks. Where should you be if the ball is lost?', learn: 'Somebody must already be defending while the team attacks. Stand where their first counter pass would go.', pro: 'Top teams keep several players connected behind the ball, close to the opponents left upfield.' },
 { k: 'high', side: 'def', n: 'Press their build-up', r: 'CM WM AM IF W F9 ST', u: [72, 98], near: [2, 22], play: 'shadow', h: ['milan89', 'bielsa10', 'dortmund12'],
  ask: 'They build from the back. What is your job?', learn: 'Close the ball on a curved run that hides a pass. If you go alone, you only open a gap.', pro: 'Wait for the trigger: a bad touch, a back pass, or a receiver facing their own goal.' },
 { k: 'first', side: 'def', n: 'You are the nearest defender', r: OUT.join(' '), u: [14, 62], near: [1.5, 9], play: 'shadow', h: ['milan89', 'atleti14'],
  ask: 'Slow them, tackle or protect space?', learn: 'Arrive fast, then slow down. Tackle when the ball leaves their foot or a teammate covers you.', pro: 'Show the attacker towards the side you want, and let the help arrive.' },
 { k: 'block', side: 'def', n: 'Hold the block', r: OUT.join(' '), u: [30, 62], near: [8, 26], play: 'block', h: ['atleti14', 'inter10', 'milan89'],
  ask: 'The ball is not near you. What do you protect?', learn: 'Away from the ball you defend passes and spaces. Protect the middle before the outside.', pro: 'Check over your shoulder every few seconds. You cannot protect a space you have not seen.' },
 { k: 'flank', side: 'def', n: 'Defend the wing', r: 'CB FB WB DM CM WM IF W', u: [10, 40], v: 'wide', near: [1.5, 18], play: 'trap', h: ['atleti14', 'greece04'],
  ask: 'They attack down the side. Defend it together.', learn: 'The touchline is an extra defender. Force them towards it, and keep cover inside.', pro: 'The first defender delays, the second covers inside, and the far side moves across.' },
 { k: 'area', side: 'def', n: 'Protect the box', r: 'SW CB FB WB DM CM', u: [7, 24], near: [1.5, 20], play: 'block', h: ['inter65', 'greece04', 'inter10'],
  ask: 'Danger near your goal. Choose quickly.', learn: 'Protect the space in front of goal first, and stay between your opponent and the goal.', pro: 'Keep the ball and your opponent in view, and block the shot before you think about winning the ball.' },
 { k: 'recover', side: 'def', n: 'They counter', r: OUT.join(' '), u: [24, 66], since: 0, near: [3, 30], play: 'delay', h: ['chelsea05', 'brazil82'],
  ask: 'Your team is open. Save the situation.', learn: 'Run towards your goal and the centre first. Delay them until your team is back.', pro: 'When outnumbered, defend the space and the pass. Do not dive in.' },
 { k: 'cpress', side: 'def', n: 'You just lost the ball', r: 'FB WB DM CM WM AM IF W F9 ST', u: [55, 96], since: 0, near: [1.5, 16], play: 'cpress', h: ['barca11', 'liverpool19', 'dortmund12'],
  ask: 'Win it back now, or drop?', learn: 'Press at once if teammates are close. Close the forward pass before the ball itself.', pro: 'The ball winner often has their head down for a moment. That is your window.' },
 { k: 'line', side: 'def', n: 'Hold the line or drop?', r: 'SW CB FB WB', u: [34, 64], near: [8, 36], play: 'offside', h: ['milan89', 'dutch74'],
  ask: 'Read the passer, then choose your depth.', learn: 'If the passer is under pressure, hold or step up. If they can look up and play, drop early.', pro: 'The line reacts to the passer’s body shape before the ball is kicked.' },
 { k: 'gkshot', side: 'def', n: 'Set for the shot', r: 'GK', u: [8, 26], v: 'in', near: [0, 40], play: 'keeper', h: ['greece04'],
  ask: 'A shot may come. Where do you stand?', learn: 'Stand on the line between the ball and the middle of the goal. Going forward narrows the angle, but leaves less time.', pro: 'Be still and balanced when the shot is taken, even if your position is not perfect.' },
 { k: 'gksweep', side: 'def', n: 'Behind a high line', r: 'GK', u: [32, 66], near: [0, 90], own: ['sacchi', 'gegen', 'total', 'positional', 'vertical'], play: 'offside', h: ['city23', 'ajax95'],
  ask: 'Your defenders are high. How do you protect the space?', learn: 'When your line goes up, you go up too, so that long passes reach you first.', pro: 'Adjust a few metres with every pass instead of making one big run.' },
 { k: 'gkcross', side: 'def', n: 'Attack from the side', r: 'GK', u: [3, 24], v: 'wide', near: [0, 50], play: 'keeper', h: ['greece04'],
  ask: 'The ball is wide. Protect the near side, or prepare for the cross?', learn: 'Cover the near post when they can shoot. Stand more centrally as the ball moves wider and further away.', pro: 'Decide early: come and claim it, or stay. Being halfway is the worst place.' },
 { k: 'gkbreak', side: 'on', n: 'You claim the ball', r: 'GK', u: [4, 13], since: 0, play: 'counter', h: ['leicester16', 'liverpool19'],
  ask: 'They attacked with many players. What do you do?', learn: 'Look long first. If the counter is not there, slow the game and let your team breathe.', pro: 'A flat, early throw or pass into a runner’s path beats a high kick that everyone can chase.' },
];
const TPL = Object.fromEntries(S.map(t => [t.k, t])), forRole = r => S.filter(t => t.r.split(' ').includes(r)), pick = (L, R) => L[Math.floor(R() * L.length)], PH = Object.keys(Forms.P);
function build(role, k, seed, real) { // real = { a, b, me }: two historical teams instead of random systems
  const t = TPL[k], R = T.rng(seed * 977 + role.charCodeAt(0) * 31 + (role.charCodeAt(1) || 0)), fa = pick(Forms.keys.filter(f => Forms.parse(f).some(p => p.r === role)), R), fb = pick(Forms.keys, R), pa = pick(t.own || PH, R), pb = pick(t.opp || PH, R);
  const s = T.create(real ? { a: real.a, b: real.b, seed } : { a: { f: fa, ph: Forms.P[pa] }, b: { f: fb, ph: Forms.P[pb] }, seed }), min = 3 + Math.floor(R() * 88), diff = pick([-1, 0, 0, 1, -2, 1], R); if (t.line) s.tac.B.line = Math.max(.75, s.tac.B.line);
  s.care = min > 65 ? diff > 0 ? 1.6 : diff < 0 ? .7 : 1 : 1; const ours = team => s.p.filter(p => p.t === team), me = real ? T.by(s, real.me) : pick(ours('A').filter(p => p.r === role), R), own = t.side === 'def' ? 'B' : 'A'; let h = null, ok = false;
  for (let i = 0; i < (real ? 40 : 14) && !ok; i++) {
    const u = t.u[0] + R() * (t.u[1] - t.u[0]), m = R() < .5, v = t.v === 'wide' ? (m ? 3 + R() * 11 : 65 - R() * 11) : t.v === 'in' ? 18 + R() * 32 : 5 + R() * 58; T.arrange(s, own, own === 'A' ? u : 105 - u, own === 'A' ? v : 68 - v, R, 2); const bx = s.b.x, by = s.b.y;
    if (t.side === 'on') { if (role === 'GK' ? u > 16 || v < 16 || v > 52 : hyp(me.x - bx, me.y - by) > (real && real.loose ? 26 : 15)) continue; h = me; }
    else { h = ours(own).filter(p => p !== me && (p.r !== 'GK' || (own === 'A' ? u : 105 - u) < 17)).sort((a, b) => hyp(a.x - bx, a.y - by) - hyp(b.x - bx, b.y - by))[0]; const d = hyp(me.x - bx, me.y - by); if (t.near && (d < t.near[0] || d > t.near[1])) continue; if (t.side === 'off' && (d < 5 || d > 36)) continue; if (hyp(h.x - bx, h.y - by) > 16) continue; }
    ok = true; h.x = bx; h.y = by;
  }
  if (!ok) return null; const opp = s.p.filter(p => p.t !== h.t && p.r !== 'GK').sort((a, b) => D(a, h) - D(b, h)); for (const p of opp) { const d = D(p, h); if (d < 2.2 && !t.press) { p.x += (p.x - h.x) / Math.max(.3, d) * 2.5; p.y += (p.y - h.y) / Math.max(.3, d) * 2.5; } }
  if (t.press && opp[0] && D(opp[0], h) > 3) { const a = R() * 6.28, d = 2.1 + R(); opp[0].x = h.x + Math.cos(a) * d; opp[0].y = h.y + Math.sin(a) * d; }
  T.give(s, h); s.since = t.since === 0 ? 0 : 6; const o = T.plan(s, R, true, true); for (const id in o) if (o[id].t === 'tackle') o[id].t = 'jockey'; o[h.id] = { t: 'hold' }; const r = T.resolve(s, o, R), z = r.state; if (z.out || z.h !== h.id) return null;
  for (const p of z.p) p.stun = 0; z.beat = 0; z.since = t.since === 0 ? 0 : 6; z.care = s.care; const q = T.by(z, me.id), d = D(q, z.b); if (t.near && d > t.near[1] + 3) return null; if (k === 'box' && T.shotValue(z, 'A', q) < (seed % 3 ? .15 : .08)) return null; if (t.press && T.nearest(z.p.filter(p => p.t !== 'A'), q.x, q.y)[0] > 4.5) return null;
  return { s: z, me: me.id, role, t, seed, fa, fb, pa, pb, min, diff };
}
/* What could this player reasonably do? */
function choices(s, id) {
  const me = T.by(s, id), h = T.by(s, s.h), out = [], low = r => Forms.ROLE[r].toLowerCase(), side = p => p.y > 48 ? 'left ' : p.y < 20 ? 'right ' : '', who = p => p.n || 'the ' + side(p) + low(p.r), add = (k, n, o, to) => { if (!out.some(x => x.n === n)) out.push({ k, n, o: { ...o, k: o.t === 'move' ? 'user' : o.k }, to }); }, mv = (x, y) => ({ t: 'move', x: clamp(x, 1, 104), y: clamp(y, 1, 67), fast: 1 });
  if (h.id === id) {
    const L = T.options(s), P = L.filter(o => o.t === 'pass'), want = [...P.slice(0, 3), P.slice().sort((a, b) => b.P - a.P)[0], P.filter(o => o.P > .3).sort((a, b) => b.x - a.x)[0]].filter(Boolean);
    for (const o of want) add('pass', `Pass ${o.ahead ? 'into space for' : 'to'} ${who(T.by(s, o.to))}${o.loft && T.D(o, h) > 24 ? ' (long)' : ''}`, o, o.to);
    if (me.q) { const w = P.filter(o => !o.loft && !o.ahead && T.D(o, h) < 18).sort((a, b) => ((me.pal && me.pal[b.to] ? .01 : 0) + b.ev) - ((me.pal && me.pal[a.to] ? .01 : 0) + a.ev))[0]; if (w) add('onetwo', `One-two with ${who(T.by(s, w.to))}`, { ...w, go: 1 }, w.to); }
    const c = L.filter(o => o.t === 'carry'), f = c.filter(o => Math.cos(o.a) > .7)[0], w = c.filter(o => Math.cos(o.a) <= .7 && Math.cos(o.a) > -.5)[0], b = c.find(o => o.a === Math.PI); if (f) add('carry', 'Carry the ball forward', f); if (w) add('carry', Math.abs(w.y - 34) < Math.abs(h.y - 34) ? 'Carry it inside' : 'Carry it outside', w); if (b && T.nearest(s.p.filter(p => p.t === 'B'), h.x, h.y)[0] < 4) add('carry', 'Turn back', b);
    const sh = L.find(o => o.t === 'shoot'); if (sh) add('shoot', 'Shoot', sh); add('hold', me.r === 'GK' ? 'Wait with the ball' : 'Protect the ball', { t: 'hold' }); return out;
  }
  if (h.t === me.t) {
    const ol = T.offside(s, 'A'), dx = h.x - me.x, dy = h.y - me.y, d = Math.max(1, hyp(dx, dy)), opp = s.p.filter(p => p.t === 'B'); let b = null;
    add('stay', 'Stay and keep the shape', { t: 'hold' }); if (d > 9) add('short', 'Come towards the ball', mv(me.x + dx / d * 7, me.y + dy / d * 7)); if (ol - me.x < 26 && ol < 94) add('run', 'Run behind the defence', mv(Math.min(99, ol + 12), me.y + (34 - me.y) * .2)); if (me.x > 6) add('back', 'Drop behind the ball', mv(me.x - 8, me.y + (34 - me.y) * .2));
    add('wide', me.y > 34 ? 'Move to the left touchline' : 'Move to the right touchline', mv(me.x + 3, me.y > 34 ? 65 : 3)); for (const [a, c] of [[6, 0], [0, 7], [0, -7], [6, 6], [6, -6], [-4, 5], [-4, -5]]) { const x = clamp(me.x + a, 2, Math.max(me.x, ol - .5)), y = clamp(me.y + c, 2, 66), v = T.passChance(opp, h.x, h.y, x, y) * T.threat(x, y) * Math.min(6, T.nearest(opp, x, y)[0]); if (!b || v > b.v) b = { x, y, v }; } add('space', 'Move into open space', mv(b.x, b.y));
    if (h.x > 74) { const near = h.y > 34 ? 37.5 : 30.5; if (hyp(me.x - 98, me.y - near) < 30) add('near', 'Attack the near post', mv(Math.min(99, Math.max(ol - .3, h.x)), near)); add('far', 'Attack the far post', mv(Math.min(98, Math.max(ol - .3, h.x)), 68 - near + (near > 34 ? -3 : 3))); add('cut', 'Wait for the cut-back', mv(91, 34 + (34 - h.y) * .1)); } return out.filter(c => c.k === 'stay' || hyp(c.o.x - me.x, c.o.y - me.y) > 2.5);
  }
  const d = Math.max(.5, D(me, h)), g = Math.max(1, hyp(h.x, 34 - h.y)), gx = -h.x / g, gy = (34 - h.y) / g;
  if (me.r === 'GK') { const at = (e, n, k) => add(k, n, mv(h.x + gx * (g - e), h.y + gy * (g - e))); add('stay', 'Stay where you are', { t: 'hold' }); at(1.2, 'Stay on your line', 'line'); at(4.5, 'Come out and narrow the angle', 'narrow'); if (h.x > 28) at(15, 'Move up and sweep', 'sweep'); else at(9, 'Rush out', 'rush'); add('centre', 'Protect the middle of the goal', mv(2, 34)); if (Math.abs(h.y - 34) > 12) add('post', 'Guard the near post', mv(1, h.y > 34 ? 37 : 31)); return out; }
  const them = s.p.filter(p => p.t === 'B' && p !== h && p.r !== 'GK').map(p => ({ p, v: T.threat(105 - p.x, 68 - p.y) * Math.max(.25, T.passChance(s.p.filter(q => q.t === 'A' && q !== me), h.x, h.y, p.x, p.y)) / (4 + D(p, me)) })).sort((a, b) => b.v - a.v);
  if (d < 24) { const m = them[0]; let sx = gx * .65 + (m.p.x - h.x) / Math.max(1, D(m.p, h)) * .5, sy = gy * .65 + (m.p.y - h.y) / Math.max(1, D(m.p, h)) * .5, n = hyp(sx, sy) || 1; add('press', `Close the ball and hide the pass to ${who(m.p)}`, { t: 'jockey', sx: sx / n, sy: sy / n, gap: clamp(d * .3, 1.1, 2), fast: 1, k: 'press' }); } if (d < 7) add('tackle', 'Tackle now', { t: 'tackle', sx: gx, sy: gy, gap: 0, fast: 1, k: 'tackle' });
  for (const m of them.slice(0, 2)) { const p = m.p, l = Math.max(1, hyp(p.x, 34 - p.y)); if (D(p, me) < 18) add('mark', `Mark ${who(p)}`, { ...mv(p.x - p.x / l * 1.8, p.y + (34 - p.y) / l * 1.8), mark: p.id }, p.id); } { const p = them[0].p; add('lane', `Block the pass to ${who(p)}`, mv(h.x + (p.x - h.x) * .5, h.y + (p.y - h.y) * .5), p.id); }
  add('cover', 'Cover behind the first defender', mv(h.x + gx * 7, h.y + gy * 7)); add('drop', 'Drop towards your goal', mv(me.x - 8, me.y + (34 - me.y) * .2)); add('stay', 'Hold your position', { t: 'hold' }); if (T.BACK[me.r]) add('step', 'Step up', mv(me.x + 4.5, me.y)); return out;
}
const DEEP = 2, value = (s, id, o, n, seed) => T.look(s, { [id]: o }, 'A', n, seed, DEEP);
function judge(s, id, L, n, seed) { const r = L.map(c => ({ ...c, v: value(s, id, c.o, n, seed) })).sort((a, b) => b.v - a.v); return r; }
const spread = r => Math.max(.008, r[0].v - r[r.length - 1].v);
function verdict(r, v) { const miss = r[0].v - v, q = miss / spread(r); return q < .08 ? 'Best' : q < .28 || miss < .002 ? 'Strong' : q < .55 ? 'Playable' : q < .8 ? 'Inaccurate' : 'Mistake'; }
/* Keep a moment only if the choice matters and a second, independent set of simulations agrees. */
function accept(c, n) {
  const L = choices(c.s, c.me); if (L.length < 4) return null; const a = judge(c.s, c.me, L, n >> 1, 11), w = a[0].v - a[a.length - 1].v; if (w < .007) return null; const b = judge(c.s, c.me, L, n, 50021), sb = spread(b); if (b[0].v - b[b.length - 1].v < .007) return null;
  const again = b.find(x => x.n === a[0].n), worst = b.find(x => x.n === a[a.length - 1].n); if (b[0].v - again.v > .3 * sb || b[0].v - worst.v < .5 * sb) return null; const close = b.filter(x => b[0].v - x.v < .25 * sb).length, press = T.nearest(c.s.p.filter(p => p.t === 'B'), c.s.b.x, c.s.b.y)[0]; if (close > b.length - 2) return null;
  const obvious = (b[0].v - b[1].v) / sb; return { level: clamp(Math.round(4.4 - obvious * 7 + (press < 3 ? .6 : 0) - (close > 3 ? 1 : 0) + (b.length > 7 ? .5 : 0)), 1, 5), best: b[0].n, rank: b };
}

/* ---------- Team problems ---------- */
const LOWS = ['5-4-1', '5-3-2', '4-5-1', '4-4-2', '4-4-1-1', '1-4-3-2 (catenaccio type)', '5-2-2-1'], THREE = Forms.keys.filter(k => k.startsWith('3')), OLD = ['2-3-5 (Pyramid)', '3-2-2-3 (WM)', '2-3-2-3 (Metodo)', '3-2-3-2 (deep forward)', '1-3-3-3 (libero)', '1-4-3-2 (catenaccio type)', '4-2-4'];
const G = [ // k, name, their formations, their philosophies, score, minute, our philosophies, text, goal (score | protect | control)
 ['low', 'Break the low block', LOWS, ['lowblock'], 0, [50, 80], ['positional', 'tikitaka', 'wing'], 'They defend near their own goal and wait for your mistake.', 'score', 'inter10'],
 ['cat', 'Beat the man-markers', ['1-4-3-2 (catenaccio type)', '5-3-2', '1-3-3-3 (libero)'], ['catenaccio'], -1, [30, 75], null, 'Every attacker has a marker, and a spare defender waits behind.', 'score', 'inter65'],
 ['lead', 'Protect the lead', null, ['direct', 'wing', 'vertical'], 1, [75, 88], null, 'You are one goal up and they throw players forward.', 'protect', 'inter10'],
 ['chase', 'Chase the game', null, ['lowblock', 'midblock', 'catenaccio'], -1, [70, 86], null, 'You need a goal, but every risk opens your own half.', 'score', 'united99'],
 ['escape', 'Escape the press', null, ['gegen', 'vertical', 'sacchi'], 0, [5, 60], ['passmove', 'tikitaka', 'midblock'], 'They press you all over the pitch and win the ball near your goal.', 'control', 'dortmund12'],
 ['highline', 'Attack the high line', null, ['sacchi', 'total', 'positional'], 0, [10, 70], null, 'Their defenders stand close to halfway.', 'score', 'dutch14'],
 ['ten', 'Survive with ten players', null, null, 0, [35, 75], null, 'One of your forwards has been sent off.', 'protect', 'inter10', { drop: 10 }],
 ['eleven', 'Use the extra player', null, ['lowblock', 'midblock'], 0, [35, 75], null, 'They are down to ten players and close the middle.', 'score', null, { dropB: 10 }],
 ['f9', 'Stop the false nine', ['4-3-3 false nine', '4-6-0', '3-2-3-2 (deep forward)'], ['positional', 'tikitaka'], 0, [5, 70], null, 'Their forward leaves your centre-backs with nobody to mark.', 'protect', 'hungary53'],
 ['wings', 'Stop the wing play', ['4-4-2', '4-2-4', '4-3-3', '3-4-3', '3-3-4'], ['wing'], 0, [5, 75], null, 'They double up on both sides and attack your fullbacks.', 'protect', 'united99'],
 ['three', 'Attack a back three', THREE, ['midblock', 'positional', 'counter'].filter(k => Forms.P[k]), 0, [5, 75], null, 'They use three defenders, and the wide areas change hands quickly.', 'score', 'chelsea17'],
 ['five', 'Create width against a back five', ['5-3-2', '5-4-1', '5-2-3', '5-2-2-1'], ['lowblock', 'midblock'], 0, [15, 80], null, 'Five defenders cover the whole width of the area.', 'score', 'dutch14'],
 ['mid', 'Win the midfield', ['4-3-3', '4-1-2-1-2', '4-3-1-2', '3-4-3 diamond', '3-5-2'], ['tikitaka', 'passmove', 'positional'], 0, [5, 60], null, 'They have a spare player in midfield and keep finding them.', 'control', 'chelsea05'],
 ['press', 'Make your press work', ['4-3-3', '3-2-4-1', '3-4-3', '4-2-3-1'], ['tikitaka', 'passmove'], 0, [5, 70], ['gegen', 'vertical', 'sacchi'], 'You press, but they play around the first line.', 'control', 'milan89'],
 ['counter', 'Control their counters', null, ['lowblock', 'catenaccio', 'wmcounter'], 0, [20, 75], ['positional', 'total', 'tikitaka', 'wing'], 'You have the ball. Their best moments come when you lose it.', 'protect', 'leicester16'],
 ['direct', 'Deal with long balls', null, ['direct'], 0, [10, 80], null, 'They skip midfield and fight for the second ball.', 'protect', null],
 ['even', 'Find an edge in an even game', null, null, 0, [20, 65], null, 'Nobody has control yet. One clear idea could change that.', 'score', 'madrid17'],
 ['old', 'Face a system from history', OLD, null, 0, [1, 60], null, 'A classic system asks you a question modern teams rarely see.', 'score', 'arsenal31'],
 ['narrow', 'Punish a narrow team', ['4-1-2-1-2', '4-3-1-2', '4-3-2-1', '4-2-2-2', '5-3-2'], ['sacchi', 'passmove', 'midblock'], 0, [10, 75], null, 'They fill the centre and leave the sides to their fullbacks.', 'score', 'milan07'],
 ['front', 'Cope with a big front line', ['4-2-4', '3-3-4', '2-3-5 (Pyramid)', '3-2-5', '3-2-2-3 (WM)'], ['fluid', 'wing', 'total'], 0, [5, 75], null, 'They attack with four or five forwards.', 'protect', 'brazil58'],
 ['settle', 'Calm a wild match', null, ['vertical', 'gegen'], 1, [50, 80], ['vertical', 'gegen', 'fluid'], 'The ball goes from end to end, and you are ahead.', 'protect', 'spain12'],
 ['late', 'The last ten minutes', null, null, 0, [80, 89], null, 'One goal wins it, and one mistake loses it.', 'score', 'leicester16'],
 ['man', 'Move the man-markers', null, ['vertical'], 0, [5, 75], null, 'They follow you everywhere. Where you move, they move.', 'score', 'bielsa10'],
 ['behind2', 'Two goals down', null, ['midblock', 'sacchi', 'passmove'], -2, [46, 65], null, 'There is time, but the next goal decides the match.', 'score', null],
].map(a => ({ k: a[0], n: a[1], f: a[2], ph: a[3], diff: a[4], min: a[5], own: a[6], ask: a[7], goal: a[8], h: a[9], x: a[10] || {} })), GT = Object.fromEntries(G.map(g => [g.k, g]));
const near = (a, b) => clamp(Math.round((a + b) * 100) / 100, .05, 1);
const MOVES = [
 ['Drop the line and protect the space behind', k => ({ line: near(k.line, -.35), press: near(k.press, -.25) })], ['Push the line up and press higher', k => ({ line: near(k.line, .3), press: near(k.press, .35), counterpress: near(k.counterpress, .25) })],
 ['Use the full width and send fullbacks forward', k => ({ width: near(k.width, .4), fb: 'overlap' })], ['Play narrow and close together', k => ({ compact: near(k.compact, .35), width: near(k.width, -.3) })],
 ['Play forward sooner', k => ({ direct: near(k.direct, .45), counter: near(k.counter, .3) })], ['Slow down and keep the ball', k => ({ direct: near(k.direct, -.4), risk: near(k.risk, -.3) })],
 ['Keep your fullbacks home', () => ({ fb: 'hold', risk: .3 })], ['Move fullbacks inside to fill midfield', () => ({ fb: 'invert' })], ['Mark player to player', () => ({ mark: 'man' })], ['Defend zones and pass opponents on', k => ({ mark: 'zonal', compact: near(k.compact, .15) })],
 ['Counter-press as soon as you lose it', () => ({ counterpress: 1 })], ['Take more risks with the ball', k => ({ risk: near(k.risk, .35), direct: near(k.direct, .2) })],
];
function team(k, seed) {
  const g = GT[k], R = T.rng(seed * 613 + k.charCodeAt(0) * 17 + k.length), fa = pick(Forms.keys, R), fb = pick(g.f || Forms.keys, R), pa = pick(g.own || PH, R), pb = pick(g.ph || PH, R), min = g.min[0] + Math.floor(R() * (g.min[1] - g.min[0] + 1)), base = { ...Forms.P[pa] }, opts = [{ n: 'Change nothing', f: fa, ph: base }], M = MOVES.slice(), alt = Forms.keys.filter(f => f !== fa);
  while (opts.length < 4) { const [m] = M.splice(Math.floor(R() * M.length), 1), d = m[1](base); if (Object.keys(d).some(q => d[q] !== base[q] && !(typeof d[q] === 'number' && Math.abs(d[q] - base[q]) < .12))) opts.push({ n: m[0], f: fa, ph: { ...base, ...d } }); }
  while (opts.length < 6) { const f = pick(alt, R); if (!opts.some(o => o.f === f)) opts.push({ n: `Change to ${f}`, f, ph: base }); }
  return { g, k, seed, fa, fb, pa, pb, min, diff: g.diff, opts };
}
/* Expected goals for and against per 90 beats, plus average threat, for one option. */
function trial(c, o, n, seed) {
  let w = 0, x = 0, y = 0; const B = 30; for (let i = 0; i < n; i++) { const R = T.rng(seed + i * 101); let s = T.create({ a: { f: o.f, ph: o.ph, drop: c.g.x.drop }, b: { f: c.fb, ph: Forms.P[c.pb], drop: c.g.x.dropB }, seed: seed + i }); const own = i % 2 ? 'A' : 'B'; T.arrange(s, own, 20 + R() * 45, 8 + R() * 52, R, 2); const h = s.p.filter(p => p.t === own && p.r !== 'GK').sort((a, b) => D(a, s.b) - D(b, s.b))[0]; T.give(s, h);
    for (let b = 0; b < B; b++) { s = T.resolve(s, T.plan(s, R, true), R).state; if (s.out && s.out.type === 'shot') s.out.t === 'A' ? x += s.out.xg : y += s.out.xg; const v = T.worth(s, 'A'); w += v; s = T.after(s); } }
  const k = 90 / (n * B); x *= k; y *= k; const c1 = c.g.goal === 'protect' ? .6 : 1.2, c2 = c.g.goal === 'score' ? .8 : 1.3; return { v: w / (n * B) * 40 + .5 * (c1 * x - c2 * y), x, y };
}
const api = { S, TPL, forRole, build, choices, value, judge, spread, verdict, accept, G, GT, MOVES, team, trial, OUT };
if (N) module.exports = api; else root.Scen = api;
})(typeof self !== 'undefined' ? self : this);
