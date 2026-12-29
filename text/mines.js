// 조명지뢰, 대전차지뢰, 의무 배낭의 무전 대사. spec-lines.js 뒤에 불러온다. 녹음할 문장도 이 표에서 뽑는다
(function (G) {
const F = {
  flset: ['조명지뢰 설치했습니다.', '조명지뢰 설치 완료했습니다.', '조명지뢰 설치했습니다!'],
  atset: ['대전차지뢰 묻었습니다.', '대전차지뢰 매설 완료했습니다.', '대전차지뢰 묻었습니다!'],
  flup: ['조명지뢰 터졌습니다. 적이 보입니다.', '조명지뢰가 터졌습니다. 전방에 적이 있습니다!', '조명지뢰 터졌습니다! 적입니다!'],
  attrk: ['적 전차가 지뢰를 밟았습니다. 움직이지 못합니다.', '적 전차 궤도가 끊어졌습니다. 포는 아직 쏠 수 있습니다!', '적 전차가 지뢰를 밟았습니다! 멈췄습니다!'],
};
const l0 = G.line, h0 = G.hasLine, a0 = G.allLines; G.hasLine = k => !!F[k] || h0(k);
G.line = (key, k, a) => F[key] ? F[key][k > .8 ? 0 : k > .4 ? 1 : 2] : l0(key, k, a);
G.mineLines = () => Object.values(F).flat(); G.allLines = () => [...new Set([...a0(), ...G.mineLines()])];
// 녹음은 따로 둔 묶음에서 찾는다: voice/index12m.json, voice/g-r0~6.webm
if (G.Voice) { const c0 = G.Voice.prototype.clip; let ix, P = {}; G.Voice.prototype.clip = async function (k, t) {
  if (!/^r\d$/.test(k) || !G.mineLines().includes(t)) return c0.call(this, k, t); const id = 'mn' + k + t; if (this.B.has(id)) return this.B.get(id);
  const q = (await (ix ??= fetch('voice/index12m.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))))[k]?.[t]; if (!q) return c0.call(this, k, t);
  const b = await (P[k] ??= fetch(`voice/g-${k}.webm`).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t); this.B.set(id, a); return a;
}; }
})(typeof window === 'undefined' ? globalThis : window);