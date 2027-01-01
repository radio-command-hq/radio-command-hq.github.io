// 11.29 전투 화면: 날아가는 수류탄과 유탄, 병사 누르기, 보급이 끝날 때까지 남은 초, 작전 결과의 전공 셈. main.js 바로 앞에 온다
(function (G) {
const T = THREE, M = G.M, Co = G.Co, { min, max, sin, cos, hypot, round, ceil } = Math, mix = M.mix, clamp = M.clamp;
// ---------- 날아가는 탄: 작은 탄, 뒤에 남는 가늘고 하얀 선, 아주 작은 반짝임 ----------
// 연기 입자를 쓰지 않아 탄 둘레에 안개가 끼지 않는다. 반짝임은 아군 수류탄 노랑, 아군 유탄 초록, 적은 모두 빨강
const MAXV = 6000, SEG = 14, LEN = 2.6, COL = { nd: [1.9, 1.15, .02], gl: [.1, 1.7, .12], foe: [2.1, .05, .03] };
const arc = (n, q) => { // 0~1 사이의 자리
  const k = clamp(q, 0, 1), x = mix(n.x, n.tx, k), z = mix(n.z, n.tz, k); if (n.gl) { const D = hypot(n.tx - n.x, n.tz - n.z); return [x, mix(M.h(n.x, n.z) + 1.4, M.h(n.tx, n.tz) + .1, k) + 4 * k * (1 - k) * (3 + D * .2), z]; }
  return [x, M.h(x, z) + (n.hy ?? .16) * (n.hy ? k : 1) + 1.5 * (1 - k) + sin(k * 3.14) * (n.lo ?? 5), z];
};
G.arc29d = arc;
G.fly29d = (fx, cam, sim) => {
  let o = fx.fly29; if (!o) { const g = new T.BufferGeometry(); for (const [k, n] of [['position', 3], ['color', 4]]) { const a = new T.BufferAttribute(new Float32Array(MAXV * n), n); a.setUsage(T.DynamicDrawUsage); g.setAttribute(k, a); } const m = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide, fog: false, toneMapped: false })); m.frustumCulled = false; m.renderOrder = 6; fx.scene.add(m); o = fx.fly29 = { m, g }; }
  const P = o.g.attributes.position.array, C = o.g.attributes.color.array, c = cam.position, e = cam.matrixWorld.elements, rx = e[0], ry = e[1], rz = e[2], ux = e[4], uy = e[5], uz = e[6]; let v = 0;
  const pt = (x, y, z, k, a) => { P[v * 3] = x; P[v * 3 + 1] = y; P[v * 3 + 2] = z; C[v * 4] = k[0]; C[v * 4 + 1] = k[1]; C[v * 4 + 2] = k[2]; C[v * 4 + 3] = a; v++; };
  for (const n of sim.nades) {
    if (!(sim.t > n.t0) || n.c4 || v > MAXV - 200) continue; const T0 = n.land - n.t0, q = (sim.t - n.t0) / T0, p = arc(n, q), d = hypot(p[0] - c.x, p[1] - c.y, p[2] - c.z), L = max(1, hypot(n.tx - n.x, n.tz - n.z));
    // 하얀 선: 탄에서 멀수록 가늘고 옅다. 탄이 멎으면 뒤따라 줄어들어 사라진다
    const W = max(.011, d * .00058), st = min(.4, LEN / L) / SEG; let A = null;
    for (let i = 0; i <= SEG; i++) { const k = q - i * st; if (k < 0) break; const B = arc(n, k); if (A && hypot(B[0] - A[0], B[1] - A[1], B[2] - A[2]) > 1e-4) {
      const tx = A[0] - B[0], ty = A[1] - B[1], tz = A[2] - B[2], vx = c.x - A[0], vy = c.y - A[1], vz = c.z - A[2]; let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx; const l = hypot(sx, sy, sz) || 1; sx /= l; sy /= l; sz /= l;
      const w1 = W * (1 - (i - 1) / SEG * .6), w2 = W * (1 - i / SEG * .6), a1 = .8 * (1 - (i - 1) / SEG), a2 = .8 * (1 - i / SEG), K = [.92, .93, .92];
      pt(A[0] - sx * w1, A[1] - sy * w1, A[2] - sz * w1, K, a1); pt(A[0] + sx * w1, A[1] + sy * w1, A[2] + sz * w1, K, a1); pt(B[0] + sx * w2, B[1] + sy * w2, B[2] + sz * w2, K, a2); pt(A[0] - sx * w1, A[1] - sy * w1, A[2] - sz * w1, K, a1); pt(B[0] + sx * w2, B[1] + sy * w2, B[2] + sz * w2, K, a2); pt(B[0] - sx * w2, B[1] - sy * w2, B[2] - sz * w2, K, a2); } A = B; }
    // 반짝임: 네 갈래의 작은 별. 가운데가 탄을 덮는다
    const K = COL[n.side ? 'foe' : n.gl ? 'gl' : 'nd'], tw = .72 + .28 * sin(sim.t * 23 + n.x * 3), R = max(.085, d * .0052) * tw, r = R * .3, f = min(.14, d * .3) / d, O = [p[0] + (c.x - p[0]) * f, p[1] + (c.y - p[1]) * f, p[2] + (c.z - p[2]) * f] /* 가까이에서는 탄 모형 바로 앞에 놓는다 */, X = (a, b) => [O[0] + rx * a + ux * b, O[1] + ry * a + uy * b, O[2] + rz * a + uz * b], HOT = K.map(k => k * .75 + .75);
    for (let i = 0; i < 4; i++) { const a = i * 1.5708, A1 = X(cos(a) * R, sin(a) * R), B1 = X(cos(a + .7854) * r, sin(a + .7854) * r), B2 = X(cos(a - .7854) * r, sin(a - .7854) * r); pt(...A1, K, .55); pt(...B1, K, 1); pt(...B2, K, 1); pt(...O, HOT, 1); pt(...B1, K, 1); pt(...B2, K, 1); }
  }
  o.g.setDrawRange(0, v); o.m.visible = v > 0; if (v) for (const k of ['position', 'color']) { const a = o.g.attributes[k]; a.clearUpdateRanges(); a.addUpdateRange(0, v * a.itemSize); a.needsUpdate = true; }
};
// ---------- 병사 누르기: 보이는 몸 전체가 눌린다. 겹치면 가까운 병사를 고른다 ----------
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = dx * dx + dy * dy, t = l ? clamp(((x - a[0]) * dx + (y - a[1]) * dy) / l, 0, 1) : 0; return hypot(x - a[0] - dx * t, y - a[1] - dy * t); };
G.pick29d = (L, x, y, { proj, gy, cam }) => {
  const F = innerHeight / 2 / Math.tan(cam.fov * Math.PI / 360), c = cam.position, pad = 9 * max(1, G.UZ || 1); let b = null, B = [9, 1e9];
  for (const m of L) {
    const h = m.vy ?? gy(m), D = hypot(m.x - c.x, h + .8 - c.y, m.z - c.z), pm = F / max(1, D), o = proj(m.x, h + .6, m.z); if (!o || hypot(o[0] - x, o[1] - y) > 2.4 * pm + 60) continue;
    const fall = m.state === 'down' || m.state === 'dead', lie = fall ? 1 : m.lie || 0, top = clamp((m.top || h + 1.8) - h, .5, 2.1), S = [];
    if (lie > .15) { const a = m.dir, X = sin(a) * .95, Z = cos(a) * .95; S.push([proj(m.x + X, M.h(m.x + X, m.z + Z) + (h - M.h(m.x, m.z)) + .2, m.z + Z), proj(m.x - X, M.h(m.x - X, m.z - Z) + (h - M.h(m.x, m.z)) + .2, m.z - Z)]); }
    if (lie < .85) S.push([proj(m.x, h + .1, m.z), proj(m.x, h + top - .08, m.z)]);
    let d = 1e9; for (const [p, q] of S) if (p && q) d = min(d, seg(x, y, p, q)); let k;
    if (d <= .25 * pm + 1) k = [0, D + (m.state === 'dead' ? 4 : 0)]; // 몸 안: 카메라에 가까운 병사
    else { const r = max(17, .42 * pm + pad), w = m.state === 'down' ? .6 : m.state === 'dead' ? 1.3 : 1; let v = d / r * w; if (d > r) v = 9; if (m.state !== 'dead') { const p = proj(m.x, (m.top || h + 1.8) + .15, m.z); if (p) { const u = max(Math.abs(p[0] - x) / 34, Math.abs(p[1] - 9 - y) / 13); if (u < 1) v = min(v, u * w); } } if (v >= 1.3) continue; k = [1, v]; }
    if (k[0] < B[0] || k[0] === B[0] && k[1] < B[1]) { B = k; b = m; }
  }
  return b;
};
// ---------- 보급: 끝날 때까지 남은 초 ----------
const X = G.TX.sup29d = { go: '보급받으러 이동 중', on: n => `탄약 보급 중 ${n}초`, hold: n => `교전으로 보급 중단, 남은 ${n}초`, refit: n => `재정비 중 ${n}초`, mt: n => `포탄 보급 중 ${n}초`, load: n => `물자 싣는 중 ${n}초`, tk: n => `보급 중 ${n}초`, tkh: '교전으로 보급 중단' };
const K = G.TX.supk29d = { go: '탄약 보급', on: n => `탄약 보급 ${n}초`, mt: n => `포탄 보급 ${n}초` };
const left = (q, t) => max(0, ceil(q.k && q.pr !== undefined ? q.need - q.pr : q.need - (t - q.t1)));
G.sup29d = (s, sim) => {
  const t = sim.t, q = s.step; if (s.side || !sim.ok(s).length) return ''; if (s.fillT > t) return X.mt(ceil(s.fillT - t));
  if (q?.act !== 'resup' && q?.act !== 'refit' || q.act === 'refit' && !q.t1) return ''; if (!q.t1) return q.act === 'resup' ? X.go : ''; return q.hs ? X.hold(left(q, t)) : q.refit || q.act === 'refit' ? X.refit(left(q, t)) : X.on(left(q, t));
};
// 상태창의 분대 이름 오른쪽(평소에는 숙련도 자리)에 적는 짧은 글
G.supK29d = (s, sim) => { const t = sim.t, q = s.step; if (s.side || !sim.ok(s).length) return ''; if (s.fillT > t) return K.mt(ceil(s.fillT - t)); return q?.act !== 'resup' || q.refit ? '' : q.t1 ? K.on(left(q, t)) : K.go; };
const sc0 = G.specCard; G.specCard = (s, sim) => sc0?.(s, sim) && !(s.step?.act === 'resup') ? sc0(s, sim) : G.sup29d(s, sim) || '';
{ let f = G.tkS; const LOAD = 18; Object.defineProperty(G, 'tkS', { configurable: true, get: () => f && ((k, sim) => { if (k.st === 'park') { const s = sim.squads.find(s => s.step?.k === k && s.step.t1); if (s) return s.step.hs ? X.tkh : X.tk(left(s.step, sim.t)); const m = sim.byId.mt; if (m?.fillK === k && m.fillT > sim.t) return X.tk(ceil(m.fillT - sim.t)); } if (k.st === 'load') return X.load(max(0, ceil(LOAD - (sim.t - k.t0)))); return f(k, sim); }), set: v => { f = v; } }); } // main.js가 나중에 정한다
// ---------- 트럭이 없을 때 보급받는 곳: 전진기지에 이름과 원을 둔다. 지도에는 cmap.js가 그린다 ----------
G.Sim.prototype.tk29d = function () { return (this.trucks || []).some(k => k.st !== 'dead' && k.st !== 'burn' && k.st !== 'gone9'); }; // 부를 트럭이 있는가
G.base29d = sim => sim?.base0 && !G.SO9 && !sim.tk29d() ? sim.base0 : null; X.base = '보급 가능 지역';
{ let R = null; G.baseDraw29d = (sim, scene, label, rig) => { const b = G.base29d(sim); if (!b) { if (R) R.visible = false; return; }
  if (!R) { const n = 72, r0 = 8.6, r1 = 9, P = [], I = []; for (let i = 0; i <= n; i++) for (const r of [r0, r1]) { const a = i / n * 6.2832, x = b[0] + Math.sin(a) * r, z = b[1] + Math.cos(a) * r; P.push(x, M.h(x, z) + .12, z); } for (let i = 0; i < n; i++) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); R = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: 0x9be08a, transparent: true, opacity: .75, depthWrite: false, side: THREE.DoubleSide, fog: false })); R.renderOrder = 5; scene.add(R); }
  R.visible = true; label('base29d', `<b>${X.base}</b>`, b[0], M.h(b[0], b[1]) + 2.6 + rig.d * .01, b[1]); }; }
// ---------- 작전 결과의 전공: 이번 작전에서 받은 것을 모두 더한다 ----------
if (!Co?.settle) return; const CAP = { pond: 20, apple: 30 }, R9 = G.TX.res, W = { win: '작전 성공', again: '이미 확보한 지역', lose: '작전 실패' };
// 첫 두 작전은 몸풀기라 한 번에 끝낼 수 있는 공적을 여기서 따지지 않는다. 뒤 작전에서 그대로 받을 수 있다
if (G.MR9) { const m0 = G.MR9.settle; G.MR9.settle = function (sim, R, so) { if (so || !CAP[R.op]) return m0.call(this, sim, R, so); const v = Co.S.mr?.v, old = { ...v }, c0 = this.claim; this.claim = () => []; try { m0.call(this, sim, R, so); } finally { this.claim = c0; } const n = Co.S.mr.v; for (const k of ['alive', 'clean', 'fast', 'brief', 'voice', 'few', 'hard', 'nok9']) { if (old[k] === undefined) delete n[k]; else n[k] = old[k]; } Co.save(); return R.mr; }; }
const s0 = Co.settle; Co.settle = (sim, op, SR) => {
  if (sim.co9) return s0(sim, op, SR); const S = Co.S, p0 = S.pt, won = S.won.includes(op), R = s0(sim, op, SR); if (op === 'camp') return R;
  if (!G.SO9 && CAP[op]) { // 이기면 정한 값 그대로, 다시 이기면 그 10분의 1, 지면 4분의 1까지만
    const c = CAP[op], h = R.pen9?.p || 0, raw = R.pts + (R.pen9?.n || 0), t = R.win ? won ? round(c * .1) : c : min(raw, round(c * .25)), n = round(t * h), d = t - n - R.pts; if (R.pen9) R.pen9.n = n; R.first = R.no9 = R.o16 = 0; R.cap29 = t; R.won29 = won; R.pts += d; S.pt += d; S.tot += d;
  }
  R.got29 = S.pt - p0; if (S.ops[0]?.op && !S.ops[0].cut) S.ops[0].pts = R.got29; Co.save(); return R;
};
// 한 줄에 더한 값 하나씩. 모두 더하면 받은 전공과 같다
const lines = R => {
  const L = [], dn = Co.DN?.[Object.keys(Co.MUL).find(k => Co.MUL[k] === R.mul)] || '', x = v => ` × ${v}`;
  if (R.cap29 !== undefined) L.push([R.win ? R.won29 ? W.again : W.win : W.lose, R.cap29]);
  else if (R.so) L.push([`${R.win ? W.win : R.abort ? R9.abort : W.lose} (기본 ${R.so.base}${x(`${dn} ${R.mul}`)}${R.so.cut < 1 ? x(`분대 손실 ${R.so.cut}`) : ''}${R.win ? '' : x(R.abort ? 0 : .3)})`, R.pts + (R.pen9?.n || 0) - (R.o16 || 0)]);
  else L.push([`전투 평가 (${R.score}점${x(`${dn} ${R.mul}`)}${R.win ? '' : x(`${R.abort ? '중지' : '실패'} 0.5`)}${R.again ? x('재작전 0.5') : ''})`, round(R.score * R.mul * (R.win ? 1 : .5) * (R.again ? .5 : 1))]);
  if (R.first) L.push(['작전 첫 승리', R.first]); if (R.no9) L.push(['화력지원 미사용', R.no9]); if (R.o16 > 0) L.push(['추가 목표 달성', R.o16]); if (R.pen9?.n) L.push(['민간 피해', -R.pen9.n]);
  for (const k of R.mr || []) L.push([`공적: ${G.TX.so.mr.L[k][0]}`, G.MR9.D[k][0]]);
  const s = L.reduce((a, q) => a + q[1], 0); if (s !== R.got29) L.push(['그 밖의 전공', R.got29 - s]); return L;
};
G.lines29d = lines; const sg = n => n < 0 ? '−' + -n : '+' + n;
const m0 = Co.merit; Co.merit = R => { const h = m0(R); if (!h || R.got29 === undefined) return h; return h.replace(/<div class="mer"[\s\S]*?<\/div><\/div>/, () => `<div class="mer m29d" tabindex="0"><span>${R9.got}<b>${R.got29}</b></span><span>${R9.have}<b>${Co.S.pt}</b></span><div role="tooltip">${lines(R).map(([a, b]) => `<p>${a}<b>${sg(b)}</b></p>`).join('')}<p class="sum">${R9.got}<b>${sg(R.got29)}</b></p></div></div>`); };
})(window);
