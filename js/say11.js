// 말을 고쳐 듣는 마지막 손질: "아니야"로 거둔 말, 두 가지 일을 이은 말, C4에서 물러나라는 말, 중대 음어
// 다른 명령 읽기가 모두 준비된 뒤에 불러온다
(function (G) {
const base = G.parseOrder, S = G.Sim.prototype, hyp = Math.hypot, KN = { p1: '1분대', p2: '2분대', p3: '3분대', p4: '4분대', rc: '수색조', mt: '박격포반', ...G.SUPT };
const UR = '(?:[1-4]\\s*분대|수색조|박격포반?|중화기조|척탄조|기갑조)', idOf = w => { const x = w.replace(/\s/g, ''); return Object.keys(KN).find(k => KN[k] === x) || (/박격/.test(x) ? 'mt' : null); }, named = t => [...t.matchAll(new RegExp(UR, 'g'))].map(m => m[0]);
// "빅터 나들목까지 아니야 멈춰": 앞말은 거두고 뒤의 말만 따른다. 부대는 앞에서 부른 부대다
const undo = t => { const m = /^(.*\S)\s*(?:아니야|아니다|아냐|아니\s*아니|아니\s*,|아니(?=\s+(?:[1-4]\s*분대|수색조|박격포|중화기조|척탄조|기갑조)))[\s,.!]+(?!라)(\S.*)$/.exec(t); if (!m) return t; const a = named(m[1]), b = named(m[2]); return b.length || !a.length ? m[2] : `${a[0]} ${m[2]}`; };
// "요금소에 진입해서 장갑차에 판처 쏴": 앞의 일을 마치고 뒤의 일을 한다
const GO = '(?:진입|이동|들어가|올라가|건너가|뛰어가|달려가|전진|점령|확보|후퇴|가)(?:한\\s*(?:다음|뒤|후)(?:에)?|하고\\s*나서|해\\s*가지고|해서|하고|하여|서|고)', SEQ = new RegExp('^\\s*((?:' + UR + '(?:은|는|이|가|도|,)?\\s*)+)(.*?(?:에|로|으로|까지|을|를|쪽|안)\\s*(?:(?:빨리|신속히|은밀히|조용히|천천히|즉시)\\s*)?' + GO + ')\\s*,?\\s*(\\S.*)$'), WORK = /판처|대전차|로켓|드론|C4|씨포|폭약|엄호|지원|도와|연막|고폭|포격|수류탄|유탄|저격/i;
const evac = /(?:C\s*-?\s*4|씨포|시포|폭약|폭발물|폭탄)\s*(?:에서|로부터|한테서|을|를|에)?\s*(?:좀\s*|빨리\s*|어서\s*)*(?:멀어|떨어(?!뜨|트)|피해|피하|대피|물러|벗어|도망)/i;
G.parseOrder = (text, W, last) => {
  let t = G.canon(text); if (G.Code) t = G.canon(G.Code.sub(t, W)); t = undo(G.shoot9 ? G.shoot9(t) : t);
  if (evac.test(t)) { const I = [...new Set(named(t).map(idOf))].filter(i => W.byId[i]), Q = W.c4Spots?.() || [], N = W.squads.filter(s => !s.side && W.ok(s).some(m => Q.some(q => hyp(q.x - m.x, q.z - m.z) < 27))).map(s => s.id); return [{ ids: I.length ? I : N.length ? N : [].concat(last || W.last || G.P3), steps: [{ act: 'evac', place: null }], spread: null, report: false }]; }
  // "기관총 설치하고 쏴": 거치는 스스로 하는 일이라 쏘라는 말만 남긴다
  if (/중화기조|척탄조/.test(t)) { t = t.replace(/^(\s*(?:중화기조|척탄조)(?:은|는|이|가)?)\s*(?:여기|거기|그\s*자리|제자리|현\s*위치)?(?:서|에서|에)?\s*(?:기\s*관\s*총|총|포)?(?:을|를)?\s*(?:설치|거치|방열)(?:해|해라|하라|해\s*줘|시켜|하고\s*대기\S*|해서\s*대기\S*)?\s*[.!]*\s*$/, '$1 그 자리에서 방어'); t = t.replace(/((?:중)?기\s*관\s*총|유탄\s*(?:기관총|포|발사기)|총|포)?(?:을|를|은)?\s*(?:설치|거치|방열)(?:하고|해서|한\s*(?:뒤|다음)(?:에)?|하여|하면서)\s*(?:나서\s*)?/g, ' ').replace(/(중화기조|척탄조)(은|는|이|가)?\s*(?:기\s*관\s*총|총)?\s*(?:쏘라고|쏘라니까|쏴라|쏴|쏘아|발사해?|사격해?|사격하라)\s*[.!]*\s*$/, '$1 자유 사격'); }
  const m = SEQ.exec(t); if (m && WORK.test(m[3]) && !WORK.test(m[2]) && !named(m[3]).some(u => m[1].includes(u)) && !(/엄호/.test(m[3]) && !/아군|분대|수색조|박격|중화기|척탄|기갑/.test(m[3]) && !G.placesOf(m[3], W).length) && !/^\s*(?:저격|포격)/.test(m[3])) {
    const A = base(m[1] + ' ' + m[2].replace(/(?:한\s*(?:다음|뒤|후)(?:에)?|하고\s*나서|해\s*가지고|해서|하고|하여)$/, '해').replace(/(가)(?:서|고)$/, '$1'), W, last), B = base(m[1] + ' ' + m[3], W, last), ok = P => P?.length && P.every(g => !g.need && !g.why && g.steps?.length);
    if (ok(A) && ok(B)) { const a = A.find(g => g.steps.some(q => q.place)); if (a) { for (const g of B) { const i = g.ids.filter(i => a.ids.includes(i)); if (i.length) { const seen = A.find(h => String(h.ids) === String(g.ids)); if (seen) seen.steps.push(...g.steps); else A.push({ ...g, append: true }); } else A.push(g); } return A; } }
  }
  return base(t, W, last);
};
const say0 = G.sayStep; G.sayStep = (s, W) => s.act === 'evac' ? 'C4 폭발 범위 밖으로 대피' : say0(s, W);
// ---------- C4에서 대피 ----------
// 던진 C4와 곧 던질 자리
S.c4Spots = function () { const L = this.nades.filter(n => n.c4).map(n => ({ x: n.tx ?? n.x, z: n.tz ?? n.z, on: 1 })); for (const s of this.squads) if (!s.side && s.step?.act === 'c4') { const q = s.step; if (q.x !== undefined) L.push({ x: q.x, z: q.z }); else if (q.place) L.push({ x: q.place.x, z: q.place.y }); } return L; };
const asg0 = S.assign; S.assign = function (s, st, app, force) {
  if (st[0]?.act !== 'evac') return asg0.call(this, s, st, app, force); const l = this.ok(s), c = this.mid(s), Q = this.c4Spots().sort((a, b) => (b.on || 0) - (a.on || 0) || hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0];
  if (!Q) return this.fail(s, '가까이에 설치한 C4가 없습니다'); const F = l.filter(m => hyp(m.x - Q.x, m.z - Q.z) < 27); if (!F.length) return this.info(s, '이미 폭발 범위 밖에 있습니다.');
  for (const m of F) { const d = hyp(m.x - Q.x, m.z - Q.z), a = d > .5 ? Math.atan2(m.x - Q.x, m.z - Q.z) : Math.random() * 6.28, w = G.M.nearWalk(m.x + Math.sin(a) * (30 - d), m.z + Math.cos(a) * (30 - d)); this.go(m, w[0], w[1], 2, 'C4 폭발 범위 밖으로 대피'); m.hold = this.t + 7; } this.rec(s, '적용', `C4에서 물러남, ${F.length}명`);
};
})(window);
