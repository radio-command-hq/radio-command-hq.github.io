// 병사 증명사진. 전장에서 쓰는 머리 모델과 얼굴 번호를 그대로 써서, 중대 관리에서 보는 얼굴과 전장의 얼굴이 같다
(function (G) {
const Co = G.Co, PW = 360, PH = 460, got = new Map(); let ST = null, prep = null;
// sim.js가 병사를 내보낼 때와 같은 번호. 얼굴 값이 없는 예전 전사자 기록은 이름과 번호로 정한다
const num = m => { let f = +m.f; if (!(f >= 0)) { let h = 7; for (const c of m.n + m.id) h = (h * 31 + c.charCodeAt(0)) % 9973; f = h / 9973; } return m.id * 7 + Math.floor(f * 9000) + 1; };
const key = m => m.n + '|' + num(m);
const js = s => new Promise((ok, no) => { const e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.body.append(e); });
const crop = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k); // 짧게 깎은 머리
const stage = () => prep ||= (async () => {
  const T = G.THREE ||= await import('three'); if (!G.men3x) await js('js/men3.js'); await G.men3P;
  const ren = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true }); ren.domElement.addEventListener('webglcontextlost', () => { prep = ST = null; }); ren.setSize(PW, PH, false); ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = 1.05; ren.shadowMap.enabled = true;
  const sc = new T.Scene(), men = new G.Men3(sc, { men: [] }), K = men.kit(0); if (!K) throw new Error('model');
  // 묶인 자세 그대로 세우고 두 팔만 내린다
  const g = K.rig, I = new T.Matrix4(), B = K.buf, put = (i, M) => { const m = M.elements, o = i * 12; for (let y = 0; y < 3; y++) for (let x = 0; x < 4; x++) B[o + y * 4 + x] = m[x * 4 + y]; };
  for (let i = 0; i < 35; i++) put(i, I);
  for (const h of ['l', 'r']) { const p = g.j[h + 'upperarm'], q = g.j[h + 'forearm'], a = Math.atan2(q.x - p.x, p.y - q.y) * .82, M = new T.Matrix4().makeTranslation(p.x, p.y, p.z).multiply(new T.Matrix4().makeRotationZ(-a)).multiply(new T.Matrix4().makeTranslation(-p.x, -p.y, -p.z)); for (const k of ['ua', 'fa', 'ha', 'ix', 'i2', 'fi', 'f2', 'th', 't2']) if (g.id[h + k] != null) put(g.id[h + k], M); }
  const L = K.lod[0]; for (const k in L) for (const m of L[k].ms) { m.visible = false; L[k].r.array[0] = 0; L[k].r.needsUpdate = true; m.geometry.instanceCount = 1; }
  // 방탄모를 벗은 머리: 눌러 둔 윗머리를 원래대로 돌린다
  const at = p => Object.values(L).flatMap(q => q.ms).find(m => m.material === K.mats[p]), geo = G.men3x.DATA.rk.geo[0]; for (const [P0, FN] of [[new T.BufferAttribute(crop(geo.head.p0, geo.head.p, .16), 3), G.men3x.FN]]) for (const p of FN) at(p).geometry.setAttribute('position', P0);
  const lt = (c, i, x, y, z, sh) => { const l = new T.DirectionalLight(c, i); l.position.set(x, 1.6 + y, z); l.target.position.set(0, 1.55, 0); if (sh) { l.castShadow = true; l.shadow.mapSize.set(1024, 1024); Object.assign(l.shadow.camera, { left: -.4, right: .4, top: .4, bottom: -.4, near: .1, far: 5 }); l.shadow.normalBias = .004; l.shadow.radius = 5; } sc.add(l, l.target); };
  lt(0xfff4e6, 2.5, -.9, .9, 1.6, 1); lt(0xe8f0ff, 1.0, 1.3, .3, 1.4); lt(0xffffff, 1.3, .8, 1, -1.2); sc.add(new T.HemisphereLight(0xf2f6ff, 0x8a8172, 1.35));
  const cam = new T.PerspectiveCamera(13.6, PW / PH, .1, 10); cam.position.set(0, 1.60, 1.62); cam.lookAt(0, 1.578, 0);
  // 화면이 멈추지 않게: 쓰는 부분만 남기고, 그리기 준비는 뒤에서 나눠 한다
  const U9 = ['body', ...G.men3x.FN, 'gl'].map(at).filter(Boolean); for (const k in L) for (const m of L[k].ms) if (!U9.includes(m)) m.removeFromParent(); const rest = () => new Promise(r => setTimeout(r, 16)); for (const m of U9) { m.visible = true; for (const k of ['map', 'normalMap']) if (m.material[k]) { ren.initTexture(m.material[k]); await rest(); } } await ren.compileAsync(sc, cam); await rest(); ren.render(sc, cam); await rest();
  return ST = { T, ren, sc, K, at, cam };
})();
const shoot = m => {
  const { ren, sc, K, at, cam } = ST, B = K.buf, s = G.men3x.face9({ name: m.n, sd: num(m), kit: 0, fid: m.id }), o = 420; for (let k = 0; k < 6; k++) B[o + 12 + k] = s.w[k]; B[o] = 2; B[o + 1] = 1; B[o + 2] = G.men3x.tone(s); B[o + 3] = s.sd; B[o + 4] = 0; B[o + 5] = (s.sd * 7 % 1) * .35; B[o + 8] = B[o + 9] = B[o + 10] = 1; K.tx.needsUpdate = true;
  at('body').visible = true; G.men3x.FN.forEach((p, i) => { at(p).visible = i === s.tx; }); at('gl').visible = s.gl; ren.render(sc, cam);
  const c = document.createElement('canvas'); c.width = PW; c.height = PH; const g = c.getContext('2d'), q = g.createRadialGradient(PW * .5, PH * .42, 20, PW * .5, PH * .5, PH * .72); q.addColorStop(0, '#a9b5bd'); q.addColorStop(1, '#6f7d88'); g.fillStyle = q; g.fillRect(0, 0, PW, PH); g.drawImage(ren.domElement, 0, 0); return new Promise(ok => c.toBlob(b => ok(URL.createObjectURL(b)), 'image/webp', .9));
};
const make = async m => { const k = key(m); if (!got.has(k)) { await stage(); const s = await shoot(m); if (got.has(k)) URL.revokeObjectURL(s); else got.set(k, s); if (got.size > 160) { const o = got.keys().next().value; URL.revokeObjectURL(got.get(o)); got.delete(o); } } return got.get(k); };
Co.photo = make;
// 자리만 먼저 그려 두고, 사진이 되면 채운다
Co.idp = (m, dead) => { const s = got.get(key(m)); return `<span class="idp${dead ? ' dead' : ''}" data-idp="${m.id}">${s ? `<img src="${s}" alt="">` : ''}</span>`; };
const v0 = Co.view; Co.view = (el, st) => { v0(el, st); if (st.tab === 'men' || st.tab === 'dead') setTimeout(() => stage().catch(() => 0), 900); for (const e of el.querySelectorAll('.idp:empty')) { const id = +e.dataset.idp, m = Object.values(Co.S.men).flat().concat(Co.S.rs30j || []).find(m => m?.id === id) || Co.S.dead.find(m => m.id === id); if (m) make(m).then(s => { if (e.isConnected) e.innerHTML = `<img src="${s}" alt="">`; }).catch(x => { console.warn('증명사진', x.message); e.remove(); }); } };
})(window);
