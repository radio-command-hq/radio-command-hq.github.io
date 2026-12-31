// 11.20 벽 뒤 소리: 건물 안이나 건물, 언덕 너머에서 난 소리는 먹먹하고 작게, 울림은 남게 들린다. 소리를 내는 파일을 모두 읽은 뒤, main.js 바로 앞에 읽는다
// 총성마다 필터를 새로 만들지 않는다. 먹먹한 길 세 개를 미리 깔아 두고, 가려진 소리는 그중 하나로 흘려보낸다. 가림은 자리마다 0.4초에 한 번만 잰다
(function (G) {
const P = G.Sound?.prototype, M = G.M; if (!P || !M) return;
// 가림 정도마다 [통과하는 높이(Hz), 크기, 울림 크기]. 총성은 작전 정보이기도 하므로 끝까지 들리게 둔다
const LV = [[2400, .64, .8], [1000, .44, .6], [600, .42, .5]], hyp = Math.hypot, sm = (a, b, v) => { v = Math.min(1, Math.max(0, (v - a) / (b - a))); return v * v * (3 - 2 * v); };
// 소리가 나는 자리가 있고, 땅에서 나는 것만 가린다. 무전, 날아오는 포탄, 머리 위 드론은 그대로다
const KIND = new Set(['shot', 'tube', 'gl', 'mlaunch', 'boom', 'k2gun', 'k2mg', 'k2hit', 'dgun', 'flash', 'clash', 'stab', 'breach', 'collapse', 'smoke']);
const O = G.Occ20 = { on: true, n: 0, hit: [0, 0, 0, 0], ray: 0 }, ear = [0, 0, 0];
// 귀는 카메라와 보고 있는 땅의 가운데에 둔다. 카메라가 높이 떠 있어도 보고 있는 부대 기준으로 언덕 너머가 가려진다
O.ear = cam => { const p = cam.position, r = G.rig; if (!r || r.fix) { ear[0] = p.x; ear[1] = p.y; ear[2] = p.z; return ear; } ear[0] = (p.x + r.x) / 2; ear[2] = (p.z + r.z) / 2; ear[1] = (p.y + M.h(r.x, r.z) + 1.6) / 2; return ear; };
// 0 훤히 들림, 1 두껍게 막힘. 살짝 가린 것은 소리가 돌아 들어오므로 깊이 막힐수록 먹먹하다
O.ray = (ax, ay, az, bx, by, bz) => {
  const B = M.bld, Q = M.buildings, own = B[M.ci(bx, bz)], in9 = own >= 0 && Q[own]?.st === 'ok' && by < M.h(bx, bz) + (Q[own].vh || Q[own].h), dx = bx - ax, dy = by - ay, dz = bz - az, L = hyp(dx, dz), n = Math.min(90, Math.ceil(L / 1.6)); let hill = 0, wall = 0, len = 0; O.ray9 = (O.ray9 || 0) + 1;
  for (let i = 1; i < n; i++) { const t = i / n, x = ax + dx * t, z = az + dz * t; if (x < 0 || z < 0 || x >= M.MW || z >= M.MD) continue; const y = ay + dy * t, g = M.h(x, z); if ((1 - t) * L > 3 && g - y > hill) hill = g - y; const q = B[M.ci(x, z)]; if (q >= 0 && q !== own && Q[q]?.st === 'ok') { const d = g + (Q[q].vh || Q[q].h) - y; if (d > 0) { len += L / n; if (d > wall) wall = d; } } }
  return Math.min(1, (in9 ? .45 : 0) + .85 * sm(0, 5, hill) + .6 * sm(0, 3, wall) * sm(0, 5, len)); };
let memo = new Map(), t0 = -1, e0 = 0; O.at = (x, z, up, cam) => {
  const E = O.ear(cam), now = performance.now(), k0 = Math.round(E[0] / 4) * 4099 + Math.round(E[2] / 4) + Math.round(E[1] / 4) * 1e7; if (now - t0 > 400 || k0 !== e0) { memo.clear(); t0 = now; e0 = k0; }
  const k = Math.round(x / 2) * 4099 + Math.round(z / 2) + (up > 2.5 ? 5e7 : 0); let v = memo.get(k); if (v === undefined) memo.set(k, v = O.ray(E[0], E[1], E[2], x, M.h(x, z) + up, z)); return v; };
const lvl = v => v < .2 ? 0 : v < .5 ? 1 : v < .8 ? 2 : 3;
const bus = s => s.oc20 ||= LV.map(([f, a, r]) => { const c = s.c, mk = (to, f, a) => { const q = c.createBiquadFilter(), g = c.createGain(); q.type = 'lowpass'; q.Q.value = .4; q.frequency.value = f; g.gain.value = a; q.connect(g); g.connect(to); return q; }; return { out: mk(s.out, f, a), gun: mk(s.gun, f, a), rv: mk(s.rv, f * 1.6, r) }; });
const src = e => { const o = e.k === 'k2mg' ? e.o : e.m || e; return o && Number.isFinite(o.x) && Number.isFinite(o.z) ? o : null; };
const ev0 = P.event; P.event = function (e, cam, right) {
  if (!O.on || !this.c || !this.gun || !this.rv || this.oc21 || !KIND.has(e.k)) return ev0.call(this, e, cam, right); const m = src(e); if (!m) return ev0.call(this, e, cam, right);
  const l = lvl(O.at(m.x, m.z, 1.2 + (m.up || 0), cam)); O.n++; O.hit[l]++; if (!l) return ev0.call(this, e, cam, right);
  const b = bus(this)[l - 1], o = this.out, g = this.gun, r = this.rv; this.oc21 = g; this.out = b.out; this.gun = b.gun; this.rv = b.rv; try { return ev0.call(this, e, cam, right); } finally { this.out = o; this.gun = g; this.rv = r; this.oc21 = null; } };
// 큰 소리에 총성을 줄이는 일은 늘 원래 길에서 한다
const du0 = P.duck; P.duck = function (...a) { const g = this.gun; if (this.oc21) this.gun = this.oc21; try { return du0.apply(this, a); } finally { this.gun = g; } };
// 병사의 외침: 작아지면 저절로 둔해지는 원래 셈을 쓴다. 적이 숨은 자리를 알려 주지 않도록 작아지기만 한다
const V = G.Voice?.prototype; if (V?.shout) { const s0 = V.shout; V.shout = function (t, m, vol, pan) { if (O.on && G.cam && Number.isFinite(m?.x)) { const l = lvl(O.at(m.x, m.z, 1.2 + (m.up || 0), G.cam)); if (l) vol *= [.8, .6, .45][l - 1]; } return s0.call(this, t, m, vol, pan); }; }
})(window);
