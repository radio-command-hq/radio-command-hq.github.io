// 새 장비 모형(model/gear)을 게임에 끼운다. 묶음이 없으면 예전 도형을 그대로 쓴다
(function (G) {
const F = G.GearFit = {}, Gear = G.Gear, low = () => G.lite || G.lowGpu, H = Math.PI / 2;
const KEY = [{ rifle: 'k2c1', k2: 'k2', k3: 'k3', gl: 'gl', mg: 'k15', sr: 'k14', am: 'am', tube: 'pzf' }, { rifle: 'mosin', smg: 'ppsh', mg: 'dp28', sr: 'mosin', tube: 'rpg' }, { rifle: 't88', mg: 't73', sr: 'svd', tube: 'rpg' }];
const MZ = { k2c1: 'k2c1', k2r: 'k2', k2: 'gl', k3: 'k3', k15: 'k15', k14: 'k14', am: 'am', mosin: 'mosin', ppsh: 'ppsh', dp28: 'dp28', t88: 't88', t73: 't73' };
F.base = ['g1', 'g2', 'h1', 'e1', 'd1', 's1', 'n1', 'n3', 'v1', 'v2', 'v4', 'o1', 'o2'];
// 새 전장(전차, 미사일)과 특수부대(K2 전차, 헬기, 방어총, 땅굴)가 있을 때만 더 읽는 묶음
F.more = () => [...(G.M?.N9?.TANKS?.length ? ['v5'] : []), ...(G.M?.N9?.ATGM?.length ? ['n2'] : []), ...(G.Spec ? ['v3', 'n5'] : [])];
F.load = () => Promise.all([...F.base, ...F.more()].map(n => Gear.load(n).catch(e => console.warn(e.message)))).then(() => { for (const w in MZ) { const p = Gear.pt(MZ[w], 'muzzle'); if (p && G.WEAPONS?.[w]) G.WEAPONS[w].mz = p[2]; } F.link(); });
const M4 = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const T = G.THREE; return new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(1, 1, 1)); };
const mark = g => { if (g) g.gear = 1; return g; };
// 총 하나를 한 도형으로. fold 면 양각대를 총열 밑으로 접는다
const gun = (k, fold) => { const M = Gear.m[k]; if (!M) return null; const key = 'fit' + (fold ? 1 : 0); if (M.g[key]) return M.g[key]; const L = Object.keys(M.p).map(p => { const g = Gear.geo(k, p); if (p !== 'bip' || !fold) return g; const v = M.p[p][3], T = G.THREE; return g.clone().applyMatrix4(M4(v[0], v[1], v[2]).multiply(new T.Matrix4().makeScale(.34, 1, 1)).multiply(M4(0, 0, 0, H)).multiply(M4(-v[0], -v[1], -v[2]))); }); return M.g[key] = mark(Gear.merge(L)); };
F.gun = gun;
const gp0 = G.gunParts; G.gunParts = kit => { const P = gp0(kit), K = KEY[kit]; for (const k in K) { const n = K[k], far = gun(n + '@1', 1); if (!far) continue; P[k] = far; if (!G.lite) { P[k + '+'] = gun(n, 1); if (Gear.m[n].p.bip) P[k + '+b'] = gun(n, 0); } }
  P.sr ||= P.rifle; // 적이 저격총을 들거나 주워도 그릴 모형이 있게
  if (kit === 0 && Gear.m.mor) { const m = mortar(); if (G.mortar) Object.assign(G.mortar, m); Object.assign(P, { mtT: m.tube, mtL: m.legs, mtB: m.base }); }
  return P; };
// 거리에 따라 자세한 모형과 가벼운 모형을 고른다. 엎드리면 양각대를 편다
F.lod = (m, S, k) => { if (!S[k + '+']) return k; const c = G.cam; if (!c) return k; const d = Math.hypot(m.x - c.position.x, m.z - c.position.z, (m.vy || 0) + 1 - c.position.y) * Math.tan((c.fov || 50) * .00873) / .466, L = low() ? 5 : 10; m.gn = d < (m.gn ? L * 1.2 : L); return m.gn ? S[k + '+b'] && m.lie > .5 ? k + '+b' : k + '+' : k; };
// 총마다 다른 손목 자리 (총 좌표). r 오른손, l 왼손, m 탄창을 갈 때 왼손. 새 병사(men3.js)가 읽는다
const HD = {}; F.hand = (m, h) => { const k = KEY[m.kit]?.[m.w.gm || m.w.g], q = HD[k] ??= (p => { if (!p?.fore || !p.grip) return 0; const V = (x, y, z) => new G.THREE.Vector3(x, y, z), g9 = Gear.m[k].p.mag?.[3], g = p.grip, w = g[1] > 0 ? .6 : 1; return { r: V(-.03, (g[1] + .038) * w, -.092 + Math.max(-.01, g[2] + .024)), l: V(.03, p.fore[1] - .022, Math.min(.235, p.fore[2] - .08)), m: g9 ? g9[1] > .05 ? V(.04, g9[1] + .01, g9[2] - .1) : V(.012, (q9 => (q9.boundingBox || q9.computeBoundingBox(), q9.boundingBox.min.y))(Gear.geo(k, 'mag')) - .045, g9[2] - .1) : null }; })(Gear.m[k]?.pt); return q ? q[h] : null; };
let gm; F.gunMat = () => gm ||= Gear.newMat({ color: new G.THREE.Color(.6, .6, .6) });
// 병사 정보 창에 쓰는 그림: 새 모형을 같은 각도와 빛으로 미리 찍어 둔 것
F.pic = m => { const k = KEY[m.kit]?.[m.w.gm || m.w.g]; return k && Gear.m[k] ? `img/gun/${k}.webp` : null; }; F.eq = k => Gear.m.pzf && ['pz', 'mt', 'dr', 'c4', 'th'].includes(k) ? `img/eq/${k}.webp` : null;
// 박격포: 게임 좌표(포신이 +y, 다리는 포신 밑동 앞)로 돌린다
F.mortar = () => mortar(); function mortar() { const el = .42, R = M4(0, 0, 0, -H), v = Gear.m.mor.p.bip[3], h = .075 + v[2] * Math.cos(el), z = v[2] * Math.sin(el); return { tube: mark(Gear.geo('mor', 'main').clone().applyMatrix4(R)), legs: mark(Gear.geo('mor', 'bip').clone().applyMatrix4(M4(0, h - .03 - v[1], z - .24 - v[2]))), base: mark(Gear.geo('mor', 'base').clone()) }; }
// 쇠에 하늘빛이 비치게 하는 작은 하늘
let sky; F.env = ren => { const T = G.THREE; if (sky || !Gear.m.k2) return; const s = new T.Scene(); s.add(new T.Mesh(new T.SphereGeometry(10, 24, 16), new T.ShaderMaterial({ side: T.BackSide, vertexShader: 'varying vec3 d; void main(){ d=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec3 d; void main(){ vec3 n=normalize(d); vec3 c=mix(vec3(.2,.17,.13),mix(vec3(.85,.9,.95),vec3(.35,.48,.7),smoothstep(0.,.8,n.y)),smoothstep(-.06,.06,n.y)); c+=vec3(1.,.9,.7)*pow(max(0.,dot(n,normalize(vec3(-.72,.62,.34)))),24.)*4.; gl_FragColor=vec4(c,1.); }' }))); const P = new T.PMREMGenerator(ren); sky = P.fromScene(s).texture; P.dispose(); for (const m of [Gear.mat(), burnt(), F.gunMat()]) { m.envMap = sky; m.envMapIntensity = m === burnt() ? .3 : .75; m.needsUpdate = true; } };
let bm; const burnt = () => bm ||= Gear.newMat({ color: new G.THREE.Color(.62, .44, .34), metalness: .25 });
F.prop = (k, s = 1) => { const g = Gear.all(k + (low() ? '@1' : '')) || Gear.all(k); if (!g) return null; const T = G.THREE, o = new T.Group(), m = new T.Mesh(g, Gear.mat()); m.castShadow = m.receiveShadow = true; o.add(m); o.scale.setScalar(s); return o; };
// 차량: 게임은 앞이 +x 이다
const veh = (k, mat) => { if (!Gear.m[k]) return null; const T = G.THREE, g = new T.Group(), v = Gear.veh(k, low() || mat ? '@1' : '', mat); v.rotation.y = H; g.add(v); g.v = v; return g; };
F.truck = o => { const g = veh('trk'); if (!g) return false; o.live.add(g); for (const p of g.v.w) { const m = p.children[0], T = G.THREE, r = new T.Group(); p.add(r); r.add(m); o.w.push({ p, w: { rotation: { set z(q) { r.rotation.x = -q; } } }, f: p.position.z > 1 }); } return true; };
F.armor = (a, scene) => { const g = veh(a.mdl || 'm2010'); if (!g) return null; g.rotation.order = 'YXZ'; scene.add(g); return { a, g, hull: g.v, tur: g.v.p.tur }; };
F.k808 = scene => { const g = veh('k808'); if (!g) return null; g.rotation.order = 'YXZ'; scene.add(g); return { g, tur: g.v.p.tur }; };
F.wreck = k => { const g = veh(k, burnt()); if (!g) return null; g.rotation.order = 'YXZ'; const t = g.v.p.tur; if (t) { t.rotation.set(.05, .7, .09); if (g.v.p.gun) g.v.p.gun.rotation.x = .16; } g.v.position.y = -.12; g.v.rotation.z = .03; for (const w of g.v.w) if (w.id9 % 3 === 1) { w.position.y -= .1; w.rotation.z = .22; } return g; };
// 드론: 날개가 돌고, 정찰용과 공격용이 다르다. 멀리서도 보이게 실물보다 크게 그린다
F.drone = (fx, i, d) => { const k = d.foe ? 'nkf' : d.kind === 'strike' ? 'drs' : 'drr'; if (!Gear.m[k]) return null; let g = fx.dm[i]; if (g?.kd !== k) { g?.removeFromParent(); g = fx.dm[i] = F.mkDrone(k); fx.scene.add(g); } const t = G.sim.t * 47; for (let n = 0; n < g.ro.length; n++) g.ro[n].rotation.y = (n % 2 ? 1 : -1) * t + n; return g; };
let dm; F.mkDrone = k => { const T = G.THREE, g = new T.Group(), v = Gear.veh(k, low() ? '@1' : ''); g.add(v); g.kd = k; g.wh = v.p.wh || new T.Group(); g.ro = []; dm ||= new T.MeshBasicMaterial({ color: 0x9aa0a4, transparent: true, opacity: .2, depthWrite: false, side: T.DoubleSide }); for (const p in v.p) if (/^rotor/.test(p)) { const q = v.p[p], b = q.children[0].geometry; b.computeBoundingBox(); const r = (b.boundingBox.max.x - b.boundingBox.min.x + b.boundingBox.max.z - b.boundingBox.min.z) / 3.2, c = new T.Mesh(new T.CircleGeometry(r, 20).rotateX(-H), dm); c.disc = 1; q.add(c); g.ro.push(q); } g.scale.setScalar(k === 'drr' ? 1.9 : 2.5); return g; };
// K6, K4: 총, 삼각대, 탄통, 예비 총열을 바꾸고 탄띠는 그대로 물린다
const hv = G.hvView?.prototype; if (hv) { const mk0 = hv.mk; hv.mk = function (k) { const o = mk0.call(this, k); if (!Gear.m[k] || !Gear.m.tri) return o; const T = G.THREE, set = (g, n, keep) => { for (const c of g.children.slice()) if (c !== keep) g.remove(c); const m = new T.Mesh(Gear.all(n), Gear.mat()); m.castShadow = m.receiveShadow = true; g.add(m); }; set(o.gun, k, o.bel); set(o.tri, 'tri'); set(o.can, k === 'k6' ? 'can50o' : 'can40'); set(o.brl, 'brl'); return o; }; }
// 다른 작업의 임시 모형 자리에 새 모형을 잇는다. 묶음을 못 읽으면 임시 모형 그대로다
F.link = () => {
  if (G.mkTank9 && Gear.m.chon && !G.mkTank9.gear) { const mk = G.mkTank9, wr = G.wreckTank9; G.mkTank9 = (a, c) => F.armor({ mdl: a.mdl || 'chon' }, c.scene) || mk(a, c); G.mkTank9.gear = 1; G.wreckTank9 = (a, o, scene) => { if (o.mk) return wr(a, o, scene); const g = F.wreck(a.mdl || 'chon'); g.position.copy(o.g.position); g.rotation.copy(o.g.rotation); scene.add(g); return g; }; }
  if (G.TANK9D && Gear.m.kor) { let i = 0, k = 'kor'; const h = G.TANK9D.stand, turn = L => Gear.merge(L).clone().rotateY(H); G.ATGM9 = { stand: () => { k = /불새/.test(G.sim?.atgm?.[i++]?.k) ? 'fag' : 'kor'; return turn([Gear.geo(k, 'main'), Gear.geo(k, 'gun')]); }, tube: () => turn([Gear.geo(k, 'tube')]).translate(0, -h, 0) }; }
  const N = G.Spec?.gearName; if (N) { if (Gear.m.tun) N.hole = ['tun']; if (Gear.m.jam) N.jammer = ['jam']; }
};
})(window);
