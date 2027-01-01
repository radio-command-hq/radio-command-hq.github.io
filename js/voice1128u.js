// 11.28 훈련과 처음 쓸 때의 안내 녹음: voice/index1128u.json과 u28-rser.webm에서 먼저 찾는다
(function (G) {
if (!G.Voice) return; const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X28u ??= fetch('voice/index1128u.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const X = (await this.X28u)[k]?.[t]; if (!X) return c0.call(this, k, t); const id = '~u' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P28u ||= {})[k] ??= fetch(`voice/u28-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = await this.c.decodeAudioData(b.slice(X[0], X[0] + X[1])).catch(() => null); this.B.set(id, a); return a;
};
})(window);
