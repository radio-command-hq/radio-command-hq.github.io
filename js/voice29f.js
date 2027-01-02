// 11.29 북한군 여성 병사(m.side이면서 m.fem29f)의 목소리. voice/index29f.json의 sef, sef1에서만 찾는다.
// 녹음이 없는 말은 소리를 내지 않는다(말풍선만). 다른 병사는 이 녹음을 쓰지 않는다. voice29e.js, voice29g.js 다음에 넣는다
(function (G) {
if (!G.Voice) return; let X = null; const idx = () => X ??= fetch('voice/index29f.json').then(r => r.ok ? r.json() : {}).catch(() => ({})), V = G.Voice.prototype;
async function get(o, k, t) { const q = (await idx())[k]?.[t]; if (!q) return null; const id = '♀' + k + t; if (o.B.has(id)) return o.B.get(id); const r = await fetch(`voice/f29-${k}.webm`, { headers: { Range: `bytes=${q[0]}-${q[0] + q[1] - 1}` } }).catch(() => null); if (!r?.ok) return null; const b = await r.arrayBuffer(), a = await o.c.decodeAudioData(r.status === 206 ? b : b.slice(q[0], q[0] + q[1])).catch(() => null); if (!a) return null; if (o.B.size > 400) o.B.delete(o.B.keys().next().value); o.B.set(id, a); return a; }
const s0 = V.shout; V.shout = async function (t, m, vol, pan) {
  if (!m?.side || !m.fem29f) return s0.call(this, t, m, vol, pan); if (this.sh > 2 || vol < .06 || !this.on) return; this.sh++;
  try { const I = await idx(), k = (m.ff29f || 0) % 2 && I.sef1 ? 'sef1' : 'sef', b = await get(this, k, t); if (!b || !this.on) return; (G.LOG29f ||= []).length < 500 && G.LOG29f.push([k, t]); const c = this.c, s = c.createBufferSource(), g = c.createGain(), p = c.createStereoPanner(), f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500 + 9000 * vol; g.gain.value = vol * 1.6; p.pan.value = pan; s.buffer = b; s.connect(f); f.connect(g); g.connect(p); p.connect(this.out); s.start(); await new Promise(r => setTimeout(r, b.duration * 1000)); } finally { this.sh--; }
};
})(window);
