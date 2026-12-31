// 중기관총 조와 유탄기관포 조의 판단: 쏠 수 있는 자리를 스스로 찾고, 한 번 거치하면 표적이 바뀌어도 총구만 돌린다
(function (G) {
const M = G.M, S = G.Sim.prototype, HW = G.HW, { clamp } = M, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), Y = m => M.h(m.x, m.z) + (m.up || 0);
// 아군 누구라도 본 적: 최근 sec초 안에 확인된 적만 센다
S.hvFoes = function (x, z, r, sec = 45) { const t = this.t; return this.men.filter(e => e.side && e.state === 'ok' && e.known && t - (e.spotT ?? -99) < sec && hyp(e.x - x, e.z - z) < r).map(e => ({ x: e.x, z: e.z, y: Y(e) + .95, e })).concat(this.armor.filter(a => a.state === 'ok' && !a.dummy && a.known && hyp(a.x - x, a.z - z) < r).map(a => { const [x, y, z] = this.arEye(a); return { x, z, y, e: a, ar: 1 }; })); };
// 겨눌 곳: 장갑차는 포탑, 벙커는 앞으로 난 총안
S.arEye = a => a.bk ? [a.x + Math.sin(a.dir) * 3.2, M.h(a.x, a.z) + 1.4, a.z + Math.cos(a.dir) * 3.2] : [a.x, M.h(a.x, a.z) + 1.8, a.z];
// 포물선: 솟아오른 탄이 넘지 못하는 것은 총 바로 앞의 벽과 높은 산뿐이다
S.hvArc = function (ax, az, bx, bz) {
  const D = hyp(bx - ax, bz - az), y0 = M.h(ax, az) + .8, y1 = M.h(bx, bz) + .4, top = 2 + D * .13, n = Math.ceil(D / 2); for (let i = 1; i < n; i++) { const u = i / n, x = ax + (bx - ax) * u, z = az + (bz - az) * u, k = M.ci(x, z), y = y0 + (y1 - y0) * u + top * 4 * u * (1 - u); if ((1 - u) * D < 2.5) break; if (y < M.h(x, z) + (M.bld[k] >= 0 ? M.buildings[M.bld[k]].h : M.block[k] || 0) + .2) return false; } return true;
};
// 큰 기관총과 유탄은 장갑차의 정면과 벙커를 뚫지 못한다. 뚫을 수 있는 쪽에서만 노린다
S.hvSlit = (k, a, g) => k === 'k6' && Math.abs(Math.atan2(Math.sin(Math.atan2(g.x - a.x, g.z - a.z) - a.dir), Math.cos(Math.atan2(g.x - a.x, g.z - a.z) - a.dir))) < .9; // 벙커는 부수지 못해도 총안에 쏟아부으면 사격이 흐트러진다
S.hvBite = (a, g) => !a.bk && S.arFace(a, g.x, g.z) !== 'front';
S.hvHit = function (k, x, z, p) { if (p.ar && p.e.bk) { if (!this.hvSlit(k, p.e, { x, z })) return 0; } else if (p.ar && !this.hvBite(p.e, { x, z })) return 0; const d = hyp(p.x - x, p.z - z), H = HW[k]; if (d > H.rg - 3 || d < H.min + 2) return 0; if (k === 'k4') return this.hvArc(x, z, p.x, p.z) ? 1 : 0; return this.hvPen(x, M.h(x, z) + H.ey, z, p.x, p.y, p.z); };
// 사격 자리 고르기: 표적이 여럿 보이고, 적에게서 떨어져 있고, 가깝고, 몸을 가릴 수 있는 곳
S.hvFind = function (s, P, R = 95, near9, wide) {
  const g = s.hw, k = g.k, c = { x: g.x, z: g.z }, E = this.view.enemies.filter(e => !e.gone), Q = P.slice().sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z)).slice(0, 6), far = Q.length ? hyp(Q[0].x - c.x, Q[0].z - c.z) : 0, rr = Math.max(R, far - HW[k].rg + 60); let b = null, bs = wide ? -90 : 8; const G9 = wide ? 9 : 4.5; if (wide) Q.length = Math.min(3, Q.length);
  // 가까운 곳은 촘촘히, 먼 곳은 4.5m마다 살핀다
  const N = Math.ceil(rr / G9); for (let j = -N; j <= N; j++) for (let i = -N; i <= N; i++) {
    const r = hyp(i, j) * G9; if (r > rr || wide && r < 60) continue; const X = c.x + i * G9, Z = c.z + j * G9; if (X < 5 || Z < 5 || X > (M.MW - 5) || Z > (M.MD - 5) || bs > 60 - r * .3) continue; const w = [X, Z]; if (!M.walk[M.ci(X, Z)] || M.bld[M.ci(...w)] >= 0 || M.wet[M.ci(...w)]) continue; let v = 0, n = 0;
    for (const p of Q) { const q = this.hvHit(k, w[0], w[1], p); if (!q) continue; v += (n++ ? 8 : 32) * (q < 1 ? .55 : 1) * (p.ar && p.e.bk ? .5 : 1) * (p.e && !p.ar && this.t - p.e.spotT > 10 ? .6 : 1) + (p.pr ? 14 : 0); } if (!n) continue;
    const d = Math.min(...Q.map(p => hyp(p.x - w[0], p.z - w[1])), 200); v -= hyp(w[0] - c.x, w[1] - c.z) * .3 + (d < 90 ? (90 - d) * .45 : 0); if (E.some(e => hyp(e.x - w[0], e.y - w[1]) < 45)) v -= 30; v += M.coverAt(w[0], w[1], Q[0].x, Q[0].z) * 12; if (k === 'k6' && !this.hvLine(s, w[0], w[1], Q[0].x, Q[0].z)) v -= 14; if (near9) v -= Math.max(0, hyp(w[0] - near9.x, w[1] - near9.z) - 70) * .5; if (v > bs) { bs = v; b = w; }
  } return b;
};
// 지금 자리에서 바로 쏠 수 있는가: 보이는 적이나, 조금 전까지 적이 있던 곳까지 사선이 트였을 때
S.hvReady = function (s, g) { if (this.hvPick(s, g, M.h(g.x, g.z) + HW[g.k].ey)) return true; if (g.k !== 'k6' || g.am <= g.am0 * .35) return false; return this.hvFoes(g.x, g.z, HW.k6.rg - 3, 20).some(p => !p.ar && this.hvHit('k6', g.x, g.z, p) && this.hvClear(s, p.x, p.z, 4, 1)); };
// 옮기다가 쏠 수 있는 적이 생기면 그 자리에서 멈춘다. 멈췄으면 참
S.hvHalt = function (s, g) { const q = s.step, sub = q?.sub && s.steps[0]?.act === 'cover', go = q && !q.sub && ['move', 'attack', 'defend', 'recon'].includes(q.act) && !q.quiet && this.t > (s.hvN || 0); if (!(sub || go || !q || q.act === 'cover') || s.roe !== 'free' || !this.hvReady(s, g)) return false; if (sub) s.step = null; else if (go) { s.steps.unshift(q); s.step = { act: 'cover', pz: 1, x: g.x, z: g.z, name: '발견한 적' }; this.info(s, `적이 보여 멈추고 쏘겠습니다. 끝나면 ${q.name ? G.ro(q.name) + ' ' : ''}이어서 이동하겠습니다.`); } s.path = null; this.rec(s, '자체 판단', '사거리 안에 적이 보여 그 자리에 바로 거치'); return true; };
// 엄호, 공격, 자유 사격을 맡은 동안 0.5초마다. 쏘고 있으면 움직이지 않고, 쏠 것이 없을 때만 자리를 옮긴다
S.hvWatch = function (s, q, c, l) {
  const t = this.t, g = s.hw, H = HW[g.k], u = q.u && this.byId[q.u]; if (g.st === 'pack' || s.ord9 > t) return; /* 새 명령에 답하는 동안에는 앞 명령의 자리 찾기를 멈춘다 */ q.t0 ??= t; q.qt ??= t - 99; if (g.tgt || t - g.fireT < 3) q.qt = t;
  const done = why => { s.step = null; s.path = null; s.hold = 1; s.ax = g.x; s.az = g.z; if (why) this.rec(s, '완료', why); };
  if (q.u && (!u || !this.ok(u).length)) { if (u) { this.say(s, [['folout', u.name]], 3); this.info(s, `${G.josa(u.name, '이', '가')} 전투 불능입니다. ${s.name}에게 새 명령을 내려 주십시오.`); } return done('엄호하던 부대가 싸울 수 없음'); }
  const m = u ? this.mid(u) : null; if (m) { q.x = m.x; q.z = m.z; }
  // 이동하다 적을 만나 멈춘 것이면, 적이 사라진 뒤 가던 길을 간다
  if (q.pz) { if (t - q.qt > 9 && t - q.t0 > 9 && g.st === 'set') { s.hvN = t + 20; s.step = null; s.path = null; const n = s.steps.find(k => !k.sub); this.rec(s, '시작', '쏠 적이 없어 가던 곳으로 이어서 이동'); if (n?.name) this.info(s, `${G.ro(n.name)} 이어서 이동하겠습니다.`); } return; }
  // 뒤에 할 일이 있으면 쏠 것이 없어진 뒤 넘어간다
  if (!u && s.steps.some(k => !k.sub) && g.n0 && t - q.qt > 12 && t - q.t0 > 25 && g.st === 'set') return done(`사격을 마침. ${this.state(s)}`);
  let P = m ? this.hvFoes(m.x, m.z, 200) : q.fr ? this.hvFoes(g.x, g.z, 260) : this.hvFoes(q.x, q.z, 45); for (const p of P) if (!q.fr && hyp(p.x - q.x, p.z - q.z) < 45) p.pr = 1; if (!P.length && !u) P = this.hvFoes(g.x, g.z, 230, 20);
  const T = P.length ? P.reduce((a, b) => hyp(b.x - q.x, b.z - q.z) < hyp(a.x - q.x, a.z - q.z) ? b : a) : null; if (T) s.cvP = { x: T.x, z: T.z, end: t + 3, sd: 1, pr: 1 }; else if (!q.pr && !u && !q.fr && t - q.t0 < 70) s.cvP = { x: q.x, z: q.z, end: t + 3, sd: 1 };
  if (g.st === 'dep' || t - q.qt < (T ? 5 : 9) || t < (q.nx || 0)) return; q.nx = t + 2.5;
  // 지금 자리에서 맞힐 수 있는 적이 있으면 그대로 있는다
  if (this.hvReady(s, g)) { if (g.st === 'carry') this.hvDown(s, g); return; } if (P.length && g.st === 'set' && t - Math.max(g.setT ?? -99, q.qt) < (g.fireT > (g.setT ?? -99) ? 9 : 2)) return;
  { const F = P.filter(p => p.ar || t - p.e.spotT < 15); if (F.length) P = F; }
  if (!P.length) { if (u) { const O = this.T.objective, st = u.step && u.step.x !== undefined && u.step.act !== 'follow' ? u.step : { x: O.x, z: O.y }, d = hyp(st.x - m.x, st.z - m.z) || 1, f = Math.min(1, 75 / d); /* 엄호할 부대를 졸졸 따라다니지 않는다. 그 부대나 그 앞쪽이 사거리 안에서 보이는 동안은 한자리에 머문다 */ const eye = [f, 0].some(k => { const x = m.x + (st.x - m.x) * k, z = m.z + (st.z - m.z) * k; return hyp(x - g.x, z - g.z) < H.rg - 15 && this.hvHit(g.k, g.x, g.z, { x, z, y: M.h(x, z) + 1.2 }); }), far = hyp(g.x - m.x, g.z - m.z); if (far < 40 || eye && far < 150) { if (g.st === 'carry') this.hvDown(s, g, 1); return; } P = [{ x: m.x + (st.x - m.x) * f, z: m.z + (st.z - m.z) * f }]; } else if (q.fr) { if (g.st === 'carry') this.hvDown(s, g, 1); return; } else P = [{ x: q.x, z: q.z, pr: 1 }]; for (const p of P) p.y ??= M.h(p.x, p.z) + 1.2; if (!u && this.hvHit(g.k, g.x, g.z, P[0])) { if (g.st === 'carry') this.hvDown(s, g, 1); return; } }
  const p = this.hvFind(s, P, u ? 110 : 95, u && !T ? m : null) || T && this.hvFind(s, P, 190, null, 1); if (!p) { q.no = (q.no || 0) + 1; const D = P[0], d = hyp(D.x - g.x, D.z - g.z), lo = T ? 70 : 42; /* 쏠 자리가 없으면 멈추지 않고 더 다가간다 */ if (d > lo + 8 && q.no < 9) { const k = clamp(d - lo, 12, 70) / d, w = M.nearWalk(g.x + (D.x - g.x) * k, g.z + (D.z - g.z) * k); if (hyp(w[0] - g.x, w[1] - g.z) > 6) return this.hvMove(s, q, w); } if (!q.ni) { q.ni = 1; this.info(s, `${q.name || '목표'} 앞까지 왔습니다. 보이는 적이 없어 여기에 거치하고 경계하겠습니다.`); } if (g.st === 'carry') this.hvDown(s, g, 1); return; }
  q.no = 0; if (hyp(p[0] - g.x, p[1] - g.z) < (g.st === 'set' ? 9 : 4)) { if (g.st === 'carry') this.hvDown(s, g); return; } this.hvMove(s, q, p);
};
S.hvMove = function (s, q, p) { const g = s.hw, d = Math.round(hyp(p[0] - g.x, p[1] - g.z)); q.nx = this.t + 6; q.sp = p; s.steps.unshift(q); s.step = { act: 'move', x: p[0], z: p[1], sub: 1, fast: 1, hv9: 1, name: '사격 자리' }; s.path = null; s.gar = null; if (d > 8) this.rec(s, '자체 판단', `적이 보이는 사격 자리로 이동. ${d}m`); };
// 그 자리에 바로 거치한다
S.hvDown = function (s, g, slow) { const m = g.man; if (!m || g.st !== 'carry' || hyp(m.x - g.x, m.z - g.z) > 2.6) return; for (const o of this.ok(s)) if (!o.task && !o.panic) o.goal = o.path = null; const T = s.cvP || s.supp || s.thr, a = T ? Math.atan2(T.x - m.x, T.z - m.z) : s.hd; g.dir = g.tur = a; g.x = m.x + Math.sin(a) * .7; g.z = m.z + Math.cos(a) * .7; g.st = 'dep'; g.qk = slow ? 0 : 2; g.t0 = this.t; s.ax = g.x; s.az = g.z; for (const [i, o] of this.ok(s).entries()) if (o !== m && !o.task && !o.panic) { const w = M.nearWalk(g.x + [1.7, -1.7, .4, 1.2][i % 4], g.z + [.3, .3, -2, -1.6][i % 4]); this.go(o, w[0], w[1], 1.5, '총 옆으로'); } };
G.hvDep = g => HW[g.k].dep && (11 - (g.s.skill ?? .5) * 4) * (g.k === 'k6' && g.s.t19 > 1 ? .6 : 1); G.hvPk = g => HW[g.k].pk * (g.k === 'k6' && g.s.t19 > 1 ? .6 : 1); // 박격포 방열과 같은 셈: 익숙할수록 빨라 7~11초
})(window);
