// 12.0 전투 쪽: 일지에 적을 일을 모으고, 전우가 가까이 있으면 담력을 조금 올린다. js/main.js 바로 앞에 불러온다
// 병사에 붙이는 값: m.e120a(겪은 일), m.b2x(전우), m.n120a(담력을 올린 상태), m.h120a(옮겨 준 사람), m.k120a(무기별 제압 수)
(function (G) {
const S = G.Sim.prototype, M = G.M, Co = G.Co, B = G.B120a; if (!Co || !B || M.isC) return; const hyp = Math.hypot, UP = .02, R = 12, pick = L => L[Math.random() * L.length | 0];
const ev = (m, ...a) => { if (m?.co) (m.e120a ||= []).push(a); }, nm = (sim, n) => sim.men.find(m => m.co && m.name === n);
const note0 = S.note; S.note = function (m, t) {
  if (m?.co) { let q; if ((q = /^(.+)의 목숨을 구했다$/.exec(t))) { const v = nm(this, q[1]); if (v) { ev(m, 'save', v, v.h120a === m ? 1 : 0); ev(v, 'saved', m); } } else if ((q = /^(.+?)[이가] 안전한 곳으로 옮겨 주었다$/.exec(t))) m.h120a = nm(this, q[1]); else if ((q = /^(.+?)[이가] 탄창을 나눠 주었다$/.exec(t))) { const v = nm(this, q[1]); if (v) ev(m, 'ammo', v); } else if (/^적 수류탄을 되던졌다/.test(t)) ev(m, 'toss'); else if (/^패닉에 빠졌다/.test(t)) ev(m, 'panic'); else if (/^분대 지휘를 인수했다/.test(t) && m.s.men.some(o => o.lead && o !== m && o.state !== 'ok')) ev(m, 'lead'); else if (/^중상을 입고 쓰러졌다/.test(t)) cry(this, m); }
  return note0.call(this, m, t);
};
// 전우가 쓰러지면 이름을 부른다. 말풍선만 나온다
const cry = (sim, v) => { const m = v.b2x; if (!m) return; sim.later(.7, () => { if (sim.over || m.state !== 'ok' || v.state === 'ok' || hyp(m.x - v.x, m.z - v.z) > 40) return; const j = m.co.r >= v.co.r, t = Co.put120a(pick(B.cry[j ? 'j' : 's']), { J: Co.vJ120a(v.co), S: v.lead ? '분대장님' : Co.vS120a(v.co), n: v.name }); G.MUTE29e?.add(t); m.say = t; m.sayT = sim.t; sim.fx.push({ k: 'shout', m, text: t, p: 3 }); }); };
// 무엇으로 쓰러뜨렸는지 따로 센다(총으로 센 것과 섞이지 않게)
const credit0 = S.credit; S.credit = function (by, e, bay) { if (by?.co && e.side && !by.side) { const k = bay ? 'me' : this.bw === '수류탄' ? 'gr' : this.bw === '박격포탄' ? 'mt' : !this.bw && by.w?.g === 'sr' ? 'sn' : ''; if (k) { const q = by.k120a ||= {}; q[k] = (q[k] || 0) + 1; } } return credit0.call(this, by, e, bay); };
const step0 = S.step; S.step = function (...a) {
  const r = step0.apply(this, a); if (this.t < (this.b120T || 0)) return r; this.b120T = this.t + .5;
  const L = this.b120L ||= (() => { const I = new Map(this.men.filter(m => m.co).map(m => [m.co.id, m])), P = []; for (const m of I.values()) { const o = I.get(m.co.b120a?.bd); if (o) { m.b2x = o; if (m.co.id < o.co.id) P.push([m, o]); } } return P; })();
  for (const [x, y] of L) { const on = x.state === 'ok' && y.state === 'ok' && hyp(x.x - y.x, x.z - y.z) < R; for (const m of [x, y]) if (on !== !!m.n120a) { m.n120a = on; m.nerve = Math.max(0, Math.min(1, m.nerve + (on ? UP : -UP))); } }
  return r;
};
})(window);
