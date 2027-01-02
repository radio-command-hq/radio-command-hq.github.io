// 12.0 한국군의 대화, 혼잣말, 외침 녹음: voice/index33.json과 t33-<목소리>.webm에서 먼저 찾고 그 한 줄만 받는다
// n0~6: 이름 부르는 말("민준아", "김 상병님"). 이름으로 시작하는 말은 부르는 말과 나머지를 이어서 들려준다. 다른 voice 파일 다음, sound.js 앞에 읽는다
(function (G) {
if (!G.Voice) return; let X = null; const V = G.Voice.prototype, idx = () => X ??= fetch('voice/index33.json').then(r => r.ok ? r.json() : {}).catch(() => ({})), SP = /^([가-힣]{2,4}|[가-힣] [가-힣]{2}님), (.+)$/, GAP = .13;
const one = async (o, k, t) => { const q = (await idx())[k]?.[t]; if (!q) return null; const id = '∥' + k + t; if (o.B.has(id)) return o.B.get(id); const r = await fetch(`voice/t33-${k}.webm`, { headers: { Range: `bytes=${q[0]}-${q[0] + q[1] - 1}` } }).catch(() => null); if (!r?.ok) return null; const b = await r.arrayBuffer(), a = await o.c.decodeAudioData(r.status === 206 ? b : b.slice(q[0], q[0] + q[1])).catch(() => null); if (!a) return null; if (o.B.size > 400) o.B.delete(o.B.keys().next().value); o.B.set(id, a); return a; };
const join = (c, a, b) => { const g = Math.round(GAP * a.sampleRate), o = c.createBuffer(1, a.length + g + b.length, a.sampleRate), d = o.getChannelData(0); d.set(a.getChannelData(0)); d.set(b.getChannelData(0), a.length + g); return o; };
const find = async (o, k, t) => { const I = await idx(); if (I[k]?.[t]) return one(o, k, t); const m = /^s\d$/.test(k) && t.match(SP); if (!m || !I['n' + k[1]]?.[m[1]] || !I[k]?.[m[2]]) return null; const [a, b] = await Promise.all([one(o, 'n' + k[1], m[1]), one(o, k, m[2])]); return a && b ? join(o.c, a, b) : null; };
G.find33 = find; const c0 = V.clip; V.clip = async function (k, t) { return await find(this, k, t) || c0.call(this, k, t); };
// 녹음이 생긴 말은 소리를 막지 않는다(MUTE29e는 대화가 시작될 때마다 다시 더해진다)
const s0 = V.shout; V.shout = async function (t, m, ...a) { if (!m?.side && G.MUTE29e?.has(t)) { const I = await idx(), k = 's' + (m?.vo ?? 0), q = t.match(SP); if (I[k]?.[t] || q && I['n' + k[1]]?.[q[1]] && I[k]?.[q[2]]) G.MUTE29e.delete(t); } return s0.call(this, t, m, ...a); };
})(window);
