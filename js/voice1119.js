// 11.19의 새 대사 녹음: voice/index1119.json과 e19-*.webm에서 먼저 찾는다 (도구\녹음.py가 만든다)
(function (G) {
if (!G.Voice) return; const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X19 ??= fetch('voice/index1119.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const X = (await this.X19)[k]?.[t]; if (!X) return c0.call(this, k, t); const id = '~' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P19 ||= {})[k] ??= fetch(`voice/e19-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const d = await this.c.decodeAudioData(b.slice(X[0], X[0] + X[1])).catch(() => null), a = X[2] ? d : this.space(d, t, k.length > 2); this.B.set(id, a); return a;
};
})(window);
