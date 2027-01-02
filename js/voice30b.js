// 11.30 정예 부대 대사의 녹음: voice/index30b.json과 voice/v30b-<목소리>.webm에서 먼저 찾고 그 한 줄만 받는다. 파일이 없으면 글로만 나온다
(function (G) {
if (!G.Voice) return; let X = null; const idx = () => X ??= fetch('voice/index30b.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  const L = G.lines30b?.(), mine = L && (L.r.includes(t) || L.s.includes(t) || L.rser.includes(t) || L.e.includes(t)); if (!mine || !/^(?:r|s|se)\d$|^rser$/.test(k)) return c0.call(this, k, t); const q = (await idx())[k]?.[t]; if (!q) return null; const id = '30b' + k + t; if (this.B.has(id)) return this.B.get(id);
  const r = await fetch(`voice/v30b-${k}.webm`, { headers: { Range: `bytes=${q[0]}-${q[0] + q[1] - 1}` } }).catch(() => null); if (!r?.ok) return null; const b = await r.arrayBuffer(), a = await this.c.decodeAudioData(r.status === 206 ? b : b.slice(q[0], q[0] + q[1])).catch(() => null); if (!a) return null; if (this.B.size > 400) this.B.delete(this.B.keys().next().value); this.B.set(id, a); return a;
};
// 말풍선: 녹음이 들어온 말은 소리 없이 넘기는 목록에서 뺀다
idx().then(I => { const f = () => { if (G.MUTE29e) for (const k in I) if (/^se?\d/.test(k)) for (const t in I[k]) G.MUTE29e.delete(t); }; f(); G.unmute30b = f; });
// 여성 병사(m.fem29f)는 voice29f.js가 제 목소리로 말한다. 정예 북한군의 말은 북한 억양 녹음(se0~se6)에서 찾는다
const s0 = G.Voice.prototype.shout; G.Voice.prototype.shout = async function (t, m, ...a) { const v = m?.vo ?? 0; if (m?.side && !m.fem29f && G.lines30b?.().e.includes(t)) { if (!(await idx())['se' + v]?.[t]) return; G.unmute30b?.(); return s0.call(this, t, { vo: 'e' + v }, ...a); } return s0.call(this, t, m, ...a); };
})(window);
