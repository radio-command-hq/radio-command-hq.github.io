// 12.0 병사의 자리: (1) 사대와 초소의 이름과 막아 주는 정도 (2) 숨을 자리를 적 쪽에서 가려지는 곳부터 나누기 (3) 떨림 막기
// 사대(沙袋): 모래주머니를 쌓은 벽. 정면 총알을 막고 옆은 약하다. 초소: 지붕과 옆벽이 있어 옆에서 오는 총알까지 막는다
(function (G) {
const M = G.M, S = G.Sim?.prototype; if (!S || !M?.nests || G.C32) return;
const hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), cl = (v, a, b) => v < a ? a : v > b ? b : v;
const C = G.C32 = { near: 4.5, r: 7, gap: 1.08, front: .85, side: .5, edge: .25, post: .9, back: .4, off: 0 };

// ---------- (1) 사대와 초소 ----------
// 번호는 초소와 사대가 함께 쓴다. "3번 초소"라고 불러도 3번 사대를 찾을 수 있다
const W32 = (M.N9?.bagw || []).map(([x1, z1, x2, z2], i) => ({ x: (x1 + x2) / 2, z: (z1 + z2) / 2, no: M.nests.length + i + 1, ps: 1, roof: 0, w32: [x1, z1, x2, z2] }));
const P32 = M.posts32 = [...M.nests, ...W32]; G.pk32 = n => n.roof ? '초소' : '사대'; G.pn32 = n => `${n.no}번 ${G.pk32(n)}`;
const seg = P32.map(n => { if (n.w32) return [n.w32]; const L = [], c = Math.cos(n.a), s = Math.sin(n.a), at = (u, v) => [n.x + c * u - s * v, n.z + s * u + c * v]; for (let i = 0; i < 6; i++) { const a = -1.2 + i * .41, b = a + .41; L.push([...at(Math.cos(a) * 2.1, Math.sin(a) * 2.1), ...at(Math.cos(b) * 2.1, Math.sin(b) * 2.1)]); } if (n.roof) for (const v of [-2.05, 2.05]) L.push([...at(1.5, v), ...at(-1.6, v)]); return L; });
const grid = new Uint8Array(M.MW * M.MD), gd = new Map(); P32.forEach((n, i) => { const [a, b, c, d] = n.w32 || [n.x, n.z, n.x, n.z]; for (let z = Math.min(b, d) - C.r | 0; z <= Math.max(b, d) + C.r; z++) for (let x = Math.min(a, c) - C.r | 0; x <= Math.max(a, c) + C.r; x++) { if (x < 0 || z < 0 || x >= M.MW || z >= M.MD) continue; const k = z * M.MW + x, q = M.segDist(x + .5, z + .5, [a, b], [c, d]); if (q > C.r || q >= (gd.get(k) ?? 99)) continue; gd.set(k, q); grid[k] = i + 1; } }); gd.clear();
const ray = (L, x, z, ux, uz) => { let t = 9; for (const [a, b, c, d] of L) { const ex = c - a, ez = d - b, D = ux * ez - uz * ex; if (Math.abs(D) < 1e-6) continue; const px = a - x, pz = b - z, q = (px * ez - pz * ex) / D, k = (px * uz - pz * ux) / D; if (q > 0 && q < t && k >= -.04 && k <= 1.04) t = q; } return t; };
const cov0 = M.coverAt; M.coverAt = function (x, z, tx, tz) {
  const c = cov0(x, z, tx, tz), k = M.ci(x, z), g = grid[k]; if (!g || C.off) return c; const n = P32[g - 1]; if (n.gone) return c;
  const d = hyp(tx - x, tz - z) || 1, ux = (tx - x) / d, uz = (tz - z) / d, t = ray(seg[g - 1], x, z, ux, uz), in9 = M.trenchG[k] || M.bld[k] >= 0 ? c : 0;
  if (t > 5.5 || t > d) { if (!n.roof) return c; const X = x - n.x, Z = z - n.z, f = Math.cos(n.a), s = Math.sin(n.a); return Math.abs(X * f + Z * s) < 1.9 && Math.abs(Z * f - X * s) < 2 ? Math.max(c, C.back) : c; }
  if (n.roof) return Math.max(in9, t < 3.4 ? C.post : C.post - .1);
  let q; if (n.w32) { const [a, b, e, h] = n.w32, l = hyp(e - a, h - b) || 1; q = Math.abs((ux * (h - b) - uz * (e - a)) / l); } else q = Math.abs(ux * Math.cos(n.a) + uz * Math.sin(n.a));
  return Math.max(in9, (q > .7 ? C.front : q > .34 ? C.side : C.edge) * (t < 2.5 ? 1 : t < 4.2 ? .76 : .62));
};
C.find = (x, z, r = C.near) => { let b = null, bd = r; for (const n of P32) { if (n.gone) continue; const d = n.w32 ? M.segDist(x, z, [n.w32[0], n.w32[1]], [n.w32[2], n.w32[3]]) : hyp(n.x - x, n.z - z); if (d < bd) { bd = d; b = n; } } return b; };
// 사대를 장소 이름으로 부를 수 있게 이번 전투의 장소 목록에만 넣는다. 지도의 장소 목록(M.places)은 그대로다
const gear0 = S.gearUp; S.gearUp = function () { const r = gear0.call(this); if (this.T?.places && !M.isC) this.T = { ...this.T, places: this.T.places.filter(p => !p.s32).concat(P32.filter(n => !n.roof).map(n => ({ name: G.pn32(n), x: n.x, y: n.z, r: 6, t: 'post', no32: n.no, s32: 1 }))) }; return r; };
const as0 = S.assign; S.assign = function (s, st, app, fc) { for (const q of st) { const p = q?.place; if (p?.pno) { const n = M.nests.find(n => n.no === p.pno); if (n && !n.roof) p.name = G.pn32(n); } } return as0.call(this, s, st, app, fc); };

// ---------- (2) 숨을 자리 ----------
// 적 쪽에서 가려지는 자리부터 한 명씩 채우고, 자리가 모자라면 그 뒤쪽 줄에 선다. 서로 다른 세 방향에서 가려지는지 본다
const foot = s => !s.side && !s.hv && !s.ride && s.id !== 'mt' && s.id !== 'hq' && s.men?.length, on = (W, s) => foot(s) && !M.isC && !W.learn && !W.over && !C.off, free = m => !m.task && !m.panic && !m.cb && !m.lock && !m.cl;
const dirOf = (s, x, z) => { const T = s.thr; return T && hyp(T.x - x, T.z - z) > 6 ? Math.atan2(T.x - x, T.z - z) : M.hdg; };
const quality = (x, z, a) => { let c = 0; for (const [b, w] of [[0, .5], [-.5, .25], [.5, .25]]) c += w * M.coverAt(x, z, x + Math.sin(a + b) * 80, z + Math.cos(a + b) * 80); return c; };
S.seat32 = function (s, x, z, o, R, why = '엄폐 자리로') {
  const l = this.ok(s).filter(free); if (!l.length) return false; const a = dirOf(s, x, z), sx = Math.sin(a), cz = Math.cos(a), w = o?.w32, L = w ? hyp(w[2] - w[0], w[3] - w[1]) / 2 : 0, B = M.bld[M.ci(x, z)], Q = [], r = R + L;
  const others = this.men.filter(m => !m.side && m.s !== s && m.state === 'ok' && hyp((m.goal || m).x - x, (m.goal || m).z - z) < r + 2).map(m => m.goal || m);
  for (let i = -r; i <= r; i += .55) for (let j = -r; j <= r; j += .55) { const X = x + i, Z = z + j, k = M.ci(X, Z); if (X < 2 || Z < 2 || X > M.MW - 2 || Z > M.MD - 2 || !M.walk[k] || M.wet[k] || M.bld[k] >= 0 && M.bld[k] !== B) continue; if (w ? M.segDist(X, Z, [w[0], w[1]], [w[2], w[3]]) > R : hyp(i, j) > R) continue; if (others.some(g => hyp(g.x - X, g.z - Z) < C.gap)) continue; const q = quality(X, Z, a), f = i * sx + j * cz; /* 앞쪽으로 나온 자리 */ let v = q * 10 - hyp(i, j) * (w ? .05 : .16) + Math.random() * .25; if (q < .45) v -= Math.max(0, f + 1) * .8; else if (q > .7) v += .8; Q.push({ x: X, z: Z, q, v }); }
  if (!Q.length) return false; Q.sort((a, b) => b.v - a.v); let P = []; for (const p of Q) { if (P.some(q => hyp(q.x - p.x, q.z - p.z) < C.gap)) continue; P.push(p); if (P.length >= l.length) break; } if (!o && R < 14 && P.filter(p => p.q < .45).length > l.length * .3) return this.seat32(s, x, z, o, 15, why); // 가릴 것이 모자라면 조금 더 멀리 찾는다
  // 기관총부터, 그다음은 가까운 사람이 좋은 자리를 맡는다. 이미 좋은 자리에 있으면 옮기지 않는다
  const F = l.slice().sort((a, b) => (b.mg ? 1 : 0) - (a.mg ? 1 : 0)), T = P.slice(); for (const m of F) { if (!T.length) break; let b = 0, bs = 1e9; T.forEach((p, i) => { const d = hyp(p.x - m.x, p.z - m.z) - (m.mg ? p.v * 3 : 0); if (d < bs) { bs = d; b = i; } }); const p = T.splice(b, 1)[0]; if (hyp(p.x - m.x, p.z - m.z) < .7) { m.goal = m.path = null; continue; } m.goal = m.path = null; m.win = null; m.hold = 0; this.go(m, p.x, p.z, 1.5, why); }
  s.st32 = { o, x, z, a, t: this.t, n: l.length, P }; return true;
};
const same = (W, s, x, z) => { const k = s.st32; return k && hyp(k.x - x, k.z - z) < 3 && Math.abs(wrap(dirOf(s, x, z) - k.a)) < .7 && W.t - k.t < 90 && W.ok(s).filter(free).every(m => m.goal || k.P.some(p => hyp(p.x - m.x, p.z - m.z) < 1.3)); };
const post0 = S.post; S.post = function (s, x, z, r, init) {
  if (init || !on(this, s) || M.lane?.at(x, z) || s.hug) return post0.call(this, s, x, z, r, init);
  const o = C.find(x, z); if (o && M.bld[M.ci(x, z)] < 0) { if (o.w32) { const a = dirOf(s, o.x, o.z); x = cl(x, Math.min(o.w32[0], o.w32[2]), Math.max(o.w32[0], o.w32[2])); z = cl(z, Math.min(o.w32[1], o.w32[3]), Math.max(o.w32[1], o.w32[3])); } else { x = o.x; z = o.z; } s.ax = x; s.az = z; if (same(this, s, x, z)) return; if (this.seat32(s, x, z, o, 5.6)) return; }
  const g0 = s.gar, R = post0.call(this, s, x, z, r, init); return R;
};
// 움직임을 마치고 멈추면 길 위에 그대로 서 있지 않고 둘레의 가려지는 자리로 들어간다
const br0 = S.brain; S.brain = function (s) {
  const q = s.step, r = br0.call(this, s); if (!on(this, s) || !['move', 'attack'].includes(q?.act) || s.step || s.steps.length || !s.hold || q.sub || s.gar != null && M.bld[M.ci(q.x, q.z)] >= 0) return r;
  const o = C.find(q.x, q.z, 6), T = !o && M.trAt(q.x, q.z, 6); if (o) this.post(s, o.x, o.z, 8); else if (T) this.trPost(s, T, q.x, q.z); else if (s.id !== 'rc' && this.t - s.contactT > 9) this.seat32(s, s.ax, s.az, null, 8); return r;
};
// 초소와 사대 안의 배치는 위에서 한 번에 정한다
const ns0 = S.nest8; S.nest8 = function (s) {
  const n = s.ns8, k = s.st32; if (!on(this, s) || n.gone || !k || k.o !== n) return ns0.call(this, s); if (s.nsR || this.t - k.t < 2) return; const L = this.ok(s).filter(free); if (L.some(m => m.goal)) return; s.nsR = 1; const a = k.a, c = L.filter(m => M.coverAt(m.x, m.z, m.x + Math.sin(a) * 80, m.z + Math.cos(a) * 80) >= .5).length; this.rec(s, '완료', `${G.pn32(n)}에 ${c}명 엄폐${L.length > c ? `, ${L.length - c}명은 뒤쪽에서 대기` : ''}`);
};
// 숨으라는 명령을 받았는데 가려지지 않은 사람은 엎드린다
const th0 = S.think; S.think = function (m) {
  const r = th0.call(this, m), s = m.s; if (m.st !== 1 || m.goal || m.side || !on(this, s) || !(s.st32 || s.step?.act === 'defend' || s.step?.act === 'ambush') || M.wet[M.ci(m.x, m.z)] || m.up || m.anim || m.task || this.inb(m) >= 0 || M.trenchG[M.ci(m.x, m.z)]) return r;
  const k = s.st32; if (s.step?.act === 'defend' || s.step?.act === 'ambush' || k.o) { const a = dirOf(s, m.x, m.z); if (M.coverAt(m.x, m.z, m.x + Math.sin(a) * 80, m.z + Math.cos(a) * 80) < .45) m.st = 2; } return r;
};

// ---------- (3) 떨림 막기 ----------
// 곁의 전우를 비켜 갈 때 뒤로 밀려나지 않게 한다. 옆으로만 천천히 비키고, 앞이 막히면 오른쪽으로 돈다. sim.js의 move()가 부른다
G.push32 = (m, ux, uz, rx, rz, dt) => {
  const e = m.goal ? Math.min(1, hyp(m.goal.x - m.x, m.goal.z - m.z) / 2.2) : 1; rx *= e * e; rz *= e * e; // 제자리에 다 오면 밀리지 않는다
  if (!rx && !rz) { m.l32 = (m.l32 || 0) * Math.exp(-dt * 6); return m.l32 > .02 || m.l32 < -.02 ? [uz * m.l32, -ux * m.l32] : [0, 0]; }
  const v = m.spd || 0, f = rx * ux + rz * uz; let s = rx * uz - rz * ux; if (f < -.4 && Math.abs(s) < -f * .5) s = (m.l32 < -.05 ? -1 : 1) * -f * .7; s = cl(s, -v * .6, v * .6); m.l32 = (m.l32 || 0) + (s - (m.l32 || 0)) * Math.min(1, dt * 6); const k = cl(f, -v * .55, v * .15); return [ux * k + uz * m.l32, uz * k - ux * m.l32];
};
// 트럭에 막힌 병사: 안으로 들어갔다 튕겨 나오기를 되풀이하지 않고, 겹친 만큼만 나와서 가까운 끝으로 돌아간다. 달리는 트럭은 옛 방식대로 비킨다
G.tk32 = (m, dx, dz, ov, k, sn, cs, u, v, hl, hw, dt) => {
  if (Math.abs(k.v || 0) > .3 || !m.goal || ov > .5) return false; const sp = Math.max(m.spd || 0, 1.5), q = Math.min(ov, Math.max(3.4, sp * 1.2) * dt); if (!M.walk[M.ci(m.x + dx * Math.max(q, .25), m.z + dz * Math.max(q, .25))]) return false;
  let x = dx * q, z = dz * q; const gx = m.goal.x - k.x, gz = m.goal.z - k.z, gu = gx * sn + gz * cs, gv = gx * cs - gz * sn, side = Math.abs(dx * sn + dz * cs) < .5;
  const [p, g, h, a, b, ax, az] = side ? [u, gu, hl + .3, v, gv, sn, cs] : [v, gv, hw + .4, u, gu, cs, -sn];
  if (a * b < 0) { const s = Math.abs(h - p) + Math.abs(h - g) <= Math.abs(h + p) + Math.abs(h + g) ? 1 : -1, w = sp * 1.1 * dt * s, X = m.x + x + ax * w, Z = m.z + z + az * w; if (M.walk[M.ci(X, Z)]) { x += ax * w; z += az * w; } }
  m.x += x; m.z += z; return true;
};
// 배에 타러 줄을 선 병사를 분대의 행군 대형이 도로 불러내지 않게 한다. 두 명령이 번갈아 들어와 앞뒤로 오갔다
const go0 = S.go; S.go = function (m, x, z, run, why) { if (why === '승선 중') m.bd32 = this.t; else if (m.bd32 !== undefined && m.goal && m.why === '승선 중' && this.t - m.bd32 < 8 && /^(?:이동|은밀 이동|진지 점령|엄폐 자리로|엄폐)$/.test(why || '')) return; return go0.call(this, m, x, z, run, why); };
// 총 없이 걷는 부두 통제반: 팔을 다리와 엇갈리게 흔든다. civ12.js가 부른다
G.mw32 = m => { const P = G.BRP ||= {}, k = 'mw32' + m.i, a = Math.sin(m.ph || 0) * .2; P[k] = [.93, 0, .05, .04, 0, .02, 0, 0, 0, 0, 0, 0, .11, .09, 0, -.11, .09, 0, .26, .79, .07 - a, -.26, .79, .07 + a, 1, .1]; return k; };
// 피난민: 실제로 움직인 빠르기와 걷는 동작을 맞춘다. 밀려 움직이면 걷고, 막혀 못 가면 제자리걸음을 멈춘다
G.walk32 = (L, dt) => { if (!(dt > 0)) return; for (const m of L) { if (m.hid || m.rg || m.st === 'gone') continue; const v = Math.min(3, hyp(m.x - (m.px32 ?? m.x), m.z - (m.pz32 ?? m.z)) / dt); m.px32 = m.x; m.pz32 = m.z; const a = m.av32 = (m.av32 || 0) + (v - (m.av32 || 0)) * Math.min(1, dt * 9); if (m.spd > .2 && a < .08) m.spd = 0; else if (m.spd <= .2 && a > .14) m.spd = Math.max(.21, a); } for (const m of L) if (m.rg) m.spd = m.rg.spd; };
// 겨누는 적이 없을 때 볼 방향이 짧게 뒤바뀌면 몸을 돌리지 않는다. 바뀐 쪽이 잠시 그대로여야 돌아선다
S.face32 = (m, T, t) => { const f = m.f32; if (T || !f || t - f.t > .6) { m.f32 = { a: m.face, t, c: m.face, ct: t }; return; } f.t = t; if (Math.abs(wrap(m.face - f.a)) < .22) { f.a = m.face; f.c = m.face; f.ct = t; return; } if (Math.abs(wrap(m.face - f.c)) > .3) { f.c = m.face; f.ct = t; } else if (t - f.ct > .55) { f.a = f.c = m.face; return; } m.face = f.a; };
})(window);
