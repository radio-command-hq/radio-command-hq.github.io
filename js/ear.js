// 실제 작전에서 잘못 알아들은 말을 고친다: "~하지 말고 ~해", 잘못 들린 낱말, 지원부대의 "~의 적 공격"
// 다른 명령 읽기가 모두 준비된 뒤에 불러온다
(function (G) {
const base = G.parseOrder, words = G.words, hyp = Math.hypot, OUT = ['k6', 'k4', 'mt', 'rc'], UR = '(?:[1-4]\\s*분대|수색조|박격포반?|중화기조|척탄조|기갑조)', UX = new RegExp(UR);
const TAKE = /점령|진입|들어가|확보|탈환|소탕|장악|돌격|돌파/, HIT = /공격|사격|쏴|쏘|포격|저격|때려|갈겨|제압|처치|처리|제거|잡아|죽여|날려/, TASK = /공격|사격|쏴|쏘|포격|저격|때려|갈겨|제압|처치|제거|잡아|이동|전진|후퇴|방어|점령|정찰|엄호|대기|정지|돌격|진입|지켜|버텨|숨어|엄폐|보급|합류|따라|돌아|물러|경계|치료|가(?:라|서|자)?\s*$/;
const tidy = G.tidy9;
const done = P => !!P?.length && P.every(g => g.ids?.length && !g.need && !g.why && g.steps?.length), alive = (W, i) => W.byId[i]?.men.some(m => m.state === 'ok');
// "전원 물류단지 해": 할 일이 뭉개졌으면 그곳을 공격하라는 말로 읽는다
const bare = (t, W) => { const m = /^(.*\S)\s+(?:해요|해라|해줘|해|하라|하세요)\s*[.!]*$/.exec(t); if (!m || TASK.test(m[1]) || !(UX.test(m[1]) || /전\s*(?:부대|분대)|전원|모두/.test(m[1]))) return t; const P = G.placesOf(m[1], W).filter(p => !p.rel); return P.length && !m[1].slice(P[P.length - 1].e).trim() ? m[1] + ' 공격' : t; };
const ADV = new RegExp('^\\s*(' + UR + '(?:은|는|이|가)?)\\s*(?:앞으로\\s*)?(?:전진|진격)(?:해서|하고|하면서|하며|한\\s*(?:다음|뒤)(?:에)?|해)\\s*,?\\s*(\\S.*)$');
G.parseOrder = (text, W, last) => {
  let t = G.canon(text); if (G.Code) t = G.canon(G.Code.sub(t, W)); t = bare(tidy(t), W); const out = /들어가지\s*(?:말고|마)|밖에서/.test(text), m = ADV.exec(t);
  // "전진해서 적 저격해": 앞으로 나아간 다음에 쏜다
  if (m && HIT.test(m[2]) && !G.placesOf(m[2], W).some(p => !p.rel)) { const A = base(m[1] + ' 전진', W, last), B = base(m[1] + ' ' + m[2], W, last); if (done(A) && done(B)) { for (const g of B) { const a = A.find(h => String(h.ids) === String(g.ids)); if (a) a.steps.push(...g.steps); else A.push({ ...g, append: true }); } return A; } }
  const L = base(t, W, last); if (!L) return L;
  for (const g of L) {
    if (g.need || g.why || !g.steps) continue;
    // 마이크, 골프, 빅터, 시에라에게 "~의 적 공격"은 들어가지 않고 밖에서 쏘라는 말이다
    if (g.ids.length && (g.ids.every(i => OUT.includes(i)) || out) && HIT.test(t) && !TAKE.test(t)) for (const q of g.steps) if (['clear', 'attack'].includes(q.act) && q.place) { const i = g.ids[0]; q.act = g.ids.every(i => i === 'mt') ? 'fire' : i === 'rc' ? 'snipe' : 'cover'; if (i === 'rc') q.far = 1; delete q.stay; }
    // "정비고 점령": 들어갈 건물이 있는 곳이면 안까지 들어가 차지한다
    if (/점령|확보|탈환|장악/.test(t)) for (const q of g.steps) if (q.act === 'attack' && q.place && !q.place.rel) { const p = q.place; q.tk = 1; if (!['village', 'farm', 'road', 'hill', 'trench'].includes(p.t) && p.name !== W.T.objective.name && g.ids.every(i => /^p/.test(i)) && G.M.buildings.some(b => b.doors.length && !b.down && hyp(b.x - p.x, b.z - p.y) < 17)) q.act = 'clear'; }
    // 부대를 부르지 않은 "판처로 벙커 공격해": 판처를 가진 가장 가까운 분대가 쏜다
    if (g.steps[0]?.act === 'pzf' && !UX.test(t) && !/전\s*(?:부대|분대)|전원|모두/.test(t)) { const H = G.P3.filter(i => W.byId[i]?.men.some(m => m.state === 'ok' && m.pz > 0)); let p = g.steps[0].place; if (!p || p.rel) { const bk = /벙커/.test(t), ar = /장갑차|전차|탱크/.test(t), c = H.map(i => W.mid(W.byId[i])), E = W.view.enemies.filter(e => !e.gone && (ar ? e.ar : bk ? e.mg || e.bk : 1)); p = E.map(e => [e, Math.min(...c.map(q => hyp(q.x - e.x, q.z - e.y)))]).sort((a, b) => a[1] - b[1])[0]?.[0]; } if (H.length && p) g.ids = [H.map(i => { const c = W.mid(W.byId[i]); return [i, hyp(c.x - p.x, c.z - p.y)]; }).sort((a, b) => a[1] - b[1])[0][0]]; }
    // 부대를 부르지 않았고 바로 앞에 명령한 부대도 없으면 가장 가까운 분대가 맡는다
    if (!g.ids.length && g.steps.some(q => ['attack', 'clear'].includes(q.act) && q.place && !q.place.rel)) { const p = g.steps.find(q => q.place).place, I = G.P3.filter(i => alive(W, i)).map(i => { const c = W.mid(W.byId[i]); return [i, hyp(c.x - p.x, c.z - p.y)]; }).sort((a, b) => a[1] - b[1]); if (I.length) g.ids = [I[0][0]]; }
  }
  return L;
};
const say0 = G.sayStep; G.sayStep = (s, W) => s.tk && ['attack', 'clear'].includes(s.act) && s.place ? `${s.place.name} 점령` : say0(s, W);
// 음성: 들린 글이 위에 해당하고 뜻이 온전하면, 낱말표로 억지로 맞춘 것보다 먼저 쓴다
G.words = (r, sim) => {
  if (sim?.read9 && r.free) try {
    const x = r.free.replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(), y = tidy(x);
    if (y !== x || /지\s*말고\s+\S|전진(?:해서|하고)\s|의\s*적\s*(?:공격|사격)|\s해요?$/.test(x)) { const t = tidy(G.hear(y, sim).text), P = sim.read9(t); if (done(P)) { const n = G.nick(bare(G.canon(t), sim)); return { text: done(sim.read9(n)) ? n : t, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }; } }
  } catch { }
  return words(r, sim);
};
})(window);