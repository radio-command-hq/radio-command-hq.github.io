// 새 부대와 상황의 무전 대사. lines.js 뒤에 불러와 같은 표처럼 쓴다. 글과 녹음은 글자까지 같다
(function (G) {
const F = {
  sfland: ['착지했습니다. 전원 이상 없습니다.', '강하 끝났습니다. 바로 움직일 수 있습니다.'], sfland2: ['강하 끝났습니다. 바로 이동하겠습니다.'], sfcrash: ['헬기가 떨어졌습니다! 살아 있는 인원부터 추스르겠습니다!'],
  ktin: ['전차 두 대 도착했습니다. 보병이 같이 붙어 주면 좋겠습니다.'], ktfire: ['사격 위치 잡았습니다. 보이는 대로 쏘겠습니다.'], kthit: ['한 발 맞았습니다! 아직 움직일 수 있습니다!'], ktlost: ['한 대 잃었습니다! 보병 지원이 필요합니다!'],
  dgon: ['적 드론 방해 중!', '드론에 방해 전파 쏩니다!'], dgok: ['드론 떨어뜨렸습니다.', '드론 한 대 잡았습니다.'], medevac: ['부상자 데리러 가겠습니다.'], mvgo: ['부상자 태웠습니다. 뒤로 빼겠습니다.'], mvok: ['부상자 의무대에 넘겼습니다.'], flash: ['섬광탄 넣고 들어가겠습니다.'], hsmoke: ['연막탄 치겠습니다.'], seek9: ['찾아보겠습니다.'],
  raidmt: ['포진 뒤로 적이 들어왔습니다! 도와주십시오!'], raid: ['뒤쪽에 적입니다! 포진과 트럭을 노리는 것 같습니다!'], raidend: ['뒤로 들어온 적은 모두 정리했습니다.'],
  snp1: ['저격입니다! 어디서 쏘는지 안 보입니다!'], snp2: ['또 당했습니다! 연막을 치거나 시에라를 붙여 주십시오!'], snp3: ['저격이 계속됩니다. 고개를 못 들겠습니다.'], snpsee: ['저격수 자리 찾았습니다. 쏘라고 하시면 쏘겠습니다.'], snpend: ['저격수 잡았습니다. 이제 움직여도 됩니다.'],
  jam1: ['무전이 자꾸 끊깁니다. 근처에서 전파를 방해하는 것 같습니다.'], jamno: ['지직거려서 못 들었습니다. 다시 말씀해 주십시오.', '끊겼습니다. 한 번만 더 불러 주십시오.'], jamx: ['지금 적이, 아, 또 끊깁니다. 잠시 뒤에 다시 보고하겠습니다.', '들리십니까? 잡음이 심해서 보고가 안 됩니다.'], jamsee: ['안테나 세운 장비가 보입니다. 저게 방해 장비 같습니다.'], jamoff: ['방해 장비 부쉈습니다. 이제 무전 잘 들립니다.'],
  sw1: ['드론이 또 옵니다! 한 대가 아닙니다!'], swend: ['드론 조종수 잡았습니다. 더는 안 뜰 겁니다.'], elite: ['방탄복에 야간 장비까지 갖춘 놈들입니다. 저희만으로는 어렵습니다.'], elend: ['그 정예 놈들 다 잡았습니다.'],
  tun1: ['뒤에서 적이 나왔습니다! 분명히 정리한 곳입니다!'], tun2: ['또 나옵니다. 어디 나오는 구멍이 있는 것 같습니다.'], tunsee: ['땅굴 출구를 찾았습니다. C4로 막으면 됩니다.'], tunok: ['출구 무너뜨렸습니다. 이제 여기로는 못 나옵니다.'],
  fk1: ['우리 군복 입은 인원이 다가옵니다. 누군지 모르겠습니다.'], fk2: ['이상합니다. 총 쥔 모양새가 우리 쪽 같지 않습니다.'], fkgo: ['신원 확인하겠습니다.'], fkok: ['이웃 중대 정찰조가 맞습니다. 뒤로 보내겠습니다.'], fkno: ['암구호를 못 댑니다! 적입니다!'], fkhit: ['우리 옷을 입고 쏩니다! 저놈들 적입니다!'], fkend: ['우리 옷 입은 적은 다 처리했습니다.'],
  notme: ['방금 그건 저희가 아닙니다. 저희는 보고한 적 없습니다.'], wasme: ['마지막 보고는 저희가 한 게 맞습니다.']
}, D8 = ['북', '북동', '동', '남동', '남', '남서', '서', '북서'], X = { swfrom: [d => `드론이 ${d}쪽에서 뜹니다. 조종수가 거기 있는 것 같습니다.`, D8] };
const has0 = G.hasLine, line0 = G.line, all0 = G.allLines, hq0 = G.hqLines, last = {};
G.hasLine = k => !!(F[k] || X[k]) || has0(k);
G.line = (key, k, a) => { if (X[key]) return X[key][0](a); const L = F[key]; if (!L) return line0(key, k, a); const i = last[key] = ((last[key] ?? (Math.random() * L.length | 0)) + 1) % L.length; return L[i]; };
// 녹음 목록: 새 무전 이름은 부르는 말과 이름이 들어가는 기존 대사에도 쓰인다
G.specLines = () => [...new Set([...Object.values(F).flat(), ...X.swfrom[1].map(X.swfrom[0]), ...['줄루', '오스카'].flatMap(n => ['name', 'call', 'folout', 'pcov', 'drfor'].flatMap(k => { try { return has0(k) ? [.2, .5, .9].map(s => line0(k, s, n)) : []; } catch { return []; } })), ...['줄루', '오스카'].flatMap(n => { try { return [line0('conf', .9, n)]; } catch { return []; } })])].filter(t => typeof t === 'string' && !/undefined/.test(t));
G.specHQ = () => Object.entries(G.TX.xs.hq).filter(([k]) => !G.TX.xs.pilotK.includes(k)).map(e => e[1]); G.specPilot = () => G.TX.xs.pilotK.map(k => G.TX.xs.hq[k]); G.specFake = () => G.TX.xs.liar.flatMap(q => Object.values(q.t));
G.specShouts = ['섬광탄! 눈 감아!', '연막 친다!', '정지! 손 들어! 암구호!', '저기 대전차조다! 쏴!'];
G.allLines = () => [...new Set([...all0(), ...G.specLines()])]; G.hqLines = () => [...new Set([...hq0(), ...G.specHQ()])];
// 새 녹음은 voice/index9.json과 voice/x-*.webm에 따로 있다. 거기 있으면 그것을, 없으면 원래 녹음을 튼다
const cut9 = async function (k, t) { const P = this.P9 ??= {}; this.X9 ??= fetch('voice/index9.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const q = (await this.X9)[k]?.[t]; if (!q) return null; const b = await (P[k] ??= fetch(`voice/x-${k}.webm`).then(r => r.arrayBuffer())); return this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t, k.length > 2); };
G.specVoice = () => { const V = G.Voice?.prototype; if (!V || V.sp9) return; V.sp9 = 1; const c0 = V.clip; V.clip = async function (k, t) { const id = k + t; if (this.B.has(id)) return this.B.get(id); const b = await cut9.call(this, k, t); if (b) { this.B.set(id, b); return b; } return /^r(?:hp|fk)$/.test(k) ? null : c0.call(this, k, t); }; };
G.specVoice();
})(window);