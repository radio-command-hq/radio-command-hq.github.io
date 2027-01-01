// 11.29 판처파우스트와 C4: 드론이 못 하는 일을 맡긴다. 판처는 빨리 쏘고 벙커와 건물 안까지 쓰러뜨리며, C4는 진지를 통째로 없애고 둘레의 적을 몇 초 얼린다
// 아군이 쓸 때만 바뀐다. 적의 대전차 무기는 전과 같다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a);
// prep 쏘기까지 걸리는 시간의 비율, er 흔들림의 비율, rg 장갑차와 벙커에 맞춰 겨누는 거리, near 안에서는 97%, far 그 밖의 명중률, go 이보다 멀면 다가감(go0 확인 안 된 곳), cr C4 폭발 범위, kz 반드시 쓰러지는 범위, sh 충격이 닿는 거리, sec 충격 초
const A = G.AT29 = { prep: .5, er: .55, rg: 200, near: 90, far: .9, go: 165, go0: 110, in: 6.5, post: 3.6, cr: 13, kz: 6.5, sh: 28, sec: [4, 6] };
const down = (sim, m, by) => { for (let i = 0; i < 3 && m.state === 'ok'; i++) sim.hurt(m, by, true, 1); m.bg29 = sim.t; };
const foes = sim => sim.men.filter(m => m.side && m.state === 'ok');
// 판처: 맞은 벙커나 진지, 건물 방 안의 적이 함께 쓰러진다
S.pz29 = function (r) {
  const x = r.tx, z = r.tz; let b = M.bldAt(x, z); if (b < 0) { let d = 1.6; M.buildings.forEach((o, i) => { if (o.down) return; const e = this.edge(o, x, z); if (e < d) { d = e; b = i; } }); }
  const P = M.nests.filter(n => hyp(n.x - x, n.z - z) < A.post), K = this.armor.filter(a => a.bk && this.armorEdge(a, x, z) < 2);
  for (const m of foes(this)) if (b >= 0 && this.inb(m) === b && hyp(m.x - x, m.z - z) < A.in || P.some(n => hyp(n.x - m.x, n.z - m.z) < 2.9) || K.some(a => hyp(a.x - m.x, a.z - m.z) < 3.2)) down(this, m, r.by);
};
// C4: 벙커, 건물, 진지, 참호의 적을 모두 쓰러뜨리고 둘레의 적은 몇 초 동안 쏘지 못한다
const cb0 = S.c4boom; S.c4boom = function (n) {
  if (M.isC || this.learn) return cb0.call(this, n); const x = n.tx, z = n.tz, by = n.by, E = foes(this).map(m => [m, this.inb(m)]), r = cb0.call(this, n), k0 = (n.cr || A.cr) / A.cr;
  for (const a of this.armor) if (a.bk && a.state === 'ok' && hyp(a.x - x, a.z - z) < A.kz + 1.5) this.armorDead(a, by, 'C4'); for (let i = 0; i < 4; i++) { const p = M.wreckPos(x, z, 8.5); if (!p) break; this.fx.push({ k: 'posdown', ...p }); }
  let st = 0; for (const [m, b] of E) { if (m.state !== 'ok') continue; const d = hyp(m.x - x, m.z - z); if (n.b >= 0 && b === n.b || d < A.kz * k0) { down(this, m, by); continue; } if (d > A.sh) continue; st++; const q = this.t + rnd(...A.sec); m.bg29 = this.t; m.sup = 1; m.shock = q; m.stn = q; m.cd = Math.max(m.cd || 0, q - this.t); m.c429 = q; m.tgt = null; if (Math.random() < .55 - (m.nerve || 0) * .35) m.panic = q + rnd(1, 4); }
  for (const a of this.armor) if (a.state === 'ok' && !a.dummy && a.side !== 0 && hyp(a.x - x, a.z - z) < A.sh) a.stun = Math.max(a.stun || 0, this.t + A.sec[0]); this.stats.c4s29 = (this.stats.c4s29 || 0) + st; return r;
};
// 충격을 받은 적은 쏘지 못한다
const sh0 = S.shoot; if (sh0) S.shoot = function (m, ...a) { if (m.side && this.t < (m.c429 || 0)) return; return sh0.call(this, m, ...a); };
// C4를 들고 다가가는 동안 분대가 연막을 치고 엄호한다
const veil = (sim, s, q, l) => { const t = sim.t; if (t < (s.cs29 || 0)) return; const T = q.T; if (!T) return; const b = T.b >= 0 ? M.buildings[T.b] : null, x = b ? b.x : T.x, z = b ? b.z : T.z, c = sim.mid(s), to = q.p || [c.x, c.z]; if (!sim.men.some(e => e.side && e.state === 'ok' && e.seen && hyp(e.x - x, e.z - z) < 30) && !sim.armor.some(a => a.bk && a.state === 'ok' && hyp(a.x - x, a.z - z) < 30) && t - s.contactT > 12) return;
  const px = x + (to[0] - x) * .55, pz = z + (to[1] - z) * .55, L = l.filter(m => m !== q.g && m.smk > 0 && !m.task && !m.panic && hyp(m.x - px, m.z - pz) < 32).sort((a, b) => hyp(a.x - px, a.z - pz) - hyp(b.x - px, b.z - pz)).slice(0, 2); if (!L.length) return; s.cs29 = t + 20; const D = hyp(x - to[0], z - to[1]) || 1, nx = (z - to[1]) / D, nz = -(x - to[0]) / D;
  L.forEach((m, i) => sim.toss9(m, px + nx * (L.length > 1 ? i * 8 - 4 : 0), pz + nz * (L.length > 1 ? i * 8 - 4 : 0), i ? null : 'go')); sim.rec(s, '자체 판단', `C4 병사를 가리려고 연막탄 ${L.length}발을 던짐`); };
const sp0 = S.sapper; S.sapper = function (s, q, l, c) { const w = q.ph, r = sp0.call(this, s, q, l, c); if (this.learn || M.isC || s.side) return r; if (q.ph === 2 || q.ph === 1) { if (q.ph === 2 && w !== 2 && s.roe !== 'hold' && s.roe !== 'avoid') s.roe = 'free'; veil(this, s, q, l); } return r; };
})(window);
