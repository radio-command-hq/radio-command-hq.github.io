// 12.0 전장 목소리: 화면 안에 보이는 병사의 말만, 확대한 만큼 크게 들린다. occ20.js 뒤, main.js 바로 앞에 읽는다
// 무전(대대본부, 분대장 보고)은 그대로다. 무전이 나오는 동안 전장 목소리가 스스로 작아진다
(function (G) {
const P = G.Sound?.prototype, M = G.M; if (!P || !M) return;
// Z: [카메라 거리, 크기]. 60까지는 온전히, 시작 화면(88~104)에서도 또렷하게, 말풍선이 사라지는 150을 지나면 곧 들리지 않는다
const F = G.FV33 = { on: true, Z: [[60, 1], [90, .88], [120, .66], [150, .4], [170, 0]], radio: .45, second: .6, wide: 110, n: { play: 0, off: 0, far: 0, full: 0 }, live: [] };
const zoom = d => { const Z = F.Z; if (d <= Z[0][0]) return Z[0][1]; for (let i = 1; i < Z.length; i++) if (d < Z[i][0]) { const [a, p] = Z[i - 1], [b, q] = Z[i]; return p + (q - p) * (d - a) / (b - a); } return 0; };
// 이 병사의 말이 지금 얼마나 들리는가. 화면 밖이거나 전체 지도를 펼쳤으면 0
F.level = (m, cam) => {
  if (document.body.classList.contains('map')) return 0; const y = M.h(m.x, m.z) + 1.2 + (m.up || 0), e = cam.matrixWorldInverse.elements, q = cam.projectionMatrix.elements, vz = e[2] * m.x + e[6] * y + e[10] * m.z + e[14]; if (vz > -.1) return 0;
  const X = (e[0] * m.x + e[4] * y + e[8] * m.z + e[12]) * q[0] / -vz, Y = (e[1] * m.x + e[5] * y + e[9] * m.z + e[13]) * q[5] / -vz; if (Math.abs(X) > 1.02 || Math.abs(Y) > 1.02) return 0;
  const p = cam.position, d = Math.hypot(m.x - p.x, y - p.y, m.z - p.z), r = G.rig, z = r && !r.fix ? r.d : d; // 가운데에서 말하는 병사가 조금 더 크고, 화면 위쪽의 먼 병사는 조금 작다
  return zoom(z) * Math.min(1, z / d) * (1 - .25 * Math.min(1, Math.hypot(X, Y)));
};
const setup = s => { if (s.fv33) return; s.fv33 = s.c.createGain(); s.fv33.connect(s.vg); }; // 병사 목소리만 지나는 길
// 말하는 동안에도 확대와 화면을 따라간다. 무전이 나오면 모두 함께 낮춘다
const tick = (s, cam) => { const t = s.c.currentTime, rd = !!s.vo.busy; if (s.rd33 !== rd) { s.rd33 = rd; s.fv33.gain.setTargetAtTime(rd ? F.radio : 1, t, rd ? .06 : .3); } for (const o of F.live) o.g.gain.setTargetAtTime(Math.min(2.5, F.level(o.m, cam) / o.v), t, .1); };
const e0 = P.event; P.event = function (e, cam, right) {
  if (e.k !== 'shout' || !F.on) return e0.call(this, e, cam, right); const m = e.m; if (!this.c || !this.vo?.on || m.side && !m.seen) return; setup(this); const v = F.level(m, cam); if (v < .06) { F.n[v ? 'far' : 'off']++; return; }
  const k = F.live.length, mx = this.vo.busy || (G.rig?.d ?? 0) > F.wide ? 1 : 2; if (k >= mx + ((e.p ?? 2) > 2 ? 1 : 0)) { F.n.full++; return; } // 한꺼번에 둘까지, 무전 중이거나 멀리 보면 하나까지. 급한 외침은 하나 더
  const p = cam.position, dx = m.x - p.x, dz = m.z - p.z, pan = Math.max(-1, Math.min(1, (dx * right.x + dz * right.z) / Math.hypot(dx, dz, p.y) * 1.1)), g = this.c.createGain(), o = { m, g, v, h: 0 }; g.connect(this.fv33);
  // 녹음을 찾고 트는 일은 지금까지의 shout가 그대로 한다. 나가는 길만 이 말의 것으로 바꾼다
  const vo = new Proxy(this.vo, { get: (b, q) => q === 'out' ? (o.h = 1, g) : q === 'sh' ? 0 : b[q], set: (b, q, x) => { if (q !== 'sh') b[q] = x; return true; } });
  F.live.push(o); F.n.play++; tick(this, cam); Promise.resolve(vo.shout(e.text, m, v * (k ? F.second : 1), pan)).catch(() => { }).finally(() => { F.live.splice(F.live.indexOf(o), 1); g.disconnect(); if (!o.h) F.n.mute = (F.n.mute || 0) + 1; });
};
const h0 = P.hum; P.hum = function (L, cam) { const r = h0.call(this, L, cam), n = performance.now(); if (this.fv33 && n - (this.ft33 || 0) > 90) { this.ft33 = n; tick(this, cam); } return r; };
// 헬기 조종사(rhp): text/spec-lines.js가 자기 녹음에 없는 조종사 말을 끊으므로, 나중에 읽히는 여기서 먼저 찾는다
if (G.find33 && G.Voice) { const V = G.Voice.prototype, c0 = V.clip; V.clip = async function (k, t) { return k === 'rhp' && await G.find33(this, k, t) || c0.call(this, k, t); }; }
})(window);
