// 11.28의 새 대사 녹음. 대사는 n28-*.webm을 한 번에 받고, 전사자 이름은 k28-*.webm에서 그 한 줄만 받는다. 쉼을 넣어 녹음했으므로 space()를 거치지 않는다
(function (G) {
if (!G.Voice) return; const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X28n ??= fetch('voice/index1128n.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const I = await this.X28n, N = /^r[0-6]$/.test(k) && / ?사망하였습니다\.$/.test(t) ? I['n' + k[1]]?.[t] : 0, X = N || I[k]?.[t]; if (!X) return c0.call(this, k, t); const id = '≈' + k + t; if (this.B.has(id)) return this.B.get(id);
  let b = null; if (N) { const r = await fetch(`voice/k28-${k}.webm`, { headers: { Range: `bytes=${X[0]}-${X[0] + X[1] - 1}` } }).catch(() => null); if (!r?.ok) return null; b = await r.arrayBuffer(); if (r.status !== 206) b = b.slice(X[0], X[0] + X[1]); } else { b = await ((this.P28n ||= {})[k] ??= fetch(`voice/n28-${k}.webm`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)); if (!b) return null; b = b.slice(X[0], X[0] + X[1]); }
  const a = await this.c.decodeAudioData(b).catch(() => null); this.B.set(id, a); return a;
};
})(window);
