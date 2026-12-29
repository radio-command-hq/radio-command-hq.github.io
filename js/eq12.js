// 특수장비 모형: 조명지뢰 fl, 대전차지뢰 at, 의무 배낭 md. 원점은 바닥 가운데, 단위는 m
// 쓰는 법: scene.add(G.Eq12.at()). 모양과 재질은 처음 부를 때 한 번만 만들고 나눠 쓴다
(function (G) {
  let K = null; const PI = Math.PI, H = PI / 2;
  const kit = () => {
    if (K) return K; const T = G.THREE || THREE, mt = (c, r = .6, m = .1, o = {}) => new T.MeshStandardMaterial({ color: c, roughness: r, metalness: m, ...o });
    const cv = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.anisotropy = 4; return t; };
    // 두꺼운 천의 짜임
    const wv = cv(64, 64, (g, w) => { g.fillStyle = '#808080'; g.fillRect(0, 0, w, w); for (let y = 0; y < w; y += 4) for (let x = 0; x < w; x += 4) { const a = (x + y) / 4 % 2; g.fillStyle = a ? '#a6a6a6' : '#5c5c5c'; g.fillRect(x, y, 3, 3); } }); wv.wrapS = wv.wrapT = T.RepeatWrapping; wv.repeat.set(26, 26);
    const M = (g, m, p = [0, 0, 0], r = [0, 0, 0]) => { const q = new T.Mesh(g, m); q.position.set(...p); q.rotation.set(...r); q.castShadow = q.receiveShadow = true; return q; }, cy = (a, b, h, n = 28) => new T.CylinderGeometry(a, b, h, n), lt = (P, n = 48) => new T.LatheGeometry(P.map(p => new T.Vector2(...p)), n);
    const rb = (w, h, d, r = .006, b = 3) => { const s = new T.Shape(), x = w / 2 - r, y = h / 2 - r; s.absarc(x, y, r, 0, H); s.absarc(-x, y, r, H, PI); s.absarc(-x, -y, r, PI, 3 * H); s.absarc(x, -y, r, 3 * H, 4 * H); const e = Math.min(r * .8, d * .32), g = new T.ExtrudeGeometry(s, { depth: d - e * 2, bevelEnabled: true, bevelSize: e, bevelOffset: -e, bevelThickness: e, bevelSegments: b, curveSegments: 6 }); g.translate(0, 0, -d / 2 + e); return g; };
    const tube = (P, r, n = 40) => new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p => new T.Vector3(...p))), n, r, 8);
    return K = { T, mt, cv, M, cy, lt, rb, tube, olv: mt(0x4b5236, .62, .18), dol: mt(0x3a402a, .7, .12), blk: mt(0x1b1d1c, .5, .3), stl: mt(0x8d9190, .34, .85), wood: mt(0x43351f, .96, 0), cl: mt(0x474d33, .95, 0, { bumpMap: wv, bumpScale: .5 }), cl2: mt(0x3a402b, .95, 0, { bumpMap: wv, bumpScale: .5 }), web: mt(0x2f3424, .9, 0) };
  };
  const part = {
    // 조명지뢰: 말뚝에 받침쇠로 물린 조명통, 방아쇠와 인계철선
    fl() {
      const { M, cy, lt, rb, tube, mt, cv, olv, dol, stl, wood, blk, T } = kit(), g = new T.Group(), y = .13;
      g.add(M(rb(.036, .34, .026, .004), wood, [0, .17, -.052])); g.add(M(rb(.05, .15, .005, .004), dol, [0, y + .055, -.036]));
      for (const h of [.02, .1]) { g.add(M(new T.TorusGeometry(.0335, .0032, 8, 36), dol, [0, y + h, 0], [H, 0, 0])); g.add(M(cy(.0045, .0045, .008, 6), stl, [.016, y + h, -.032], [H, 0, 0]), M(cy(.0045, .0045, .008, 6), stl, [-.016, y + h, -.032], [H, 0, 0])); }
      const tx = cv(512, 256, (c, w, h) => { c.fillStyle = '#535b3b'; c.fillRect(0, 0, w, h); c.fillStyle = '#14150f'; c.textAlign = 'center'; c.font = '700 34px Arial'; for (const x of [.14, .64]) { c.fillText('FLARE', w * x, h * .4); c.fillText('SURFACE TRIP', w * x, h * .56); c.font = '700 26px Arial'; c.fillText('KM49A1', w * x, h * .72); c.font = '700 34px Arial'; } }); tx.colorSpace = T.SRGBColorSpace;
      g.add(M(lt([[0, 0], [.028, 0], [.0315, .003], [.0315, .108], [.029, .113], [.02, .117], [0, .117]]), olv, [0, y, 0])); g.add(M(new T.CylinderGeometry(.0318, .0318, .07, 48, 1, true), mt(0xffffff, .6, .1, { map: tx }), [0, y + .06, 0], [0, PI * .5, 0]));
      g.add(M(cy(.014, .016, .02), stl, [0, y + .126, 0]), M(rb(.024, .022, .03, .004), blk, [0, y + .144, 0]), M(cy(.0032, .0032, .076, 10), stl, [0, y + .148, -.004], [0, 0, H]));
      g.add(M(rb(.013, .1, .003, .001), dol, [0, y + .104, .037], [-.1, 0, 0]), M(rb(.013, .003, .034, .001), dol, [0, y + .156, .02], [.1, 0, 0])); // 안전 손잡이
      g.add(M(rb(.012, .062, .0035, .001), stl, [.034, y + .15, -.01]), M(new T.TorusGeometry(.0055, .0013, 8, 20), stl, [.034, y + .186, -.01])); // 방아쇠
      for (let i = 0; i < 4; i++) g.add(M(new T.TorusGeometry(.0065, .0013, 8, 18), stl, [.014 + i * .003, y + .148, 0], [0, H, 0]));
      g.add(M(new T.TorusGeometry(.0105, .0013, 8, 26), stl, [-.028, y + .143, .004], [0, .5, .2])); // 안전핀 고리
      return g;
    },
    // 인계철선 한 가닥: a에서 b까지, 가운데가 살짝 처진다
    wire(a, b) { const { M, tube, stl } = kit(), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - .012, (a[2] + b[2]) / 2], q = M(tube([a, m, b], .0009, 24), stl); q.castShadow = false; return q; },
    // 대전차지뢰: 지름 33.3cm의 둥근 쇠몸통, 압력판, 가운데 안전 마개, 손잡이
    at() {
      const { M, cy, lt, rb, tube, mt, cv, olv, dol, stl, T } = kit(), g = new T.Group();
      g.add(M(lt([[0, 0], [.148, 0], [.158, .004], [.164, .012], [.1665, .024], [.1665, .06], [.1695, .062], [.1695, .068], [.1665, .07], [.1655, .086], [.159, .098], [.146, .105], [.128, .108], [.1275, .104], [.119, .104]], 72), olv));
      const tx = cv(1024, 1024, (c, w) => { c.fillStyle = '#4f573a'; c.fillRect(0, 0, w, w); c.translate(w / 2, w / 2); c.fillStyle = '#c79a2b'; c.font = '700 58px Arial'; c.textAlign = 'center'; const arc = (s, r, a0) => { const st = 66 / r; [...s].forEach((q, i) => { c.save(); c.rotate(a0 + (i - (s.length - 1) / 2) * st); c.fillText(q, 0, -r); c.restore(); }); }; arc('MINE ANTI-TANK', 345, 0); arc('HE HEAVY KM15', 345, PI); }); tx.colorSpace = T.SRGBColorSpace;
      const plate = lt([[0, .114], [.052, .114], [.054, .1185], [.062, .1185], [.064, .1155], [.106, .1155], [.108, .1195], [.114, .1195], [.1185, .116], [.1195, .106]].reverse(), 72), P = plate.attributes.position, U = plate.attributes.uv; for (let i = 0; i < P.count; i++) U.setXY(i, .5 + P.getX(i) / .24, .5 - P.getZ(i) / .24); g.add(M(plate, mt(0xffffff, .62, .15, { map: tx })));
      g.add(M(lt([[0, .127], [.04, .127], [.0445, .1245], [.0455, .113]].reverse(), 48), dol)); g.add(M(rb(.062, .01, .011, .003), stl, [0, .131, 0], [0, .5, 0]), M(cy(.009, .009, .008, 20), stl, [0, .129, 0]));
      for (let i = 0; i < 3; i++) { const a = i * 2.094 + .3; g.add(M(cy(.0045, .0045, .004, 6), stl, [Math.sin(a) * .0375, .128, Math.cos(a) * .0375])); }
      for (let i = 0; i < 24; i++) { const a = i / 24 * PI * 2; g.add(M(rb(.012, .006, .004, .001), dol, [Math.sin(a) * .1685, .065, Math.cos(a) * .1685], [0, a, 0])); }
      const a = .55, S = Math.sin(a), C = Math.cos(a), at = (u, r, y) => [S * r + C * u, y, C * r - S * u]; g.add(M(tube([at(-.05, .166, .046), at(-.05, .183, .04), at(-.03, .19, .03), at(.03, .19, .03), at(.05, .183, .04), at(.05, .166, .046)], .0042), stl)); for (const u of [-.05, .05]) g.add(M(rb(.016, .02, .01, .003), dol, at(u, .166, .046), [0, a, 0]));
      return g;
    },
    // 의무 배낭: 몸통, 앞주머니의 구급 표지(초록 바탕 흰 십자), 옆주머니, 조임끈, 어깨끈
    md() {
      const { M, cy, rb, tube, mt, cv, cl, cl2, web, blk, T } = kit(), g = new T.Group();
      g.add(M(rb(.32, .43, .15, .05, 6), cl, [0, .225, -.01])); g.add(M(rb(.33, .1, .165, .045, 6), cl2, [0, .425, -.008])); g.add(M(rb(.255, .21, .065, .03, 5), cl, [0, .145, .088]), M(rb(.262, .06, .072, .026, 5), cl2, [0, .238, .088]), M(rb(.23, .09, .045, .02, 5), cl, [0, .325, .076]));
      for (const x of [-1, 1]) { g.add(M(rb(.075, .25, .115, .03, 5), cl, [x * .185, .15, -.005]), M(rb(.08, .055, .122, .024, 5), cl2, [x * .185, .262, -.005])); g.add(M(rb(.022, .25, .006, .002), web, [x * .086, .183, .1235]), M(rb(.022, .1, .006, .002), web, [x * .086, .33, .1]), M(rb(.034, .024, .01, .004), blk, [x * .086, .085, .128]), M(rb(.034, .024, .01, .004), blk, [x * .086, .296, .107])); g.add(M(rb(.02, .19, .006, .002), web, [x * .185, .16, .056]), M(rb(.03, .022, .01, .004), blk, [x * .185, .21, .061])); g.add(M(tube([[x * .085, .44, -.09], [x * .105, .4, -.15], [x * .12, .27, -.165], [x * .135, .13, -.14], [x * .145, .07, -.085]], .017), cl2)); }
      for (const y of [.29, .345, .4]) g.add(M(rb(.2, .016, .005, .002), web, [0, y - .012, .1]));
      g.add(M(tube([[-.045, .468, -.03], [-.036, .5, -.03], [0, .51, -.03], [.036, .5, -.03], [.045, .468, -.03]], .008), web));
      const tx = cv(256, 256, (c, w) => { c.fillStyle = '#1d4a33'; c.fillRect(0, 0, w, w); c.strokeStyle = '#b9bcab'; c.lineWidth = 9; c.strokeRect(13, 13, w - 26, w - 26); c.fillStyle = '#d4d6c6'; c.fillRect(w * .4, w * .2, w * .2, w * .6); c.fillRect(w * .2, w * .4, w * .6, w * .2); }); tx.colorSpace = T.SRGBColorSpace;
      g.add(M(rb(.106, .106, .006, .006), web, [0, .137, .1225]), M(new T.PlaneGeometry(.096, .096), mt(0xffffff, .85, 0, { map: tx }), [0, .137, .1262]));
      // 옆에 꽂은 지혈대와 가위
      g.add(M(rb(.028, .12, .02, .006), blk, [.246, .185, .02], [0, 0, .05]), M(cy(.005, .005, .1, 12), blk, [.262, .185, .03], [0, 0, .05])); g.add(M(rb(.032, .026, .024, .005), mt(0x7e3a1e, .8, 0), [.246, .215, .022]));
      return g;
    }
  };
  // 전장에서는 재질마다 한 덩어리로 합쳐 그리는 횟수를 줄인다
  const one = {}; const melt = k => { if (one[k]) return one[k]; const { T } = kit(), g = part[k](), B = new Map(); g.updateMatrixWorld(true); g.traverse(o => { if (!o.isMesh) return; const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld); if (!B.has(o.material)) B.set(o.material, []); B.get(o.material).push(q); o.geometry.dispose(); }); return one[k] = [...B].map(([m, L]) => { const n = L.reduce((a, q) => a + q.attributes.position.count, 0), r = new T.BufferGeometry(); for (const [a, s] of [['position', 3], ['normal', 3], ['uv', 2]]) { const f = new Float32Array(n * s); let i = 0; for (const q of L) { f.set(q.attributes[a].array, i); i += q.attributes[a].array.length; } r.setAttribute(a, new T.BufferAttribute(f, s)); } return [r, m]; }); };
  const make = k => () => { const { T } = kit(), g = new T.Group(); for (const [q, m] of melt(k)) { const o = new T.Mesh(q, m); o.castShadow = o.receiveShadow = true; g.add(o); } g.name = 'eq12-' + k; return g; };
  G.Eq12 = { fl: make('fl'), at: make('at'), md: make('md'), wire: part.wire };
})(window);
