// 11.29 다시 녹음한 줄(빠진 글자가 있던 이름, 새 외침): voice/index29e.json과 e29-<목소리>.webm에서 먼저 찾고 그 한 줄만 받는다
(function (G) {
if (!G.Voice) return; let X = null; const idx = () => X ??= fetch('voice/index29e.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const get = async (k, t) => { const q = (await idx())[k]?.[t]; if (!q) return null; const r = await fetch(`voice/e29-${k}.webm`, { headers: { Range: `bytes=${q[0]}-${q[0] + q[1] - 1}` } }).catch(() => null); if (!r?.ok) return null; const b = await r.arrayBuffer(); return r.status === 206 ? b : b.slice(q[0], q[0] + q[1]); };
const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) { const id = '≡' + k + t; if (this.B.has(id)) return this.B.get(id); const b = await get(k, t), a = b && await this.c.decodeAudioData(b).catch(() => null); if (!a) return c0.call(this, k, t); if (this.B.size > 400) this.B.delete(this.B.keys().next().value); this.B.set(id, a); return a; };
// 북한군은 북한 억양으로 녹음한 것(se0~se6)을 쓴다. 같은 글이라도 우리 병사의 목소리와 섞이지 않는다. 녹음이 없는 말은 말풍선으로만 나온다
const s0 = G.Voice.prototype.shout; G.Voice.prototype.shout = async function (t, m, ...a) { const I = await idx(), v = m?.vo ?? 0; if (m?.side && !G.M?.isC && I['se' + v]?.[t]) return s0.call(this, t, { vo: 'e' + v }, ...a); if (G.MUTE29e?.has(t) && !I['s' + v]?.[t]) return; return s0.call(this, t, m, ...a); };
// 이야기 장면의 인원 보고(story3.js)는 Story.clip으로 이름을 찾는다
const hook = () => { const Y = G.Story; if (!Y?.clip || Y.e29) return !!Y; Y.e29 = 1; const s0 = Y.clip; Y.clip = async (k, t) => { const c = G.snd?.vo?.c, b = c && /^n\d$/.test(k) && await get(k, t), a = b && await c.decodeAudioData(b).catch(() => null); return a || s0(k, t); }; return true; };
if (!hook()) addEventListener('DOMContentLoaded', hook);
})(window);
