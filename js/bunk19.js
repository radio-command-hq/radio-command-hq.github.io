// 11.19 벙커 공격 명령과 마이크 알아듣기 (slit18.js 다음에 불러온다)
// "알파 벙커 공격해": 가진 것으로 판처, C4, 수류탄 차례로 벙커를 멈춘다. 벙커가 멈춘 뒤에만 처리했다고 보고한다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z);
// ---------- 잘못 들린 낱말 ----------
const UR = '알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오';
const f0 = G.fix17; G.fix17 = (raw, W) => {
  let t = String(raw || '').replace(/\s+/g, ' ').trim();
  t = t.replace(/^(?:돌아보|불러보|그러모|구라보|고라보|프라보|브라모|그라모)(?=\s|,|$)/, '브라보').replace(new RegExp(`^((?:${UR})[\\s,]+)(?:돌아보|그러모|구라보|고라보|프라보)(?=\\s)`), '$1브라보');
  t = t.replace(/(^|\s)자격(?=(?:을|를)?\s*(?:하|해|개시|시작|$))/g, '$1저격');
  t = t.replace(/(\S\s*)(?:경찰|정찰|경철|정철)\s*회$/, '$1정찰해').replace(/(\S\s+)(?:경찰|경철)\s*(?:해|하라|해라|해줘)$/, '$1정찰해');
  t = t.replace(/(건물|초소|집|창고|참호|담장|담|벽|공장)\s*(?:에|의)?\s*(?:원|언|엄|은|안)?\s*(?:패|폐|페)\s*(해|하라|해라|하고|하|$)/g, '$1 엄폐$2');
  return f0(t, W);
};
// ---------- 벙커 ----------
const BW = /벙커|토치카|총안/, HIT = /공격|파괴|부숴|부수|부셔|부서|처리|제거|때려|날려|없애|박살|격파|폭파|잡아|처치|제압|무력화|쳐\s*(?:라|버려)?$|쏴|사격/, NOT = /수류탄|판처|C4|씨포|폭약|드론|유탄|고폭|포격|연막|저격|박격|K9|킬로|빅터|골프|마이크|로미오|시에라|자주포|엄호|정찰|이동|옆|근처|앞|뒤|우회|제압\s*사격|지\s*(?:마|말)|\?|있나|있어|될까|어디|몇/i;
const has = (W, s) => { const l = W.ok(s); return l.some(m => m.pz > 0) ? 'pz' : s.c4 > 0 ? 'c4' : l.some(m => m.nade > 0) ? 'nd' : null; }, RK = { pz: 0, c4: 200, nd: 400 }, SAY = { pz: n => `표적 ${n}에 판처`, c4: n => `표적 ${n} C4 폭파`, nd: n => `표적 ${n}에 수류탄 투척` };
const p0 = G.parseOrder, plan = (W, s, n, w) => { const L = p0(`${s.name} ${SAY[w](n)}`, W, [s.id]), q = L?.[0]?.steps?.[0]; if (!q) return null; q.bk19 = w; q.bn19 = n; return L; };
G.parseOrder = (text, W, last) => {
  if (!W?.armor || !W.byId || W.learn || M.isC || /\?[1-6]/.test(text)) return p0(text, W, last); const t = G.fix17(G.nick(String(text)), W);
  const id = /표적\s*(\d+)/.exec(t), E = W.view.enemies.filter(e => e.ar?.bk && e.ar.known && e.ar.state === 'ok'), e1 = id && E.find(e => e.n === +id[1]); if (!E.length || !(BW.test(t) || e1) || id && !e1 || !HIT.test(t) || NOT.test(t)) return p0(text, W, last);
  const U = t.match(/알파|브라보|찰리|델타/g) || [], P3 = G.P3.map(i => W.byId[i]), all = /전\s*(?:부대|분대|원)|모두|다\s*같이/.test(t); let C = U.length ? P3.filter(s => s && U.includes(G.nick(s.name))) : all ? P3 : [].concat(last || W.last || []).map(i => W.byId[i]).filter(s => s && /^p\d/.test(s.id)); if (!C.length && !U.length) C = P3; C = C.filter(s => s && W.ok(s).length); if (!C.length) return p0(text, W, last);
  const dE = e => Math.min(...C.map(s => { const c = W.mid(s); return hyp(c.x - e.x, c.z - e.y); })), e = e1 || E.slice().sort((a, b) => dE(a) - dE(b))[0], R = C.map(s => [s, has(W, s)]).filter(q => q[1]).sort((a, b) => RK[a[1]] + near(W.mid(a[0]), e.ar) - RK[b[1]] - near(W.mid(b[0]), e.ar))[0];
  if (!R) return [{ ids: [C[0].id], steps: [], spread: null, report: false, bk19no: 1, need: { why: '벙커를 부술 판처, C4, 수류탄이 없습니다. 장비를 가진 분대에 맡기거나 보급을 받아야 합니다' } }];
  return plan(W, R[0], e.n, R[1]) || p0(text, W, last);
};
const sy0 = S.say; S.say = function (s, parts, ...a) {
  if (parts[0] === 'took' && !s.side && this.armor.some(b => b.bk && b.known && b.state === 'ok' && near(b, this.mid(s)) < 40)) return; // 벙커가 아직 쏘고 있으면 확보했다고 하지 않는다
  return sy0.call(this, s, parts, ...a);
};
const as0 = S.assign; S.assign = function (s, st, app, ...a) {
  const q = st.find(q => q.bk19); if (!app && !this.bk19k && st.some(q => !G.SOFT.has(q.act))) s.bko = null; const r = as0.call(this, s, st, app, ...a);
  if (q && !s.side) { const e = this.view.enemies.find(e => e.n === q.bn19); if (e?.ar) s.bko = { a: e.ar, e, w: q.bk19, n: (this.bk19k || 0) + 1, t: this.t }; } return r;
};
// 쏜 뒤에도 벙커가 살아 있으면 남은 장비로 다시 친다
const watch = (sim, s, b) => {
  const t = sim.t, l = sim.ok(s); if (!l.length) return; if (b.a.state !== 'ok') { s.bko = null; if (b.w !== 'nd') { sim.say(s, ['x8ok'], 2); sim.rec(s, '완료', '벙커 처리함. 안의 기관총이 멈춤'); } return; }
  if (s.step || s.steps.length || sim.rockets.some(r => r.by?.s === s) || sim.nades.some(n => n.by?.s === s) || l.some(m => m.task?.k === 'pz')) { b.t = t; return; } if (t - b.t < 3) return;
  const w = (b.w === 'c4' ? s.c4 > 0 : l.some(m => (b.w === 'nd' ? m.nade : m.pz) > 0)) ? b.w : has(sim, s) /* 29a: 시킨 무기가 남았으면 그것으로 다시 친다 */; if (!w || b.n > 5) { s.bko = null; sim.say(s, [w ? 'x8far' : 'bk19no'], 2); sim.rec(s, '보고', w ? '벙커를 멈추지 못함' : '벙커를 부술 장비가 남지 않음'); return; }
  const L = plan(sim, s, b.e.n, w); if (!L) { s.bko = null; return; } sim.say(s, ['bk19re'], 2); sim.rec(s, '자체 판단', `벙커가 아직 쏘고 있어 ${{ pz: '판처파우스트로', c4: 'C4로', nd: '수류탄으로' }[w]} 다시 공격`); sim.bk19k = b.n; try { sim.give(s, L[0].steps); } finally { sim.bk19k = 0; }
};
const br0 = S.brain; S.brain = function (s) { if (s.bko && !this.over) watch(this, s, s.bko); return br0.call(this, s); };
const wn0 = S.fail; S.fail = function (s, text, g) { if (g?.bk19no && s) return this.say(s, ['bk19no'], 1); return wn0.call(this, s, text, g); };
})(window);
