// 11.7 명령 이해: 부대마다, 대상마다 어울리는 할 일로 읽는다. 다른 명령 읽기가 모두 준비된 뒤에 불러온다
// 1) G.fix17: 잘못 들린 낱말 고치기  2) 보급 트럭, 수류탄, 제압 사격은 여기서 바로 읽는다  3) 나머지는 읽은 뒤에 뜻을 바로잡는다
// 아는 말로만 된 문장은 다른 추측을 거치지 않고 바로 실행하므로 빠르고, 엉뚱한 말로 바뀌지 않는다
(function (G) {
const base = G.parseOrder, words = G.words, hyp = Math.hypot, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, '').toLowerCase();
const UID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap' }, U = Object.keys(UID), UR = '(?:' + U.join('|') + ')', FOOT = ['p1', 'p2', 'p3', 'p4'], NUM = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 십: 10 };
const ALIAS = [['알파', '뭘파|알퍼|얼파|아알파|알바|알파이|아르파|올파'], ['브라보', '라보|구라보|브러보|불러보|불라보|문어보|부라보|블라보|보라보봉?|부러보|브라버|그라보|로보(?=\\s*(?:찰리|알파|시에라))'], ['찰리', '잘리|천리|차리|살리|찰니|찰이'], ['시에라', '시어압|시어라|지에라|히에라|셰에라|시애라|씨에라|시해라|휘해라|시계라|시헤라|희에라|세에라|시에나'], ['빅터', '벡터|백터|엑터|뒤어|빅\\s더|빅타|픽터|피퍼|백파|믹터|빅토']].map(([u, a]) => [u, new RegExp('^(\\s*(?:' + UR + '[\\s,]*(?:와|과|랑|하고)?\\s*)?)(?:' + a + ')(?=[\\s,가-힣\\d]|$)')]);
const LET = { 에이치: 'H', 에이: 'A', 에프: 'F', 비: 'B', 삐: 'B', 씨: 'C', 시: 'C', 디: 'D', 지: 'G', 이: 'E' }, CNM = { 일: 1, 원: 1, 이: 2, 투: 2, 삼: 3, 쓰리: 3, 스리: 3, 슬이: 3, 사: 4, 포: 4, 오: 5, 파이브: 5, 육: 6, 식스: 6 }, NATO = { 알파: 'A', 브라보: 'B', 찰리: 'C', 델타: 'D', 에코: 'E', 폭스트롯: 'F', 골프: 'G', 호텔: 'H' };
const CK = Object.keys(CNM).join('|'), AFT = '(?=(?:으로|로|에서|에|까지|칸으로|칸에|칸|을|를)?(?:\\s|$))', CELL = new RegExp('(^|\\s)(에이치|에이|에프|비|삐|디|지)\\s*-?\\s*(' + CK + '|[1-6])' + AFT, 'g'), CELL2 = new RegExp('(^|\\s)(씨|시|이)\\s*-?\\s*(일|원|이|투|삼|쓰리|스리|오|파이브|육|식스|[1-6])(?=(?:으로|로|에서|에|까지|칸으로|칸에|칸)(?:\\s|$))', 'g'), CELL3 = new RegExp('^(\\s*' + UR + '\\s+)(' + Object.keys(NATO).join('|') + ')\\s*(일|이|삼|사|오|육|쓰리|[1-6])(?=(?:으로|로|에|까지)(?:\\s|$)|\\s+(?:이동|정찰|공격|점령|방어|수비|사수|포격|가))');
let P0 = null, N0 = [], NX = null; const names = W => { const P = W?.T?.places; if (!P) return N0; if (P0 !== P) { P0 = P; N0 = [...new Set([...P.flatMap(p => [p.name, ...(p.alias || [])]), W.T.objective?.name, ...(G.M?.buildings || []).flatMap(b => [b.nm, b.pl])].filter(n => n && nm(n).length > 1))].sort((a, b) => b.length - a.length); NX = N0.length ? '(?:' + N0.map(n => [...nm(n)].join('\\s*')).join('|') + '|\\d+\\s*번\\s*(?:참호|초소|건물))' : null; } return N0; };
G.fix17 = (raw, W) => {
  names(W); let t = String(raw || '').replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(); const T0 = t;
  t = t.replace(/^(?:천|전)\s*(?:부의|부데|부대의|부대가)\s*/, '전 부대 ').replace(/^천\s*부대/, '전 부대').replace(/^전부대(?=\s)/, '전 부대');
  for (let k = 0; k < 2; k++) for (const [u, r] of ALIAS) t = t.replace(r, (_, a) => a + u + ' '); t = t.replace(/(^|\s)(?:브러보|불러보|불라보|부라보|블라보)(?=\s|[을를도은는이가]\s|$)/g, '$1브라보').replace(/(^|\s)(?:씨에라|시애라|지에라)(?=\s|[을를도은는가]\s|$)/g, '$1시에라').replace(/\s+/g, ' ').trim();
  t = t.replace(/수루탄|수르탄|수류단|수료탄|수뉴탄|수류탕|뚜렷탄|뚜렸탄|뚜류탄/g, '수류탄').replace(/빵커|엉커|뱅커|벙거|병커|벙꺼/g, '벙커').replace(/드온|들온|드런(?=\s)|들어온(?=\s*공격)/g, '드론').replace(/(?:곳폭|곡폭|꽃폭|고푹|고폭)(?!탄)탄?/g, '고폭탄').replace(/꽃파$/, '고폭탄').replace(/부상상자/g, '부상자').replace(/표정(?=\s*(?:\d|공격|사격|저격|판처|드론))/g, '표적').replace(/포역장/g, '포격장').replace(/드티나무/g, '느티나무').replace(/정류정/g, '정류장').replace(/장군\s*바[의위]/g, '장군바위');
  t = t.replace(/(?:페이|케이|캐이|개이)\s*(?:나인|이나엔|이나인|나엔|구)|K\s*나인/gi, 'K9').replace(/^(K9.*)\s(?:폭염|포역|포겸|복역|보격)$/i, '$1 포격').replace(/^(빅터.*)\s*(?:폭염|포겸)$/, '$1 포격');
  // 보급 트럭
  t = t.replace(/(?:고급|보급)\s*(?:들어럭|드럭|트럭|추럭|들어\s*럭|트록)/g, '보급 트럭').replace(/들어럭/g, '트럭').replace(/트럭\s*(?=곤진|군진|본진)/, '트럭 '); if (/트럭/.test(t)) t = t.replace(/(?:곤진|군진|봉진)(?:서|에서)?/g, '본진').replace(/물자\s*(?:시|싫어|실러|시러|실어)\S*$/, '물자 실어').replace(/(?:받고고|받꼬|바꺼|바꼬)$/, '바꿔');
  // 표적 번호
  t = t.replace(/표적\s*(?:식\s*원|씨\s*원|십)(?=\s|$|을|를|에)/g, '표적 10').replace(/표적\s*파일/g, '표적 8').replace(/표저\s*보호/g, '표적 5').replace(/표적\s*이(?=\s*(?:드론|판처|C4|저격|공격|사격))/g, '표적 2').replace(/표적\s*([일이삼사오육칠팔구])(?=\s|$|을|를|에|번)/g, (_, n) => '표적 ' + NUM[n]).replace(/(\d|[일이삼사오육칠팔구])\s*번\s*(?:참모|차모|차로|참으|참오|차호)(?=\s|의|에|로|$)/g, (_, n) => (NUM[n] || n) + '번 참호');
  // 대상과 할 일이 어울리는지: 장소는 준비나 소비의 대상이 아니라 수비의 대상이고, 정지가 아니라 정찰의 대상이다
  if (NX) { t = t.replace(/(?:망의|마의|망을)\s*(?=정치|정찰|경찰|정철)/, N0.includes('마을') ? '마을 ' : '$&'); const R = (v, to) => { t = t.replace(new RegExp('(' + NX + ')(?:을|를|의|에)?\\s*(?:주변\\s*|근처\\s*)?(?:' + v + ')(?:해|하라|해라|해줘|에)?$'), '$1 ' + to); }; R('준비|소비빗?|수비빗|수비비|소비비|순비', '수비'); R('정치|경찰|정철|정칠|정차|정착', '정찰'); R('어묵|여모|염호|엄모|여무|엄후|업호', '엄호'); if (/^빅터/.test(t)) R('연|연마|연만', '연막'); }
  t = t.replace(new RegExp('(' + UR + ')\\s*(?:을|를)?\\s*(?:어묵|여모|염호|엄모|여무)$'), '$1 엄호').replace(/정철(?=해|$)/, '정찰');
  // 지도 칸
  const cell = (_, a, l, n) => l + n === '지원' ? _ : `${a}${LET[l]}${CNM[n] || n}`; t = t.replace(/(^|\s)(?:리|삐|피|비)\s*(?:스리|쓰리|슬이)(?=\s|로|에|까지|$)/g, '$1B3').replace(CELL, cell).replace(CELL2, cell).replace(CELL3, (_, a, l, n) => `${a}${NATO[l]}${CNM[n] || n}`);
  t = t.replace(/(연막탄?)\s*(\d+|[한두세네]|다섯)\s*발\s*(?:사격|발사)/, '$1 $2발');
  // 거리: "1미터가 아니라 10미터". 1미터를 옮기라는 말은 없으므로 10미터를 잘못 들은 것이다
  t = t.replace(/\d+\s*(?:미터|m)\s*(?:이\s*|가\s*)?(?:아니라|아니고|말고)\s*(?=\d)/gi, '').replace(/(^|\s)1\s*미터이?(?=\s|$)/g, '$110미터');
  if (!new RegExp('^(?:' + UR + '|전|K9|보급|트럭)').test(t) && t !== T0) t = t.trim(); return t.replace(/\s+/g, ' ').trim();
};
// ---------- 공통 ----------
const inT = t => { const L = []; for (const m of t.matchAll(new RegExp(UR, 'g'))) if (!L.includes(UID[m[0]])) L.push(UID[m[0]]); return /전\s*(?:부대|분대|원)|전원|모두/.test(t) && !L.length ? FOOT.slice() : L; };
const ok = (W, i) => W.byId[i] && W.ok(W.byId[i]).length > 0, grp = (ids, steps, o) => ({ ids, steps, spread: null, report: false, ...o }), dst = (W, i, p) => { const m = i === 'mt' ? W.gun : W.mid(W.byId[i]); return hyp(m.x - p.x, m.z - p.y); }, nmU = i => G.UNIT[i] || i;
const spot = (t, W) => { const c = G.canon(t), P = G.placesOf(c, W).filter(p => !p.rel), m = /표적\s*(\d+)/.exec(t); if (P.length) return P[P.length - 1]; const e = m && W.view.enemies.find(e => e.n === +m[1]); return e ? { name: '표적 ' + e.n, x: e.x, y: e.y, r: 6 } : null; };
const ans = why => [{ ...grp([], []), why }], need = (ids, why, alt) => [{ ...grp(ids, []), need: { why, alt } }];
// ---------- 보급 트럭 ----------
const CG = [['pz', /판처(?:파우스트)?/], ['dr', /드론/], ['c4', /C4|씨포|폭약/i], ['he', /고폭탄|포탄/], ['sm', /연막/]], HN = { 하나: 1, 한: 1, 둘: 2, 두: 2 };
const truck = (t, W, last) => {
  if (!/트럭|보급\s*차/.test(t) || /적\s*트럭/.test(t)) return null; const u = inT(t), r = t.replace(/(?:보급\s*)?(?:트럭|보급\s*차량?)/, ' '), hq = (act, o) => [grp(['hq'], [{ act, place: null, ...o }], { force: /강제|위험해도|무조건/.test(t) ? 1 : 0 })];
  // 묻거나 따지는 말에는 지금 상태를 알려 준다
  if (/잖아|잖습|는데$|인데$|않나|않냐|아니야$|뭐\s*(?:해|하)|어디|언제|상태|남았|왜/.test(r)) return ans('truck');
  const L = []; for (const [k, re] of CG) { const m = new RegExp('(?:' + re.source + ')' + '\\s*(?:으로|을|를|만)?\\s*(\\d|하나|한|둘|두)?\\s*(?:개|대|발)?', 'i').exec(r); if (m) { const n = k === 'he' || k === 'sm' ? 1 : +m[1] || HN[m[1]] || (/다\s|전부|모두|만\s/.test(r) ? 2 : 1); for (let i = 0; i < Math.min(2, n); i++) L.push(k); } }
  if (/실어|실으|실고|싣|적재|바꿔|교체|넣어|물자|챙겨/.test(r) || L.length && /더$|추가|채워/.test(r)) return hq('tkload', { L: L.length ? L.slice(0, 2) : null });
  if (/복귀|돌아|돌려|철수|후퇴|물러|취소|빼/.test(r) || /본진|본부|기지/.test(r) && !u.length) return hq('tkback');
  if (!u.length && /멈춰|멈추|정지|서라|대기|세워|거기\s*있/.test(r)) return hq('tkstop'); if (u.length && /따라|동행|붙어/.test(r)) return hq('tkfol', { unit: u[0] });
  if (/보급|채워|불러|호출|받아|받게|받으/.test(t.replace(/보급\s*(?:트럭|차)/, ''))) { const p = u.length ? null : spot(r, W), I = u.length ? u : p ? FOOT.concat('rc').filter(i => ok(W, i)).sort((a, b) => dst(W, a, p) - dst(W, b, p)).slice(0, 1) : (last || []).filter(i => W.byId[i]); if (I.length) return [grp(I, [{ act: 'resup', truck: 1, place: null, force: 0 }])]; }
  if (u.length) return hq('tkgo', { unit: u[0] }); const p = spot(r, W); if (p) return hq('tkgo', { place: p });
  return need([], '보급 트럭이 할 일을 듣지 못했습니다. 예: 트럭 본진 복귀, 트럭 드론 2대 실어, 트럭 알파에게 보급');
};
// ---------- 수류탄: 던지라는 말이면 던지기만 한다 ----------
const nade = (t, W, last) => { if (!/수류탄/.test(t) || /아껴|아끼|금지|(?:던지|쓰|사용하)지\s*(?:마|말)|필요|자유|알아서|마음껏|허가|보급|채워|채우|받아|챙겨|몇|남았/.test(t) || /드론|판처|유탄\s|C4/.test(t.replace(/수류탄/g, ''))) return null; let u = inT(t).filter(i => FOOT.includes(i) || i === 'rc'); if (!u.length) u = (last || []).filter(i => FOOT.includes(i) || i === 'rc'); if (!u.length) u = FOOT.filter(i => ok(W, i)).slice(0, 1); return [grp(u, [{ act: 'nade', place: spot(t.replace(/수류탄/g, ' '), W) }])]; };
// ---------- 적의 종류로 부른 표적 ----------
const KIND = /(?:가까운\s*|보이는\s*)?(?:적\s*)?(보병|소총수|기관총(?:수|병)?|저격수)(?=\s|을|를|에|부터|한테|$)/;
const kind = (t, W, last) => {
  const m = KIND.exec(t); if (!m || /표적\s*\d/.test(t) || !/공격|사격|쏴|쏘|포격|저격|제압|때려|잡아|처리|폭격|드론|고폭탄|유탄/.test(t) || /아군/.test(t)) return t; if (NX && new RegExp(NX).test(t.slice(0, m.index))) return t; const i = inT(t)[0] || last?.[0] || 'p1', s = W.byId[i]; if (!s) return t; const c = i === 'mt' ? W.gun : W.mid(s), E = W.view.enemies.filter(e => !e.gone && !e.ar && (!/기관총/.test(m[1]) || e.mg)).sort((a, b) => hyp(a.x - c.x, a.y - c.z) + Math.min(90, W.t - a.lt) - hyp(b.x - c.x, b.y - c.z) - Math.min(90, W.t - b.lt)); return E.length ? t.replace(m[0], `표적 ${E[0].n}`) : { no: m[1], i };
};
// ---------- 엄호: 장소를 엄호하라고 하면 그곳으로 가는 아군을 엄호한다 ----------
G.heading = (W, p, not) => { const R = (p.r || 12) + 30; return W.squads.filter(s => !s.side && s.id !== 'mt' && !not.includes(s.id) && W.ok(s).length).map(s => { const k = [s.step, ...s.steps].find(k => k && !['cover', 'follow', 'resup', 'retreat'].includes(k.act) && k.x !== undefined && hyp(k.x - p.x, k.z - p.y) < R), c = W.mid(s), d = hyp(c.x - p.x, c.z - p.y); return [s.id, k ? d : d < R ? d + 200 : 1e9]; }).filter(q => q[1] < 1e9).sort((a, b) => a[1] - b[1])[0]?.[0]; };
const HIT = /공격|사격|쏴|쏘|포격|저격|때려|제압|잡아|부숴|파괴/;
G.parseOrder = (text, W, last) => {
  if (/\?[1-6]/.test(text)) return base(text, W, last); let t = G.fix17(G.k9in(G.nick(String(text))), W), L = truck(t, W, last) || nade(t, W, last); if (L) return L;
  if (!inT(t).length && !/K9|155|자주포/i.test(t) && /(?:포격|포병|화력)\s*지원/.test(t)) t = 'K9 ' + t.replace(/(?:포병|화력)?\s*(?:포격\s*)?지원(?:\s*요청\S*)?/, ' 포격');
  // 방향 없이 거리만 고쳐 말하면 앞의 이동을 그 거리로 다시 한다
  { const m = /^(?:\S+\s+)?(\d+)\s*(?:미터|m)\s*(?:이동|전진|가)\S*$/i.exec(t), q = m && W.lastP?.length === 1 && W.lastP[0].steps?.[0], r = q?.act === 'move' && q.place?.rel, u = m && inT(t)[0]; if (r && (!u || W.lastP[0].ids[0] === u)) { const d = hyp(...r) || 1, n = +m[1]; return [{ ...W.lastP[0], R: null, steps: [{ ...q, place: { ...q.place, name: String(q.place.name).replace(/\d+\s*m?$/, n + 'm'), rel: [r[0] / d * n, r[1] / d * n] } }] }]; } }
  const k = kind(t, W, last); if (k.no) return need([k.i], `보고된 적 ${/기관총/.test(k.no) ? '기관총' : k.no}이 없습니다. 먼저 정찰해야 합니다`.replace('소총수이', '소총수가').replace('저격수이', '저격수가')); t = k; if (/^빅터/.test(t) && /표적\s*\d/.test(t)) t = t.replace(/고폭탄\s*(?:사격|발사|쏴)\S*/, '사격');
  if (/장갑차|전차/.test(t) && HIT.test(t) && !/표적\s*\d|드론|아군|연막/.test(t) && !W.learn && !W.view.enemies.some(e => e.ar && !e.gone)) return need([inT(t)[0] || last?.[0] || 'p1'], '보고된 적 장갑차가 없습니다. 먼저 정찰해야 합니다');
  if (/^빅터/.test(t) && /정찰/.test(t) && !/드론/.test(t)) t = t.replace(/정찰/, '드론 정찰');
  // 제압 사격: 적이 숨은 곳으로 보고 그 자리를 쏜다
  if (/제압\s*사격|제압하는\s*사격/.test(t)) { const u = inT(t).filter(i => i !== 'mt' && i !== 'hq'), p = spot(t, W); if (u.length && p && p.name !== '사격장') return [grp(u, [{ act: 'suppress', place: p }])]; }
  L = base(t, W, last); if (!L) return L; const u = inT(t);
  // "공격 드론이 없는 부대": 다른 부대로 바꾸지 않고 까닭과 대신할 부대를 말한다
  if (u.length && /드론/.test(t) && HIT.test(t) && !/정찰|표적마다|필요|자유|아껴|보급|채워/.test(t)) { const h = i => W.byId[i]?.dr > 0 && ok(W, i) && FOOT.includes(i), H = u.filter(h), I = FOOT.filter(h), a = I.filter(i => !u.includes(i)); if (!H.length && !W.learn) return need([u[0]], `${G.josa(nmU(u[0]), '은', '는')} 공격 드론이 없습니다. ${a.length ? `${G.josa(nmU(a[0]), '이', '가')} ${W.byId[a[0]].dr}대를 가지고 있습니다` : '드론이 남은 부대가 없습니다. 보급 트럭에 드론을 실어 보급해야 합니다'}`, a.length ? [`${G.josa(nmU(a[0]), '이', '가')} 공격`, t.replace(new RegExp('^(?:' + UR + '[\\s,]*)+'), nmU(a[0]) + ' ')] : null); if (H.length) { const g = L.find(g => g.steps?.some(q => q.act === 'dstrike')); if (g) { for (const q of g.steps) delete q.forU; if (!/나머지|각자/.test(t) && !L.some(o => o !== g && o.steps?.some(q => q.act !== 'dstrike'))) return [{ ...g, ids: H }]; } } }
  // 드론이 없는 부대에 드론 정찰을 시키면 다른 부대로 바꾸지 않고 묻는다
  if (!W.learn) for (const g of L) { const q = g.steps?.find(q => q.act === 'drecon' && q.forU && u.includes(q.forU)), o = q && g.ids[0]; if (o && o !== q.forU) return need([q.forU], `${G.josa(nmU(q.forU), '은', '는')} 정찰 드론이 없습니다. ${G.josa(nmU(o), '이', '가')} 대신 정찰할 수 있습니다`, [`${G.josa(nmU(o), '이', '가')} 정찰`, t.replace(new RegExp('^(?:' + UR + '[\\s,]*)+'), nmU(o) + ' ')]); }
  const lane = p => p?.name === '사격장';
  for (const g of L) { if (g.need || g.why || !g.steps) continue; for (const q of g.steps) {
    if (q.act !== 'cover' || !q.place || q.unit) continue; if (/엄호/.test(t)) { if (lane(q.place)) continue; const h = /^표적/.test(q.place.name || '') ? null : G.heading(W, q.place, g.ids); if (h) { q.unit = h; q.at9 = q.place.name; q.place = null; q.sup = 1; } else q.pr = /^표적/.test(q.place.name || '') ? 0 : 1; } else if (HIT.test(t)) { q.sh = 1; if (lane(q.place)) q.act = 'suppress'; else q.pr = /^표적|벙커|장갑차/.test(q.place.name || '') ? 0 : 1; } } }
  return L;
};
const TK = { tkback: '본진 복귀', tkstop: '그 자리에 대기', tkload: '본진에서 물자 싣기', tkgo: '이동', tkfol: '따라가기' }, KN = { pz: '판처파우스트', dr: '드론', c4: 'C4', he: '고폭탄', sm: '연막탄' };
G.sayTk = q => { const c = {}; for (const k of q.L || []) c[k] = (c[k] || 0) + 1; const to = q.unit ? nmU(q.unit) : q.place?.name; return '보급 트럭 ' + (q.act === 'tkload' && q.L ? Object.entries(c).map(([k, n]) => `${KN[k]} ${n}${k === 'dr' ? '대' : k === 'pz' ? '발' : '개'}`).join(', ') + ' 싣기' : to ? `${G.ro(to)} ${TK[q.act]}` : TK[q.act]); };
const say0 = G.sayStep; G.sayStep = (q, W) => /^tk/.test(q.act) ? G.sayTk(q) : q.act === 'nade' ? (q.place ? q.place.name + '에 ' : '') + '수류탄 투척' : q.act === 'suppress' && q.place ? `${q.place.name}에 ${q.place.name === '사격장' ? '' : '제압 '}사격` : q.sh && q.place ? `${q.place.name}에 사격` : q.act === 'cover' && q.pr && q.place ? `${q.place.name} 감시, 적이 보이면 사격` : say0(q, W);
// ---------- 음성 ----------
// 아는 낱말로만 된 문장인지 본다
const VB = /^(?:공격|사격|포격|저격|제압|엄호|방어|수비|사수|점령|확보|이동|정찰|탐지|정지|대기|후퇴|철수|퇴각|치료|돌격|투척|감시|보급|전진|산개|매복|합류|지원|복귀|폭파|폭격|발사|재정비|중지|투하|집결|진입)(?:해|하라|해라|해줘|하고|해서|하며|하라고|하세요|한다|합니다|하자|요청)?$/, WD = /^(?:가|가라|가서|가자|와|와라|쏴|쏴라|쏴버려|던져|던져라|던지라고|던져줘|따라가|따라가며|써|쓰고|실어|실어와|불러|지켜|버텨|막아|숨어|적|적군|적들|적을|적의|보병|장갑차|전차|벙커|드론|공격드론|판처|판처파우스트|C4|수류탄|유탄|고폭탄|고폭|연막|연막탄|열상|보이는|남은|모두|다|전부|신속히|빨리|은밀히|조용히|바로|즉시|지금|왼쪽|오른쪽|북쪽|남쪽|동쪽|서쪽|앞|뒤|옆|앞쪽|뒤쪽|근처|주변|건물|참호|초소|가까운|부상자|부상병|환자|트럭|보급|본부|본진|전|부대|전원|표적|K9|자주포|자주포로|때려|때려라|자유|정면|측면|안|안의|있는|상황|보고|사용|탐지|장비|레이저|번|아군|저|지원|요청|\d+|\d+번|\d+미터|\d+m|\d+대|\d+개|\d+발|[A-H][1-6])$/i, JO = /(?:에서|으로|까지|부터|에게|한테|이랑|하고|로|에|을|를|은|는|이|가|도|의|와|과|랑)$/;
const clean = (t, W) => { names(W); let x = ' ' + t + ' '; if (NX) x = x.replace(new RegExp('(?<=\\s)' + NX + '(?=\\s|으로|에서|까지|부터|로|에|을|를|은|는|이|의)', 'g'), '번'); return x.trim().split(/[\s,]+/).every(w => { const v = w.replace(JO, ''); return U.includes(w) || U.includes(v) || VB.test(w) || WD.test(w) || v && WD.test(v) || v && VB.test(v); }); };
const done = P => !!P?.length && P.every(g => g.ids?.length && !g.need && !g.why && (g.steps?.length || g.report)), asks = P => !!P?.length && P.every(g => g.why === 'truck' || g.need?.why || done([g]));
const act = /공격|사격|포격|저격|때려|제압|쏘|엄호|방어|수비|사수|점령|이동|정찰|탐지|정지|대기|후퇴|철수|치료|투척|보급|폭파|드론|판처|C4|수류탄|연막|고폭|열상|가$|가라$|쏴/;
const out = (n, x) => ({ text: n, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }], ...x });
// 훈련 중에는 그 단계의 명령과 소리가 비슷하면 그 뜻으로 읽는다
const step9 = (raw, y, W) => { const T = G.tutor, c = T && !T.end && T.on?.cmd; if (!c) return null; const a = nm(y), b = nm(G.fix17(c, W)); if (!a || a === b) return null; const P = W.read9(c); if (!done(P)) return null; const u = U.find(n => y.startsWith(n)), v = U.find(n => c.startsWith(n)); if (u && v && u !== v) return null; const Q = clean(y, W) && W.read9(y), full = done(Q) && act.test(y) && Q.every(g => g.steps.every(q => q.place || q.unit || !P[0].steps[0].place)); if (full) return null; const d = Math.min(G.soundLike(a, b), G.soundLike(nm(raw), nm(c))); return d < (u && u === v ? .56 : .42) ? c : null; };
G.words = (r, sim) => {
  if (!sim?.read9 || !r.free) return words(r, sim); const raw = r.free.trim();
  try {
    const H = G.Code?.hit(raw, sim); if (H && done(sim.read9(H))) return words(r, sim);
    let y = G.fix17(raw, sim); const c = step9(raw, y, sim); if (c) return out(c);
    if (act.test(y) || /트럭/.test(y)) { if (clean(y, sim) || /트럭/.test(y)) { const P = sim.read9(y); if (asks(P)) return out(y); } const z = G.fix17(G.fix12(y, sim), sim); if (z !== y) { if (clean(z, sim) && asks(sim.read9(z))) return out(z); y = z; } if (/수류탄/.test(y) && done(sim.read9(y))) return out(y); }
    const q = words({ ...r, free: y }, sim); if (q.none || !q.text) { if (y !== raw) { const w = words(r, sim); if (!w.none && w.text) return w; } const P = sim.read9(y); if (U.some(n => y.startsWith(n)) && act.test(y) && asks(P)) return out(y); return q; } const f = G.fix17(q.text, sim); return f !== q.text && done(sim.read9(f)) ? { ...q, text: f } : q;
  } catch (e) { return words(r, sim); }
};
})(window);
