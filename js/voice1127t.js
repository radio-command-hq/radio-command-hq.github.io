// 11.27의 훈련 대사 녹음: voice/index1127t.json과 tr27-*.webm에서 먼저 찾는다. 쉼을 넣어 녹음했으므로 space()를 거치지 않는다
(function (G) {
if (!G.Voice) return; const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X27t ??= fetch('voice/index1127t.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const X = (await this.X27t)[k]?.[t]; if (!X) return c0.call(this, k, t); const id = '~t' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P27t ||= {})[k] ??= fetch(`voice/tr27-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = await this.c.decodeAudioData(b.slice(X[0], X[0] + X[1])).catch(() => null); this.B.set(id, a); return a;
};
})(window);
