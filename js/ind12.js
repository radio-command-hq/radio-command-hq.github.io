// 12.0 독립중대: 부임 장면에서 대대장이 하는 새 대사의 녹음. 쉼을 넣어 녹음했으므로 space()를 거치지 않는다
(function (G) {
if (!G.Voice) return; const T = '지금부터 3중대는 독립중대로 운용한다. 필요한 화력은 자네가 직접 요청하게.', c0 = G.Voice.prototype.clip; let P = null;
G.Voice.prototype.clip = async function (k, t) { if (k !== 'rhq' || t !== T) return c0.call(this, k, t); const id = 'ind12' + t; if (this.B.has(id)) return this.B.get(id); const b = await (P ??= fetch('voice/ind12-rhq.webm').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { console.warn('voice ind12', e.message); return null; })); if (!b) return null; const a = await this.c.decodeAudioData(b.slice(0)).catch(() => null); if (a) this.B.set(id, a); return a; };
})(window);
