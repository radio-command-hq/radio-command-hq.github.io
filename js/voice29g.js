// 11.29 한국군 병사 목소리를 새로 녹음한 것(s0~6 외침, r0~6 무전). voice/index29g.json과 g29-<목소리>.webm에서 먼저 찾고 그 한 줄만 받는다.
// 없는 줄은 앞 녹음을 쓴다. 쉼을 넣어 녹음했으므로 space()를 거치지 않는다. voice29e.js 다음에 넣는다
(function (G) {
if (!G.Voice) return; let X = null; const idx = () => X ??= fetch('voice/index29g.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  const q = (await idx())[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '≈' + k + t; if (this.B.has(id)) return this.B.get(id);
  const r = await fetch(`voice/g29-${k}.webm`, { headers: { Range: `bytes=${q[0]}-${q[0] + q[1] - 1}` } }).catch(() => null), b = r?.ok ? await r.arrayBuffer() : null, a = b && await this.c.decodeAudioData(r.status === 206 ? b : b.slice(q[0], q[0] + q[1])).catch(() => null); if (!a) return c0.call(this, k, t);
  if (this.B.size > 400) this.B.delete(this.B.keys().next().value); this.B.set(id, a); return a;
};
// 북한군 남성(se0~6)의 옛 목록에 빠졌던 말도 북한 억양 녹음이 있으면 그것을 쓴다
const s0 = G.Voice.prototype.shout; G.Voice.prototype.shout = async function (t, m, ...a) { if (m?.side && !m.fem29f && !G.M?.isC && (await idx())['se' + (m.vo ?? 0)]?.[t]) return s0.call(this, t, { vo: 'e' + (m.vo ?? 0) }, ...a); return s0.call(this, t, m, ...a); };
})(window);
