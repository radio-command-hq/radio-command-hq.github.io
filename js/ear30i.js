// 11.30 줄루, 오스카, 로미오의 말 알아듣기. 말 읽기 파일 가운데 가장 나중에, main.js 앞에서 불러온다
// 11.29에서 부대 이름 목록(orders29a.js)에 줄루와 오스카가 빠져, 모르는 낱말로 보고 이름을 지우던 것을 고친다
(function (G) {
const M = G.M, NM = { sf: '줄루', kt: '오스카' }, INF = { p3: '찰리', p2: '브라보', p1: '알파', p4: '델타' }, ALLN = '알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오|줄루|오스카', N1 = { 일: 1, 이: 2, 삼: 3, 산: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
const JO = '(?=$|\\s|(?:은|는|이|가|을|를|도|와|과|랑|하고|한테|에게)(?=\\s|$))';
const AL = [[new RegExp('(^|\\s)(?<!(?:^|\\s)(?:한|두|일|횡|종)\\s)(?:쥴루|줄로|줄류|주루|쥬루|줄우|줄르|줄누|줄 루|출루|줄루루|특전사|특전팀|특전대)' + JO, 'g'), '$1줄루'], [new RegExp('(^|\\s)(?:오스까|오스커|오스가|오스칼|오쓰카|오쓰까|오스타|호스카|오 스카|오스카르|우스카|어스카)' + JO, 'g'), '$1오스카']];
const AR = '(?:장갑차|전차|탱크)', HIT = '(?:공격|사격|파괴|격파|쏴|쏘|교전|제거|때려|부숴|부셔|부수|잡아|제압|처리|막아|포격|저격|판처|드론|섬멸|박살)';
// 글과 음성에 모두 쓴다: 부대를 이미 불렀으면 뒤의 "장갑차", "전차"는 적이다
const foe = (t, W) => {
  const m = new RegExp('^\\s*((?:' + ALLN + '|전\\s*부대)(?:(?:\\s*,\\s*|\\s+|와|과|랑|하고)(?:' + ALLN + '))*)(?=\\s)').exec(t); if (!m) return t; let r = t.slice(m[0].length);
  r = r.replace(new RegExp('(표적\\s*\\d+)\\s*(?:번\\s*)?(?:적\\s*)?' + AR + '\\s*(?:을|를|이랑|랑|와|하고|한테|에게)?\\s*(?=' + HIT + ')'), '$1 ').replace(/(표적\s*\d+)\s*(?:이랑|랑|와|하고)?\s*교전\S*/, '$1 공격');
  if (new RegExp(AR).test(r) && !/(?:적|아군|우리)\s*(?:장갑차|전차|탱크)/.test(r)) {
    if (new RegExp(AR + '\\s*(?:을|를|이랑|랑|와|하고|한테|에게|에)?\\s*' + HIT).test(r)) r = r.replace(new RegExp(AR), a => '적 ' + a);
    else if (W?.byId?.kt && !W.byId.kt.wait9 && /(?:전차|탱크)\s*(?:(?:을|를)?\s*(?:엄호|지원|보호|따라)|(?:의\s*)?(?:바로\s*)?(?:뒤|옆))/.test(r)) r = r.replace(/(?:전차|탱크)/, '오스카');
  }
  if (W?.byId?.ap && !/적\s*장갑차/.test(r)) r = r.replace(/장갑차(?=\s*(?:을|를)?\s*(?:엄호|보호|따라|뒤|옆))/, '로미오');
  r = r.replace(/(적\s*(?:장갑차|전차|탱크)|표적\s*\d+)\s*(?:을|를)?\s*(?:파괴|격파|부숴|부셔|박살|섬멸|때려\s*잡|잡아)\S*/, '$1 공격').replace(/(오스카)\s*(?:의\s*)?(?:바로\s*)?뒤(?:에서|에|로|쪽에|쪽으로)?\s*(?:딱\s*|바짝\s*)?(?:붙|숨|따라)\S*/, '$1 따라가');
  return m[0] + r.replace(/(적\s*(?:장갑차|전차|탱크))\s*(?:이랑|랑|와|하고)\s*교전\S*/, '$1 공격');
};
// 음성에만 쓴다: 마이크가 잘못 적은 말
const fix = (raw, W) => {
  let t = ' ' + String(raw).replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(); for (const [a, b] of AL) t = t.replace(a, b);
  t = t.replace(/장\s*[갑감값]\s*(?:자|차|짜|제)/g, '장갑차').replace(/(장갑차|전차|탱크|표적\s*\S+?)\s*(랑|이랑|하고|와)\s*(?:켜전|겨전|교정|교전|꼬전|규전)\S*/g, '$1$2 교전');
  t = t.replace(/(표적)\s*(\d{1,2})\s*(?:리|니|이|의|을|를|번)?(?=\s|$)/g, '$1 $2').replace(/(표적)\s*([일이삼산사오육칠팔구])\s*(?:리|니|의|을|를|번)?(?=\s|$)/g, (_, a, n) => `${a} ${N1[n]}`);
  if (/줄루|오스카/.test(t)) t = t.replace(/(출|춤|줄)\s*(?:독|동|돌|덩|둥|통|똥|도)(?=\s*$|해|하)/, '출동').replace(/(?:공경|골격|공결)\s*(?=멈|중지|그만)/, '공격 ');
  return foe(t.trim(), W);
};
const out = text => ({ text, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }), good = P => P?.length && P.every(g => !g.need && !g.why && g.ids?.length && (g.steps?.length || g.report));
const CALL = /투입|강하|불러|부르|호출|보내|출동|출격|내려|내리|착륙|와\s*줘|와라|오라|낙하|침투|데려와/;
const w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.byId || sim.learn || M.isC) return w0(r, sim); let t = r.free; try { t = fix(r.free, sim); } catch (e) { G.err30i = e; return w0(r, sim); }
  const same = t === r.free.trim(), R = same ? r : { ...r, free: t, words: [] }, I = ['sf', 'kt'].filter(i => t.includes(NM[i]) && sim.byId[i]); if (!I.length) return w0(R, sim);
  // 아직 안 온 부대를 부르는 말은 그대로 읽는다
  if (I.some(i => sim.byId[i].wait9) && CALL.test(t) && good(sim.read9(t))) return out(t);
  if (/오스카\s*(?:을|를)?\s*(?:의\s*)?(?:바로\s*)?(?:뒤|옆|따라)/.test(t) && good(sim.read9(t))) return out(t);
  // 보병 분대의 이름을 잠시 빌린다. 그러면 지금까지 쌓은 고쳐 듣기가 두 부대에도 똑같이 듣는다
  const fr = Object.keys(INF).filter(p => !t.includes(INF[p])); if (fr.length < I.length) return w0(R, sim); const Z = I.map((id, k) => ({ id, p: fr[k], has: fr[k] in sim.byId, b: sim.byId[fr[k]] })), P0 = G.P3, l0 = sim.last; let x = t, q = null;
  const un = s => { for (const z of Z) s = s.split(INF[z.p]).join(NM[z.id]); return s; }, mp = l => l && [].concat(l).filter(i => !Z.some(z => z.p === i)).map(i => Z.find(z => z.id === i)?.p || i);
  try { for (const z of Z) { x = x.split(NM[z.id]).join(INF[z.p]); sim.byId[z.p] = sim.byId[z.id]; } sim.last = mp(l0); if (G.say28 && !G.say28.known(x, sim).length && good(sim.read9(x))) q = out(x); else q = w0({ ...r, free: x, words: [] }, sim); }
  catch (e) { G.err30i = e; } finally { for (const z of Z) if (z.has) sim.byId[z.p] = z.b; else delete sim.byId[z.p]; G.P3 = P0; sim.last = l0; if (sim.amb29a) for (const k of ['t', 'd', 'e']) sim.amb29a[k] = un(sim.amb29a[k]); }
  if (!q) return w0(R, sim); if (q.none || !q.text) return good(sim.read9(t)) ? out(t) : q; const y = un(G.nick(q.text)); return { ...q, text: I.every(i => y.includes(NM[i])) ? y : t, lost: 0 };
};
// 물러나라는 말, 쏘지 말라는 말
const BACK = /후퇴|철수|물러|퇴각|빠져|복귀|이탈|후진/, NOF = /(?:공격|사격|교전|발사)\s*(?:은|을|는)?\s*하지\s*(?:는\s*)?(?:마|말)|쏘지\s*(?:마|말)|싸우지\s*(?:마|말)|(?:공격|사격|교전)\s*(?:을|은)?\s*(?:중지|중단|멈춰|멈추|그만)/, VEH = new Set(['kt', 'ap']);
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  let t = String(text); if (W?.byId && !W.learn) { const u = foe(G.nick(G.canon(t)), W); if (u !== G.nick(G.canon(t))) t = u; } const P = p0(t, W, last); if (!P || !W?.byId || W.learn) return P; const n = G.nick(G.canon(t));
  if (BACK.test(n) && !/공격(?!\s*(?:하지|중지|은|을|멈|그만))|점령|돌격/.test(n)) for (const g of P) for (const q of g.steps || []) if (q.act === 'move' && q.place) { q.bk30i = 1; q.fast = 1; }
  // 줄루나 오스카만 불렀는데 다른 부대가 대신 나가지 않게 한다
  { const u = ALLN.split('|').filter(x => n.includes(x)), I = Object.keys(NM).filter(i => u.includes(NM[i]) && W.byId[i] && !W.byId[i].wait9); if (I.length && I.length === u.length) for (const g of P) if (!g.need && !g.why && g.steps?.length && g.ids?.length && g.ids[0] !== 'hq' && !g.ids.some(i => I.includes(i))) { g.ids = I.slice(); for (const q of g.steps) if (q.act === 'pzf') q.act = 'attack'; } }
  // "방어 구역으로 후퇴하라고, 공격하지 마": 차량은 사격을 멈추고 간다. "공격 멈춰"는 서서 사격도 멈춘다
  if (NOF.test(n)) { const L = []; for (const g of P) { if (g.need || g.why || !g.steps?.length || !g.steps.every(q => ['move', 'retreat', 'halt', 'defend', 'holdfire'].includes(q.act)) || g.steps.some(q => q.act === 'holdfire')) continue; const V = g.ids.filter(i => VEH.has(i)); if (!V.length) continue; g.ids = g.ids.filter(i => !VEH.has(i)); L.push({ ...g, ids: V, steps: [{ act: 'holdfire' }, ...g.steps.map(q => ({ ...q }))] }); } if (L.length) return [...P.filter(g => g.ids?.length || g.need || g.why), ...L]; }
  return P;
};
G.ear30i = { fix, foe };
})(window);
