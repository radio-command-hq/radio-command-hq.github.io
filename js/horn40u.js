// 12.1 보급 트럭 개선 단추: 낮은 트럭 경적(sfx/horn40u.wav)을 짧게 한 번 낸다. 연달아 누르면 앞 소리를 줄이고 새로 낸다. sound.js 다음에 불러온다
(function (G) {
const P = G.Sound.prototype, u0 = P.upW; let B = null, L = null; fetch('sfx/horn40u.wav').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).then(b => new OfflineAudioContext(1, 1, 44100).decodeAudioData(b)).then(b => { B = b; }).catch(e => console.warn('경적', e.message));
P.upW = function (k) { if (k !== 'truck' || !B || !this.c) return u0.call(this, k); const c = this.c, s = c.createBufferSource(), g = c.createGain(); s.buffer = B; const t = c.currentTime; if (L && L.c === c) { L.g.gain.setTargetAtTime(0, t, .012); try { L.s.stop(t + .08); } catch { } } L = { c, s, g }; g.gain.value = .2; s.connect(g); g.connect(this.out); s.start(); return true; };
})(window);
