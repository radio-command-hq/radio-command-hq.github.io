// 렉 줄이기: 건물 그림을 칸과 크기별로 나눠, 화면 밖은 안 그리고 먼 곳은 큰 덩어리만 그린다. 모든 전장이 함께 쓴다
// 크기 0 벽·지붕·유리(항상), 1 창턱·실외기·전봇대 팔(중간까지), 2 창틀·홈통·난간(가까이만, 낮은 화질에서는 안 그림)
(function (G) {
const T = THREE, DIST = [1e9, 82, 42], MIN = [0, .3, .7]; // 보이는 거리(m, 화질 값 k를 곱함)와 그 크기를 그리기 시작하는 화질 값
const LV = (a, b, c) => { let t; if (a < b) { t = a; a = b; b = t; } if (b < c) { t = b; b = c; c = t; if (a < b) { t = a; a = b; b = t; } } const q = Math.sqrt(b * c); return b >= .4 ? 0 : a < .28 || q < .085 ? 2 : a < .7 || q < .19 ? 1 : 0; };
const TALL3 = (e, a, b, c) => a * Math.abs(e[1]) > 2.2 && Math.sqrt(b * c) >= .055 || b * Math.abs(e[5]) > 2.2 && Math.sqrt(c * a) >= .055 || c * Math.abs(e[9]) > 2.2 && Math.sqrt(a * b) >= .055, TALL = (e, d) => TALL3(e, d[0], d[1], d[2]); // 지붕을 받치는 기둥과 깃대는 가늘어도 늘 그린다
const L = G.LOD = { force: null, bk: [], ex: [], P: {}, CELL: 160, stat: { 칸: 0 }, nw: [] };
L.Build = class extends G.Build { // 조각을 하나 그릴 때마다 크기 등급을 적어 둔다
  constructor() { super(); this.lv = []; this.dp = 0; this.fix = null; }
  mark(n, v) { if (!this.dp) this.lv.push(n, L.force ?? this.fix ?? v()); }
  quad(...a) { super.quad(...a); this.mark(this.i.length, () => { const w = a[0].distanceTo(a[1]), h = a[0].distanceTo(a[3]), m = Math.min(w, h), x = Math.max(w, h); return x < .28 || m < .07 ? 2 : x < .7 || m < .16 ? 1 : 0; }); }
  tri(...a) { super.tri(...a); this.mark(this.i.length, () => a[0].distanceTo(a[1]) < .4 ? 2 : 0); }
  box(m, x, y, z, c, us, uo, vo) { this.dp++; super.box(m, x, y, z, c, us, uo, vo); this.dp--; if (!this.dp) this.lv.push(this.i.length, L.force ?? this.fix ?? (TALL3(m.elements, x, y, z) ? 0 : LV(x, y, z))); }
  geo(...a) { this.dp++; super.geo(...a); this.dp--; this.mark(this.i.length, () => { const g = a[0], e = a[1].elements; g.boundingBox || g.computeBoundingBox(); const s = g.boundingBox, k = i => Math.hypot(e[i], e[i + 1], e[i + 2]); const d = [s.max.x - s.min.x, s.max.y - s.min.y, s.max.z - s.min.z], w = [d[0] * k(0), d[1] * k(4), d[2] * k(8)]; return TALL(e.map((v, i) => v / (k(i & 12) || 1)), w) ? 0 : LV(...w); }); }
};
// 무늬 그림: 다 받을 때까지 회색(색 그림)이나 평평한 값(요철 그림)을 보여 검게 보이지 않게 한다. 실제로 쓰는 것만 받는다
const px = c => { const e = document.createElement('canvas'); e.width = e.height = 1; const g = e.getContext('2d'); g.fillStyle = c; g.fillRect(0, 0, 1, 1); return e; };
L.img = (k, c) => { const x = new T.Texture(px(c ? '#a39d93' : '#8080ff')); if (c) x.colorSpace = T.SRGBColorSpace; x.needsUpdate = true; let on = 0; const go = x.userData.go = () => { if (on++) return; G.bmp15(`img/camp/${k}.webp`, x.flipY).then(b => { x.dispose(); G.tex15(x, `img/camp/${k}.webp`, b); }).catch(() => new T.ImageLoader().load(`img/camp/${k}.webp`, i => { x.dispose(); x.image = i; x.needsUpdate = true; })); }; x.onUpdate = () => { x.onUpdate = null; go(); }; return x; };
// 그래픽카드로 보낼 자료를 줄인다: 방향은 1바이트, 색과 얼룩 값은 2바이트로 담는다. 그래픽카드가 초기화돼도 다시 보낼 수 있게 원본은 남긴다
const f32 = new Float32Array(1), u32 = new Uint32Array(f32.buffer), half = v => { if (v > 65000) v = 65000; f32[0] = v; const b = u32[0], e = (b >>> 23 & 255) - 112, s = b >>> 16 & 32768; return e <= 0 ? s : s | e << 10 | b >>> 13 & 1023; };
L.pack = g => { const A = g.attributes, n = A.normal.array, q = new Int8Array(n.length); for (let i = 0; i < n.length; i++) q[i] = Math.round(n[i] * 127); g.setAttribute('normal', new T.BufferAttribute(q, 3, true)); for (const k of ['color', 'aG']) if (A[k]) { const a = A[k].array, o = new Uint16Array(a.length); for (let i = 0; i < a.length; i++) o[i] = i > 2 && a[i] === a[i - 3] ? o[i - 3] : half(a[i]); g.setAttribute(k, new T.Float16BufferAttribute(o, 3)); } return g; };
// 다 모은 그림을 칸별로 줄 세운다. 정점은 나누지 않고 차례표만 바꾸므로 부서진 벽은 원래 번호로 찾아 지운다
L.finish = (BD, mats, scene) => {
  const M = G.M; for (const k in BD) { const b = BD[k]; if (!b.i?.length) continue; const bi = b.i.a || b.i, bp = b.p.a || b.p, n = b.i.length / 3, B = new Map(); let j = 0, lq = -1, ll;
    for (let t = 0; t < n; t++) { while (b.lv && j < b.lv.length - 2 && t * 3 >= b.lv[j]) j += 2; const v = b.lv?.length ? b.lv[j + 1] : 0, a = bi[t * 3] * 3, c = bi[t * 3 + 2] * 3, x = (bp[a] + bp[c]) / 2, z = (bp[a + 2] + bp[c + 2]) / 2, far = x < -20 || z < -20 || x > M.MW + 20 || z > M.MD + 20, s = far ? 260 : v ? 75 : L.CELL, q = ((v * 2 + (far ? 1 : 0)) * 512 + Math.floor(x / s) + 200) * 512 + Math.floor(z / s) + 200; let l = q === lq ? ll : B.get(q); l ? l.push(t) : B.set(q, l = [t]); lq = q; ll = l; }
    for (const q of ['map', 'normalMap']) mats[k][q]?.userData.go?.(); const g = b.done(), ix = new Uint32Array(n * 3), at = new Uint32Array(n), I = new T.BufferAttribute(ix, 1), A = g.attributes, P = A.position.array; let o = 0;
    for (const [q, l] of B) { const lv = Math.floor(q / 524288), h = new T.BufferGeometry(), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9], o0 = o; for (const t of l) { at[t] = o; for (let e = 0; e < 3; e++) { const i = ix[o++] = bi[t * 3 + e]; for (let c = 0; c < 3; c++) { const w = P[i * 3 + c]; if (w < lo[c]) lo[c] = w; if (w > hi[c]) hi[c] = w; } } }
      L.nw.push(h); h.setIndex(I); h.setDrawRange(o0, l.length * 3); const c = new T.Vector3((lo[0] + hi[0]) / 2, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2), r = Math.hypot(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / 2; h.boundingSphere = new T.Sphere(c, r); h.boundingBox = new T.Box3(new T.Vector3(...lo), new T.Vector3(...hi));
      const m = new T.Mesh(h, mats[k]); m.castShadow = lv < 1 && !/sign|deco/i.test(k); m.receiveShadow = true; m.name = 'building'; m.matrixAutoUpdate = false; scene.add(m); L.stat.칸++; if (lv) L.bk.push({ m, lv, c, r }); }
    L.pack(g); for (const m of L.nw) for (const c in g.attributes) m.setAttribute(c, g.attributes[c]); L.nw = []; L.P[k] = { at, I }; b.p = b.n = b.u = b.c = b.g = b.lv = null; }
};
L.kill = (k, a, b) => { const q = L.P[k]; if (!q) return; let s = -1, e = -1; const up = () => s >= 0 && q.I.addUpdateRange?.(s, e - s); for (let t = a / 3; t < b / 3; t++) { const o = q.at[t]; q.I.array[o] = q.I.array[o + 1] = q.I.array[o + 2] = 0; if (o === e) e = o + 3; else { up(); s = o; e = o + 3; } } up(); q.I.needsUpdate = true; };
L.add = (m, lv, x, y, z, r = 3) => { L.bk.push({ m, lv, c: new T.Vector3(x, y, z), r }); return m; };
// 카메라가 움직이면 칸마다 보일지 정한다. 경계에서 깜빡이지 않게 사라지는 거리를 조금 길게 둔다
L.tick = (p, k) => { for (const b of L.bk) { const d = Math.max(0, b.c.distanceTo(p) - b.r) / k; b.m.visible = k >= MIN[b.lv] && d < DIST[b.lv] * (b.m.visible ? 1.12 : 1); } };
// 같은 소품을 칸별로 묶어 놓는다
L.split = (list, s = 60) => { const B = new Map(); for (const m of list) { const e = m.elements, k = Math.floor(e[12] / s) + ',' + Math.floor(e[14] / s); B.has(k) ? B.get(k).push(m) : B.set(k, [m]); } return [...B.values()]; };
})(window);
