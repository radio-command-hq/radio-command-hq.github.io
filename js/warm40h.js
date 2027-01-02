// 12.1: 전투 중에 처음 나타나는 것(적 병사, 줄루를 데려가면 특전사, 헬기, 강하 줄)을 모든 작전에서 불러오는 화면 뒤에 한 번 그려 둔다
// 12.0의 port120.js에서는 갈매포에서만 돌았다. port120.js 뒤, main.js 앞에 읽는다. G.warming120 이름은 갈매포의 배와 원이 함께 쓰니 그대로 둔다
(function (G) {
const M = G.M, S = G.Sim?.prototype; if (!S || M.isC || M.op === 'camp') return; /* 훈련장은 그대로 */ const cl = (v, a, b) => Math.max(a, Math.min(b, v));
G.warm120 = (frame, { sim, rig }) => {
  const Z9 = []; let H9 = null; const I9 = sim.men.map(m => m.i), N9 = sim.names instanceof Set ? [...sim.names] : null, Q9 = sim.men.map(m => [m.seen, m.known, m.spotT, m.x, m.z]);
  const T0 = performance.now(), men = sim.men, sq = sim.squads, ids = { ...sim.byId }, ar = sim.armor, en = sim.view.enemies, mq = sim.mdq, fx = sim.fx, r0 = { ...rig }, st = S.step, V0 = { ...sim.stats }, n9 = sim.n9;
  const sn = G.snd, sb = sn?.b; if (sb) sn.b = null; /* 준비하는 동안 헬기 소리가 나지 않게 */
  try {
    G.warming120 = 1; sim.step = () => { }; sim.men = men.slice(); sim.squads = sq.slice(); sim.armor = ar.slice(); sim.view.enemies = []; const c = { x: rig.tx ?? rig.x, z: rig.tz ?? rig.z }, D = [6, 14, 24, 38, 55, 80, 110, 150];
    for (const [i, k] of [.3, .55, .85].entries()) { const s = sim.add('w' + i, 1, k, 10, c.x, c.z); s.men.forEach((m, j) => { const a = rig.yaw + (i - 1) * .28 + (j % 3 - 1) * .05, d = D[j % 8] * (i % 2 ? 1 : .8) - 14; m.x = cl(c.x - Math.sin(a) * d, 4, M.MW - 4); m.z = cl(c.z - Math.cos(a) * d, 4, M.MD - 4); m.seen = m.known = true; m.spotT = 1e9; m.st = j % 3; if (j > 4 && j < 8 && !G.lite) G.fem29f?.(m, j + i); if (j === 8) m.fireT = sim.t; }); }
    // 줄루를 데려가면 특전사, 헬기, 강하 줄도 함께
    const sf = men.filter(m => m.state === 'off' && m.s.id === 'sf'); sf.forEach((m, j) => { Z9.push([m, { ...m }]); const a = rig.yaw + .12 + (j % 3 - 1) * .05, d = D[j % 8] * .8 - 14; m.x = cl(c.x - Math.sin(a) * d, 4, M.MW - 4); m.z = cl(c.z - Math.cos(a) * d, 4, M.MD - 4); m.state = j % 3 === 2 ? 'rope' : 'ok'; m.st = j % 3 ? 1 : 2; m.up = 0; });
    if (sf.length && !sim.heli) { const x = c.x - Math.sin(rig.yaw) * 30, z = c.z - Math.cos(rig.yaw) * 30; sim.heli = H9 = { s: sf[0].s, x, z, tx: x, tz: z, y: M.h(x, z) + 14, dir: 0, st: 'hover', v: 0, hp: 1, n: 0, rp12: sim.t - 2 }; }
    frame(performance.now(), .016); frame(performance.now(), .016); for (const s of sim.squads.slice(sq.length)) for (const m of s.men) if (m.i % 4 === 0) m.state = 'dead'; frame(performance.now(), .016);
  } catch (e) { console.warn('warm120', e.message); } finally { G.warming120 = 0; if (sb) sn.b = sb; delete sim.step; for (const [m, o] of Z9) for (const k in o) m[k] = o[k]; if (H9) { for (const l of H9.rp || []) { l.removeFromParent(); l.geometry.dispose(); } sim.heli = null; } sim.men = men; sim.squads = sq; sim.byId = ids; sim.armor = ar; sim.view.enemies = en; sim.stats = V0; sim.fx.length = 0; men.forEach((m, i) => { m.i = I9[i]; [m.seen, m.known, m.spotT, m.x, m.z] = Q9[i]; }); if (N9) { sim.names.clear(); for (const n of N9) sim.names.add(n); } Object.assign(rig, r0); }
  frame(performance.now(), .016);
  G.warm40h = performance.now() - T0;
};
})(window);
