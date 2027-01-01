// 11.28의 새 대사 녹음: voice/index1128.json과 t28-*.webm에서 먼저 찾는다. 쉼을 넣어 녹음했으므로 space()를 거치지 않는다
(function (G) {
if (!G.Voice) return; const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X28 ??= fetch('voice/index1128.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const X = (await this.X28)[k]?.[t]; if (!X) return c0.call(this, k, t); const id = '~' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P28 ||= {})[k] ??= fetch(`voice/t28-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = await this.c.decodeAudioData(b.slice(X[0], X[0] + X[1])).catch(() => null); this.B.set(id, a); return a;
};
})(window);
