// 한국어 무전 명령 해석: 문장 → [{units, steps:[{act, place, ...}]}]
(function (G) {
// 드론을 가진 분대. 부른 분대에 드론이 있으면 그 분대, 없으면 드론이 남은 분대
G.drU = (W, ids) => { const L = G.P3, h = i => W.byId[i]?.dr > 0 && W.byId[i].men.some(m => m.state === 'ok'); return (ids || []).find(h) || L.find(h) || L.find(i => W.byId[i]?.kit === 'dr') || 'p3'; };
G.drL = (W, ids) => (ids || []).filter(i => W.byId[i]?.dr > 0 && W.byId[i].men.some(m => m.state === 'ok'));
const KD = { '에이치': 'H', '에이': 'A', '비': 'B', '씨': 'C', '시': 'C', '디': 'D', '이': 'E', '에프': 'F', '지': 'G' }, KN = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 원: 1, 투: 2, 쓰리: 3, 포: 4, 파이브: 5, 식스: 6 };
// 자주 나는 오타와 줄임말을 먼저 바로잡는다
const TYPO = [[/(?<=[가-힣])[ㄱ-ㅎㅏ-ㅣ]+/g, ''], [/(?<![0-9일이삼전각]\s*)분대\s*([1-4])(?!\s*(?:분대|명|발|번|\d))/g, '$1분대'], [/([1-4])\s*번\s*분대/g, '$1분대'], [/(?<![가-힣])([동서남북]{1,2})측/g, '$1쪽'], [/수색족/g, '수색조'], [/수색도(?=\s*(?:엄호|지원|보호))/g, '수색조'], [/수색도(?=\s)/g, '수색조도'], [/점거/g, '점령'], [/(?:최각|퇴칵|퇴갹|뢰각)/g, '퇴각'], [/엄패/g, '엄폐'], [/주변(?:에서|의)?\s*(?:적과\s*)?교전\S*/g, '자유 사격'], [/박격[표보푸퍼]|박겨[포표]|박걱포/g, '박격포'], [/[소쏠]지\s*(?=마|말)/g, '쏘지 '], [/쏘면\s*안\s*[돼된되]\S*/g, '쏘지 마'], [/(^|[\s,.])(?:수색[저죠초]|수섹조|소색조)/g, '$1수색조'], [/(^|[,.]\s*|[고며]\s+)수색(?=(?:도|은|이|만)?\s+(?!해|하|부터|중))/g, '$1수색조'], [/([1-4])\s*(?:분데|분돼|분다|뿐대|븐대|분재|분태|푼대)/g, '$1분대'], [/박격(?!\s*포(?!격))/g, '박격포'], [/박포(?=반|\s|로|가|는)/g, '박격포'], [/(?:[판팬빤펀]\s?(?:쳐|처|져|저|챠|쩌|체|쩨)|판차)\s*(?:파우스트|파우스|파스트)|(?:[판팬빤](?:쳐|쩌|챠|체|져)|판저)(?!\s*파우스트)|(?<![가-힣])파우스트|pzf\s*-?\s*3?|팬저/gi, '판처파우스트'], [/드[런롱룬]|들온/g, '드론'], [/열쌍|열상기|열상경/g, '열상'], [/점렁|정령(?=해|하)/g, '점령'], [/공견|콩격/g, '공격'], [/엄허|엄호호/g, '엄호'], [/우휘|우히/g, '우회']];
G.lev9 = (a, b) => lev(jamo(a), jamo(b)); G.stop9 = w => STOP.test(w);
const norm = t => { for (const [a, b] of TYPO) t = t.replace(a, b); return t.replace(/(표적|목표물)\s*(\d+)((?:\s*번)?(?:\s*(?:,|·|ㆍ|와|과|하고|이랑|랑|및)\s*(?:표적\s*)?\d+(?!\s*분대)(?:\s*번)?)+)/g, (_, a, n, r) => [n, ...r.match(/\d+/g)].map(x => a + ' ' + x).join(', ')); };
// 지도에 없는 이름이면 소리가 비슷한 곳을 찾아 되묻는다
const jamo = w => [...w].flatMap(c => { const k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? [c] : [100 + (k / 588 | 0), 200 + ((k % 588) / 28 | 0), ...(k % 28 ? [300 + k % 28] : [])]; });
const lev = (a, b) => { let p = b.map((_, i) => i + 1); p.unshift(0); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; };
const STOP = /^(?:적|적들|적군|적병|놈|놈들|저놈들?|빨리|신속|신속히|조용|조용히|은밀|은밀히|크게|모두|전부|다시|지금|바로|먼저|그리고|천천히|일단|거기|저기|여기|그쪽|이쪽|저쪽|근처|주변|건물|남은|계속|우리|아군|좀|해|해줘|하라|그냥|얼른|당장|왼쪽|오른쪽|앞|뒤|옆|안|밖|위|아래|부근|일대|지역|지점|병력|인원|함께|같이|서로|따로|새로|최대한|제대로|그대로|차례|순서|횡대|종대|일렬|전방|후방|정면|측면|좌측|우측|반대|전속력|수류탄|유탄|기관총|화력|총|즉시|급히|조심|조심히|조심해서|몰래|멀리|넓게|가까이|가까운|안전|안전한|곳|쪽|방향|한|두|세|명|들|들켰네|그|저|이|것|수|때|중|다음|나서|있는|있던|보이는|발견한|하면서|하고|해서|가서|목표|위치|자리|길|산|숲|엄폐|은폐|후폭풍|부상자|부상병|환자|탄약|상황|보고|요청|지원|서서히|재빨리|빠르게|확실히|철저히|꼼짝|절대|아직|잠시|잠깐|이제|인제|어서|다|못|안전하게|기도비닉|스나이퍼|저격수|드론|판처파우스트|연막|포탄|경계|준비|대기|각|전|각자|서서|엎드려서|건너|건너편|너머|가로|세로|좌우|퍼져|퍼져라|퍼지|벌려|벌리|흩어져|산개|펼쳐|간격|입구|출구|옥상|창문|창가|종탑|지붕|꼭대기|전속|그럼|경유|순서대로|이어서|도착|도착하면|끝나면|예약|교전|기동|우선|자동|사용|사용해서|이용|활용|높은|가장|제일|적위치|적의|배후|노려|바로|뛰어가|뛰어가서|저희|병사|부터|선두|후미|쏠|있도록|변경|교체|가능한|각각|그쪽으로|거기로|일부|절반|준비되면|계획|신호|명령|돌아|시작|개시|돌격|바람|터트려|터뜨려|터트려라|쏴버려|판처|폭약|폭파|폭파해|동안|달릴|뛸|사거리|사거리내|발씩|각각|순서|점령지|다른|나머지|남북|동서|북쪽|남쪽|동쪽|서쪽|건너편으로)$/, JO = /(?:에서부터|쪽으로|에서|으로|까지|부터|에게|쪽에|쪽|에|을|를|로|은|는|이|가|도|의|만)$/;
function guess(seg, W) {
  let best = null, unk = null, alt = null; for (const w0 of seg.split(/[\s,.!?~]+/)) { if (w0.length < 2) continue; const w = (w0.length > 2 ? w0.replace(JO, '') || w0 : w0).replace(/(?<=..)으$/, ''), lc = /(?:으로|까지|쪽|에|로|으)$/.test(w0) && w !== w0 || W.near1 === w0 && !/(?:게|히|서|고|며|록|면|이|씩|만|은|는|도)$/.test(w0); if (w.length < 2 || STOP.test(w) || STOP.test(w0) || /^(?:적|놈|곳|길|산|앞|뒤|옆)[을를이가은는]$/.test(w0) || /\d/.test(w)) continue; const a = jamo(w); let hit = 0; for (const p of W.T.places) for (const n of [p.name, ...(p.alias || [])]) { if (p.t === 'hq' && n !== '본부' || Math.abs(n.length - w.length) > 1 || n.length < 2) continue; const b = jamo(n.replace(/\s/g, '')), d = lev(a, b); if (d <= Math.max(1, Math.floor(b.length * .42))) { hit = 1; if (!best || d < best.d) { if (best && best.p !== p && best.d - d < 1) alt = best; best = { d, p, w, n: b.length }; } else if (d === best.d && p !== best.p) alt = { d, p, w }; } } if (!hit && lc && !unk) unk = w; }
  return best ? { best, amb: alt && alt.d === best.d && alt.p } : unk ? { unk } : null;
}
// 부대와 무기 이름. 이와 비슷한데 알아듣지 못한 말은 넘겨짚지 않고 되묻는다
const UNW = ['박격', '수색', '수색대', '박격포', '박격포반', '수색조', '판처파우스트', '판처', '드론', '열상', '연막탄', '고폭탄'], KNOWN = ['박격포', '수색', '판처', '드론', '열상', '연막', '고폭', '포격', '포병', '정찰'];
const VERBS = [
  ['aid', /(?:부상|환자|다친|쓰러진)[^,.]*?(?:조치|치료|처치|구호|구조|돌봐|돌보|챙겨|챙기|후송|옮겨|옮기|대피|이송|수습|구해|구하|살려|끌어)|응급\s*(?:처치|조치)|후송|치료/g],
  ['snipe', /저격(?!\s*(?:수|조|팀))/g],
  ['holdfire', /사격\s*(?:중지|중단|금지|하지|그만|멈)|쏘지\s*(?:마|말)|발포\s*금지|포격\s*중지/g],
  ['defend', /(?:후퇴|철수|퇴각)하지\s*(?:마|말)|물러(?:서|나)지\s*(?:마|말)/g],
  ['halt', /(?:공격|이동|전진)하지\s*(?:마|말)|가지\s*(?:마|말)/g],
  ['qclear', /(?:예약|남은\s*명령|다음\s*명령|대기\s*명령)[^,.]*(?:취소|지워|없애|삭제)/g],
  ['firefree', /사격\s*개시|자유\s*사격|자유롭게\s*(?:사격|쏴)|발포\s*허가|응사|교전\s*(?:해라?|하라|개시|허가|시작)(?=\s*$|[\s.,!])/g],
  ['smoke', /연막(?:탄)?(?:\s*(?:사격|발사|차장|쏴|깔아))?/g],
  ['fire', /포격|발사|박격포\s*사격|제압\s*사격|때려|두들겨|갈겨|쏴|쏘아|사격/g],
  ['via', /거쳐|경유|통과|지나서|지나|통해/g],
  ['flank', /우회|돌아(?:서|가)?(?!와)/g],
  ['join', /합류|뒤?따라\s*(?:가|붙|와)|뒤따르|도와|도우|지원\s*(?:하|해|가|바)|지원$/g],
  ['cover', /엄호|견제|제압|화력\s*지원/g],
  ['attack', /공격(?!\s*준비)|때려잡|밀어|밀고|몰아\s*내|(?<!자리\s*(?:를\s*|좀\s*)?)잡아|정리|털어|쓸어|압박|날려|없애|죽여|조져|처치|제거|교전|싸워|해치|부숴|뚫어|점령|확보|탈환|소탕|섬멸|돌격|돌파|격멸|쳐라|장악|먹어|무력화|노려|노리고|급습|기습|(?<!(?:연막|포탄|포|사격)\s*(?:좀\s*)?)쳐(?=\s*$|\s*[.,!]|라)/g],
  ['retreat', /후퇴|후진|도망|뒤로|빼(?:라|줘|자|서|\s|$)|철수|퇴각|물러|빠져|복귀|후방으로/g],
  ['recon', /정찰|수색(?!\s*(?:분대|대|팀|조))|탐색|살펴|찾아|둘러|알아봐|감시|관측|확인|둘러|적\s*(?:이\s*)?(?:있나|있는지|없나|없는지)|어떤지/g],
  ['ambush', /매복/g],
  ['defend', /방어|사수|지켜|진지|엄폐|은폐|숨어|엎드|자리\s*(?:를\s*|좀\s*)?(?:잡|지키)|포진|배치|진을?\s*(?:치|쳐)|방어선|머물|버티|지키|막고|막아|유지|참호|버텨|경계|올려\s*보내/g],
  ['move', /이동|기동|도하|움직|출발|달려|뛰어|진입|옮겨|붙어|따라와|전진|진출|진격|접근|올라가|들어가|건너|앞장|집결|집합|(?:로|쪽|까지|에)\s*가(?:라|서|줘|자|세요|고|있|$|\s|\.|,)|(?:로|쪽|까지|에|서)\s*(?:간다|가자|갑|가도록|가게|갈\s*것)|향해|향한|가라|나아가|앞으로(?=\s*$|\s*[.,!]|\s*(?:가|나))/g],
  ['halt', /정지|멈춰|멈추|대기|기다|가만|스톱|중지|중단|그만(?!큼)|취소/g],
];
const REPORT = /보고|상황|상태|어디|위치|피해|탄약|응답|들리|감도|보이|몇\s*명/;
function units(t, W) {
  const out = [], push = (id, m) => out.push({ id, i: m.index, e: m.index + m[0].length });
  let m, re = /([1-4]|일|이|삼|사|하나|둘|셋|넷)\s*(?:소대|분대)/g; while (m = re.exec(t)) push({ 일: 'p1', 하나: 'p1', 이: 'p2', 둘: 'p2', 삼: 'p3', 셋: 'p3', 사: 'p4', 넷: 'p4' }[m[1]] || 'p' + m[1], m);
  re = /수색\s*(?:분대|대|팀|조)|정찰\s*(?:분대|대|팀|조)|저격\s*(?:수|조|팀)|스나이퍼/g; while (m = re.exec(t)) push('rc', m);
  re = /박격포(?:반|대|분대|소대)?|화기\s*(?:소대|반|분대)|포반|포대/g; while (m = re.exec(t)) push('mt', m);
  re = /(?:전|모든|각)\s*(?:소대|분대|부대|병력|대원|중대)|전원|모두|전체|다들|다\s*같이|전부/g; while (m = re.exec(t)) push('all', m);
  re = /나머지(?:\s*(?:분대|소대|부대|병력|인원))?/g; while (m = re.exec(t)) push('rest', m);
  return out.sort((a, b) => a.i - b.i);
}
const GR = (c, n, s) => { let x = 'ABCDEFGH'.indexOf(c) * 50 + 25, y = n * 50 - 25; if (s) { x += ((s - 1) % 3 - 1) * 16.7; y += ((s - 1) / 3 | 0) * 16.7 - 16.7; } const w = G.wxy(x, y); return { x: w[0], y: w[1], name: c + n + (s ? '-' + s : ''), grid: 1, sub: s ? 1 : 0 }; };
// 둘레에서 가장 높은 땅
function top(x, y, r) { const M = G.M; let b = [x, y], bh = -99; for (let j = -r; j <= r; j += 2) for (let i = -r; i <= r; i += 2) { const X = x + i, Z = y + j; if (X < 6 || Z < 6 || X > 394 || Z > 294 || !M.walk[M.ci(X, Z)]) continue; const h = M.h(X, Z); if (h > bh) { bh = h; b = [X, Z]; } } return b; }
function places(t, W) {
  const T = W.T, out = [], used = [], put = (i, e, p) => { if (used.some(u => i < u[1] && e > u[0])) return; used.push([i, e]); out.push({ i, e, ...p }); }; let m, re;
  re = /(?:좌표\s*)(\d{3})[\s,-]*(\d{3})(?!\d)/g; while (m = re.exec(t)) { const w = G.wxy(Math.min(394, Math.max(6, +m[1])), Math.min(294, Math.max(6, +m[2]))); put(m.index, re.lastIndex, { x: w[0], y: w[1], name: '좌표 ' + m[1] + ' ' + m[2] }); }
  re = /(?:표적|목표물|적)\s*(\d+)(?!\s*(?:명|개|분대))(?:\s*번)?/g; while (m = re.exec(t)) { const k = W.view.enemies.find(e => e.n === +m[1]) || T.places.find(p => p.n === +m[1]); if (k) put(m.index, re.lastIndex, k.kd ? k : { x: k.x, y: k.y, name: '표적 ' + k.n }); else if (/^표적/.test(m[0])) put(m.index, re.lastIndex, { x: 0, y: 0, name: '표적 ' + m[1], miss: 1 }); }
  // 참호 번호: "2번 참호", "참호 2번"
  re = /(\d{1,2})\s*번\s*(?:(?:아군|적)\s*)?참호|참호\s*(\d{1,2})\s*번/g; while (m = re.exec(t)) { const q = G.M.tr9.find(q => q.no === +(m[1] || m[2])); if (q) put(m.index, re.lastIndex, { x: q.m[0], y: q.m[1], r: 14, t: 'trench', name: q.no + '번 참호', tno: q.no }); }
  re = /([A-Ha-h])\s*[-–]?\s*([1-6])(?!\d|\s*(?:소대|분대))(?:\s*(?:[-–]|의|다시)\s*([1-9])(?!\d|\s*(?:소대|분대)))?/g; while (m = re.exec(t)) put(m.index, re.lastIndex, GR(m[1].toUpperCase(), +m[2], +m[3] || 0));
  re = /(?:(?:가장|제일)\s*)?높은\s*(?:곳|고지대?|데|지점|지대|능선|자리)|관측\S*\s*좋은\s*(?:곳|자리|데|위치)|(?:잘|멀리)\s*보이는\s*(?:곳|자리|데)|고지대|감제\s*고지/g; while (m = re.exec(t)) put(m.index, re.lastIndex, { rel: [0, 0], high: 1, name: '높은 곳' });
  re = /(?:조금|살짝|약간|좀)만?\s*(?:더\s*)?(?=앞으로|전진|나아|이동|나가|올라)|앞으로\s*(\d{2,3})\s*(?:m|미터|M)/g; while (m = re.exec(t)) { const f = +m[1] || 25; put(m.index, re.lastIndex, { rel: [0, 0], fwd: f, name: `앞쪽 ${f}m` }); }
  re = /(?:조금|살짝|약간|좀)만?\s*(?:더\s*)?뒤로|뒤로\s*(\d{2,3})\s*(?:m|미터|M)/g; while (m = re.exec(t)) { const f = +m[1] || 25; put(m.index, re.lastIndex, { rel: [0, 0], fwd: -f, name: `뒤쪽 ${f}m` }); }
  re = /(\d{1,2})\s*번?\s*(?:건물|집|상가|가옥|빌딩)|건물\s*(\d{1,2})\s*번?(?!\s*분대)/g; while (m = re.exec(t)) { const i = G.M.buildings.findIndex(b => b.no === +(m[1] || m[2])); if (i >= 0) put(m.index, re.lastIndex, bp(i)); }
  re = /(^|[\s,.])(에이치|에이|비|씨|시|디|이|에프|지)\s*[-–]?\s*([1-6]|일|이|삼|사|오|육|원|투|쓰리|포|파이브|식스)(?=$|[\s,.]|로|으로|에|을|를|쪽|지역|지점)(?!\s*(?:소대|분대))/g; while (m = re.exec(t)) { if (m[0].trim() === m[2] + m[3] && /^(?:지원|이사|이일|이오|이이|이삼|시사|지사|지일|비오|시일)$/.test(m[2] + m[3])) continue; const c = KD[m[2]], n = KN[m[3]] || +m[3]; put(m.index + m[1].length, re.lastIndex, GR(c, n, 0)); }
  re = /(\d{2,3})\s*고지/g; while (m = re.exec(t)) { const p = T.places.find(p => p.name === m[1] + '고지'); if (p) put(m.index, re.lastIndex, p); else { const q = T.places.filter(p => p.t === 'hill').sort((a, b) => Math.abs(parseInt(a.name) - m[1]) - Math.abs(parseInt(b.name) - m[1]))[0]; if (Math.abs(parseInt(q.name) - m[1]) < 10) put(m.index, re.lastIndex, q); } }
  for (const p of T.places) if (!p.n) for (const n of [p.name, ...(p.alias || [])]) { re = new RegExp(n.split('').join('\\s*'), 'g'); while (m = re.exec(t)) put(m.index, re.lastIndex, p); }
  G.M.buildings.forEach((b, i) => { if (!b.nm) return; re = new RegExp(b.nm.replace(/\s/g, '').split('').join('\\s*'), 'g'); while (m = re.exec(t)) put(m.index, re.lastIndex, bp(i)); });
  re = /목표(?!물)(?:\s*(?:지점|지역))?|고지(?!대)/g; while (m = re.exec(t)) put(m.index, re.lastIndex, T.objective);
  out.sort((a, b) => a.i - b.i);
  // "표적 13과 10 사이"는 두 곳의 가운데다
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; if (!a.rel && !b.rel && /^\s*(?:번)?\s*(?:의\s*)?(?:사이|중간)/.test(t.slice(b.e)) && /^[\s,와과하고이랑]*$/.test(t.slice(a.e, b.i))) { const e = b.e + /^\s*(?:번)?\s*(?:의\s*)?(?:사이|중간)/.exec(t.slice(b.e))[0].length; out.splice(i - 1, 2, { i: a.i, e, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, mid: 1, name: josa(a.name, '과', '와') + ' ' + b.name + ' 사이' }); used.push([a.i, e]); i--; } }
  // "남쪽 다리"의 방향은 다리를 꾸미는 말이다
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i]; if (a.dir && !b.rel && /^\s*$/.test(t.slice(a.e, b.i)) && !/(?:으로|에)\s*$/.test(t.slice(a.i, a.e))) out.splice(i - 1, 1); }
  // "묘지 동쪽 능선", "읍내 표적 8", "G1 가장 높은 고지"는 한 곳이다
  for (let i = out.length - 1; i > 0; i--) { const a = out[i - 1], b = out[i], g = t.slice(a.e, b.i); if (!/^\s*(?:의|에서|에|안의?|쪽|에\s*있는)?\s*$/.test(g)) continue; if (/^[동서남북]+쪽/.test(b.name) && !b.rel) { out.splice(i, 1); used.splice(used.findIndex(u => u[0] === b.i), 1); } else if (/^표적/.test(b.name) && !/^표적/.test(a.name)) out.splice(i - 1, 1); else if (b.high && b.rel && !a.rel) { const q = top(a.x, a.y, a.grid ? a.sub ? 8 : 24 : 34); a.x = q[0]; a.y = q[1]; a.name += ' 높은 곳'; a.e = b.e; out.splice(i, 1); } }
  for (const o of out) { const s = t.slice(o.e, o.e + 9); m = /^\s*(?:의\s*)?(약간\s*|조금\s*|살짝\s*|좀\s*|바로\s*)?(북동|북서|남동|남서|북|남|동|서)(?:쪽|측|편|방)?(?=\s|으로|까지|에|을|의|,|$|사면|능선)/.exec(s); if (m && !/우회/.test(t.slice(o.e + m[0].length, o.e + m[0].length + 6))) { const d = G.DIRS.find(d => d[0] === m[2]), l = Math.hypot(d[1], d[2]), k = o.grid ? 16 : m[1] ? 15 : 30; o.dx = d[1] / l; o.dz = d[2] / l; o.ox = o.x; o.oy = o.y; o.x += d[1] / l * k; o.y += d[2] / l * k; o.name += ' ' + m[2] + '쪽'; delete o.b; used.push([o.e, o.e + m[0].length]); o.e += m[0].length; const r = /^\s*(?:의\s*)?(?:능선|언덕|봉우리|산(?=\s|에|으|을|$)|숲|둑)/.exec(t.slice(o.e, o.e + 7)); if (r) { const h = top(o.x, o.y, 22); if (!/숲|둑/.test(r[0])) { o.x = h[0]; o.y = h[1]; } o.name += ' ' + r[0].trim(); used.push([o.e, o.e + r[0].length]); o.e += r[0].length; } } }
  // "다리 왼쪽": 본부에서 목표를 바라볼 때의 왼쪽과 오른쪽
  for (const o of out) if (!o.rel) { m = /^\s*(?:의\s*)?(약간\s*|조금\s*|살짝\s*|좀\s*|바로\s*)?(왼|오른|좌|우)(?:쪽|측|편)(?=\s|으로|까지|에|을|의|,|$)/.exec(t.slice(o.e, o.e + 12)); if (m && !/우회|돌아/.test(t.slice(o.e + m[0].length, o.e + m[0].length + 7))) { const v = G.side9(W, m[2]), k = o.grid ? 16 : m[1] ? 15 : 28; o.x += v[0] * k; o.y += v[1] * k; o.name += /왼|좌/.test(m[2]) ? ' 왼쪽' : ' 오른쪽'; delete o.b; used.push([o.e, o.e + m[0].length]); o.e += m[0].length; } }
  // 앞, 뒤, 옆, 너머, 층과 옥상
  for (const o of out) { if (m = /^\s*(?:의\s*)?(종탑|탑\s*위|옥상|지붕(?!\s*집)|꼭대기|위층|[2-4]\s*층|[이삼사]\s*층|위(?=에|로|\s))(?:\s*창(?:가|문))?/.exec(t.slice(o.e, o.e + 12))) { o.up = /종탑|탑|옥상|지붕|꼭대기|위(?!층)/.test(m[1]) ? 9 : +m[1][0] || { 이: 2, 삼: 3, 사: 4 }[m[1][0]] || 2; used.push([o.e, o.e + m[0].length]); o.e += m[0].length; } if (m = /^\s*(?:을|를|의|쪽)?\s*(넘어|너머|건너편|앞|뒤편|뒤|옆)(?!장|따|산|쪽\s*산)/.exec(t.slice(o.e, o.e + 8))) { if (/넘어|너머|건너편/.test(m[1])) o.over = 1; else o.mod = m[1][0]; o.name += { 앞: ' 앞', 뒤: ' 뒤', 옆: ' 옆' }[o.mod] || ''; used.push([o.e, o.e + m[0].length]); o.e += m[0].length; } }
  // "주유소 북쪽 참호", "참호로": 그 근처에 실제로 있는 참호를 찾는다
  if (!t.includes('참호선')) for (const o of out) { const s = t.slice(o.e, o.e + 12); m = /^\s*(?:의\s*|에\s*있는\s*|쪽\s*|근처\s*)?(?:적\s*(?:의\s*)?)?참호(?!\s*파)/.exec(s); if (m) { let q = trench(o.x, o.y, o.dx === undefined ? 75 : 45); if (q && o.dx !== undefined && (q[0] - o.ox) * o.dx + (q[1] - o.oy) * o.dz < 0) q = null; if (!q && o.dx !== undefined) { o.miss = 1; o.name += ' 참호'; } if (q) { o.x = q[0]; o.y = q[1]; o.name += ' 참호'; o.t = 'trench'; } used.push([o.e, o.e + m[0].length]); o.e += m[0].length; } }
  re = /(?:강|냇물|냇가|개울|하천|개천|시내|물)\s*(?:을|를)?\s*(?=건너)/g; while (m = re.exec(t)) if (!/[가-힣]/.test(t[m.index - 1] || '')) put(m.index, re.lastIndex, { rel: [0, 0], water: 1, name: '강' });
  re = /적\s*(?:의\s*)?참호(?!선)/g; while (m = re.exec(t)) put(m.index, re.lastIndex, { rel: [0, 0], trench: 1, foe: 1, name: '적 참호' });
  re = /(?:건물\s*)?(?:([2-4])|([이삼사]))\s*층(?:\s*창(?:가|문))?|옥상|지붕\s*위/g; while (m = re.exec(t)) put(m.index, re.lastIndex, { rel: [0, 0], up: +m[1] || { 이: 2, 삼: 3, 사: 4 }[m[2]] || 9, name: '건물 위층' });
  re = /(?:가까운\s*)?참호(?=\s*(?:로|에|를|안|속|까지|쪽|앞|점령|확보|공격|이동|들어|방어|대기|엄폐|숨|기다|지켜))/g; while (m = re.exec(t)) put(m.index, re.lastIndex, { rel: [0, 0], trench: 1, name: '가까운 참호' });
  re = /(북동|북서|남동|남서|북|남|동|서)(?:쪽|측|방향?)(?:으로|에)?\s*(?:(\d+)\s*(?:미터|m|M)|(능선|언덕|봉우리|고지))?/g; while (m = re.exec(t)) { if (/^\s*(?:크게|멀리|넓게|빙|살짝|조금|좀)?\s*(?:빙\s*)?(?:우회|돌아|돌)/.test(t.slice(re.lastIndex))) continue; const d = G.DIRS.find(d => d[0] === m[1]), l = Math.hypot(d[1], d[2]), k = +m[2] || (m[3] ? 60 : 50); put(m.index, re.lastIndex, { rel: [d[1] / l * k, d[2] / l * k], high: m[3] ? 1 : 0, dir: m[2] || m[3] ? 0 : 1, name: m[3] ? m[1] + '쪽 ' + m[3] : m[1] + '쪽 ' + k + 'm' }); }
  re = /(왼|오른)쪽(?:으로|에)\s*(?:(\d+)\s*(?:미터|m|M))?/g; while (m = re.exec(t)) { if (/^\s*(?:크게|멀리|넓게|빙|살짝|조금|좀)?\s*(?:빙\s*)?(?:우회|돌|벌|퍼)/.test(t.slice(re.lastIndex)) || !G.side9) continue; const v = G.side9(W, m[1]), k = +m[2] || 40; put(m.index, re.lastIndex, { rel: [v[0] * k, v[1] * k], name: m[1] + '쪽 ' + k + 'm' }); }
  return out.sort((a, b) => a.i - b.i);
}
const bp = i => { const b = G.M.buildings[i]; return { x: b.x, y: b.z, r: 6, b: i, name: b.nm || b.no + '번 건물' }; };
// 물이나 철길 건너편: 분대가 있는 쪽의 반대편 땅
function across(p, c, T) {
  const M = G.M, line = p.name === '철길' && M.rail || M.creek, A = p.water ? null : [p.x, p.y]; let b = null, bd = 1e9; for (let i = 1; i < line.length; i++) for (let k = 0; k < 24; k++) { const a = line[i - 1], q = line[i], x = a[0] + (q[0] - a[0]) * k / 24, z = a[1] + (q[1] - a[1]) * k / 24; if (x < 8 || z < 8 || x > 392 || z > 292) continue; const d = A ? Math.hypot(x - A[0], z - A[1]) : Math.hypot(x - c.x, z - c.z) + .6 * Math.hypot(x - T.x, z - T.y); if (d < bd) { bd = d; b = [x, z, a, q]; } } if (!b || A && bd > 40) return p;
  const dx = b[3][0] - b[2][0], dz = b[3][1] - b[2][1], l = Math.hypot(dx, dz) || 1; let nx = -dz / l, nz = dx / l; if ((c.x - b[0]) * nx + (c.z - b[1]) * nz > 0) { nx = -nx; nz = -nz; } for (const k of [26, 32, 20, 40]) { const q = M.nearWalk(b[0] + nx * k, b[1] + nz * k); if (((q[0] - b[0]) * nx + (q[1] - b[1]) * nz) > 12) return { ...p, x: q[0], y: q[1], name: p.name + ' 건너편', rel: null }; } return p;
}
function trench(x, z, r) { let b = null, bd = r; for (const l of (G.M?.trenches || []).slice(0, G.M?.TN ? G.M.TN - 2 : 99)) for (let i = 1; i < l.length; i++) for (let k = 0; k <= 4; k++) { const px = l[i - 1][0] + (l[i][0] - l[i - 1][0]) * k / 4, pz = l[i - 1][1] + (l[i][1] - l[i - 1][1]) * k / 4, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; b = [px, pz]; } } return b; }
function parse(text, W, last, deep = 0) {
  let t = norm(text.trim()); if (!t) return null;
  // 부정과 회피를 가장 먼저 읽는다: "교전을 피해 전진"은 싸우지 말고 가라는 뜻이다
  const AV = []; t = t.replace(/(?:교전|전투|싸움)(?:을|를|은)?\s*(?:최대한\s*|가급적\s*)?(?:피해서?|피하고|피하면서|피하며|피해라|피하라|회피(?:하면서|하고|하며|해서|해라?|하라)?|하지\s*(?:말고|마라?|않고|않으면서)|안\s*하고|말고|중지(?:하고|해라?)?)(?!\s*(?:보고|상황|규모))|적(?:을|과의?|들을)\s*(?:최대한\s*)?(?:피해서?|피하고|피하면서|피해라)|쏘지\s*(?:말고|마라?|않고)|들키지\s*(?:말고|않게|않도록|않고|마라?)|싸우지\s*(?:말고|마라?|않고)/g, (m, i) => { AV.push(typeof i === 'number' ? i : 0); return ' '.repeat(m.length); });
  let delay = 0; t = t.replace(/(\d+|일|이|삼|오|십|이십|삼십)\s*(초|분)\s*(?:뒤|후|있다가?|이따가?|지나서|지나면)(?:에)?/g, (m, n, u) => { const v = +n || { 일: 1, 이: 2, 삼: 3, 오: 5, 십: 10, 이십: 20, 삼십: 30 }[n]; delay = v * (u === '분' ? 60 : 1); return ' '.repeat(m.length); });
  // 대대 포병: 부대가 아니라 대대본부에 부탁한다
  if (/155\s*(?:mm|㎜|미리|밀리)|백오십오\s*(?:mm|미리|밀리)?|포병|곡사포|자주포|대대[^,.]*(?:포격|화력|사격|포\s*지원)/i.test(t)) { const s = t.replace(/대대\s*(?:본부)?(?:에게|한테|에)?/g, m => ' '.repeat(m.length)), p = places(s, W).filter(p => !p.rel); return [{ ids: ['hq'], steps: [{ act: 'arty', place: p[0] || null }], spread: null, report: false, delay }]; }
  if (/드론/.test(t) && /판처|대전차/.test(t) && !/정찰/.test(t)) { const P = places(t, W).filter(p => !p.rel), own = G.P3.filter(i => W.byId[i]?.men.some(m => m.state === 'ok' && m.pz > 0)); return [{ ids: [G.drU(W)], steps: [{ act: 'dstrike', place: P[0] || null }] }, ...own.map(i => ({ ids: [i], steps: [{ act: 'pzf', place: P[0] || null, vis: !P[0] }] }))]; }
  // "1,2,3분대", "1·2분대", "1 2 3분대", "1~3분대"를 하나씩 풀어 쓴다
  const DN = { 일: 1, 이: 2, 삼: 3, 사: 4 }, dn = c => +c || DN[c]; t = t.replace(/(?<![\dA-Ha-h.\-가-힣])(?<!(?:표적|목표물|좌표|적)\s*)([1-4])\s*(?:~|∼|-|부터|에서)\s*([1-4])\s*(?:까지\s*)?(?=분대|소대)/g, (_, a, b) => { const l = []; for (let i = +a; i <= +b; i++) l.push(i); return l.map(i => i + '분대').join(', ').replace(/분대$/, ''); });
  t = t.replace(/(?<![\dA-Ha-h.\-가-힣])(?<!(?:표적|목표물|좌표|적)\s*)((?:[1-4일이삼사]\s*(?:분대|소대)?\s*(?:,|\.|·|ㆍ|・|\/|&|\+|와|과|하고|이랑|랑|및|그리고)?\s*)+)([1-4일이삼사])\s*(?=분대|소대)/g, (z, a, b) => { const l = [...a.replace(/분대|소대|그리고|하고|이랑|랑|와|과|및/g, ' ').matchAll(/[1-4일이삼사]/g)].map(m => dn(m[0])); return l.map(i => i + '분대, ').join('') + dn(b); });
  // "2분대 수색조의 후퇴를 엄호해": 후퇴는 다른 부대가 하는 일이고, 할 일은 엄호다
  t = t.replace(/(?:후퇴|철수|퇴각|이동|전진|공격|돌격|진입|기동|정찰|우회|접근|복귀|도하|탈출)(?:하는\s*(?:것|거|걸|동안|데)?|하도록|할\s*수\s*있게)?\s*(을|를)?\s*(?=(?:엄호|화력\s*지원))/g, (m, j, i) => j || /하|할/.test(m) || /(?:분대|수색조|수색대|박격포반)(?:의|를|이|가)?\s*$/.test(t.slice(0, i)) ? ' '.repeat(m.length) : m);
  const PZ = /판처|대전차|로켓/.test(t), pzAll = PZ && /전부|모두|모조리|남은|있는\s*대로|두\s*발|2\s*발|다\s*(?:쏴|쏘|발사|써|갈겨|날려|퍼부)/.test(t), pzVis = PZ && /(?:보이는|발견한|눈에\s*띄는)\s*(?:적|놈|표적)/.test(t); if (PZ) t = t.replace(/전부|모두|모조리/g, m => ' '.repeat(m.length));
  let ex = []; t = t.replace(/([1-4])\s*(?:분대|소대)\s*(?:만\s*)?(?:은|는|을|를)?\s*(?:빼고|제외하고|제외한|제외|말고)\s*/g, (_, n) => (ex.push('p' + n), '')); if (/수색(?:조|대|분대)(?:는|를)?\s*(?:빼고|제외|말고)/.test(t)) t = t.replace(/수색(?:조|대|분대)(?:는|를)?\s*(?:빼고|제외하고|제외한|제외|말고)\s*/, '');
  const us = units(t, W), subj = [], obj = []; { const m = !us.length && (/(?:^|[\s,])분대(?=[\s,는은가이도]|$)/.exec(t) || /(?:[4-9]|\d\d)\s*(?:분대|소대)/.exec(t)); if (m) return [{ ids: [], steps: [], need: { w: m[0].trim(), who: 1 }, spread: null }]; }
  for (const [q, u] of us.entries()) { const a = t.slice(u.e, u.e + 8); if (u.id === 'all' && q && t.slice(us[q - 1].e, u.i).replace(/[\s,]/g, '') === '' && us[q - 1].id !== 'all') continue; (/^\s*(?:을|를|의|쪽|에게|있는|뒤(?!로)|옆|방향|위치로|(?:와|과|이랑|랑|에)\s*(?:합류|지원|붙))/.test(a) ? obj : /^\s*(?:지원|도와|도우|합류|따라)/.test(a) && subj.length ? obj : subj).push(u); }
  if (!subj.length && obj.length && !t.slice(0, obj[0].i).trim() && /^\s*(?:옆|앞|뒤|쪽|방향|있는)/.test(t.slice(obj[0].e)) && !/지원|엄호|따라|합류|도와|붙어/.test(t)) subj.push(obj.shift());
  if (subj.length > 1) for (let i = subj.length - 1; i >= 0; i--) if (subj[i].id === 'mt' && /^\s*(?:사격|포격|연막)/.test(t.slice(subj[i].e)) && subj.length > 1 && !/[,.]|고|며/.test(t.slice(subj[i - 1]?.e ?? 0, subj[i].i)) && i > 0 && t.slice(subj[i - 1].e, subj[i].i).trim().length < 2) subj.splice(i, 1);
  { const k = subj.length; if (k > 1 && obj.length === 0 && /^\s*(?:엄호|지원|따라|쪽)/.test(t.slice(subj[k - 1].e)) && /^\s*(?:는|은|가|이|도)?\s*$/.test(t.slice(subj[k - 2].e, subj[k - 1].i))) obj.push(subj.pop()); } // "2분대 1분대 엄호해"
  const groups = []; let cur = null;
  if (!subj.length && /연막|포탄|포격|박격포/.test(t)) subj.push({ id: 'mt', i: 0, e: 0 }); // 부대를 안 부르고 포를 찾으면 박격포반
  if (!subj.length) groups.push(cur = { ids: last ? [].concat(last) : [], a: 0, implied: true });
  subj.forEach((u, i) => { if (cur && t.slice(subj[i - 1].e, u.i).replace(/[\s,.와과랑이및하고그리고]/g, '') === '') { cur.ids.push(u.id); cur.a = u.e; } else groups.push(cur = { ids: [u.id], a: i ? u.e : 0, at: u.i }); });
  let redo = null; const out = groups.map((g, i) => { let heard = null;
    const end = groups[i + 1]?.at ?? t.length, avoid = AV.some(k => (k >= g.a || !i) && k < end), s = t.slice(0, end), ps = places(t, W).filter(p => p.i >= g.a && p.i < end), vs = [], used = subj.map(u => [u.i, u.e]).concat(ps.map(p => [p.i, p.e]));
    for (const [act, re] of VERBS) { re.lastIndex = g.a; let m; while (m = re.exec(s)) { const e = m.index + m[0].length; if (used.some(u => m.index < u[1] && e > u[0])) continue; used.push([m.index, e]); vs.push({ act, i: m.index }); } }
    vs.sort((a, b) => a.i - b.i); for (let k = vs.length - 1; k > 0; k--) if (vs[k].act === vs[k - 1].act && !ps.some(p => p.i > vs[k - 1].i)) vs.splice(k, 1);
    const seg = s.slice(g.a), hasB = /건물|상가|가옥|주택|빌딩|집(?=\s|으로|에|을|안|$)|(?:학교|상점)\s*안/.test(seg), fast = /빨리|신속|전속|서둘|즉시|급히|최대한\s*속|뛰어|돌격/.test(seg), quiet = /조용|은밀|몰래|조심|들키|숨어|기도비닉|살금|소리\s*없이|눈에\s*띄지/.test(seg), ob = obj.find(o => o.i >= g.a && o.i < end); let ids = [...new Set(g.ids.flatMap(id => id === 'all' ? G.P3 : id === 'rest' ? G.P3.filter(q => !groups.some(o => o.ids.includes(q))) : [id]))].filter(id => !ex.includes(id)); const spread = /퍼져|퍼지|퍼뜨|흩어|산개|전개|벌려|벌리|넓게(?!\s*(?:빙\s*)?(?:우회|돌))|간격|나눠|나누어|나뉘|분산|일렬|횡대|한\s*줄/.test(seg) || /남북(?:으로|\s|방향)|동서(?:로|\s|방향)|좌우로/.test(seg) ? /남북/.test(seg) ? 'NS' : /동서/.test(seg) ? 'EW' : 'X' : null, isM = ids.length === 1 && ids[0] === 'mt';
    let steps = [], pi = 0, side = null, m;
    if (m = /(왼|좌|오른|우|북동|북서|남동|남서|북|남|동|서)(?:쪽|측|편)?(?:으로|에서|을|를)?\s*(?:(?:크게|멀리|넓게|빙|살짝|조금|좀)\s*)*(?:우회|돌)/.exec(seg)) side = m[1][0] === '왼' || m[1] === '좌' ? 'L' : m[1] === '오른' || m[1] === '우' ? 'R' : m[1];
    vs.forEach((v, q) => { let p = null; while (pi < ps.length && ps[pi].i < v.i) { if (p) steps.push({ act: isM || /^표적/.test(p.name) && ['attack', 'snipe', 'fire', 'smoke', 'cover'].includes(v.act) ? v.act : 'via', place: p, fast, quiet, over: p.over ? 1 : 0 }); p = ps[pi++]; } if (!p && q === vs.length - 1 && pi < ps.length) p = ps[pi++]; steps.push({ act: v.act, place: p, fast, quiet, side, unit: ob?.id, over: p?.over ? 1 : p && /^(?:을|를|\s)*건너/.test(s.slice(p.e)) && (p.water || /다리|철길|냇|개울|강/.test(p.name)) ? 1 : 0 }); });
    if (!vs.length && spread && !isM) steps.push({ act: 'defend', place: ps[0], fast, quiet }); else if (!vs.length && ps.length && !REPORT.test(seg)) for (const p of isM ? ps : [ps[0]]) steps.push({ act: isM ? 'fire' : 'move', place: p, fast, quiet, bare: !isM });
    if (isM) steps = steps.filter(s => ['fire', 'smoke', 'holdfire', 'halt', 'move', 'cover', 'attack', 'retreat', 'via', 'defend', 'qclear'].includes(s.act)).map(s => ['cover', 'attack', 'join'].includes(s.act) ? { ...s, act: 'fire' } : s.act === 'via' || s.act === 'defend' && s.place ? { ...s, act: 'move' } : s).filter(s => s.act !== 'defend').slice(0, 5);
    if (isM) { const mv = /이동|옮겨|옮기|가서|가고|변경|교체/.test(seg);
      if (/자동|알아서|스스로|자율/.test(seg)) steps = [{ act: /중지|멈춰|그만|하지\s*마|해제/.test(seg) ? 'autooff' : 'auto', place: null, fol: /따라|이동하면서|옮기면서|옮겨\s*(?:가며|다니)/.test(seg) ? 1 : 0 }];
      else if (ps.length && /쏠\s*수\s*있|닿(?:게|도록|는)|사거리\s*(?:안|내)|사격\s*가능/.test(seg) && mv) steps = [{ act: 'move', place: ps[ps.length - 1], reach: 1 }];
      else if (/기관총/.test(seg) && !ps.length) steps = [{ act: /연막/.test(seg) ? 'smoke' : 'fire', place: null, mgp: 1 }];
      else if (/고폭/.test(seg) && !steps.some(s => s.act === 'fire')) steps.push({ act: 'fire', place: ps[ps.length - 1] || null }); }
    if (!isM && /진입|들어가|들어갈|안으로/.test(seg)) for (const s of steps) if (s.act === 'move' && s.place && !s.place.rel && s.place !== W.T.objective && s.place.name !== W.T.objective.name && s.place.t !== 'village' && s.place.t !== 'farm' && s.place.t !== 'road' && !/참호|고지/.test(s.place.name) && G.M?.buildings.some(b => b.doors.length && Math.hypot(b.x - s.place.x, b.z - s.place.y) < 17)) s.act = 'clear';
    for (const s of steps) if (s.act === 'recon' && !s.place) { if (/주변|근처|주위|둘레|인근|사방/.test(seg)) s.around = 1; else s.fresh = 1; }
    // 드론, 판처파우스트는 무기를 부르면 그 무기로 하는 일로 읽는다
    if (/드론|무인기/.test(seg)) { const D9 = G.drL(W, ids), nD = /([1-4]|한|두|세|네)\s*대(?!\S*본부|대)/.exec(seg), fu = ids.length && !g.implied && !D9.length ? ids[0] : 0; ids = D9.length > 1 && !g.implied ? D9 : [G.drU(W, ids)]; steps = [{ n: nD ? +nD[1] || { 한: 1, 두: 2, 세: 3, 네: 4 }[nD[1]] : 0, forU: fu, act: /복귀|돌아와|돌아오|불러|회수|철수/.test(seg) ? 'dback' : /공격|때려|때리|자폭|폭격|박아|박어|꽂아|날려|없애|처치|제거|쏴|쏘아|타격|잡아|부숴|부셔|터뜨|터트|죽여|점령|갈겨|조져|파괴|격파|직격|공습|보내\s*버려|(?:쳐|치)(?!다)(?=\s*$|\s*[.,!~]|라|줘|자|고|세|십)/.test(seg) || /표적\s*\d+\s*(?:번)?\s*(?:에|한테|에게|로|으로)?\s*드론/.test(seg) && !/정찰|살펴|확인|찾|감시/.test(seg) ? 'dstrike' : 'drecon', place: ps[ps.length - 1] || null }]; vs.length = 1; }
    else if (/판처파우스트|판처|대전차|로켓/.test(seg) && /자유롭게|알아서|필요하면|자율|(?:쓰|쏘|사용하)지\s*(?:마|말)|아껴|금지/.test(seg)) { steps = [{ act: 'pzfree', on: /지\s*(?:마|말)|아껴|금지/.test(seg) ? 0 : 1 }]; if (g.implied || !ids.some(i => W.byId[i]?.kit === 'pz')) ids = G.P3.filter(i => W.byId[i]?.kit === 'pz'); vs.length = 1; }
    else if (/판처파우스트|판처|대전차|로켓/.test(seg)) { steps = [{ act: 'pzf', place: ps[ps.length - 1] || null, all: pzAll, vis: pzVis }]; const own = G.P3.filter(i => W.byId[i]?.men.some(m => m.state === 'ok' && m.pz > 0)); if (g.implied || !ids.length || g.ids.includes('all') || !ids.some(i => own.includes(i)) && g.implied) ids = !own.length ? ['p1'] : pzAll || g.ids.includes('all') ? own : ids.some(i => own.includes(i)) ? ids.filter(i => own.includes(i)) : [own[0]]; vs.length = 1; }
    else if (/열상|열화상|열\s*감지|적외선|서멀/.test(seg)) { ids = ['rc']; steps = [{ act: 'thermal', place: ps[ps.length - 1] || null }]; vs.length = 1; }
    else if (!isM && /보급|재보급|(?:탄약|총알|탄창|실탄|수류탄|유탄)[^,.]*?(?:채우|채워|보충|받아|받으|챙겨|가져|충전)/.test(seg) && !(ps.length && /공격|제압|점령/.test(seg))) { steps = [{ act: 'resup', place: null }]; vs.length = 1; }
    // 따라가며 엄호, 박격포반 지키기
    if (!isM && (/(?:따라|쫓아)(?:가|오|붙|다니)?[^,.]*(?:엄호|지원|보호|지켜)|(?:엄호|보호|지원)(?:하면서|하며|하고|해)?\s*(?:뒤?따라|뒤따|같이\s*가|함께\s*가)/.test(seg) || ob?.id === 'mt' && steps.some(s => ['cover', 'defend', 'join'].includes(s.act)))) { const u = ob?.id || (i && [].concat(groups[i - 1].ids)[0]) || [].concat(last || []).find(x => !ids.includes(x)) || (ids.includes('rc') ? 'p1' : 'rc'); steps = [{ act: 'follow', unit: u === 'all' ? 'p1' : u, place: null }]; ids = ids.filter(x => x !== steps[0].unit); vs.length = 1; }
    // 뒤를 노리는 공격
    if (!isM && /뒤(?:를|에서|로|쪽(?:을|에서|으로))?\s*(?:노려|노리|치고|쳐|공격|붙|급습|기습)|배후|뒤통수/.test(seg)) { let s = steps.filter(s => s.place).pop() || steps[steps.length - 1]; if (!s || s.act === 'flank' && !s.place) { s = steps[steps.length - 1] || {}; s.place ||= ps[ps.length - 1] || null; if (!steps.length) steps.push(s); } if (s) { s.act = 'attack'; s.rear = 1; s.wide = 1; s.side = side || s.side || 'L'; s.place ||= ps[ps.length - 1] || null; steps = steps.filter(k => k === s || k.act !== 'flank' && !(k.act === 'retreat' && !k.place)); } }
    // 건물 위층, 종탑, 옥상
    for (const s of steps) if (s.place?.up && ['move', 'defend', 'recon', 'cover', 'clear', 'attack', 'snipe', 'ambush', 'via'].includes(s.act) && !isM) s.act = 'climb'; else if (s.place?.b !== undefined && !s.place.mod && ['move', 'defend', 'attack', 'recon'].includes(s.act) && !isM) s.act = 'clear';
    if (/도하|(?:강|냇물|개울|하천)(?:을|를|으로)?\s*(?:그냥\s*|바로\s*)?건너/.test(seg)) for (const s of steps) s.ford = 1;
    { const m = /(\d)\s*번째?\s*(?:예약|명령)?\s*(?:취소|지워)/.exec(seg); if (m && steps.some(s => s.act === 'qclear')) steps = [{ act: 'qclear', n: +m[1] }]; else if (steps.some(s => s.act === 'qclear')) steps = [{ act: 'qclear' }]; }
    let ask = null; if (ids[0] !== 'hq') { const S = [...seg].map((c, k) => used.some(u => k + g.a >= u[0] && k + g.a < u[1]) ? ' ' : c).join(''); for (const w0 of S.split(/[\s,.!?~]+/)) { const w = (w0.length > 2 ? w0.replace(JO, '') || w0 : w0).replace(/(?<=..)으$/, ''); if (w.length < 2 || STOP.test(w) || STOP.test(w0) || /\d/.test(w) || KNOWN.some(n => w.includes(n))) continue; const a = jamo(w); let b = null; for (const n of UNW) { if (Math.abs(n.length - w.length) > 1) continue; const q = jamo(n), d = lev(a, q); if (d <= Math.max(1, Math.floor(q.length * .3)) && (!b || d < b.d)) b = { d, n }; } if (b && !W.noask) { ask = { w, p: b.n, u: 1, fix: t.replace(w, b.n) }; break; } } }
    if (ask && deep < 2 && !/판처|드론/.test(ask.p)) { const P = parse(text.includes(ask.w) ? text.replace(ask.w, ask.p) : ask.fix, W, last, deep + 1); if (P && !P.some(g => g.need)) { redo = P; ask = null; } }
    if (ask); else if (!ps.length && steps.some(s => ['attack', 'move', 'recon', 'defend', 'snipe', 'cover', 'flank', 'drecon', 'dstrike', 'pzf', 'ambush', 'clear', 'fire'].includes(s.act))) { const S = [...seg].map((c, k) => used.some(u => k + g.a >= u[0] && k + g.a < u[1]) ? ' ' : c).join(''), f = Math.min(...vs.map(v => v.i)) - g.a; W.near1 = S.slice(0, Number.isFinite(f) ? f : S.length).trim().split(/[\s,.]+/).pop(); const q = guess(S, W), big = steps.some(s => ['pzf', 'dstrike'].includes(s.act)); if (q?.best && !q.amb && !big) { const s = steps.find(s => !s.place && !['firefree', 'holdfire'].includes(s.act)) || steps[steps.length - 1]; s.place = q.best.p; heard = q.best.p.name; } else if (q?.best) ask = { w: q.best.w, p: q.best.p.name, amb: q.amb && q.amb.name, fix2: q.amb && t.replace(new RegExp(q.best.w + '으?로'), ro(q.amb.name)).replace(q.best.w, q.amb.name), fix: t.replace(new RegExp(q.best.w + '으?로'), ro(q.best.p.name)).replace(q.best.w, q.best.p.name) }; else if (q?.unk && !obj.length && !hasB) ask = { w: q.unk }; }
    else if (!ps.length && !steps.length && !vs.length && ids.length && !g.implied && !REPORT.test(seg)) { const S = [...seg].map((c, k) => used.some(u => k + g.a >= u[0] && k + g.a < u[1]) ? ' ' : c).join(''); W.near1 = ''; const q = guess(S, W), act = isM ? 'fire' : 'move'; if (q?.best && !q.amb) { steps.push({ act, place: q.best.p, fast, quiet, bare: !isM }); heard = q.best.p.name; } else if (q?.best) ask = { w: q.best.w, p: q.best.p.name, amb: q.amb.name, fix: t.replace(q.best.w, q.best.p.name), fix2: t.replace(q.best.w, q.amb.name) }; else if (q?.unk) ask = { w: q.unk }; }
    if (ids.length === 1 && ids[0] === 'rc') { if (/저격\s*수|스나이퍼/.test(s.slice(g.at || 0))) steps = steps.map(s => ['cover', 'attack', 'fire', 'firefree'].includes(s.act) ? { ...s, act: 'snipe' } : s); steps = steps.flatMap(s => { const p = s.act === 'snipe' && ps.find(p => p.name === s.place?.name); return p && !/^표적/.test(p.name) && /^\s*쪽?\s*(?:에서|(?:으로|로|에)\s*(?:가|올라))/.test(t.slice(p.e)) ? [{ ...s, act: 'move' }, { ...s, place: null }] : [s]; }); }
    // 수색조는 네 명뿐이다. "공격"은 거리를 두고 쏘는 것이고, "점령"이라고 할 때만 들어간다
    if (ids.length === 1 && ids[0] === 'rc' && !/점령|확보|탈환|소탕|장악|돌격|돌파|들어가|진입/.test(seg)) steps = steps.map(s => s.act === 'attack' ? { ...s, act: 'snipe', far: 1 } : s);
    if (!ids.every(i => i === 'rc')) steps = steps.map(s => s.act === 'snipe' ? { ...s, act: 'cover' } : s);
    if (avoid) steps = steps.filter(s => !['holdfire', 'halt'].includes(s.act)); const fl = steps.findIndex(s => s.act === 'flank'); if (fl >= 0) { const f = steps[fl]; if (steps[fl + 1]) { steps[fl + 1].side = side || 'L'; steps[fl + 1].wide = /크게|멀리|넓게|빙/.test(seg); if (!steps[fl + 1].place) steps[fl + 1].place = f.place; steps.splice(fl, 1); } else { f.act = 'move'; f.side = side || 'L'; } }
    steps = steps.map(s => s.act === 'via' ? { ...s, act: 'move', via: 1 } : s.act === 'fire' && !isM ? { ...s, act: s.place || s.unit ? 'cover' : 'firefree' } : s).filter((s, k, a) => !(s.act === 'halt' && a.some(z => z.act === 'holdfire')) && !(s.act === 'move' && !s.place && !s.unit && a.length > 1) && !(s.act === 'cover' && !s.place && !s.unit && k && ['cover'].includes(a[k - 1].act)));
    if (steps.length > 1) steps = steps.filter((s, k, a) => !(s.act === 'halt' && (k === 0 || ['defend', 'ambush', 'snipe'].includes(a[k - 1].act) && !s.place)));
    for (const s of steps) if (s.act === 'halt' && s.place) s.act = 'defend'; // "다리에서 대기"
    for (let k = 1; k < steps.length; k++) { const a = steps[k - 1], s = steps[k]; if (s.act === 'halt' && a.place) s.act = 'defend'; if (!s.place && !s.unit && a.place && ['defend', 'ambush', 'attack', 'recon', 'clear', 'cover'].includes(s.act)) { s.place = a.place; if (a.act === 'move' && !a.via) { s.side ||= a.side; s.fast ||= a.fast; steps.splice(--k, 1); } } } // "다리로 가서 지켜"
    if (spread && steps.length === 1 && steps[0].act === 'move' && steps[0].place) steps[0].act = 'defend';
    if (steps.length === 2 && steps[0].act === 'recon' && !steps[0].place && steps[1].act === 'move' && steps[1].place) steps = [{ ...steps[0], place: steps[1].place }]; // "적 없는지 확인하면서 다리로 가"
    if (hasB && !isM && steps.length && steps.every(s => ['firefree', 'cover', 'move', 'join'].includes(s.act))) steps = [{ act: 'clear', place: ps[0], fast, quiet }];
    if (i) for (const s of steps) if (s.act === 'join' && !s.unit && !s.place) s.unit = [].concat(groups[i - 1].ids)[0]; // "2, 3분대는 뒤따라가"
    if (hasB && !isM) { const k = steps.findLastIndex(s => ['attack', 'move', 'defend', 'cover'].includes(s.act) || s.act === 'recon' && !(s.place || ps.length)); if (k >= 0) { if (steps[k].act !== 'cover') { steps[k].act = 'clear'; if (!steps[k].place && steps[k - 1]?.place) { steps[k].place = steps[k - 1].place; steps.splice(k - 1, 1); } } } else if (!steps.length && !REPORT.test(seg)) steps.push({ act: 'clear', place: ps[0], fast, quiet }); }
    if (g.ids.includes('all') && /(?:전|모든)\s*(?:부대|병력|중대|대원)|전원|모두|전체|다들|전부/.test(t) && steps.every(s => ['aid', 'holdfire', 'firefree', 'retreat', 'halt'].includes(s.act)) && !ids.includes('rc')) ids.push('rc');
    if (avoid) { if (!steps.length || isM) steps = [{ act: isM ? 'holdfire' : 'avoid', place: null }]; for (const s of steps) s.av = 1; }
    if (steps.length > 5) steps = steps.slice(0, 5); const report = REPORT.test(seg) && !steps.length;
    return { heard, delay, force: /그냥|무조건|어떻게든|상관\s*(?:없이|말고)|강행/.test(seg) ? 1 : 0, ids, need: ask, spread, implied: g.implied, steps, report, ask: /피해|몇\s*명/.test(seg) ? 'loss' : /적/.test(seg) ? 'enemy' : /어디|위치/.test(seg) ? 'pos' : /탄약/.test(seg) ? 'ammo' : 'all', append: (a => !!a && seg.slice(0, a.index).trim().length < 7)(/(?:이어서|그\s*다음|다음에|다음으로|추가로|그\s*후|그리고\s*나서|도착하면|끝나면|끝내고|마치면)/.exec(seg)) || /예약(?!\s*취소)/.test(seg) };
  });
  if (redo) return redo;
  for (let i = out.length - 1; i--;) for (const s of out[i].steps) if (s.bare && out[i + 1].steps[0] && !['via', 'halt'].includes(out[i + 1].steps[0].act)) { s.act = out[i + 1].steps[0].act; if (s.act === 'fire') s.act = 'cover'; } // "1분대 표적 1, 2분대 표적 2 공격"
  return out;
}
const L = { move: '이동', attack: '공격', defend: '방어', recon: '정찰', retreat: '후퇴', halt: '정지', cover: '엄호', join: '합류', ambush: '매복', holdfire: '사격 중지', firefree: '자유 사격', fire: '포격', smoke: '연막', clear: '건물 점령', snipe: '저격', aid: '부상자 조치', resup: '탄약 보급', thermal: '열상 탐지', follow: '따라가며 엄호', avoid: '교전 회피', climb: '배치', auto: '표적마다 사격 건의', autooff: '사격 건의 중지', mtadv: '사거리까지 전진해 지원', pol1: '무기 자유 사용', pol0: '무기 아껴 쓰기', qclear: '예약 취소', pzfree: '판처파우스트 자유 사용', pzf: '판처파우스트 사격', c4: 'C4 폭파', via: '경유', drecon: '드론 정찰', dstrike: '드론 공격', dback: '드론 복귀' };
const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1); if (c >= 0xAC00 && c <= 0xD7A3) return w + ((c - 0xAC00) % 28 ? a : b); return w + (/[013678m]$/.test(w) ? a : b); };
const ro = w => { const c = w.charCodeAt(w.length - 1), j = (c - 0xAC00) % 28; return w + (c >= 0xAC00 ? (j && j !== 8 ? '으로' : '로') : /[036]$/.test(w) ? '으로' : '로'); };
function say(s, W) { // 명령 한 단계를 말로
  const p = s.place?.name, side = s.side ? ({ L: '왼쪽', R: '오른쪽' }[s.side] || s.side + '쪽') + '으로 우회해 ' : '', un = s.unit && W.byId[s.unit]?.name, mo = s.quiet ? '은밀히 ' : s.fast ? '신속히 ' : '';
  switch (s.act) {
    case 'move': return side + (p ? ro(p) + ' ' : un ? un + ' 쪽으로 ' : '') + mo + '이동'; case 'retreat': return (p ? ro(p) + ' ' : '') + '후퇴';
    case 'join': return un ? G.josa(un, '과', '와') + ' 합류' : (p || '') + ' 지원'; case 'cover': return !un && /^표적/.test(p || '') ? p + ' 사격' : (un || p || '전방') + ' 엄호'; case 'defend': case 'ambush': return (p ? p + '에서 ' : '현 위치 ') + L[s.act];
    case 'halt': case 'holdfire': case 'firefree': return L[s.act]; case 'follow': return (un ? un + ' ' : '') + L[s.act]; default: return side + mo + (p ? p + ' ' : '') + (L[s.act] || '실시');
  }
}
// 마무리: 탑과 옥상 배치를 '올라가기'로 바꾸고, 같은 부대에 두 번 내려간 명령을 하나로 합친다
function fin(text, W, last) {
  const P = parse(text, W, last); if (!P) return P; const T = G.M.towers || [];
  for (const g of P) { if (g.ids[0] === 'mt' || g.ids[0] === 'hq') continue; for (const s of g.steps) if (s.place) { if (!s.place.up && /올라(?:가|서)|위에서/.test(text) && T.some(w => Math.hypot(w.x - s.place.x, w.z - s.place.y) < 14)) s.place.up = 9; if (s.place.up && ['move', 'defend', 'recon', 'cover', 'clear', 'attack', 'snipe', 'ambush', 'via'].includes(s.act)) s.act = 'climb'; } g.steps = g.steps.filter((s, k, a) => !(k && s.act === a[k - 1].act && s.act === 'climb' && a[k - 1].place.name === s.place.name)); }
  return P.filter((g, i) => !(i && !g.report && String(g.ids) === String(P[i - 1].ids) && g.steps.every(s => !s.place && P[i - 1].steps.some(q => q.act === s.act || q.act === 'climb'))));
}
// 이미 아는 말인지. 아는 말은 소리가 비슷한 다른 말로 바꾸지 않는다
G.knownW = w => { const v = w.length > 2 ? w.replace(JO, '') || w : w; return STOP.test(w) || STOP.test(v) || KNOWN.some(n => w.includes(n)) || VERBS.some(([, re]) => { re.lastIndex = 0; const m = re.exec(w); re.lastIndex = 0; return m && m[0].length > 1 && !m.index; }) || REPORT.test(w); };
Object.assign(G, { topOf: top, bldPlace: bp, parseOrder: fin, normOrder: norm, placesOf: places, trenchNear: trench, across, sayStep: say, josa, ro });
})(typeof window === 'undefined' ? globalThis : window);
