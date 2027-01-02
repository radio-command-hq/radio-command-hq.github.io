// 12.2의 새 대사 녹음: voice/index122.json과 v122-<목소리>.webm에서 먼저 찾고 그 한 줄만 받는다. voice121.js 다음에 읽는다
(function (G) {
if (!G.Voice) return; let X = null; const V = G.Voice.prototype, idx = () => X ??= fetch('voice/index122.json').then(r => r.ok ? r.json() : {}).catch(() => ({})), c0 = V.clip;
V.clip = async function (k, t) {
  const q = (await idx())[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '122' + k + t; if (this.B.has(id)) return this.B.get(id);
  const r = await fetch(`voice/v122-${k}.webm`, { headers: { Range: `bytes=${q[0]}-${q[0] + q[1] - 1}` } }).catch(() => null), b = r?.ok ? await r.arrayBuffer() : null, a = b && await this.c.decodeAudioData(r.status === 206 ? b : b.slice(q[0], q[0] + q[1])).catch(() => null); if (!a) return c0.call(this, k, t);
  if (this.B.size > 400) this.B.delete(this.B.keys().next().value); this.B.set(id, a); return a;
};
})(window);
