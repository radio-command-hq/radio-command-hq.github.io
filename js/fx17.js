// 11.17 전투 화면: 목표의 붉은 외곽선, 야전 탄약 더미와 연쇄 폭발, 박격포 진지, C4 설치, 중화기 분해와 거치, 불새 사수. opt16.js 뒤, main.js 앞에 읽는다
(function (G) {
const M = G.M, T = THREE, hyp = Math.hypot, rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), cl = M.clamp, sm = v => { v = cl(v, 0, 1); return v * v * (3 - 2 * v); };
const std = (c, r = .9, m = 0, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o }), E = new T.Euler(0, 0, 0, 'YXZ'), Q = (x, y, z) => new T.Quaternion().setFromEuler(E.set(x, y, z));
const seed = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const fuse = L => { const g = new T.BufferGeometry(), N = L.map(([q, m]) => { q = q.index ? q.toNonIndexed() : q; if (m) q.applyMatrix4(m); return q; }), n = N.reduce((a, q) => a + q.attributes.position.count, 0); for (const [k, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const A = new Float32Array(n * s); let o = 0; for (const q of N) { A.set(q.attributes[k].array, o); o += q.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(A, s)); } return g; };
const at = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(V(x, y, z), Q(rx, ry, rz), V(1, 1, 1));
// ---------- 야전 탄약: 깔판 위 나무 상자, 세워 둔 포탄, 방수포, 모래주머니 둑 ----------
let AM; const kit = () => AM ||= (() => {
  const pic = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; }, r = seed(17);
  const wood = pic(256, 128, (g, w, h) => { g.fillStyle = '#6f7048'; g.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < .5 ? '40,38,20' : '168,160,112'},${.04 + r() * .1})`; g.fillRect(r() * w, r() * h, 8 + r() * 60, 1); } g.fillStyle = 'rgba(25,24,14,.75)'; for (const y of [42, 85]) g.fillRect(0, y, w, 2); g.fillStyle = 'rgba(24,24,16,.8)'; g.font = '700 21px "Malgun Gothic",sans-serif'; g.textAlign = 'center'; g.fillText('82mm 박격포탄', w / 2, 34); g.fillText('10발', w / 2, 74); for (let i = 0; i < 26; i++) { g.fillStyle = `rgba(150,122,80,${.2 + r() * .4})`; g.fillRect(r() * w, r() < .5 ? r() * 5 : h - r() * 6, 4 + r() * 18, 2 + r() * 3); } });
  const sack = pic(64, 64, (g, w, h) => { g.fillStyle = '#8a7f62'; g.fillRect(0, 0, w, h); for (let i = 0; i < 64; i += 2) { g.fillStyle = `rgba(40,34,20,${.08 + r() * .12})`; g.fillRect(0, i, w, 1); g.fillRect(i, 0, 1, h); } });
  const box = fuse([[new T.BoxGeometry(1.0, .27, .37)], [new T.BoxGeometry(1.02, .035, .39), at(0, .15, 0)], [new T.BoxGeometry(.06, .31, .41), at(-.36, .01, 0)], [new T.BoxGeometry(.06, .31, .41), at(.36, .01, 0)], [new T.BoxGeometry(.03, .05, .17), at(.515, .03, 0)], [new T.BoxGeometry(.03, .05, .17), at(-.515, .03, 0)]]);
  const shell = fuse([[new T.LatheGeometry([[0, 0], [.056, 0], [.061, .03], [.061, .30], [.055, .40], [.035, .51], [.017, .56], [0, .575]].map(p => new T.Vector2(...p)), 10)]]);
  const bag = (() => { const g = new T.SphereGeometry(1, 9, 6), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const s = v => Math.sign(v) * Math.abs(v) ** .55; p.setXYZ(i, s(p.getX(i)) * .27, s(p.getY(i)) * .085, s(p.getZ(i)) * .155); } g.computeVertexNormals(); return g; })();
  const pal = fuse([0, 1, 2, 3, 4].map(i => [new T.BoxGeometry(1, .025, .15), at(0, .1, -.42 + i * .21)]).concat([-.44, 0, .44].map(x => [new T.BoxGeometry(.1, .09, 1), at(x, .045, 0)])));
  return { box, shell, bag, pal, mw: () => std(0xffffff, .86, 0, { map: wood }), ms: () => std(0x4c5534, .5, .35), mb: std(0xffffff, .97, 0, { map: sack }), mp: () => std(0x6d5b3d), mt: () => std(0x4d5439, .95, 0, { side: T.DoubleSide }) };
})();
const many = (g, m, L) => { const I = new T.InstancedMesh(g, m, L.length), o = new T.Object3D(), c = new T.Color(); L.forEach(([x, y, z, ry = 0, s = 1, k = 1, sx, sz], i) => { o.position.set(x, y, z); o.rotation.set(0, ry, 0); o.scale.set(sx || s, s, sz || s); o.updateMatrix(); I.setMatrixAt(i, o.matrix); I.setColorAt(i, c.setScalar(k)); }); I.castShadow = I.receiveShadow = true; I.frustumCulled = false; return I; };
// 모래주머니 줄: 점을 따라 단을 엇갈려 쌓는다
const wall = (P, n, y, r) => { const L = []; for (let i = 1; i < P.length; i++) { const [ax, az] = P[i - 1], [bx, bz] = P[i], l = hyp(bx - ax, bz - az), k = Math.round(l / .5), a = Math.atan2(-(bz - az), bx - ax); for (let j = 0; j < n; j++) for (let q = 0; q < k; q++) { const u = (q + .5 + (j % 2 ? .4 : 0)) / k; if (u > 1) continue; const x = ax + (bx - ax) * u, z = az + (bz - az) * u; L.push([x + (r() - .5) * .04, y(x, z) + .08 + j * .148, z + (r() - .5) * .05, a + (r() - .5) * .16, .95 + r() * .12, .78 + r() * .3]); } } return L; };
// 쌓은 자리 [가운데 x, z, 폭 x, 폭 z, 높이, 종류]. 목표 기준이고 +z가 C4를 붙이러 오는 쪽이다. 엄폐와 길찾기에 쓸 값도 이것을 읽는다
const ST = [[-2.75, 1.55, 2.1, 1.3, 1.7, 'b'], [-2.75, -.1, 2.1, 1.3, 1.4, 't'], [-2.75, -1.75, 2.1, 1.3, 1.7, 'b'], [2.75, 1.55, 2.1, 1.3, 1.4, 't'], [2.75, -.1, 2.1, 1.3, 1.7, 'b'], [2.75, -1.75, 2.1, 1.3, .75, 's'], [0, 1.1, 1.1, .9, .75, 's'], [0, -2.1, 2.1, 1.3, 1.4, 'b']];
const ammo = g => {
  const K = kit(), o = new T.Group(), r = seed(41), c = Math.cos(g.a), n = Math.sin(g.a), y0 = M.h(g.x, g.z), y = (x, z) => M.h(g.x + x * c + z * n, g.z - x * n + z * c) - y0; o.S = [];
  for (const [x, z, w, d, h, k] of ST) { const s = new T.Group(), b = y(x, z), B = [], S = []; s.position.set(x, b, z); s.add(many(K.pal, K.mp(), [[0, 0, 0, 0, 1, 1, w, d]]));
    if (k === 's') { const nx = Math.floor(w / .155), nz = Math.floor(d / .155); for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) S.push([(i - (nx - 1) / 2) * .15, .115, (j - (nz - 1) / 2) * .15, r() * 6, 1, .85 + r() * .3]); s.add(many(K.shell, K.ms(), S)); }
    else { const L = Math.round((h - .12) / .32); for (let q = 0; q < L; q++) for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) if (q < L - 1 || k === 't' || r() > .25) B.push([(i - .5) * 1.06 + (r() - .5) * .04, .27 + q * .32, (j - 1) * .43 + (r() - .5) * .03, (r() - .5) * .05 + (r() < .5 ? Math.PI : 0), 1, .8 + r() * .35]); s.add(many(K.box, K.mw(), B)); }
    if (k === 't') { const g9 = new T.PlaneGeometry(w + 1.1, d + 1.1, 30, 22).rotateX(-Math.PI / 2), p = g9.attributes.position; for (let i = 0; i < p.count; i++) { const X = p.getX(i), Z = p.getZ(i), ex = Math.max(0, Math.abs(X) - w / 2 - .03), ez = Math.max(0, Math.abs(Z) - d / 2 - .03), e = hyp(ex, ez), f = Math.sin(X * 9 + Z * 2) * Math.sin(Z * 8 - X * 3); p.setXYZ(i, X - Math.sign(X) * ex * .62 + f * .02 * Math.min(1, e * 6), h + .04 - e * 1.55 + f * (e > .02 ? .03 : .012), Z - Math.sign(Z) * ez * .62 + f * .02 * Math.min(1, e * 6)); } g9.computeVertexNormals(); const t = new T.Mesh(g9, K.mt()); t.castShadow = t.receiveShadow = true; s.add(t); }
    const mk = new T.Mesh(new T.BoxGeometry(w, h, d)); mk.position.y = h / 2; mk.visible = false; mk.mk17 = 1; s.add(mk); o.add(s); o.S.push(s); }
  o.add(many(K.bag, K.mb, [...wall([[-4.2, 2.5], [-4.2, -3.1], [4.2, -3.1], [4.2, 2.5]], 5, y, r)])); return o;
};
const pit = (g, o) => { const K = kit(), r = seed(9), c = Math.cos(g.o.rotation.y), n = Math.sin(g.o.rotation.y), y0 = M.h(g.x, g.z), y = (x, z) => M.h(g.x + x * c + z * n, g.z - x * n + z * c) - y0, dx = g.p.x - g.x, dz = g.p.z - g.z, a0 = Math.atan2(dx * c - dz * n, dx * n + dz * c), P = []; for (let i = 0; i <= 14; i++) { const a = a0 + .42 + i / 14 * (6.283 - .84); P.push([Math.sin(a) * 3.1, Math.cos(a) * 3.1]); }
  o.add(many(K.bag, K.mb, wall(P, 5, y, r))); const B = [], S = []; for (const [x, z, h] of [[-.75, -1.75, 3], [.5, -1.8, 2]]) for (let q = 0; q < h; q++) for (let j = 0; j < 2; j++) B.push([x + (r() - .5) * .04, y(x, z) + .16 + q * .32, z + (j - .5) * .43, (r() - .5) * .06, 1, .8 + r() * .3]); B.push([1.95, y(1.95, .4) + .16, .4, 1.4, 1, 1]); for (let i = 0; i < 7; i++) S.push([-2.1 + (i % 2) * .16, y(-2.1, .3), .1 + (i >> 1) * .16, r() * 6, 1, .9 + r() * .2]); const b = many(K.box, K.mw(), B), s = many(K.shell, K.ms(), S), mk = new T.Mesh(new T.BoxGeometry(2.3, .95, .85)); mk.position.set(-.15, .48, -1.77); mk.visible = false; mk.mk17 = 1; o.add(b, s, mk); };
// 221고지 박격포 진지를 가리는 나무 몇 그루만 뺀다
if (G.OPT16?.m === 'mortar' && M.trees) for (let i = M.trees.length; i--;) if (hyp(M.trees[i].x - 309, M.trees[i].z - 83) < 6.5) M.trees.splice(i, 1);
G.Prop17 = { ammo, pit, stacks: ST, wall: [4.2, 3.1, .75], kit40s: () => ({ K: kit(), many, wall }) };
// ---------- 목표 모형 바꾸기와 외곽선 ----------
const D = G.OPT16, open = g => g && g.st === 'on' && !g.dead, cd0 = G.clayDraw; G.clayDraw = (sim, scene) => {
  const g = sim.op16, K = G.Mark; if (g && D?.m === 'ammo' && !g.o) { g.a = Math.atan2(g.p.x - g.x, g.p.z - g.z); g.o = ammo(g); g.o.position.set(g.x, M.h(g.x, g.z), g.z); g.o.rotation.y = g.a; scene.add(g.o); g.w9 = 1; }
  cd0(sim, scene); if (g?.o && D?.m === 'mortar' && !g.pit) { g.pit = 1; if (!g.dead) pit(g, g.o); }
  if (K?.obj) { if (g?.o && !g.mk17) { g.mk17 = 1; K.obj(g.o, 5, () => open(g)); } const q = sim.so; for (const c of q?.tg || []) if (c.o && !c.mk17) { c.mk17 = 1; K.obj(c.o, 5, () => !c.dead && c.st !== 'dead'); } if (q?.rd?.o && !q.rd.mk17) { q.rd.mk17 = 1; K.obj(q.rd.o, 1.2, () => q.rd.st === 'lie' && q.rd.o.visible); } }
  bomb(sim, scene); atgm(sim);
};
// 탄약 더미는 한 번에 사라지지 않고 옆 더미로 번지며 터진다
const sv0 = G.MSV; G.MSV = (dt, sim, fx) => { sv0?.(dt, sim, fx); const g = sim.op16; if (!dt || !g?.dead || !g.o?.S) return; const a = sim.t - g.dead, c = Math.cos(g.a), n = Math.sin(g.a), W = (x, z) => ({ x: g.x + x * c + z * n, z: g.z - x * n + z * c });
  if (!g.ch) g.ch = g.o.S.map((s, i) => ({ s, t: i === 6 ? 0 : .5 + hyp(s.position.x, s.position.z) * .9 + rnd(-.3, .5) }));
  for (const q of g.ch) if (!q.on && a >= q.t) { q.on = 1; const p = W(q.s.position.x, q.s.position.z); sim.fx.push({ k: 'boom', x: p.x, z: p.z, s: rnd(1.6, 2.4) }); q.s.traverse(m => { if (m.isMesh) m.material = CH; }); q.s.scale.y = .32; q.s.rotation.set(rnd(-.12, .12), rnd(-.3, .3), rnd(-.12, .12)); }
  if (a < 22 && Math.random() < dt * (a < 9 ? 5 : 1.6)) { const p = W(rnd(-3, 3), rnd(-2.4, 1.8)), y = M.h(p.x, p.z) + .7; if (Math.random() < .22) sim.fx.push({ k: 'boom', x: p.x, z: p.z, s: rnd(.35, .8) }); for (let i = 0; i < 5; i++) fx.add({ x: p.x, y, z: p.z, vx: rnd(-14, 14), vy: rnd(5, 19), vz: rnd(-14, 14), gr: 9, dr: .3, s: rnd(.05, .1), g: 0, l: rnd(.6, 1.5), c: [8, 3.6, .9], a: 1, k: 2 }); }
  if (a < 60 && Math.random() < dt * 16) { const p = W(rnd(-3.2, 3.2), rnd(-2.4, 2)); fx.add({ x: p.x, y: M.h(p.x, p.z) + .5, z: p.z, vy: rnd(1.2, 3), s: rnd(.4, 1), g: .4, l: rnd(.4, .8), c: [6, 2.4, .5], a: .85, k: 1 }); } };
const CH = std(0x15110e, 1);
// ---------- C4: 손에 들었다가 목표에 붙인다 ----------
const c4 = () => { const o = new T.Group(), g = std(0x59613c, .75), b = std(0x1a1a18, .7), w = std(0x9c2418, .6), add = (q, m, x, y, z, rx = 0) => { const p = new T.Mesh(q, m); p.position.set(x, y, z); p.rotation.x = rx; p.castShadow = true; o.add(p); }; for (const x of [-.034, .034]) add(new T.BoxGeometry(.06, .3, .045), g, x, 0, 0); for (const y of [-.08, .08]) add(new T.BoxGeometry(.14, .022, .054), b, 0, y, 0); add(new T.BoxGeometry(.055, .075, .03), b, 0, .01, .036); add(new T.TubeGeometry(new T.CatmullRomCurve3([V(0, .04, .05), V(.05, .12, .07), V(.02, .19, .03), V(-.03, .14, .01)]), 14, .005, 5), w, 0, 0, 0); return o; };
const RC = new T.Raycaster(), PL = /C4 설치 중|폭약 설치 중/, H4 = [], bomb = (sim, scene) => { const t = sim.t; for (const m of sim.men) { if (m.side) continue; const on = m.state === 'ok' && m.anim === 'loot' && PL.test(m.act) && !m.mv; let h = m.h17; if (!on) { if (h) { h.hand.visible = false; if (m.at === h.at) m.at = undefined; if (t - h.t0 < 2) h.put.visible = false; m.h17 = null; } continue; }
  if (!h) { h = m.h17 = { t0: t, hand: c4(), put: c4() }; const f = m.face ?? m.dir, x = m.x + Math.sin(f) * .72, z = m.z + Math.cos(f) * .72, q = [...(sim.so?.tg || []), ...(sim.ms?.tg || []), sim.op16].filter(Boolean).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0]; h.put.position.set(x, M.h(x, z) + .62, z); h.put.rotation.set(-.12, f + Math.PI, 0); h.put.visible = false; scene.add(h.hand, h.put); h.q = q; H4.push({ o: h.put, q, t }); if (!m.at) { h.at = m.at = [[h.hand, 'R', new T.Matrix4()]]; } }
  { // 목표 겉면까지 다가가 거기에 붙인다. 겉면을 못 찾으면 바닥에 놓는다
    const q = h.q; if (q && !h.hit && q.o) { const y = M.h(m.x, m.z) + .6, d = V(q.x - m.x, 0, q.z - m.z), l = d.length(); if (l > .3) { RC.set(V(m.x, y, m.z), d.normalize()); RC.far = 8; const r = RC.intersectObject(q.o, true).find(r => r.object.isMesh && !r.object.sh9); if (r) h.hit = r.point.clone(); } h.hit ||= V(m.x + Math.sin(m.face) * .5, M.h(m.x, m.z) + .16, m.z + Math.cos(m.face) * .5); }
    if (h.hit) { const dx = h.hit.x - m.x, dz = h.hit.z - m.z, l = hyp(dx, dz) || 1, e = l - .6; if (e > .02 && l < 5) { const v = Math.min(e, .03); m.x += dx / l * v; m.z += dz / l * v; } h.put.position.copy(h.hit); h.put.position.x -= dx / l * .03; h.put.position.z -= dz / l * .03; } }
  const k = t - h.t0; h.hand.visible = k < 2.2; h.put.visible = k >= 2.2; }
  for (let i = H4.length; i--;) { const e = H4[i]; if (e.q ? e.q.dead || e.q.st === 'dead' : t - e.t > 30) { e.o.removeFromParent(); H4.splice(i, 1); } } };
// ---------- 자세 ----------
const P = G.BRP ||= {}; Object.assign(P, {
  c4in: [.44, -.02, .34, .32, 0, .3, 0, 0, 0, 0, 0, 0, .15, .1, .28, -.13, .12, -.4, .13, .55, .56, -.09, .56, .56, 1, .24],
  fag: [.4, -.1, .3, .22, 0, -.24, 0, 0, 0, 0, 0, 0, .19, .09, .3, -.15, .13, -.4, -.1, .66, .44, -.3, .66, .4, 1, .26],
  lift: [.62, -.08, .5, .3, 0, .1, 0, 0, 0, 0, 0, 0, .17, .09, .16, -.17, .09, -.12, .17, .62, .52, -.17, .62, .52, 1, .28],
  hgun: [.9, 0, .08, .08, 0, .02, .02, 0, 0, 0, 0, 0, .12, .09, .03, -.12, .09, -.03, .27, .78, .16, -.2, 1.44, .34, 1, .1],
  htri: [.88, -.01, .16, .1, 0, .0, 0, 0, 0, 0, 0, 0, .12, .09, .03, -.12, .09, -.03, .24, 1.36, .2, -.24, 1.36, .2, 1, .12],
  hcan: [.91, 0, .05, .06, 0, .04, -.05, 0, 0, 0, 0, 0, .12, .09, .03, -.12, .09, -.03, .34, .74, .04, -.27, .8, .12, 1, .1]
});
// 불새 사수는 발사대에 붙어 조준경에 눈을 댄다
const atgm = sim => { for (const o of sim.atgm || []) { const m = o.st === 'ok' && o.s.men.filter(m => m.state === 'ok' && !m.panic && !m.mv && !m.goal && m.sup < .75 && hyp(m.x - o.x, m.z - o.z) < 3).sort((a, b) => hyp(a.x - o.x, a.z - o.z) - hyp(b.x - o.x, b.z - o.z))[0]; if (o.g17 && o.g17 !== m) { o.g17.p9 = null; o.g17 = null; } if (!m) continue; o.g17 = m; const c = Math.cos(o.dir), s = Math.sin(o.dir), x = o.x - s * .5 + c * .24, z = o.z - c * .5 - s * .24, k = .06; if (hyp(x - m.x, z - m.z) < 3.6) { m.x += (x - m.x) * k; m.z += (z - m.z) * k; } m.face = m.dir = o.dir; m.st = 1; m.p9 = 'fag'; } };
const so = G.Soldiers.prototype, u0 = so.update; so.update = function (dt, t, show) {
  const L = []; for (const m of this.sim.men) { let k = m.h17 && m.anim === 'loot' ? 'c4in' : m.hv17; if (!k || m.p9 || m.state !== 'ok') continue; m.p9 = k; L.push(m); }
  try { return u0.call(this, dt, t, show); } finally { for (const m of L) m.p9 = null; }
};
// ---------- 중화기: 총몸, 삼각대, 탄통을 차례로 떼어 나누어 멘다 ----------
const S = G.Sim.prototype, ht0 = S.heavyTick; S.heavyTick = function (dt) {
  ht0.call(this, dt); for (const s of this.squads) { const g = s.hw; if (!g || g.k === 'ap') continue; if (g.st !== 'pack') { g.p17 = 0; continue; } if (g.p17) continue; g.p17 = 1; this.hvLoad(s, g, g.man);
    // 멀리 있던 사람도 총 곁으로 모여 제 몫을 뗀다
    const c = Math.cos(g.tur), n = Math.sin(g.tur); [[g.ld.tri, 1, -.3], [g.ld.can, -1.2, .1], [g.ld.brl, -.9, -1]].forEach(([m, x, z]) => { if (!m || m === g.man || m.task || m.panic) return; const w = M.nearWalk(g.x + x * c + z * n, g.z - x * n + z * c); if (hyp(m.x - w[0], m.z - w[1]) > 1.2) this.go(m, w[0], w[1], 2, '총 잡으러 감'); }); }
};
const HV = G.hvView.prototype, sy0 = HV.sync, A = V(), qa = new T.Quaternion(), qb = new T.Quaternion(), pa = V(), pb = V(), pg = V();
// 메고 있을 때의 자리: 어깨 높이를 자세와 땅에 맞춘다 [옆, 높이, 앞, 기울기 x, y, z]. 옆은 +가 왼쪽이다
const CA = { gun: { k6: [-.23, 1.42, -.40, -.05, .03, 0], k4: [-.27, 1.47, -.14, -.05, .03, 0] }, tri: [0, 1.43, -.13, 0, 1.571, 0], can: [.36, .56, .05, 0, 0, 0], brl: [.02, 1.12, -.27, -1.15, .5, 0] }, LO = { gun: [0, .66, .5, 0, 1.571, 0], tri: [0, .6, .5, 0, 1.571, 0], can: [.1, .36, .5, 0, 0, 0], brl: [0, .55, .5, 0, 1.571, 0] };
const hold = (m, c, p, q) => { const a = m.dir, n = Math.sin(a), k = Math.cos(a), h = c[1] * (m.sz?.[1] || 1) - (m.st === 1 && !m.mv && !m.hu17 ? .4 : 0); p.set(m.x + c[0] * k + c[2] * n, (m.vy ?? M.h(m.x, m.z)) + h, m.z - c[0] * n + c[2] * k); q.setFromEuler(E.set(c[3], a + c[4], c[5])); };
// 접은 삼각대: 다리 셋을 모아 묶은 긴 묶음. 멀리서도 삼각대로 보이게 굵게 만든다
const fold = k => { const o = new T.Group(), m = std(0x4a5230, .8, .1), d = std(0x1b1c1a, .7, .3), f = k === 'k4' ? 1.3 : 1, C = (x, y, r, l, z, q = m) => { const p = new T.Mesh(new T.CylinderGeometry(r, r * .9, l, 10).rotateX(Math.PI / 2), q); p.position.set(x, y, z); p.castShadow = true; o.add(p); }, B = (w, h, l, x, y, z) => { const p = new T.Mesh(new T.BoxGeometry(w, h, l), d); p.position.set(x, y, z); p.castShadow = true; o.add(p); }; for (const [x, y] of [[-.05, -.02], [.05, -.02], [0, .06]]) { C(x * f, y * f, .024 * f, 1.12, 0); B(.055 * f, .03, .1, x * 1.35 * f, y * 1.3 * f, .58); } C(0, .01, .062 * f, .16, -.56); B(.17 * f, .15 * f, .03, 0, .02, -.1); B(.16 * f, .14 * f, .03, 0, .02, .3); return o; };
const W = { gun: [.06, .36], tri: [.36, .68], can: [.66, .84], brl: [.76, .97] };
HV.sync = function (sim) {
  sy0.call(this, sim); for (const s of sim.squads) {
    const g = s.hw; if (!g || g.k === 'ap') continue; const o = this.o[g.k]; if (!o) continue; if (!o.fd) { o.fd = fold(g.k); this.scene.add(o.fd); } o.fd.visible = false; for (const m of s.men) { m.hu17 = m.hv17; m.hv17 = null; } const L = g.ld, m = g.man; if (!L || !m || g.st === 'set') continue;
    const up = g.st === 'pack' ? cl((sim.t - g.t0) / G.hvPk(g), 0, 1) : g.st === 'dep' ? 1 - cl((sim.t - g.t0) / G.hvDep(g), 0, 1) : 1; if (g.st === 'carry' && !(hyp(m.x - g.x, m.z - g.z) < 2.7)) continue;
    // 세워 둔 자리의 값은 원래 함수가 놓은 것을 읽고, 총과 삼각대를 세계 좌표로 바꾼다
    const y = M.h(g.x, g.z), who = { gun: L.gun?.state === 'ok' ? L.gun : m, tri: L.tri, can: L.can, brl: L.brl }; o.g.position.set(0, 0, 0); o.g.rotation.set(0, 0, 0);
    for (const k of ['gun', 'tri', 'can', 'brl']) {
      const h = who[k], N = o[k], u = sm((up - W[k][0]) / (W[k][1] - W[k][0])), a = g.tur, c = Math.cos(a), n = Math.sin(a);
      if (k === 'gun') { pa.set(g.x, y + .74, g.z); qa.setFromEuler(E.set(-(g.pit || 0) * (1 - up), a, 0)); } else if (k === 'tri') { pa.set(g.x, y + .74, g.z); qa.setFromEuler(E.set(0, g.triD ?? a, 0)); } else if (k === 'can') { const [cx, cz, cy] = o.cp ? [...o.cp, 0] : [-.62, 0, .1]; pa.set(g.x + c * cx + n * cz, y + cy, g.z - n * cx + c * cz); qa.setFromEuler(E.set(0, a, 0)); } else { pa.set(g.x - c * .95 - n * .5, y + .05, g.z + n * .95 - c * .5); qa.setFromEuler(E.set(0, a, 0)); }
      const ok = h && h.state === 'ok' && !(k !== 'gun' && h === who.gun); N.visible = true; if (!ok && g.st === 'carry') { N.visible = k === 'gun'; if (k !== 'gun') continue; }
      const T9 = N === o.tri ? o.fd : N; let v = u; if (ok && u > 0) { // 땅에서 가슴 앞으로 들어 올린 뒤 어깨에 얹는다
        hold(h, LO[k], pg, qb); const z = u < .5 ? sm(u * 2) : 1, w = u < .5 ? 0 : sm(u * 2 - 1); pa.lerp(pg, z); qa.slerp(qb, z); if (w > 0) { hold(h, k === 'gun' ? CA.gun[g.k] : CA[k], pb, qb); pa.lerp(pb, w); qa.slerp(qb, w); } v = w; }
      if (k === 'tri') { const f = u > .12 && ok; o.tri.visible = !f; o.fd.visible = f; if (!f) o.tri.scale.set(1, 1, 1); else { o.fd.position.copy(pa); o.fd.quaternion.copy(qa); continue; } }
      N.position.copy(pa); N.quaternion.copy(qa); N.scale.set(1, 1, 1);
    }
    // 사람 자세: 제 차례에는 허리를 굽혀 들고, 다 떼면 멘다. 싸우는 중이면 원래 자세로 둔다
    const free = q => q && q.state === 'ok' && !q.panic && !q.task && !(q.tgt && sim.t - (q.fireT ?? -99) < 2.5) && q.st !== 2; for (const k of ['brl', 'can', 'tri', 'gun']) { const h = who[k]; if (!free(h) || k !== 'gun' && h === who.gun) continue; const [a, b] = W[k]; if (up > a + .02 && up < (a + b) / 2) h.hv17 = 'lift'; else if (up >= (a + b) / 2 && k !== 'brl') h.hv17 = 'h' + k; }
  }
};
})(window);
