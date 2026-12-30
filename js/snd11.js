// 11.11 폭발 소리: 실제 녹음(sfx/x*.wav, 모두 CC0)을 무기와 거리에 맞춰 겹친다. fx11.js 뒤, spec-view.js 앞에 읽는다
(function (G) {
const P = G.Sound.prototype, SET = { xg: 3, xm: 3, xp: 2, xk: 2, xf: 1, xd: 2 }, a0 = P.air, e0 = P.event, clamp = (v, a, b) => Math.min(b, Math.max(a, v));
P.load11 = function () { if (this.x11 || !this.c) return; this.x11 = 1; for (const k in SET) for (let i = 0; i < SET[k]; i++) (G.cool15?.() || Promise.resolve()).then(() => fetch(`sfx/${k}${i}.wav`)).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => this.c.decodeAudioData(b)).then(b => { (this.S[k] ||= []).push(b); }).catch(e => console.warn('sfx', k, e.message)); };
P.air = function (v) { this.load11(); return a0.call(this, v); };
P.event = function (e, cam, right) {
  if (e.k !== 'boom' || !this.c || !this.S?.xg?.length || !this.S.xk?.length) return e0.call(this, e, cam, right);
  const w = e.w || '', dx = e.x - cam.position.x, dz = e.z - cam.position.z, d = Math.hypot(dx, dz, cam.position.y), pan = clamp((dx * right.x + dz * right.z) / d * 1.1, -1, 1), v = Math.min(1, 34 / (d + 8)), far = clamp((d - 90) / 160, 0, 1), now = this.c.currentTime;
  // 같은 때 여러 발이 터지면 소리를 조금씩 줄여 깨지지 않게 한다
  const L = this.bm9 = (this.bm9 || []).filter(t => now - t < .35); L.push(now); const c = 1 / Math.sqrt(1 + (L.length - 1) * .55), go = (k, vol, rate) => this.play(k, vol * c, pan, rate, d) , back = (k, vol, rate, ms) => setTimeout(() => this.c && this.play(k, vol * c, -pan * .6, rate, d + 200), ms);
  if (e.s > 3) { this.duck(.16, 1.9); const V = Math.min(1.7, v * 4.4 + .5); go('xk', V, 1); go('xp', V * .5 * (1 - far), .62); this.tone(Math.min(1, V * .9) * c, 54, 17, 2, pan); back('xd', V * .5, .8, 480); return; }
  if (/C4|탄약|유류/.test(w) || e.s >= 2.7) { this.duck(.26, 1.2); const V = Math.min(2, v * 4.6 + .3); go('xp', V, .78); go('xk', V * .7, 1.3); go('xm', V * .5, .85); this.tone(Math.min(1, V * .8) * c, 70, 23, 1.2, pan); if (/탄약|유류/.test(w)) go('xf', V * .6, 1); back('xd', V * .35, 1, 420); return; }
  if (/판처|미사일|로켓|전차포|K2/.test(w) || e.s > 1.05 && e.s < 1.7) { this.duck(.36, .8); const V = Math.min(1.5, v * 3.1 + .06); go('xp', V, 1.12); this.burst(V * .3 * c, 6200, 900, .09, pan); back('xd', V * .22, 1.2, 330); return; }
  if (e.s > 1.7) { this.duck(.36, .8); const V = Math.min(1.5, v * 3 + .07); go('xm', V, 1); this.tone(Math.min(.8, V * .55) * c, 82, 30, .6, pan); back('xd', V * .28, 1.1, 360); return; }
  if (/유탄/.test(w)) { go('xg', Math.min(1.1, v * 1.8), 1.38); return; }
  this.duck(.5, .5); go('xg', Math.min(1.4, v * 2.5 + .02), .98); if (far > .3) back('xd', v * .5, 1.35, 260);
};
})(window);