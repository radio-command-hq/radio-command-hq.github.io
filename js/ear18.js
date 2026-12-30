// 11.8 명령 이해: 거리와 방향, 장소를 기준으로 한 자리, 늘어서기, 건물 안으로, 뜻이 모자란 명령 되묻기
// 장소와 방향과 거리는 여기서 지도 좌표로 바꾸어 넘기고, 읽은 뒤에 알아보기 쉬운 이름으로 되돌린다
(function (G) {
const base = G.parseOrder, words = G.words, M = G.M, hyp = Math.hypot, clamp = M.clamp;
const UID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap' }, UR = '(?:' + Object.keys(UID).join('|') + ')';
const NK = { 오: 5, 십: 10, 십오: 15, 이십: 20, 이십오: 25, 삼십: 30, 사십: 40, 오십: 50, 육십: 60, 칠십: 70, 팔십: 80, 구십: 90, 백: 100 }, NS = Object.keys(NK).sort((a, b) => b.length - a.length).join('|');
const DR = '(북동|북서|남동|남서|동|서|남|북|왼|오른|좌|우|앞|뒤|옆)(?:쪽|측|편|방향|방면)?', DS = '(?:약\\s*)?(\\d{1,3}|' + NS + ')\\s*(?:미터|m)(?:\\s*(?:쯤|정도|만큼|가량))?';
const DD = new RegExp('(^|[\\s가-힣\\d])' + '(?:의\\s*|에서\\s*|기준(?:으로)?\\s*)?' + DR + '(?:으로|에서|에|로)?\\s*' + DS, 'i'), SD = new RegExp(DS + '\\s*' + '(북동|북서|남동|남서|동|서|남|북|왼|오른|좌|우|앞|뒤)(?:쪽|측|편|방향|방면)', 'i');
const FACE = /(앞|뒤)(?:쪽|편|측)?(?!\s*산|장|따|의\s*적|\s*(?:쪽\s*)?참호)(?=\s|으로|로|에|을|를|$)/;
const nmD = w => ({ 왼: '왼쪽', 좌: '왼쪽', 오른: '오른쪽', 우: '오른쪽' }[w] || w + '쪽');
const ASK = (ids, why, alts) => [{ ids, steps: [], spread: null, report: false, need: { why, ask8: why, alts } }];
const isObj = (W, p) => p === W.T.objective || p.name === W.T.objective.name;
// 이름 바로 뒤에 온 말인지: 앞말의 끝이 장소나 부대 이름이면 그 자리를 돌려준다
const originAt = (head, W) => {
  const h = head.replace(/\s*(?:의|에서|기준으로|기준)?\s*$/, ''), c = G.canon(h), L = G.placesOf(c, W).filter(p => !p.rel && !p.miss), p = L[L.length - 1]; if (p && p.e >= c.length) return { x: p.x, z: p.y, name: p.name, p, at: h.length - (c.length - p.i) };
  const us = [...h.matchAll(new RegExp(UR, 'g'))], u = us[us.length - 1]; if (us.length > 1 && u && u.index + u[0].length === h.length) { const s = W.byId[UID[u[0]]]; if (s && W.ok(s).length) { const m = s.id === 'mt' ? W.gun : W.mid(s); return { x: m.x, z: m.z, name: u[0], u: s.id, at: u.index }; } } return null;
};
const unit1 = (t, W, last) => { const m = new RegExp(UR).exec(t), i = m ? UID[m[0]] : last?.length === 1 ? last[0] : null, s = i && W.byId[i]; return s && W.ok(s).length ? { s, c: i === 'mt' ? W.gun : W.mid(s) } : null; };
// 장소에서 앞은 아군이 다가오는 쪽, 뒤는 그 너머다. 부대에서는 나아가는 쪽이 앞이다
const vec = (W, w, o) => { if (w === '옆') w = '오른'; const v = G.side9(W, w); return o.p && /앞|뒤/.test(w) ? [-v[0], -v[1]] : v; };
const put = (S, t, a, b, x, z, name, extra) => { const w = M.nearWalk(clamp(x, 6, 394), clamp(z, 6, 294)), q = G.wxy(w[0], w[1]), X = String(clamp(Math.round(q[0]), 6, 394)).padStart(3, '0'), Z = String(clamp(Math.round(q[1]), 6, 294)).padStart(3, '0'); S.L.push({ k: `좌표 ${X} ${Z}`, name, x: w[0], y: w[1], ...extra }); return (t.slice(0, a) + ` 좌표 ${X} ${Z}` + (/^(?:으로|로|에|에서|까지|을|를|\s|$)/.test(t.slice(b)) ? '' : ' ') + t.slice(b)).replace(/\s+/g, ' ').trim(); };
const far = (o, v, k) => { const p = o.p; if (p?.b === undefined) { const n = p ? G.wall9(o.x, o.z, v[0], v[1]) : 0; /* 거리는 장소 가운데가 아니라 벽에서 잰다 */ return [o.x + v[0] * (k + n), o.z + v[1] * (k + n)]; } const b = M.buildings[p.b]; let d = 0; while (d < 40 && G.edge8(b, b.x + v[0] * d, b.z + v[1] * d) < k) d += .5; return [b.x + v[0] * d, b.z + v[1] * d]; };
G.edge8 = (b, x, z) => G.Sim.prototype.edge.call({}, b, x, z);
// 선(철길, 도로, 개울)을 따라간 자리
const along = (l, c, v, k) => { let b = null, bd = 1e9; for (let i = 1; i < l.length; i++) for (let j = 0; j <= 20; j++) { const x = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * j / 20, z = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * j / 20, d = hyp(x - c.x, z - c.z); if (d < bd) { bd = d; b = { i, x, z }; } } if (!b) return null; const a = l[b.i - 1], q = l[b.i], up = (q[0] - a[0]) * v[0] + (q[1] - a[1]) * v[1] > 0; let x = b.x, z = b.z, i = up ? b.i : b.i - 1; while (k > 0 && l[i]) { const d = hyp(l[i][0] - x, l[i][1] - z); if (d >= k) { x += (l[i][0] - x) / d * k; z += (l[i][1] - z) / d * k; break; } k -= d; x = l[i][0]; z = l[i][1]; i += up ? 1 : -1; } return [x, z, bd]; };
// ---------- 글 다듬기 ----------
const ALL = /전\s*(?:분대|부대)|모두|전원/;
G.fix18 = (raw, W) => {
  let t = String(raw || '').replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(/^(?:전|천)?\s*군\s*대\s*대(?=\s)|^(?:전|천)\s*(?:군대|군데|분데|군\s*대)(?=\s)/, '전 분대').replace(/^불\s*(?:어복|어보|라복|러복)(?=\s)/, '브라보').replace(/^불\s*(?=표[적정]\s*$|표[적정]\s*\d)/, '브라보 ');
  t = t.replace(/(표적\s*\d+|건물|집|벙커|초소)(\s*(?:번|에|을|를))?\s*(?:세\s*법|쎄\s*법|세\s*포|쎄\s*포|씨\s*포|시\s*포)$/, '$1$2 C4 폭파').replace(/표정\s*$/, '표적');
  if (M.rail) t = t.replace(/(^|\s)철(?:아|기|낄|끼)(?=\s|에|로)/g, '$1철길'); t = t.replace(/(\s)(?:수먹|숨먹|엄펴|엄폐애)$/, '$1엄폐');
  if (/트럭|보급\s*차/.test(t)) t = t.replace(/박격포\s*반|박격포(?!탄)|박격(?!포)|포반|화기\s*(?:소대|분대)/g, '빅터');
  if (!/어디|보고|현재|네\s*위치|상황/.test(t)) t = t.replace(/(?:에|으로|로)?\s+위치(?:해|하라|해라|해줘|시켜|잡아|로)?$/, '에 위치'); return t.replace(/\s+/g, ' ').trim();
};
// ---------- 자리 풀기 ----------
const solve = (t, W, last) => {
  const S = { L: [] }; let m;
  if (/우회|돌아서|드론.*(?:왼|오른)쪽/.test(t)) return { t, S };
  // 거리가 앞에 온 말: "다리 20미터 북쪽"
  t = t.replace(SD, (_, n, w) => `${nmD(w)} ${NK[n] || n}미터`);
  // 선을 따라: "철길 따라 남쪽으로 50미터"
  if ((m = new RegExp('(철길|도로|큰길|길|개울|냇가|강)\\s*(?:을|를)?\\s*따라(?:서)?\\s*' + DR + '(?:으로|로)?\\s*(?:' + DS + ')?', 'i').exec(t))) { const u = unit1(t, W, last), v = G.side9(W, m[2]); if (u && v) { const k = NK[m[3]] || +m[3] || 50, l = m[1] === '철길' ? M.rail : /개울|냇가|강/.test(m[1]) ? M.creek : M.roads.map(r => [r, M.lineDist(u.c.x, u.c.z, r)]).sort((a, b) => a[1] - b[1])[0]?.[0], p = l && along(l, u.c, v, k); if (p) { const sg = m[1] === '철길' ? 4 : 0; return { t: put(S, t, m.index, m.index + m[0].length, p[0] - sg, p[1], `${m[1]} 따라 ${nmD(m[2])} ${k}m`), S }; } } }
  // 장소나 부대를 기준으로 한 방향과 거리
  if ((m = DD.exec(t))) { const a = m.index + m[1].length, o = originAt(t.slice(0, a), W), k = NK[m[3]] || +m[3]; if (o && k) { const v = vec(W, m[2], o), q = far(o, v, k); return { t: put(S, t, o.at, m.index + m[0].length, q[0], q[1], `${o.name} ${nmD(m[2])} ${k}m`), S }; }
    const us = t.match(new RegExp(UR, 'g')) || []; if (!o && k && /앞|뒤|좌|우/.test(m[2]) && us.length < 2) { const u = unit1(t, W, last); if (u && !ALL.test(t)) { const v = G.side9(W, m[2]); return { t: put(S, t, a, m.index + m[0].length, u.c.x + v[0] * k, u.c.z + v[1] * k, `${nmD(m[2])} ${k}m`), S }; } } }
  // "주유소 뒤쪽", "창고 앞": 아군이 오는 쪽이 앞이다
  if (!DD.test(t) && (m = FACE.exec(t)) && !/뒤따|뒤로/.test(t)) { const o = originAt(t.slice(0, m.index), W); if (o?.p && !/참호|철길|개울|강/.test(o.name) && !o.p.grid) { const v = vec(W, m[1], o), k = o.p.b !== undefined ? 3 : clamp((o.p.r || 8) * .6 + 6, 9, 24), q = far(o, v, k); return { t: put(S, t, o.at, m.index + m[0].length, q[0], q[1], `${o.name} ${nmD(m[1])}`), S }; } }
  // "찰리 알파 오른쪽에", "창고 왼편": 부대 곁은 거리를 말하지 않아도 25m, 건물 곁은 벽에서 3m
  if (!DD.test(t) && (m = /(왼|오른|좌|우)(?:쪽|측|편)(?!\s*(?:으로)?\s*(?:산|적))(?=\s|으로|로|에|$)/.exec(t))) { const o = originAt(t.slice(0, m.index), W); if (o && (o.u || o.p.b !== undefined)) { const v = vec(W, m[1], o), q = far(o, v, o.u ? 25 : 3); return { t: put(S, t, o.at, m.index + m[0].length, q[0], q[1], `${o.name} ${nmD(m[1])}`), S }; } }
  return { t, S };
};
const DO = /늘어|공격|사격|포격|저격|때려|제압|쏘|쏴|엄호|엄폐|숨|방어|수비|사수|점령|이동|정찰|탐지|정지|대기|후퇴|철수|치료|투척|던져|보급|폭파|드론|판처|C4|수류탄|연막|고폭|열상|가$|가라$|가서|들어가|진입|옮|방열|매복|감시|지켜|막아|합류|따라|집결|돌격|버텨|올라|산개|퍼져|벌려|배치|붙|위치|자동|알아서|취소|중지|멈|건의|발\s*$/, BACK = /후퇴|철수|퇴각|물러|빠져|빠지|복귀|돌아|뒤로|도망|피해|피하|재정비|본부|이탈|기지|빼|귀환|탈출|내려/;
G.parseOrder = (text, W, last) => {
  if (/\?[1-6]/.test(text) || !W?.byId) return base(text, W, last); const T0 = G.k9in(G.nick(String(text))), t0 = G.fix18(T0, W); let t = t0, m; const U = t.match(new RegExp(UR, 'g')) || [];
  // 여러 분대가 나누어 늘어서기
  if ((ALL.test(t) || U.length > 1) && !/점령|공격|이동해서/.test(t)) { let ax = null; if ((m = /(북|남|동|서)쪽?\s*(?:부터|에서)\s*(?:부터\s*)?(북|남|동|서)쪽?\s*(?:까지|으로|로)/.exec(t))) ax = /북|남/.test(m[1]) ? '남북으로' : '동서로'; else if ((m = /위\s*아래로|아래\s*위로|상하로/.exec(t))) ax = '남북으로'; else if ((m = /늘어(?:져|서|선|지)\S*/.exec(t)) && !/까지/.test(t)) ax = '넓게'; if (ax) { t = t.replace(m[0], ' ').replace(/늘어(?:져|서|선|지)\S*|쭉|길게|나란히|한\s*줄로/g, ' ').replace(/\s(?:엄폐|방어|대기|서|배치)\S*\s*$/, ' ').replace(/\s+/g, ' ').trim(); t = `${t} ${ax} 퍼져 방어`.replace(/(철길)\s+(?=남북|동서|넓게)/, '$1에 '); } }
  // "샛말 주황 지붕 집": 그 집 하나만 가리킨다
  for (const b of M.buildings) if (b.nm && t.includes(b.nm)) { const i = t.indexOf(b.nm), h = t.slice(0, i), O = [W.T.objective, ...W.T.places].find(p => p.name && p.name !== b.nm && new RegExp(p.name + '\\s*(?:의|에\\s*있는|안의?|쪽)?\\s*$').test(h)); if (O) t = h.replace(new RegExp(O.name + '\\s*(?:의|에\\s*있는|안의?|쪽)?\\s*$'), '') + t.slice(i); break; }
  // "빈집에 C4 던지고 부대 후퇴해": 맡은 분대는 일을 마친 뒤, 나머지는 바로 물러난다
  if ((m = /^(.*(?:C4|수류탄|폭파|연막|공격|사격).*?고)\s*(?:전\s*)?(?:부대|분대|모두|전원)(?:는|가|들)?\s*(후퇴|철수|퇴각)\S*$/.exec(t))) { const A = G.parseOrder(m[1].replace(/(?:던지|하|쏘|치)?고$/, ' ').trim(), W, last); if (A?.length && A.every(g => !g.need && !g.why && g.ids?.length && g.steps?.length)) { const I = A.flatMap(g => g.ids), O = [...G.P3, 'rc'].filter(i => !I.includes(i) && W.byId[i] && W.ok(W.byId[i]).length), rt = () => ({ act: 'retreat', place: null }); for (const g of A) if (g.ids[0] !== 'mt') g.steps = [...g.steps, rt()]; if (O.length) A.push({ ids: O, steps: [rt()], spread: null, report: false }); A.e18 = 1; return A; } }
  // 지도에 이름이 하나뿐이 아닌 "창고": 부른 부대에서 가까운 창고
  if (/(^|\s)창고/.test(t) && !G.placesOf(G.canon(t), W).some(p => /창고/.test(p.name))) { const u = unit1(t, W, last), b = u && M.buildings.filter(b => !b.down && /창고|헛간/.test(b.nm || b.pl || '')).sort((a, b) => hyp(a.x - u.c.x, a.z - u.c.z) - hyp(b.x - u.c.x, b.z - u.c.z))[0]; if (b?.nm) t = t.replace(/(^|\s)창고/, '$1' + b.nm); }
  const { t: t1, S } = solve(t, W, last); t = t1; if (/위치$/.test(t) && !/어디|보고/.test(t)) t = t.replace(/(?:에|으로|로)?\s*위치$/, /(?:쪽|측|편)\s*(?:에|으로|로)?\s*위치$/.test(t) ? '으로 이동' : '로 이동'); if (/이동$/.test(t) && !/이동/.test(t0) && !G.placesOf(G.canon(t), W).length) return [{ ids: U.length ? [UID[U[0]]] : [].concat(last || []), steps: [], spread: null, report: false, need: { w: t.replace(new RegExp('^' + UR + '\\s*'), '').split(' ')[0], miss: 1 } }];
  // 빅터에게 장소만 말하면 쏘라는 말인지 옮기라는 말인지 묻는다
  const mt = /^빅터/.test(t) && U.length < 2; if (mt && !DO.test(t.replace(/^빅터/, '')) && !/표적|적\s|기관총|장갑차|보고|상황|상태|탄약|몇/.test(t)) { const c9 = G.canon(t), P = G.placesOf(c9, W), p = P[P.length - 1]; if (p && (S.L.length || p.rel || /^\s*(?:에|으로|로|쪽|쪽으로|쪽에)?\s*$/.test(c9.slice(p.e ?? c9.length)))) { if (S.L.length || p.rel || /(?:으로|로)$/.test(t)) t = t.replace(/(?:으로|로|에)?$/, '') + (p.rel && !S.L.length ? '으로' : '로') + ' 이동'; else return ASK(['mt'], `빅터, ${p.name}에 무엇을 합니까?`, [['포격', `빅터 ${p.name} 포격`], ['연막', `빅터 ${p.name} 연막`], [`${G.ro(p.name)} 이동`, `빅터 ${G.ro(p.name)} 이동`]]); } }
  // "브라보 표적": 몇 번인지 묻는다
  if ((m = /표적(?:을|를|에)?\s*(공격|사격|저격|포격|드론\s*공격|C4\s*폭파|C4)?$/.exec(t)) && U.length === 1 && !/표적마다|보이는|표적\s*\d/.test(t)) { const s = W.byId[UID[U[0]]], c = s && W.ok(s).length ? (s.id === 'mt' ? W.gun : W.mid(s)) : null, V = c ? W.view.enemies.filter(e => !e.gone).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z)).slice(0, 4) : []; if ((s.id !== 'rc' || !m[1]) && (V.length > 1 || V.length && !m[1])) return ASK([s.id], `${U[0]}, 몇 번 표적입니까?`, V.map(e => ['표적 ' + e.n, `${U[0]} 표적 ${e.n} ${m[1] || (s.id === 'mt' ? '포격' : '공격')}`])); }
  const L = base(t, W, last); if (!L) return L;
  for (const g of L) for (const q of g.steps || []) {
    const p = q.place, o = p && S.L.find(o => p.name === o.k || p.name?.startsWith(o.k)); if (o) { q.place = { ...p, x: o.x, y: o.y, name: o.name, nm8: o.name, r: 7 }; delete q.place.mod; }
    // "양곡 창고 들어가": 곁이 아니라 안으로 들어간다
    if (q.place && !q.place.rel && !o && /들어가|안으로|안에\s*(?:숨|엄폐|대기|있|자리)|진입/.test(t) && ['move', 'attack', 'defend', 'clear'].includes(q.act) && g.ids[0] !== 'mt' && !isObj(W, q.place) && q.place.t !== 'trench' && !/참호|고지/.test(q.place.name)) { const P = q.place; let b = P.b ?? -1; if (b < 0) { let bd = ['village', 'farm', 'road'].includes(P.t) ? 1.5 : 17; M.buildings.forEach((B, i) => { if (B.down || !B.doors.length) return; const d = Math.max(0, G.edge8(B, P.x, P.y)); if (d < bd) { bd = d; b = i; } }); } if (b >= 0) { q.act = 'clear'; q.stay = 1; q.place = { ...G.bldPlace(b), name: P.name }; } }
  }
  // 물러나라는 말이 없는데 후퇴로 읽혔으면 실행하지 않고 묻는다
  if (L.some(g => g.steps?.some(q => q.act === 'retreat')) && !BACK.test(t)) return ASK(L[0].ids?.length ? L[0].ids : ['p1'], `"${T0}" 명령을 확실히 듣지 못했습니다. 후퇴합니까?`, [['후퇴', (ALL.test(t) ? '전 부대' : U[0] || '전 부대') + ' 후퇴'], ['아닙니다', null]]);
  if (S.L.length || t0 !== T0) L.e18 = 1; return L;
};
// ---------- 음성: 여기서 뜻이 정해진 말은 다른 추측을 거치지 않는다 ----------
const done = P => !!P?.length && P.every(g => g.need?.ask8 || g.ids?.length && !g.need && !g.why && (g.steps?.length || g.report));
G.words = (r, sim) => {
  if (!sim?.read9 || !r.free) return words(r, sim); const raw = r.free.trim();
  try { let y = G.fix18(raw, sim); const z = G.fix18(G.fix17(y, sim), sim); for (const x of y === z ? [y] : [z, y]) { const hd = new RegExp('^(?:' + UR + '|전|보급|트럭)').test(x); if (!hd && !DO.test(x)) continue; const P = sim.read9(x); if (!hd && !P?.e18) continue; if (P && (P.e18 || P[0]?.need?.ask8) && done(P)) return { text: x, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }; if (done(P) && (/^전\s*(?:분대|부대|원)/.test(x) && DO.test(x) && words({ ...r, free: x }, sim).none || /지\s*(?:마|말)/.test(x) && P[0].steps[0]?.act === 'defend')) return { text: x, fz: /\s철(?:아|기|낄|끼)(?=\s|에|로)|\s(?:수먹|숨먹|엄펴|엄폐애)$/.test(raw) ? 1 : 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }; } return words(y === raw ? r : { ...r, free: y }, sim); } catch (e) { return words(r, sim); }
};
})(window);
