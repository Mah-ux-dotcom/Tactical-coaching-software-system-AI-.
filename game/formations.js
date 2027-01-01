/* All formations and philosophies. Depth 0 = back line, 100 = front line; width 0 = right touchline, 100 = left.
   A formation says where players start. A philosophy says how they behave. They are deliberately separate. */
(function (root) {
const F = {
'4-4-2': '0:FB9 CB36 CB64 FB91;45:WM9 CM37 CM63 WM91;92:ST38 ST62',
'4-4-1-1': '0:FB9 CB36 CB64 FB91;42:WM9 CM37 CM63 WM91;72:AM50;100:ST50',
'4-2-3-1': '0:FB9 CB36 CB64 FB91;34:DM38 DM62;68:W10 AM50 W90;100:ST50',
'4-3-3': '0:FB9 CB36 CB64 FB91;30:DM50;50:CM30 CM70;92:W10 W90;100:ST50',
'4-3-3 false nine': '0:FB9 CB36 CB64 FB91;30:DM50;50:CM30 CM70;96:W12 W88;78:F950',
'4-1-4-1': '0:FB9 CB36 CB64 FB91;28:DM50;55:WM9 CM36 CM64 WM91;100:ST50',
'4-5-1': '0:FB9 CB36 CB64 FB91;40:WM8 CM30 DM50 CM70 WM92;100:ST50',
'4-1-2-1-2': '0:FB9 CB36 CB64 FB91;26:DM50;48:CM27 CM73;70:AM50;98:ST37 ST63',
'4-3-1-2': '0:FB9 CB36 CB64 FB91;40:CM24 DM50 CM76;70:AM50;98:ST37 ST63',
'4-3-2-1': '0:FB9 CB36 CB64 FB91;40:CM24 DM50 CM76;74:AM35 AM65;100:ST50',
'4-2-2-2': '0:FB9 CB36 CB64 FB91;34:DM38 DM62;66:AM22 AM78;96:ST38 ST62',
'4-2-1-3': '0:FB9 CB36 CB64 FB91;32:DM38 DM62;60:AM50;95:W12 ST50 W88',
'4-1-3-2': '0:FB9 CB36 CB64 FB91;28:DM50;62:WM15 AM50 WM85;96:ST38 ST62',
'4-2-4': '0:FB9 CB36 CB64 FB91;42:CM36 CM64;94:W9 ST38 ST62 W91',
'4-2-4-0': '0:FB9 CB36 CB64 FB91;34:DM38 DM62;78:W12 AM38 AM62 W88',
'4-6-0': '0:FB9 CB36 CB64 FB91;30:DM50;50:CM32 CM68;78:W14 F950 W86',
'4-3-2-1 wide': '0:FB9 CB36 CB64 FB91;40:CM26 DM50 CM74;76:W18 W82;100:ST50',
'3-5-2': '0:CB25 CB50 CB75;44:WB7 CM32 DM50 CM68 WB93;96:ST38 ST62',
'3-5-1-1': '0:CB25 CB50 CB75;42:WB7 CM32 DM50 CM68 WB93;74:AM50;100:ST50',
'3-4-3': '0:CB25 CB50 CB75;44:WB8 CM38 CM62 WB92;94:W18 ST50 W82',
'3-4-3 diamond': '0:CB24 CB50 CB76;28:DM50;50:WM20 WM80;70:AM50;96:W10 ST50 W90',
'3-4-2-1': '0:CB25 CB50 CB75;44:WB8 CM38 CM62 WB92;76:AM33 AM67;100:ST50',
'3-4-1-2': '0:CB25 CB50 CB75;44:WB8 CM38 CM62 WB92;72:AM50;98:ST37 ST63',
'3-1-4-2': '0:CB25 CB50 CB75;26:DM50;54:WB8 CM35 CM65 WB92;97:ST38 ST62',
'3-2-4-1': '0:CB25 CB50 CB75;32:DM38 DM62;72:W8 AM35 AM65 W92;100:ST50',
'3-2-5': '0:CB25 CB50 CB75;32:DM38 DM62;90:W7 IF29 ST50 IF71 W93',
'3-3-1-3': '0:CB25 CB50 CB75;36:WM14 DM50 WM86;66:AM50;96:W10 ST50 W90',
'3-3-4': '0:CB25 CB50 CB75;40:CM26 DM50 CM74;94:W8 ST38 ST62 W92',
'5-3-2': '0:WB6 CB28 CB50 CB72 WB94;46:CM28 DM50 CM72;96:ST38 ST62',
'5-4-1': '0:WB6 CB28 CB50 CB72 WB94;44:WM12 CM38 CM62 WM88;100:ST50',
'5-2-3': '0:WB6 CB28 CB50 CB72 WB94;42:CM38 CM62;92:W16 ST50 W84',
'5-2-2-1': '0:WB6 CB28 CB50 CB72 WB94;40:CM38 CM62;72:AM32 AM68;100:ST50',
'2-3-5 (Pyramid)': '0:CB33 CB67;34:CM20 CM50 CM80;92:W7 IF29 ST50 IF71 W93',
'3-2-2-3 (WM)': '0:CB22 CB50 CB78;32:DM35 DM65;66:IF33 IF67;96:W8 ST50 W92',
'2-3-2-3 (Metodo)': '0:CB34 CB66;28:CM12 CM50 CM88;62:IF34 IF66;94:W8 ST50 W92',
'3-2-3-2 (deep forward)': '0:CB22 CB50 CB78;32:DM36 DM64;70:W8 AM50 W92;96:ST35 ST65',
'1-3-3-3 (libero)': '0:SW50;14:CB20 CB50 CB80;48:CM26 DM50 CM74;96:W12 ST50 W88',
'1-4-3-2 (catenaccio type)': '0:SW50;13:FB10 CB36 CB64 FB90;48:CM24 CM50 CM76;94:ST36 ST64',
};
const ROLE = { GK: 'Goalkeeper', SW: 'Sweeper', CB: 'Centre-back', FB: 'Fullback', WB: 'Wing-back', DM: 'Holding midfielder', CM: 'Number 8', WM: 'Wide midfielder', AM: 'Attacking midfielder', IF: 'Inside forward', W: 'Winger', F9: 'False nine', ST: 'Striker' };
function parse(k) {
  const out = [{ r: 'GK', d: -20, w: 50 }];
  for (const l of F[k].split(';')) { const [d, p] = l.split(':'); for (const q of p.split(' ')) { const m = q.match(/^(F9|[A-Z]+)(\d+)$/); out.push({ r: m[1], d: +d, w: +m[2] }); } }
  return out;
}
/* Numbers run 0 to 1. fb: what the full-backs or wing-backs do with the ball. mark: zonal, man or mixed. */
const P = {
 positional: { n: 'Positional play', press: .8, line: .8, width: .9, direct: .15, risk: .45, counterpress: .9, counter: .3, compact: .7, fb: 'invert', mark: 'zonal',
  idea: 'Occupy every lane so that the opponent cannot cover them all, then find the free player.', att: 'Patient passing draws one defender out, and the ball goes into the space they left.', def: 'Players are already close together when the ball is lost, so the press starts at once.', need: 'Calm passers, a midfielder who receives under pressure, quick defenders.', good: 'Teams that chase the ball without coordination.', bad: 'Compact low blocks with fast counters into the space behind.' },
 tikitaka: { n: 'Possession control', press: .75, line: .7, width: .65, direct: .05, risk: .2, counterpress: .85, counter: .1, compact: .75, fb: 'overlap', mark: 'zonal',
  idea: 'Keep the ball with short passes, both to attack and to rest while defending.', att: 'Many midfielders form triangles and wait for the gap.', def: 'The opponent cannot score without the ball. Win it back close to where it was lost.', need: 'Technical midfielders and great patience.', good: 'Opponents who tire or lose discipline.', bad: 'Deep, disciplined defences. Too much safety can remove the threat.' },
 gegen: { n: 'Counter-pressing', press: .95, line: .8, width: .6, direct: .6, risk: .65, counterpress: 1, counter: .85, compact: .8, fb: 'overlap', mark: 'zonal',
  idea: 'The best moment to win the ball is just after losing it, when the opponent is disorganised.', att: 'Attack quickly after winning it, with runners close to the ball.', def: 'Several players close the ball and the nearest exits within seconds.', need: 'Fitness, short distances between players, brave defenders.', good: 'Teams that build slowly from the back.', bad: 'Teams that play long over the first wave of pressure.' },
 total: { n: 'Total Football', press: .85, line: .85, width: .85, direct: .4, risk: .6, counterpress: .85, counter: .5, compact: .75, fb: 'overlap', mark: 'mixed',
  idea: 'Make the pitch big with the ball and small without it. Any player can take another’s place.', att: 'When one player leaves a position another fills it, so the shape survives the rotation.', def: 'A high line and collective pressing squeeze the space.', need: 'Players who can perform several roles.', good: 'Man-marking teams, who get dragged out of shape.', bad: 'A disciplined marker on the key player, or quick balls behind the line.' },
 sacchi: { n: 'Zonal pressing block', press: .8, line: .85, width: .55, direct: .5, risk: .5, counterpress: .65, counter: .6, compact: 1, fb: 'overlap', mark: 'zonal',
  idea: 'The whole team moves as one compact unit, guided by the ball, space and teammates.', att: 'Win the ball high and attack before the opponent recovers.', def: 'Short gaps between the lines, a high line and a coordinated offside trap.', need: 'Collective discipline above individual marking.', good: 'Teams that play through the centre.', bad: 'Well-timed runs from deep and long switches of play.' },
 catenaccio: { n: 'Catenaccio', press: .2, line: .15, width: .5, direct: .75, risk: .35, counterpress: .15, counter: .95, compact: .85, fb: 'hold', mark: 'man',
  idea: 'Close the door with tight markers and a spare player behind them, then strike quickly.', att: 'Few players, fast and direct. One full-back may join.', def: 'Markers follow their opponents while the spare defender covers.', need: 'Strong duellists and a defender who reads danger.', good: 'Teams that rely on star individuals.', bad: 'Movement that drags markers away and runs from midfield.' },
 lowblock: { n: 'Low block and counter', press: .2, line: .15, width: .45, direct: .8, risk: .4, counterpress: .2, counter: 1, compact: 1, fb: 'hold', mark: 'zonal',
  idea: 'Give up the ball and the harmless areas. Protect the centre and attack the space they leave.', att: 'The first pass after winning the ball goes forward.', def: 'Two tight lines near the area block the middle.', need: 'Concentration and a fast outlet.', good: 'Possession teams with a high line.', bad: 'Patient switches, second balls and good wide overloads.' },
 midblock: { n: 'Pragmatic mid-block', press: .5, line: .45, width: .6, direct: .5, risk: .4, counterpress: .4, counter: .6, compact: .85, fb: 'overlap', mark: 'zonal',
  idea: 'Stay balanced, adapt to the opponent and wait for the right moment.', att: 'Mix short and long according to what is open.', def: 'Press only on triggers, such as a bad touch or a pass to the side.', need: 'Tactical discipline and game management.', good: 'Almost any team, without dominating most.', bad: 'Teams that control midfield and never force a pass.' },
 direct: { n: 'Direct play', press: .6, line: .5, width: .7, direct: 1, risk: .7, counterpress: .55, counter: .7, compact: .65, fb: 'hold', mark: 'zonal',
  idea: 'Reach dangerous areas with few passes and fight for the second ball.', att: 'Early forward passes to a strong or fast striker, with support close by.', def: 'Press high after long balls.', need: 'A target player and midfielders who win second balls.', good: 'High-pressing teams, because it skips their press.', bad: 'Teams strong in the air that then keep the ball.' },
 wing: { n: 'Wing play', press: .55, line: .55, width: 1, direct: .5, risk: .55, counterpress: .5, counter: .6, compact: .6, fb: 'overlap', mark: 'zonal',
  idea: 'Stretch the opponent to both touchlines and attack from the sides.', att: 'Overlaps create two against one, then a cross or cut-back.', def: 'Wide players recover to form a second line.', need: 'Crossers, runners in the area, tireless full-backs.', good: 'Narrow formations such as diamonds.', bad: 'Back fives with strong headers.' },
 fluid: { n: 'Free attacking rotation', press: .35, line: .5, width: .75, direct: .4, risk: .7, counterpress: .35, counter: .55, compact: .5, fb: 'overlap', mark: 'mixed',
  idea: 'Put creative players close together and let them solve problems.', att: 'Forwards swap places and a full-back arrives late into the space.', def: 'Drop back and protect with fewer players.', need: 'Exceptional technique and understanding.', good: 'Rigid man-markers.', bad: 'Organised pressing, since the structure is looser.' },
 vertical: { n: 'Vertical man-pressing', press: 1, line: .8, width: .9, direct: .7, risk: .75, counterpress: .95, counter: .8, compact: .6, fb: 'overlap', mark: 'man',
  idea: 'Attack forward as soon as possible and fight for the ball all over the pitch.', att: 'Fast vertical combinations with constant width.', def: 'Everyone takes an opponent, usually with one spare defender.', need: 'Extreme fitness and courage in duels.', good: 'Teams uncomfortable under pressure.', bad: 'One lost duel opens the pitch. Rotations confuse the markers.' },
 passmove: { n: 'Pass and move', press: .6, line: .6, width: .6, direct: .3, risk: .4, counterpress: .6, counter: .4, compact: .75, fb: 'overlap', mark: 'zonal',
  idea: 'Give the ball simply, then move at once to receive it again.', att: 'Short passes, patience, and the option to restart from the goalkeeper.', def: 'Close distances make it easy to win the ball back.', need: 'Good habits, intelligence and teamwork.', good: 'Teams that watch the ball instead of the runner.', bad: 'Intense pressing on the first pass.' },
 wmcounter: { n: 'Classic counter with a stopper', press: .25, line: .35, width: .9, direct: .8, risk: .5, counterpress: .15, counter: .9, compact: .6, fb: 'hold', mark: 'man',
  idea: 'Withdraw a defender to protect the goal, then release fast wide forwards.', att: 'Long passes to wingers who attack the goal.', def: 'Three defenders with clear opponents.', need: 'Fast wingers and a strong central defender.', good: 'Teams that push everyone forward.', bad: 'A centre-forward who drops away from his marker.' },
};
const api = { F, ROLE, P, parse, keys: Object.keys(F) };
if (typeof module !== 'undefined') module.exports = api; else root.Forms = api;
})(typeof self !== 'undefined' ? self : this);
