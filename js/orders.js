// 명령을 부대, 행동, 대상, 순서, 무기 사용 방침, 강행 여부로 나눠 읽는다. 한 가지 일의 세부는 parse.js가 읽는다
(function (G) {
const base = G.parseOrder, SQ = ['p1', 'p2', 'p3', 'p4', 'rc'], UN = { '1분대': 'p1', '2분대': 'p2', '3분대': 'p3', '4분대': 'p4', '수색조': 'rc', '박격포반': 'mt' };
const SYN = G.SYN; // hear.js 의 같은 뜻 표현
const esc9 = s => s.replace(/\s+/g, '\\s*'), SYNR = Object.entries(SYN).map(([k, s]) => [new RegExp('(^|[\\s,])(?:' + s.split('|').sort((a, b) => b.length - a.length).map(esc9).join('|') + ')(?=$|[\\s,.!?])', 'g'), '$1' + k]);
// 표현을 기본 말로 바꾼다. "건물 날려 버려"는 분대에게는 C4, 박격포에게는 포격이다
const syn = t => { t = t.replace(/(^|[\s,])(십?[일이삼사오육칠팔구]|[이삼사오육]십[일이삼사오육칠팔구]?|십)\s*번\s*(?=건물|참호|집)/g, (_, a, n) => { const D = '영일이삼사오육칠팔구', i = n.indexOf('십'); return a + (i < 0 ? D.indexOf(n) : (i ? D.indexOf(n[0]) : 1) * 10 + (n[i + 1] ? D.indexOf(n[i + 1]) : 0)) + '번 '; }); if (/왜|말고/.test(t)) return t; if (!/빅터|박격|K-?9|자주포/.test(t)) t = t.replace(/((?:건물|집|벙커)(?:을|를|에|에다)?)\s+(?:날려\s*(?:버려|줘)?|터뜨려(?:\s*버려)?|터트려|(?:고)?폭탄\s*(?:설치|투척)\S*|폭탄으로\s*\S+|무너뜨려)(?=$|[\s,.!?])/g, '$1 C4 폭파'); if (/표적/.test(t)) t = t.replace(/교전(?:해|하라|해라|해 줘)(?=$|[\s.!])/, '공격'); t = t.replace(/(?:서둘러|급히|얼른|빨리)\s+가(?:라|자|줘)?(?=$|[\s.!])/, '신속히 이동'); t = t.replace(new RegExp('(' + UX + '\\S*\\s+' + UX + ')(?:을|를)?\\s+지켜(?:\\s*(?:줘|주라)|라)?(?=$|[\\s.!])'), '$1 엄호').replace(/수류탄(?:을|를)?(?:\s*(?:써|사용|사용해|까))?(?=\s*[.!]*$)/, '수류탄 투척').replace(/(^|\s)유탄(?:을|를)?(?:\s*(?:써|사용|사용해))?(?=\s*[.!]*$)/, '$1유탄 사격'); for (const [r, k] of SYNR) t = t.replace(r, k); return t; };
const TRN = G.TRN = () => G.M?.places?.some(p => p.name === '아군 참호') ? '아군 참호' : '가까운 참호'; // 훈련장에는 그 이름의 장소가 있다
const FIX = [
  // 멈추라는 말: 중단, 중지, 멈춰, 멈추라고, 그만은 모두 정지다
  [/(?:사격|포격|발사|발포|총질)(?:을|를|은)?\s*(?:당장\s*|즉시\s*|좀\s*)?(?:중단|중지|멈춰|멈추|멈춤|그만|스톱|정지)(?!\s*(?:하고|고|두고|시키고))\S*/g, '사격 중지'], [/그만\s*(?:좀\s*)?(?:쏴|쏘|때려)\S*|쏘는\s*(?:거|것|걸)\s*(?:좀\s*)?(?:멈춰|멈추|그만|중단|중지)\S*/g, '사격 중지'], [/(?:이동|전진|공격|작전|교전)(?:을|를|은)?\s*(?:중단|중지|그만|멈춰|멈추)(?!\s*(?:하고|고|두고|시키고))\S*/g, '정지'], [/(?:멈추|정지하|중단하|중지하)라(?:고|니까|구)\S*/g, '정지'], [/(^|[\s,])(?:전군|아군\s*전체|전체\s*아군|전\s*아군|우리\s*(?:전체|모두))(?=\s|$|[은는이가도,])/g, '$1전 부대'],
  [/(?:북쪽(?:에서|부터)?\s*남쪽|남쪽(?:에서|부터)?\s*북쪽)(?:까지|으로)?/g, '남북으로'], [/(?:동쪽(?:에서|부터)?\s*서쪽|서쪽(?:에서|부터)?\s*동쪽)(?:까지|으로)?/g, '동서로'], [/부상병/g, '부상자'], [/(?:아군\s*)?참모(?=에서|로|에|\s*(?:안|속)|\s+(?:대기|방어|기다))/g, () => TRN()], [/아군\s*참호/g, () => TRN()], [/화력(?:을)?\s*집중\S*|집중\s*(?:사격|공격)\S*/g, '사격'], [/공격\s*들어?[온론](?=\s|$)|공격\s*들은론/g, '공격 드론'], [/(드론\s*)(두|세|네|2|3|4)\s*부대(?=\s|$)/g, '$1$2 대'],
  // 마이크가 자주 틀리게 듣는 말: "도와줘"가 "도하죠"로, "드론"이 "들은"으로
  [/((?:분대|수색조|박격포반?|아군|부대|수색대)(?:을|를|이)?)\s*도\s*(?:하|와|아)\s*(?:죠|줘|조|주|쥬|좌)\S{0,2}(?=\s|$)/g, '$1 도와줘'], [/(?:쫓아|붙어)\s*(?=다니|가[며면])/g, '따라'], [/따라\s*(?:다니|가)(?:면서|며)\s*(?:도와|도우|돕)\S*/g, '따라가며 엄호'], [/따라\s*(?:다니)(?:면서|며)(?=\s*$)/g, '따라가며 엄호'],
  // "후퇴 멈추고 공격": 앞의 일은 그만두고 뒤의 일만 한다
  [/(?:정찰|이동|전진|폭파|방어|후퇴|퇴각|철수|돌격|대기|저격|엄호|보급|점령|진입|투척|공격|추격)(?:을|를|은|는)?\s*(?:멈추고|그만하고|그만두고|중지하고|관두고|취소하고)(?:\s*나서)?\s*,?\s*(?=\S)/g, ''], [/(^|분대|수색조|박격포반?)((?:은|는|,)?\s*)(?:멈추고|그만하고|그만두고)\s+(?=\S)/g, '$1$2'],
  [/(?:이동|움직이)(?:하)?지\s*(?:마|말)\S*\s*,?\s*(?:그\s*자리|거기|현\s*위치|제자리)\S*(?:\s*(?:가만히\s*)?(?:있|대기|지키|지켜)\S*)?/g, '대기'], [/(?:그\s*자리|거기)(?:에)?\s*(?:가만히\s*)?있어\S*/g, '대기'], [/뒤로\s*(?:조금|약간|살짝)(?:만)?(?=\s|$)/g, '조금 뒤로'], [/(?:조금|약간|살짝)만?\s*(?:후퇴|물러\S*)/g, '조금 뒤로 후퇴'],
  [/아군(?:을|를|도)?\s*(?=도와|지원|엄호)/g, '아군 '], [/표적(?:을|를|들을?)?\s+(?=공격|사격|쏴|쏘|포격|때려|제압)/g, '보이는 적 '],
 [/(^|[\s,])(한|일|두|이|세|삼|네|사|오|육|칠|팔)\s*번\s*참호/g, (_, a, n) => a + { 한: 1, 일: 1, 두: 2, 이: 2, 세: 3, 삼: 3, 네: 4, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8 }[n] + '번 참호'], [/([1-9]\d?)\s*본\s*(?=건물|분대|집)/g, '$1번 '], [/(\d+)\s*번\s*(?:표적|목표물|타깃|타겟)/g, '표적 $1'], [/수비/g, '방어'], [/그\s*뭐(?:냐|지|더라)\s*|(^|\s)뭐냐(?=\s)/g, ' '], [/(?:샘|센|샌)말/g, '샛말'], [/(^|[\s,])(?:2일|21|이일|이이일)\s*고지/g, '$1221고지'], [/라인\s*(?:을\s*)?(?:형성|만들|구축|짜)\S*/g, '횡대로 벌려'], [/(?:지원하(?:면서|며)\s*교전|교전\s*(?:을\s*)?(?:도와|지원))\S*/g, '엄호해'], [/(?:다가오는|확인(?:되는|된)|저기\s*있는)\s*적/g, '보이는 적'], [/저(?:걸|거|놈을?)\s*(?=쏴|쏘|공격|사격|잡)/g, '보이는 적 '], [/전\s*부대원?/g, '전 부대'], [/박격포(?:반|대)?/g, '박격포반'], [/수색(?:분대|대|팀)/g, '수색조'], [/케이\s*(?:나인|구)|K\s*-?\s*9/gi, '155mm'], [/일시\s*(?=후퇴|퇴각|철수)/g, ''], [/가까운\s*대로/g, '가까운 순서로'], [/씨\s*-?\s*(?:4|포)(?!\d)|시포(?=\s|로|를|써)/g, 'C4'], [/플라스틱\s*폭약/g, '폭약'], [/건물\s*(점령|확보)(?:하고|해서|한\s*(?:뒤|다음)에?)\s*(?:방어|대기|사수|정지)/g, '건물 $1'], [/총\s*반자이|반자이\s*(?:공격|돌격)?|돌격\s*앞으로/g, '총공격'], [/주요소/g, '주유소'], [/폭파(?!병|\s*담당)/g, '폭약 폭파'], [/(?:보급|수송|탄약)\s*(?:차량|차|트럭)|추럭|츄럭|트럭/g, '트럭'], [/출발\s*(?:지점|지|선)|시작\s*(?:지점|점|위치)|본진|전진\s*기지|보급소/g, '본부']];
// ---------- 낱말 갈래 ----------
const ALL = /(?:전|모든)\s*(?:부대|병력|중대|대원)|전원|다들|중대\s*전체|^\s*모두(?=\s)/, SQS = /(?:전|모든|각)\s*분대|분대별|분대마다/;
const WP = { pz: /판처(?:파우스트)?|대전차|로켓/, dr: /드론|무인기/, gl: /(?:^|[^류])유탄|K?201/i, nd: /수류탄/, th: /열상/, c4: /폭약/ }, WALL = /특수\s*(?:무기|화기|장비)|(?:모든|각종)\s*(?:무기|화기|장비)/;
const SAVE = /아껴|아끼(?!지)|절약|자제|(?:쓰|사용하|쏘|던지)지\s*(?:마|말)|(?:사용|발사)\s*(?:금지|중지)|(?:명령|지시|허락)[^,.]{0,6}때만/, FREE = /자유|적극|열심|아끼지\s*(?:말|마|않)|필요(?:할|하|한|시)|알아서|적절|마음껏|맘껏|팍팍|재량|자율|허가|허용|상황\s*(?:에|봐)/;
const USE = /써|쓰|사용|활용|쏴|쏘|던지|던져|날려|퍼부|운용/, SUPPLY = /보급|보충|채우|채워|챙겨|챙기|받아|주워/, BIG = /155|백오십오|자주포|곡사포|포병/;
const FORCE = /감수|어쩔\s*수\s*없|상관\s*(?:없|말)|개의치|무시하고|그냥|무조건|어떻게든|강행|(?:쏘|하|가|쓰|던지|싸우)라(?:고|니까|구)|괜찮(?:아|으니)|안\s*가까/;
const TASK = /방어|공격|점령|이동|정찰|엄호|지켜|사수|후퇴|퇴각|진입|전진|확보|돌격|소탕|저격|합류|매복|(?:로|까지|에)\s*가/;
// C4는 폭약이기도 하고 지도 칸이기도 하다. 자리를 가리키는 말이 붙을 때만 지도 칸이다
const c4w = t => t.replace(/고폭(?=\s*(?:쏴|쏘))/g, '고폭탄 ').replace(/(?:북동|북서|남동|남서|북|남|동|서)쪽(?:에\s*있는)?\s*(?=다리)/g, '').replace(/C\s*-?\s*4(?!\d)/gi, (m, i) => { const a = t.slice(i + m.length), b = t.slice(0, i); return /^\s*(?:-\s*\d|칸|구역|지역|지점|근처|주변|부근|방면|쪽|까지|에서|에\s*(?:있|가|연막|고폭|포격|사격|집결|모여|대기|방어|자리|매복|155|K)|(?:으)?로\s*(?:[^,.]{0,6}\s)?(?:이동|가|전진|진출|진입|후퇴|퇴각|철수|집결|모여|달려|뛰|빠져|와|기동|우회|옮겨|정찰)|\s+(?:이동|정찰|방어|집결|포격|연막|점령|확보))/.test(a) || /(?:칸|좌표|구역)\s*$/.test(b) ? 'C4' : '폭약'; });
const UX = '(?:[1-4]\\s*분대|수색조|박격포반)', alive = (W, i) => W.byId[i]?.men.some(m => m.state === 'ok'), dst = (W, i, p) => { const m = W.mid(W.byId[i]); return Math.hypot(m.x - p.x, m.z - p.y); };
// 숫자로 줄여 부른 분대: "2,3분대", "1~3분대"
const list = t => t.replace(/(?<![\dA-Ha-h.\-가-힣])(?<!(?:표적|목표물|좌표|적)\s*)([1-4])\s*(?:~|∼|-|부터|에서)\s*([1-4])\s*(?:까지\s*)?분대/g, (_, a, b) => { const l = []; for (let i = +a; i <= +b; i++) l.push(i + '분대'); return l.join(', '); }).replace(/(?<![\dA-Ha-h.\-가-힣])(?<!(?:표적|목표물|좌표|적)\s*)((?:[1-4]\s*(?:,|\.|·|ㆍ|・|\/|&|\+|와|과|하고|이랑|랑|및|\s)\s*)+)([1-4])\s*분대/g, (_, a, b) => a.match(/[1-4]/g).map(x => x + '분대, ').join('') + b + '분대');
const FOE = { mg: /기관총/, ar: /표적\s*\d+|장갑차|전차|탱크/, sn: /저격/ };
const weapons = c => WALL.test(c) ? ['pz', 'dr', 'gl', 'nd', 'th', 'c4'] : Object.keys(WP).filter(k => WP[k].test(c));
const unitsIn = c => [...c.matchAll(/([1-4]분대|수색조|박격포반)/g)].map(m => ({ id: UN[m[1]], i: m.index, e: m.index + m[0].length }));
const who = (c, W) => { const u = [...new Set(unitsIn(c).map(o => o.id))]; return ALL.test(c) ? [...G.P3, 'rc'] : SQS.test(c) ? G.P3.slice() : u; };
// 적과 가장 가까이 붙어 있는 소총 분대
const near9 = (W, p) => { const E = p && !p.rel ? [{ x: p.x, y: p.y }] : W.view.enemies.filter(e => !e.gone && W.t - e.lt < 60), L = G.P3.filter(i => alive(W, i)).map(i => [i, Math.min(999, ...E.map(e => dst(W, i, e))) - (W.fights?.(W.byId[i]) ? 40 : 0)]).sort((a, b) => a[1] - b[1]); return L.length ? [L[0][0]] : ['p1']; };
const grp = (ids, steps, o = {}) => ({ ids, steps, spread: null, report: false, ...o });
const spot = (c, W) => { const P = G.placesOf(c, W).filter(p => !p.rel); return P.find(p => p.mid) || P[P.length - 1] || null; };

// 병사 이름: "찰리 황진수 중사 치료해"
const RKN = '(?:이병|일병|상병|병장|하사|중사|상사|소위|중위)';
const people = (t, W) => { for (const m of W.men || []) if (!m.side && m.name && m.name.length > 1 && t.includes(m.name)) { const sq = Object.keys(UN).find(k => UN[k] === m.s.id); t = t.replace(new RegExp('(?:' + RKN + '\\s*)?' + m.name + '\\s*(?:' + RKN + ')?(?:님)?(?:은|는|이|가|을|를|도|한테|에게)?\\s*', 'g'), (z, i) => (i && t.slice(0, i).match(/[1-4]분대|수색조|박격포반/) || !sq ? '' : sq + ' ') + (m.state === 'down' ? '좀 ' : '')); } return t; };
// "서쪽에 있는 적", "왼쪽 적": 그 방향에서 가장 가까운 확인된 적
const fwd9 = W => { const h = G.M.OP?.hq || [0, 0], O = W.T.objective, l = Math.hypot(O.x - h[0], O.y - h[1]) || 1; return [(O.x - h[0]) / l, (O.y - h[1]) / l]; };
G.side9 = (W, w) => { const d = G.DIRS.find(d => d[0] === w); if (d) { const l = Math.hypot(d[1], d[2]); return [d[1] / l, d[2] / l]; } const f = fwd9(W); return /왼|좌/.test(w) ? [f[1], -f[0]] : /오른|우/.test(w) ? [-f[1], f[0]] : /뒤/.test(w) ? [-f[0], -f[1]] : f; };
const foeAt = (t, W, last) => t.replace(/(북동|북서|남동|남서|북|남|동|서|왼|오른|좌|우|앞|뒤)(?:쪽|측|편)(?:에\s*있는|에서\s*오는|에서|에|의)?\s*(?:보이는\s*|가까운\s*)?적(?:군|병|들)?(?=\s|을|를|에|부터|한테|$)/g, (m, w, i) => { const u = [...t.slice(0, i).matchAll(/[1-4]분대|수색조|박격포반/g)].pop(), id = u ? UN[u[0]] : last?.[0] || 'p1', s = W.byId[id]; if (!s) return m; const c = W.mid(s), v = G.side9(W, w), e = W.view.enemies.filter(e => !e.gone).map(e => { const x = e.x - c.x, z = e.y - c.z, l = Math.hypot(x, z) || 1; return [e, (x * v[0] + z * v[1]) / l, l]; }).filter(q => q[1] > .6).sort((a, b) => a[2] + Math.min(80, W.t - a[0].lt) - b[2] - Math.min(80, W.t - b[0].lt))[0]; return e ? '표적 ' + e[0].n : m; });
const AIDW = /치료|응급\s*(?:처치|조치)|(?:부상|환자|다친|쓰러진)[^,.]*(?:조치|처치|구호|구조|돌봐|돌보|챙|후송|구해|구하|살려|수습)/;

// ---------- 한 마디 읽기 ----------
function clause(c, W, cx) {
  const ws = weapons(c), us = unitsIn(c), ids = who(c, W), force = FORCE.test(c) ? 1 : 0, has = id => us.some(u => u.id === id); let m;
  // 부대만 부르면 대답하고 다음 말을 기다린다
  if ((m = /^\s*([1-4]분대|수색조|박격포반)\s*(?:장|나와라?|응답하라?|들리나)?\s*[,!?~]*\s*$/.exec(c))) return [grp([UN[m[1]]], [], { call: 1 })];
  // 치료: "찰리 좀 치료해 줘"는 가까운 다른 분대가 찰리의 부상자를 돌본다. "알파가 찰리 치료해"는 알파가 간다
  if (AIDW.test(c) && !TASK.test(c.replace(/부상자?/g, '')) && !ws.length) {
    const N = us.filter(u => u.id !== 'mt'), hurt = i => W.byId[i]?.men.filter(m => m.state === 'down' && !m.stable).length || 0; if (!ALL.test(c) && !SQS.test(c)) {
      if (N.length === 2 && !/(?:와|과|랑|하고|,)\s*$/.test(c.slice(0, N[1].i).trim())) return [grp([N[0].id], [{ act: 'aid', unit: N[1].id, place: null }], { force })];
      if (N.length === 1) { const own = alive(W, N[0].id); return [grp([N[0].id], [{ act: 'aid', place: null, help: !/부상|환자|다친/.test(c) || /좀|한테|에게|[을를]/.test(c.slice(N[0].e, N[0].e + 5)) || !own || W.ok(W.byId[N[0].id]).length < 2 ? 1 : 0 }], { force })]; }
      if (!N.length) { const L = [...G.P3, 'rc'].filter(hurt); return [grp(L.length ? L : cx.last?.length ? cx.last : ['p1'], [{ act: 'aid', place: null, help: 1 }], { force })]; }
    } else if (N.length && /분대원|대원/.test(c) && !ALL.test(c)) return [grp(N.map(u => u.id), [{ act: 'aid', place: null }], { force })]; else return [grp([...G.P3, 'rc'].filter(i => alive(W, i) && (i !== 'rc' || hurt(i))), [{ act: 'aid', place: null }], { force })];
  }
  // "총공격": 분대는 모두 나아가다 적이 보이면 서서 쏘고, 수색조는 저격, 박격포반은 쏠 수 있는 곳까지 옮긴다
  if (!has('mt') && (!us.length || /총\s*(?:공격|돌격|공세)/.test(c)) && !ws.length && !/준비|하지\s*(?:마|말)|중지|금지|취소|멈/.test(c) && /총\s*(?:공격|돌격|공세)|(?:전원|다\s*같이|다\s*함께|모두|다들|전\s*부대|일제히)\s*(?:[^,.]{0,12}\s)?(?:다\s*같이\s*|일제히\s*)?공격/.test(c)) { const O = W.T.objective, p = spot(c, W) || { x: O.x, y: O.y, r: O.r, name: O.name }, al = !us.length, A = (al ? G.P3 : ids.filter(i => i !== 'rc')).filter(i => alive(W, i)), L = []; if (A.length) L.push(grp(A, [{ act: 'attack', place: p, adv: 1 }], { force: 1 })); if ((al || has('rc')) && alive(W, 'rc')) L.push(grp(['rc'], [{ act: 'snipe', place: p, far: 1 }], { force: 1 })); if (al && alive(W, 'mt')) L.push(grp(['mt'], [{ act: 'mtadv', place: p }], { force: 1 })); if (L.length) return L; }
  // 장소 없는 "전진": 분대는 점령 목표 쪽으로 나아가다 적이 보이면 서서 쏘고, 수색조는 들키지 않게 앞쪽 볼 자리로 간다
  if (!G.M.isC && !has('mt') && !ws.length && /^(?:\s|[1-4]분대|수색조|전\s*(?:분대|부대|원|병력)|모두|전원|다들|다\s*같이|은|는|,|도|계속|다시|빨리|신속히|천천히)*(?:전진|진격|앞으로(?:\s*(?:가|나가|나아가|이동|전진))?)(?:해|해라|하라|하자|하도록|한다|시작|가|라|자)?\s*$/.test(c)) { const O = W.T.objective, I = (us.length || ALL.test(c) || SQS.test(c) ? ids : /모두|다\s*같이/.test(c) ? [...G.P3, 'rc'] : cx.last?.length ? cx.last : G.P3).filter(i => alive(W, i) && i !== 'mt'), A = I.filter(i => i !== 'rc'), L = [], fast = /빨리|신속/.test(c); if (A.length) L.push(grp(A, [{ act: 'attack', place: { x: O.x, y: O.y, r: O.r, name: O.name }, adv: 1, fast }], { force })); if (I.includes('rc')) L.push(grp(['rc'], [{ act: 'recon', place: null, quiet: 1 }], { force })); if (L.length) return L; }
  // "있는 거 다 써", "아끼지 마": 부른 분대가 전투가 끝날 때까지 가진 무기를 스스로 쓴다. K9와 박격포는 따로 부를 때만 쏜다
  if (!ws.length && !BIG.test(c) && !SUPPLY.test(c) && (/있는\s*(?:거|것|걸|건|대로|무기|장비)\s*(?:들|를|을)?\s*(?:(?:다|전부|모두|모조리|몽땅|싹)\s*)*(?:써|쓰|쏟|퍼부|사용|날려)/.test(c) || /(?:^|\s)(?:다|전부|모두|모조리|몽땅|싹)\s*(?:다\s*)?(?:써(?!\s*버렸)|쓰(?:라|자|고|도록)|쏟아|퍼부)/.test(c) || /아끼지\s*(?:말|마|않)/.test(c))) { if (us.length && ids.every(i => i === 'mt')) return [grp(['mt'], [{ act: 'auto', place: null, fol: 0 }])]; const L = (us.length || ALL.test(c) || SQS.test(c) ? ids : cx.last?.length ? cx.last : G.P3).filter(i => i !== 'mt'), st = { act: 'pol1', w: ['pz', 'dr', 'gl', 'nd', 'c4'], all: 1, place: null }, r = c.replace(/있는\s*(?:거|것|걸|건|대로|무기|장비)\s*(?:들|를|을)?|(?:다|전부|모두|모조리|몽땅|싹)\s*(?=다|써|쓰|쏟|퍼부|사용|날려)|아끼지\s*\S+|(?:써|쓰|쏟|퍼부|사용|날려)\S*/g, ' '); if (TASK.test(r)) { const T = task(r.trim(), W, cx); if (T?.length && !T.some(g => g.need)) { T[T.length - 1].steps.push(st); return T; } } if (L.length) return [grp(L, [st])]; }
  if ((WALL.test(c) || ws.length > 1 && /자유|적극|마음껏|맘껏|팍팍/.test(c) || !ws.length && /적극(?:적으로)?\s*(?:사용|써)/.test(c)) && USE.test(c) && !SAVE.test(c) && !SUPPLY.test(c) && !BIG.test(c) && !/필요|알아서|적절|재량|자율|상황|보이|확인|발견|의미|뜻|왜/.test(c) && !TASK.test(c)) { const L = (us.length || ALL.test(c) || SQS.test(c) ? ids : cx.last?.length ? cx.last : G.P3).filter(i => i !== 'mt'); if (L.length) return [grp(L, [{ act: 'pol1', w: ['pz', 'dr', 'gl', 'nd', 'c4'], all: 1, place: null }])]; }
  // "특수무기는 판처랑 드론을 말해": 다음 말에 쓸 뜻풀이
  if (ws.length && /의미|뜻(?:이|은|해|한)|말하는\s*거|가리켜/.test(c)) { cx.w = Object.keys(WP).filter(k => WP[k].test(c)); cx.wu = ids; return []; }
  if (ws.length && /(?:판처파우스트|드론|수류탄|유탄|폭약)(?:이)?(?:야|이야|다|이다|입니다|잖아)\s*$/.test(c) && !USE.test(c)) return [grp([], [], { why: 'ok' })];
  // 물음과 불평에는 까닭을 대답한다
  if (/왜|이유가|어째서|어떻게\s*(?:된|하면)|(?:게이지|점령)[^,.]*안\s*(?:오르|오름|올라|돼|되|차)|개선|버그|이상(?:해|하네|하다)|답답|안\s*(?:돼|되네|되냐|되지)\s*$/.test(c) && !/(?:해라|하라|해줘|이동해|공격해|쏴)\s*$/.test(c)) return [grp(ids, [], { why: c })];
  // "기관총 확인되면 판처 날려": 지금 쏘지 않고 조건이 맞을 때 쏜다
  if (ws.length && !BIG.test(c) && !SUPPLY.test(c) && !SAVE.test(c) && (m = /^(.*?)(?:확인|발견|식별|포착|보이|나타나|나오|눈에\s*띄)(?:되|하)?(?:면|는\s*대로|는\s*즉시|기만\s*하면|\s*시(?:에)?(?=\s))/.exec(c))) { const only = FOE.mg.test(m[1]) ? 'mg' : FOE.ar.test(m[1]) ? 'ar' : null, own = SQ.filter(i => alive(W, i) && ws.some(w => w === 'pz' ? W.byId[i].men.some(m => m.pz > 0) : w === 'dr' ? W.byId[i].dr > 0 : w === 'c4' ? W.byId[i].c4 > 0 : 1)), L = ids.length ? ids.filter(i => own.includes(i)) : own; return [grp(L.length ? L : ids.length ? ids : own, [{ act: 'pol1', w: ws, only, place: null }])]; }
  // "1분대가 달릴 동안 엄호해": 움직이는 쪽은 1분대, 엄호는 나머지
  if ((m = new RegExp('(' + UX + ')(?:이|가)?\\s*[^,.]*?(?:동안|때|사이|도록|있게)\\s*[^,.]*?(?:엄호|지원|제압|사격)').exec(c)) && !/사거리/.test(c)) { const u = UN[m[1].replace(/\s/g, '')], o = us.map(x => x.id).filter(i => i !== u), S = (o.length ? o : cx.last.filter(i => i !== u)).filter(i => i !== 'mt'), L = S.length ? S : G.P3.filter(i => i !== u && alive(W, i)).sort((a, b) => { const p = W.mid(W.byId[u]); return dst(W, a, { x: p.x, y: p.z }) - dst(W, b, { x: p.x, y: p.z }); }).slice(0, 1); return [grp(L, [{ act: 'cover', unit: u, sup: 1, place: null }], { force })]; }
  // "교전할 때 건물에 엄폐": 하던 일은 그대로, 싸울 때 건물이나 엄폐물에 붙는다
  if (!ws.length && ((/(?:교전|전투|사격|공격)\s*(?:할\s*때|시(?:에|엔)?(?=\s)|중(?:에|엔)?(?=\s)|하면)|(?:싸울|쏠)\s*때/.test(c) && /엄폐|은폐|숨|붙/.test(c)) || /(?:건물|벽|담장?|엄폐물|바위)(?:에|을|를|에다)?\s*(?:바짝\s*|딱\s*)?(?:붙어서?|끼고|기대서?|등지고)\s*[^,.]*(?:싸|교전|사격|쏴|쏘|공격|전투)|엄폐(?:하면서|하며|해서|하고)\s*(?:싸|교전|사격|쏴|쏘|공격해)/.test(c))) { const L = (ids.length ? ids : cx.last?.length ? cx.last : G.P3).filter(i => i !== 'mt'); if (L.length) return [grp(L, [{ act: 'hug', place: null }])]; }
  // "찰리, 브라보를 구해": 싸우는 중이면 엄호하고, 아니면 부상자를 돌본다
  if ((m = new RegExp('(' + UX + ')(?:을|를|좀|\\s)*\\s*(?:구해|구하러|구출|구조|살려)').exec(c))) { const u = UN[m[1].replace(/\s/g, '')], S = (ids.filter(i => i !== u).length ? ids : cx.last || []).filter(i => i !== u && alive(W, i)), q = W.byId[u], hurt = q?.men.some(m => m.state === 'down' && !m.stable), A = S.filter(i => i !== 'mt'); if (S.length) return [grp(A, [hurt && !W.fights?.(q) ? { act: 'aid', unit: u, place: null } : { act: 'cover', unit: u, sup: 1, place: null }], { force }), grp(S.filter(i => i === 'mt'), [{ act: 'fire', unit: u, place: null }], { force })].filter(g => g.ids.length); }
  // "시에라 고지 점령 지원해": 시에라는 들어가지 않고 저격으로 돕는다
  { const r = ids.length ? ids : cx.last || []; if (r.length === 1 && r[0] === 'rc' && /(?:점령|공격|돌격|진입|확보|탈환|소탕)\S{0,4}\s*(?:을|를)?\s*(?:지원|엄호|도와|도우|돕)/.test(c)) { const O = W.T.objective; return [grp(['rc'], [{ act: 'snipe', place: spot(c, W) || { x: O.x, y: O.y, r: O.r, name: O.name }, far: 1 }], { force })]; } }
  // 총알이 날아온 쪽으로 가거나 살피기
  if (/(?:총알|총탄|총소리|사격|적[^,.]{0,6}(?:쏘|쏜)|쏘고|쏘는)[^,.]{0,8}(?:방향|곳|쪽|데|위치)/.test(c) && /이동|가|찾|정찰|확인|살펴|공격|접근|전진/.test(c) && !has('mt')) { const L = ids.length ? ids : cx.last, mg = /기관총/.test(c) && W.view.enemies.filter(e => !e.gone && e.mg).sort((a, b) => b.lt - a.lt)[0], q = L.map(i => W.byId[i]?.thr && W.t - W.byId[i].contactT < 90 && W.byId[i].thr).find(Boolean) || [...G.P3, 'rc'].map(i => W.byId[i]).filter(s => s?.thr && W.t - s.contactT < 45).sort((a, b) => b.contactT - a.contactT)[0]?.thr, p = mg ? { x: mg.x, y: mg.y, name: '표적 ' + mg.n } : q ? { x: q.x, y: q.z, name: '총알이 날아온 쪽' } : null; if (!p) return [{ ...grp(L, []), need: { why: '총알이 날아온 방향을 아직 모르겠습니다. 어느 쪽을 살필지 불러 주십시오' } }]; return [grp(L, [{ act: /찾|정찰|확인|살펴/.test(c) ? 'recon' : /공격/.test(c) ? 'attack' : 'move', place: p, quiet: /찾|정찰|확인|살펴/.test(c) }], { force })]; }
  // 수류탄 던지기
  if (WP.nd.test(c) && !SUPPLY.test(c) && /까|던져|던지|투척|굴려|날려|먹여|공격/.test(c)) { const p = spot(c, W), h = /건물|집|상가/.test(c); return [grp(ids.some(i => i !== 'mt') ? ids.filter(i => i !== 'mt') : near9(W, p), [{ act: 'pol1', w: ['nd'], place: null }, { act: h ? 'clear' : 'attack', place: p, foe: 1, fast: /빨리|즉시/.test(c) }], { force })]; }
  // 자리를 먼저 잡고 저격
  if (/저격/.test(c) && (m = /(?:까지|으로|로|에)\s*(?:가서|가고|이동해서|이동\s*후|이동하고|올라가서|올라가)/.exec(c)) && (!us.length || has('rc'))) { const P = G.placesOf(c, W).filter(p => !p.rel), a = P.filter(p => p.i < m.index).pop(), z = P.filter(p => p.i > m.index).pop(); if (a) return [grp(['rc'], [{ act: a.up ? 'climb' : 'move', place: a, quiet: 1 }, { act: 'snipe', place: z || null, far: 1 }], { force })]; }
  const pw = ws.length ? ws : cx.w && USE.test(c) ? cx.w : [];
  // 무기 사용 방침: 하던 임무는 그대로 두고 방침만 바꾼다
  if (pw.length && !BIG.test(c) && !SUPPLY.test(c) && !has('mt')) {
    const off = SAVE.test(c), on = !off && FREE.test(c); if (off || on) {
      const own = ids.length ? ids : cx.wu?.length ? cx.wu : [...G.P3, 'rc'], out = [], rest = c.replace(/(?:교전|전투|싸움)\s*(?:시(?:에)?(?=\s)|할\s*때|중(?:에)?)/g, ' ').replace(WALL, ' ').replace(/(?:판처(?:파우스트)?|드론|유탄|수류탄|열상|장비|폭약)\s*(?:이랑|랑|과|와|하고|을|를|은|는|도|,)?/g, ' ').replace(/(?:적극(?:적으로)?|열심히|자유롭게|자유|필요(?:할\s*때|하면|한\s*상황(?:에서)?)|알아서|아끼지\s*말고|상황\s*봐서|마음껏)/g, ' ').replace(/(?:사용|활용|쓰|써|던지|던져|쏘|쏴)\S*/g, ' ');
      if (on && TASK.test(rest)) { const T = task(rest.trim(), W, cx); if (T && !T.some(g => g.need)) out.push(...T); }
      const st = { act: off ? 'pol0' : 'pol1', w: pw, place: null }; if (out.length && String(out[0].ids) === String(own)) out[out.length - 1].steps.push(st); else out.push(grp(own, [st])); return out;
    }
    // "판처랑 드론 다 쓰라고": 방침이 아니라 지금 쓰라는 명령
    const all = /(?:다|전부|모두|모조리|몽땅|있는\s*대로)\s*(?:써|쓰|쏴|쏘|쏟|사용|날려|퍼부|던)/.test(c); if (all && USE.test(c) && !/정찰/.test(c)) { const p = spot(c, W), o = [], may = i => !ids.length || ids.includes(i); if (pw.includes('dr')) { const D = G.drL(W, ids.length ? ids : G.P3); for (const i of D.length ? D : [G.drU(W, ids)]) o.push(grp([i], [{ act: 'dstrike', place: p, all: 1, forU: !D.length && ids.length ? ids[0] : 0 }], { force: 1 })); } if (pw.includes('pz')) for (const i of G.P3) if (may(i) && W.byId[i]?.men.some(m => m.state === 'ok' && m.pz > 0)) o.push(grp([i], [{ act: 'pzf', place: p, all: 1, vis: p ? 0 : 1 }], { force: 1 })); if (pw.includes('c4')) for (const i of G.P3) if (may(i) && W.byId[i]?.c4 > 0) o.push(grp([i], [{ act: 'c4', place: p }], { force: 1 })); if (pw.includes('th') && may('rc') && WP.th.test(c)) o.push(grp(['rc'], [{ act: 'thermal', place: p }])); if (pw.includes('nd') || pw.includes('gl')) o.push(grp(ids.length ? ids : [...G.P3, 'rc'], [{ act: 'pol1', w: pw.filter(w => w === 'nd' || w === 'gl'), place: null }])); if (o.length) return o; }
  }
  // 보급 트럭 부르기, 돌려보내기, 전진기지에서 채우기
  { const sj = /^\s*(?:보급\s*)?(?:트럭|보급\s*차량?)(?:은|는|이|을|를|도|,|아|에는|에|한테|에게|보고)?\s*/.exec(c); if (sj && c.length > sj[0].length) { const r = c.slice(sj[0].length), L = []; let q; const re = /(판처(?:파우스트)?|폭약|C4|씨포|드론|고폭탄?|연막탄?|박격포탄|포탄)\s*(\d|하나|한|둘|두|셋|세|넷|네)?\s*(?:개|발|대|칸)?/gi, N = { 하나: 1, 한: 1, 둘: 2, 두: 2, 셋: 3, 세: 3, 넷: 4, 네: 4 };
    if (/실어|싣|적재|채워/.test(r) && !ids.filter(i => i !== 'mt' && i !== 'p3').length) { while (q = re.exec(r)) { const k = /판처/.test(q[1]) ? 'pz' : /드론/.test(q[1]) ? 'dr' : /연막/.test(q[1]) ? 'sm' : /포탄|고폭/.test(q[1]) ? 'he' : 'c4', n = +q[2] || N[q[2]] || 1; for (let i = 0; i < (n > 4 ? Math.ceil(n / 5) : n); i++) L.push(k); } if (L.length) return [grp(['hq'], [{ act: 'tkload', L: L.slice(0, 4) }])]; }
    if (!/복귀|돌아|철수|빼|취소|물러|돌려/.test(r)) { const p = spot(r, W), u = ids[0]; if (u && /따라|붙어|뒤따|동행|같이/.test(r)) return [grp(['hq'], [{ act: 'tkfol', unit: u }], { force })]; if (!u && !p && /멈춰|멈추|정지|서라|대기|세워/.test(r)) return [grp(['hq'], [{ act: 'tkstop' }])]; if (!u && p && !/보급|채워/.test(r)) return [grp(['hq'], [{ act: 'tkgo', place: p }], { force: force || /강제|위험해도/.test(c) ? 1 : 0 })]; } } }
  if (/트럭/.test(c)) { if (/복귀|돌아|철수|빼|취소|물러|돌려/.test(c)) return [grp(['hq'], [{ act: 'tkback' }])]; const F = force || /강제|위험해도/.test(c) ? 1 : 0; let L = ids; if (!L.length) { const p = spot(c, W); if (p) { const q = [...G.P3, 'rc', 'mt'].filter(i => W.byId[i] && W.ok(W.byId[i]).length).map(i => [i, (m => Math.hypot(m.x - p.x, m.z - p.y))(i === 'mt' ? W.gun : W.mid(W.byId[i]))]).sort((a, b) => a[1] - b[1])[0]; L = q ? [q[0]] : []; } else L = cx.last || []; } return [grp(L, [{ act: 'resup', truck: 1, place: null, force: F }], { force: F })]; }
  if (/보급|재보급|보충(?!병)|(?:탄약|총알|탄창|실탄|포탄|고폭탄|연막탄|수류탄|유탄|판처(?:파우스트)?|폭약|드론|특수\s*무기|무기|장비)(?:이|을|를|도|랑|부터|좀)?\s*(?:다시\s*|좀\s*|더\s*)*(?:채우|채워|받아|받으|받고|받으러|챙겨|가져|충전)/.test(c) && !/전사자|시신|시체|공격|제압|점령|사격|쏴|쏘/.test(c)) return [grp(ids.length ? ids : cx.last, [{ act: 'resup', place: null }], { force })];
  // C4로 건물, 진지, 장갑차 부수기
  if (WP.c4.test(c) && !SAVE.test(c)) { const own = G.P3.filter(i => W.byId[i]?.c4 > 0), kit = G.P3.filter(i => W.byId[i]?.kit === 'c4'), P = spot(c, W), hv = own.filter(i => alive(W, i)).sort((a, b) => P ? dst(W, a, P) - dst(W, b, P) : 0), L = ids.length === 1 ? ids : ids.filter(i => hv.includes(i)); if (!L.length && !hv.length) return [{ ...grp([], []), need: { why: '지금 C4를 가진 분대가 없습니다. 전진기지나 보급 트럭에서 받아야 합니다' } }]; return [grp(L.length ? L.slice(0, 1) : [hv[0]], [{ act: 'c4', place: P }], { force })]; }
  if (BIG.test(c) || /대대[^,.]*(?:포격|화력|포\s*지원)/.test(c)) { const g = base(c, W, cx.last)?.[0]; if (!g) return null; g.steps[0].place = spot(c.replace(/155\s*(?:mm|㎜|미리|밀리)?/gi, x => ' '.repeat(x.length)), W); g.force = force; return [g]; }
  // 재편성, 재정비, 투항 권고, 전사자 장비 챙기기
  if ((m = /([1-4]분대|수색조)(?:은|는|이|가|를|을)?\s*([1-4]분대|수색조)(?:에|한테|에게|로|으로|랑|와|과|하고)?\s*(?:합쳐|합치|편입|흡수|통합|들어가서?\s*재편|재편성)/.exec(c))) return [grp([UN[m[1]]], [{ act: 'merge', unit: UN[m[2]], place: null }], { force })];
  if (/재정비|재편성|정비하|전열.{0,4}(?:가다듬|정비)|추스르|추슬러/.test(c)) return [grp(ids.length ? ids : cx.last, [{ act: 'refit', place: null }], { force })];
  if (/투항|항복|생포|포로로/.test(c) && /권고|권유|시켜|요구|외쳐|받아|생포|잡아|설득|하라고|해/.test(c)) return [grp(ids.length ? ids : cx.last, [{ act: 'yield', place: spot(c, W), take: /생포|잡아|포로로/.test(c) ? 1 : 0 }], { force })];
  if (/전사자|시신|시체|죽은\s*(?:아군|병사|전우)/.test(c) && /챙|수거|회수|주워|가져/.test(c)) return [grp(ids.length ? ids : cx.last, [{ act: 'loot', place: null }], { force })];
  // 드론으로 살펴본 뒤 때리기
  if (WP.dr.test(c) && /정찰|살펴|찾/.test(c) && /공격|타격|때려|자폭|처치|없애|잡아/.test(c)) return [grp([G.drU(W, ids)], [{ act: 'drecon', place: spot(c, W), then: 1, forU: ids.length && !G.drL(W, ids).length ? ids[0] : 0, around: /주변|근처|주위|인근/.test(c) ? 1 : 0 }], { force })];
  // 분대마다 다른 건물
  if (/각자|각각|따로|서로\s*다른|다른[^,.]{0,8}건물|분대별|나눠|나누어/.test(c) && /건물|집|상가/.test(c) && ids.length !== 1) { const p = spot(c, W); return (ids.length ? ids : G.P3).filter(i => i !== 'mt' && i !== 'rc').map((i, k) => grp([i], [{ act: 'clear', place: p, stay: 1, split: k + 1 }], { force })); }
  // 건물에 들어가 숨기
  if (/(?:건물|집|상가)(?!\s*(?:뒤|옆|앞))[^,.]*(?:엄폐|은폐|숨|대피|피신|피해\s*있)/.test(c) && !has('mt')) return [grp(ids.length ? ids : cx.last, [{ act: 'clear', place: spot(c, W), hide: 1, stay: 1 }], { force })];
  // "아군 도와줘": 지금 싸우고 있는 가까운 분대를 돕는다
  if (/아군\s*(?:지원|도와|도우|돕|엄호)/.test(c)) { const S = (ids.length ? ids : cx.last || []).filter(i => alive(W, i)), k = S.length && W.mid(W.byId[S[0]]), u = k && [...G.P3, 'rc'].filter(i => !S.includes(i) && alive(W, i)).sort((a, b) => (W.fights?.(W.byId[b]) ? 1 : 0) - (W.fights?.(W.byId[a]) ? 1 : 0) || dst(W, a, { x: k.x, y: k.z }) - dst(W, b, { x: k.x, y: k.z }))[0]; if (u) return [grp(S.filter(i => i !== 'mt'), [{ act: 'cover', unit: u, sup: 1, place: null }], { force }), grp(S.filter(i => i === 'mt'), [{ act: 'fire', unit: u, place: null }], { force })].filter(g => g.ids.length); }
  // 다른 부대 지원하기
  if ((m = /([1-4]분대|수색조|박격포반)(?:을|를|한테|에게)?\s*(?:좀\s*)?(?:(?:뒤에서|뒤따라(?:가며|가면서)?|옆에서|후방에서|뒤쪽에서)\s*)?(?:화력\s*)?(?:지원|도와|도우|돕|엄호)/.exec(c)) && (us.length > 1 || ALL.test(c) || SQS.test(c) || cx.last?.length)) {
    const u = UN[m[1]], S = (ids.length ? ids : cx.last).filter(i => i !== u), tail = c.slice(m.index + m[0].length), p = spot(tail, W); if (S.length) {
      if (p && /점령|공격|확보|탈환|돌격|소탕/.test(tail)) return S[0] === 'rc' ? [grp([u], [{ act: 'attack', place: p }]), grp(['rc'], [{ act: 'cover', place: p }])] : [grp(S, [{ act: 'attack', place: p }]), grp([u], [{ act: u === 'mt' ? 'fire' : u === 'rc' ? 'cover' : 'attack', place: p }])];
      return [grp(S.filter(i => i !== 'mt'), [{ act: 'cover', unit: u, sup: 1, place: null }], { force }), ...(S.includes('mt') ? [grp(['mt'], [{ act: 'fire', unit: u, place: null }], { force })] : [])].filter(g => g.ids.length);
    } }
  // 박격포: 사거리 안의 적, 어느 곳 안의 적을 차례로
  const mt = has('mt') || !us.length && cx.last?.length === 1 && cx.last[0] === 'mt';
  const RCH = /(?:공격|사격|포격|저격)\s*할\s*수\s*있는\s*(?:자리|곳|위치|데)|(?:쏠|때릴)\s*수\s*있는\s*(?:자리|곳|위치|데)|사거리\s*(?:안|내)(?:으로|로)|사거리(?:에|까지)\s*(?:들|닿|이동|가)/.test(c), BLK = /(?:공격|사격|저격|시야|총알|앞|건물에|나무에|벽에)\S*\s*[^,.]{0,12}(?:막히|막혀|막혔|막힌|가려|가리|가렸|안\s*보[여이])/.test(c);
  if (mt && (RCH || /사거리(?:에|\s*내에|\s*안에|\s*내로|\s*안으로)?\s*(?:들|닿|오|들어)/.test(c) && /이동|옮겨|가|움직/.test(c))) { const v = W.lastTgt || (e => e && { x: e.x, y: e.y, name: '표적 ' + e.n })(W.view.enemies.filter(e => !e.gone).sort((a, b) => b.lt - a.lt)[0]), p = spot(c, W) || v || { x: W.T.objective.x, y: W.T.objective.y, name: W.T.objective.name }; return [grp(['mt'], [{ act: 'move', place: p, reach: 1 }], { force })]; }
  if (mt && !/연막/.test(c) && (/사거리/.test(c) && /자유\s*사격|쏴|쏘|사격|포격/.test(c) || /(?:각각|하나씩|순서|차례|쏠\s*수\s*있는\s*적)/.test(c) && !/이동|옮겨|위치/.test(c))) { const n = /(\d{1,2})\s*발/.exec(c); return [grp(['mt'], [{ act: 'fire', place: null, sweep: 1, per: n ? Math.min(10, +n[1]) : 0 }], { force })]; }
  if (mt && /자유\s*사격|자유롭게/.test(c)) return [grp(['mt'], [{ act: 'auto', place: null, fol: 0 }])];
  if (!us.length && !ids.length && cx.last?.length === 1 && cx.last[0] === 'mt' && /점령|확보|탈환|돌격|진입/.test(c) && !/포격|쏴|사격|연막/.test(c)) return task(c, W, { ...cx, last: G.P3.filter(i => alive(W, i)) });
  if (!mt && (RCH || BLK)) { const L = (ids.length ? ids : cx.last || []).filter(i => i !== 'mt' && alive(W, i)), sp = BLK ? null : spot(c, W), O = W.T.objective; if (L.length) return L.map(i => { const s = W.byId[i], k = W.mid(s), e = W.view.enemies.filter(e => !e.gone).sort((a, b) => Math.hypot(a.x - k.x, a.y - k.z) - Math.hypot(b.x - k.x, b.y - k.z))[0], T = sp || (e ? { x: e.x, y: e.y } : O), d = Math.hypot(T.x - k.x, T.y - k.z), p = W.spotFor?.(s, T.x, T.y, i === 'rc' ? 60 : 30, i === 'rc' ? 190 : 110, Math.max(75, d - (i === 'rc' ? 100 : 50))); return grp([i], [p ? { act: 'move', place: { x: p[0], y: p[1], name: '사격할 자리' } } : BLK && i === 'rc' ? { act: 'snipe', place: { x: T.x, y: T.y, name: T.name || (e ? '표적 ' + e.n : '목표') }, far: 1 } : { act: 'attack', place: { x: T.x, y: T.y, name: T.name || (e ? '표적 ' + e.n : '목표') }, adv: 1 }, ...(BLK && i === 'rc' && p ? [{ act: 'snipe', place: null, far: 1, nop: 1 }] : [])], { force }); }); }
  if (!mt && /사거리(?:에|\s*내에|\s*안에)?\s*(?:들|닿|오)/.test(c)) { const e = W.view.enemies.filter(e => !e.gone).sort((a, b) => b.lt - a.lt)[0]; if (e) return [grp(ids.length ? ids : cx.last, [{ act: 'attack', place: spot(c, W) || { x: e.x, y: e.y, name: '표적 ' + e.n } }], { force })]; }
  if (mt && !/연막|쏠\s*수\s*있|닿(?:게|도록|는)|우선/.test(c)) {
    const p = spot(c, W), foe = /적(?!\s*참호|\s*\d|극|절|당)(?:군|병|들)?/.test(c.replace(/표적|목적/g, '')), shootV = /쏴|쏘|사격|포격|갈겨|때려|날려|두들/.test(c), mv = /접근|다가|가서|이동|옮겨|옮기|전진/.test(c);
    if (foe && shootV && (/사거리|다\s*쏴|전부|모두|모조리|싹|가까운\s*순서/.test(c) || p && !/^표적/.test(p.name))) { const st = [], q = { act: 'fire', place: null, sweep: 1, go: mv ? 1 : 0, reg: p && !/^표적/.test(p.name) && !mv ? { x: p.x, y: p.y, r: (p.r || 14) + 14, name: p.name } : null }; if (p && mv) st.push({ act: 'move', place: p }); st.push(q); return [grp(['mt'], st, { force })]; }
    if (p && mv && /(?:포격|사격|화력)\s*지원|지원\s*(?:포격|사격)/.test(c)) return [grp(['mt'], [{ act: 'move', place: p }, { act: 'fire', place: null, sweep: 1 }], { force })];
  }
  return task(c, W, cx);
}
// 나머지: 부대마다 한 가지씩 하는 일
function task(c, W, cx) {
  let P = base(c, W, cx.last?.length ? cx.last : W.last); if (!P) return null; const force = FORCE.test(c) ? 1 : 0;
  // "전 부대"에는 언제나 수색조가 들어간다. 수색조가 할 몫은 따로 읽는다
  if (ALL.test(c) && !P.some(g => g.ids.includes('rc')) && !P.some(g => g.need) && !P.every(g => g.steps.length && g.steps.every(s => /^(?:pzf|pzfree|c4|dstrike|drecon|pol)/.test(s.act)))) { const Q = base(c.replace(ALL, '수색조'), W, null); if (Q && Q.length === 1 && !Q[0].need) { if (/돌격|진입|점령|공격|확보|탈환|소탕|돌파/.test(c)) { const p = Q[0].steps.map(s => s.place).filter(Boolean).pop() || spot(c, W); Q[0].steps = [{ act: 'snipe', place: p || null, far: 1 }]; } else if (/방어|사수|지켜/.test(c) && alive(W, 'rc') && !G.M.isC) { const O = W.T.objective, s = W.byId.rc, k = W.mid(s), T = spot(c, W) || { x: O.x, y: O.y }, d = Math.hypot(k.x - T.x, k.z - T.y), p = d > (O.r || 20) + 12 && d < 120 ? null : W.spotFor?.(s, T.x, T.y, 45, 120, Math.max(75, d - 60)); Q[0].steps = [{ act: 'defend', place: p ? { x: p[0], y: p[1], name: '마을 밖 감시 자리' } : null, fo9: 1 }]; } P.push(...Q); } }
  for (const g of P) { if (force) g.force = 1; if (g.steps.some(s => s.act === 'snipe')) { const s = g.steps.find(s => s.act === 'snipe'); g.steps = g.steps.filter(k => k === s || !['snipe', 'cover', 'attack', 'fire', 'firefree'].includes(k.act)); if (!s.nop) s.place ||= spot(c, W); } for (const s of g.steps) if (s.act === 'clear' && s.place?.b !== undefined) s.stay = 1; }
  return P;
}
// ---------- 부대 이름의 한두 글자 오타 ----------
// 비슷한 부대가 하나뿐이면 그 부대로 읽고, 둘 이상이면 되묻는다
const HAS = /[1-8]\s*(?:분대|소대)|수색|정찰\s*(?:조|대)|저격\s*(?:수|조)|박격|화기|포반|전\s*(?:분대|부대|원|병력)|모든|각\s*분대|모두|다들|다\s*같이|전체|전부|나머지|분대|155|K-?9|자주포|포병|대대|트럭|총\s*공격/i;
function typo(text, W) {
  if (HAS.test(text)) return text; const w9 = text.trim().split(/[\s,]+/).slice(0, 2), PL = W.T.places.flatMap(p => [p.name, ...(p.alias || [])]).concat(G.M.buildings.map(b => b.nm || b.pl || '')).filter(Boolean);
  for (const w0 of w9) { const w = w0.length > 2 ? w0.replace(/(?:은|는|이|가|도|야|한테|에게)$/, '') : w0; if (w.length < 2 || !/^[가-힣]+$/.test(w) || G.stop9(w) || /^알아/.test(w) || PL.some(n => n.startsWith(w) || w.startsWith(n)) || TASK.test(w)) continue; const L = Object.keys(G.UNIT).filter(i => W.byId[i]).filter(i => { const n = G.UNIT[i]; return Math.abs(n.length - w.length) < 2 && G.lev9(n, w) <= (n.length > 3 ? 2 : 1); }); if (L.length === 1) return text.replace(w0, G.KNAME[L[0]] + ' '); if (L.length > 1) return { w: w0 }; }
  return text;
}
// ---------- 장갑차와 벙커를 번호로 ----------
// 번호를 불렀으면 번호가 먼저다. "표적 6 장갑차"의 장갑차는 표적 6을 꾸미는 말이라 지운다.
// 번호 없이 "장갑차"라고만 하면 부른 부대에서 가장 가까운 장갑차다. 벙커는 장갑차가 아니다
function armor9(t, W, last) {
  const E = (W.view?.enemies || []).filter(e => e.ar && !e.gone), AW = '(?:적(?:군)?\\s*)?(?:장갑차|기갑\\s*차량|(?<!대)전차|탱크|벙커|토치카)(?:을|를|에게|한테|에)?';
  t = t.replace(new RegExp('(\\d+)\\s*번\\s*(?=(?:적\\s*)?(?:장갑차|벙커|전차|탱크))', 'g'), (m, n) => (W.view?.enemies || []).some(e => e.n === +n) ? '표적 ' + n + ' ' : m);
  t = t.replace(new RegExp('(표적\\s*\\d+)\\s*(?:번)?\\s*(에\\s*있는|인|의|,)?\\s*' + AW, 'g'), '$1 ').replace(new RegExp(AW + '\\s*(?=표적\\s*\\d)', 'g'), ' ');
  if (!E.length) return t; const u = unitsIn(t).map(o => o.id).concat(last || W.last || []).find(i => W.byId[i] && alive(W, i)), c = u ? u === 'mt' && W.gun ? W.gun : W.mid(W.byId[u]) : null, pick = bk => E.filter(e => !!e.ar.bk === bk).sort((a, b) => (a.ar.state === 'ok' ? 0 : 1) - (b.ar.state === 'ok' ? 0 : 1) || (c ? Math.hypot(a.x - c.x, a.y - c.z) - Math.hypot(b.x - c.x, b.y - c.z) : b.lt - a.lt))[0], a = pick(false), k = pick(true);
  if (a) t = t.replace(/(?:적(?:군)?\s*)?(?:장갑차|기갑\s*차량|(?<!대)전차|탱크)/g, '표적 ' + a.n); if (k && !/폭약|C4/.test(t.replace(/벙커.*/, '')) && !G.placesOf(t, W).some(p => /벙커/.test(p.name))) t = t.replace(/(?:적(?:군)?\s*)?(?:벙커|토치카)/g, '표적 ' + k.n); return t;
}
// ---------- 전체 ----------
function read(text, W, last) { text = typo(G.canon(text), W); if (text.w) return [{ ...grp([], []), need: { w: text.w, who: 1 } }];
  // 물음이나 감탄은 명령이 아니다. 실패로 알리지 않고 짧게 한 번만 답한다
  if (!HAS.test(text) && /(?:같은\s*(?:거|건|것)|이란|무슨\s*(?:뜻|말)|뭐(?:야|지|냐|임|예요)|(?:인|건|한|는)가요?|이냐|거냐|거야\?|래\?)\s*[?!.~]*\s*$/.test(text) && !Object.values(G.UNIT).some(n => text.includes(n))) return [{ ...grp([], []), why: 'chat' }];
  if (/^\s*(?:(?:저기\s*)?적(?:들)?(?:이다|이야|이네|\s*(?:온다|나타났다|발견))|(?:와|우와|아|오|헐|대박|이런|젠장|아이고|아싸|좋았어|잘했어|수고했어|고마워|미안)|[ㅋㅎㅠㅜ]+|[으아악야와오어우]{2,})[\s!?.~ㅋㅎ]*$/.test(text)) return [{ ...grp([], []), why: 'ok' }];
  // "D3 5"는 D3-5와 같다. 뒤의 숫자가 분대나 표적 번호면 건드리지 않는다
  text = text.replace(/([A-Ha-h]\s?[1-6])\s+([1-9])(?!\d|\s*(?:분대|번|명|발|대|호|층|시|m|M|미터|개|초|분)|\s*[,와과랑]\s*[1-4])/g, '$1-$2').replace(/((?:표적|장갑차|벙커|건물|참호)[^,.]*?)\s*드론\s*$/, '$1 드론 공격');
  let t = syn(G.normOrder(text.trim())); for (const [a, b] of FIX) t = t.replace(a, b); if (!t) return null; t = people(t, W); t = foeAt(t, W, [].concat(last || W.last || [])); t = c4w(t);
  // "알파 왜 브라보를 쏘는 거야. 멈춰", "왜 쏴", "쏘지 마"는 사격을 멈추라는 말이다
  if (/왜[^.!?]*(?:쏘|쏴|사격|때리)/.test(t) && !/왜[^.!?]*(?:안|못)\s*(?:쏘|쏴|사격|하)|왜[^.!?]*지\s*(?:않|못)/.test(t) || /쏘지\s*(?:마|말라)\S*[\s.!~]*$/.test(t) && !weapons(t).length && !/이동|전진|정찰|가(?:라|서|고)|엄호|방어/.test(t)) { const u = unitsIn(t); return [grp(ALL.test(t) || !u.length ? [...G.P3, 'rc', 'mt'].filter(i => alive(W, i)) : [u[0].id], [{ act: 'holdfire', place: null }])]; }
  // "3분대라고", "2분대 말고 3분대": 바로 앞 명령을 그 부대로 바꾼다
  { const m = new RegExp('^\\s*(?:아니\\s*[,.]?\\s*)?(?:' + UX + '\\s*말고\\s*)?(' + UX + ')\\s*(?:라고|라니까|라구|말이야|말한\\s*거야|이야|야|한테|보고)?\\s*(?:한\\s*말이야|시킨\\s*거야)?\\s*[!.]*$').exec(t); if (m && W.lastText && /라고|라니까|라구|말|야|시킨/.test(t)) { let q = G.normOrder(W.lastText); for (const [a, b] of FIX) q = q.replace(a, b); const R = new RegExp('^\\s*(?:' + UX + '\\s*[,와과랑]?\\s*)+'); return read(R.test(q) ? q.replace(R, m[1] + ' ') : m[1] + ' ' + q, { ...W, byId: W.byId, view: W.view, T: W.T, t: W.t, lastTgt: W.lastTgt, last: W.last, mid: s => W.mid(s), ok: s => W.ok(s), gun: W.gun, lastText: '' }, last); } }
  // 앞에 부른 분대가 뒤의 분대를 돕는다
  t = t.replace(new RegExp('(' + UX + ')(?:는|은|이|가|도)?\\s+(' + UX + ')(?:을|를|의)?(?=\\s*(?:(?:뒤에서|뒤따라(?:가며|가면서)?|옆에서|후방에서|뒤쪽에서)\\s*)?(?:좀\\s*)?(?:엄호|지원|도와|도우|보호))', 'g'), '$1는 $2 ').replace(new RegExp('(는 ' + UX + ') +(?=(?:엄호|보호))', 'g'), '$1를 ');
  t = list(t);
  // "1분대 엄호, 2,3분대 마을 공격": 쉼표 앞의 임무는 앞 분대 것이다. 장소를 빼면 뒤 분대의 목표를 엄호한다
  { const U1 = '(?:[1-4]분대|수색조|박격포반)', UL = U1 + '(?:\\s*[,와과랑]?\\s*' + U1 + ')*'; t = t.replace(new RegExp('^\\s*(' + UL + ')(?:은|는|이|가)?\\s*(엄호(?:\\s*사격)?|제압\\s*사격|지원\\s*사격)(?:해|해라|하고|해줘|하라)?\\s*,\\s*(' + UL + ')(?:은|는|이|가)?\(.+?)\\s*((?:공격|점령|돌격|진입|이동|소탕|확보|탈환).*)$'), '$1 $4 $2. $3 $4 $5').replace(new RegExp('(엄호|사격|공격|이동|대기|방어|정찰|관측|감시|수색|확인|치료|전진|진입|후퇴|엄폐|매복|정지|점령|지원|보급|폭파|제압|저격|탐지|집결|준비|돌격)(?:해|해라|해줘|하고|하라)?\\s*,\\s*(?=' + U1 + ')', 'g'), '$1. '); }
  // "A 말고 B", "A 하지 말고 B": B만 한다
  { const V9 = '정찰|이동|폭파|방어|후퇴|돌격|대기|저격|엄호|보급|점령|진입|투척' + (weapons(t).length ? '|공격|사격' : ''); t = t.replace(new RegExp('(?:' + V9 + ')(?:을|를|은|는)?\\s*(?:하지\\s*)?(?:말고|않고)\\s*,?\\s*(?=\\S)', 'g'), '').replace(new RegExp('(?!' + UX + ')(?:적\\s*)?(?:표적\\s*\\d+번?|\\d+번\\s*(?:건물|참호|집)|[가-힣A-Ha-h0-9]{1,10})(?<!(?<!고)지|분대|조|반)(?:을|를|은|는|로|으로|에)?\\s*말고\\s*,?\\s*(?=\\S)', 'g'), ''); }
  // "찰리 시에라랑 같이 이동": 갈 곳이 있으면 함께 가고, 없으면 앞 부대가 뒤 부대를 따라간다
  { const J = '(?:와|과|랑|이랑|하고)', m = new RegExp('^\\s*(' + UX + ')(?:은|는|이|가|도|,)?\\s*(' + UX + ')\\s*' + J + '?\\s*(?:같이|함께)\\s*(.*)$').exec(t), n = !m && new RegExp('^\\s*(' + UX + ')\\s*' + J + '\\s*(?:같이|함께)\\s*(.*)$').exec(t); const fol = r => !G.placesOf(r, W).length && /^(?:이동|움직|가|전진|행동|다녀|붙어)/.test(r), rv = /^\s*(?:[1-4]\s*분대|수색조|박격포반)\s*(?:와|과|랑|이랑|하고)/.test(t); if (m) t = fol(m[3]) ? rv ? `${m[2]} ${m[1]} 따라가면서 엄호` : `${m[1]} ${m[2]} 따라가면서 엄호` : `${m[1]}, ${m[2]} ${m[3]}`; else if (n) { const a = [].concat(last || W.last || []).find(i => i !== UN[n[1].replace(/\s/g, '')]), nm = Object.keys(UN).find(k => UN[k] === a); if (nm) t = fol(n[2]) ? `${nm} ${n[1]} 따라가면서 엄호` : `${nm}, ${n[1]} ${n[2]}`; } else t = t.replace(/(^|\s)(?:동시에|같이|함께)(?=\s)/g, (z, a, i) => /다\s*$/.test(t.slice(0, i)) ? z : a); }
  // "나머지": 이름을 부른 부대를 뺀 분대, 아무도 부르지 않았으면 방금 명령한 부대를 뺀 분대
  if (/나머지(?!\s*(?:적|표적|건물))/.test(t)) { const N = Object.fromEntries(Object.entries(UN).map(([a, b]) => [b, a])), nm = unitsIn(t).map(o => o.id), ex = nm.length ? nm : [].concat(last || W.last || []), R = G.P3.filter(i => !ex.includes(i) && alive(W, i) && N[i]); if (R.length) t = t.replace(/나머지(?:\s*(?:분대|소대|부대|병력|인원))?(?:들)?(?:은|는|도|이|가)?\s*/, R.map(i => N[i]).join(', ') + '는 '); }
  // "다른 분대": 방금 명령한 부대를 뺀 나머지
  if (/다른\s*(?:분대|부대)/.test(t)) { const L = [].concat(last || W.last || []), N = Object.fromEntries(Object.entries(UN).map(([a, b]) => [b, a])), hurt = /부상|환자|치료/.test(t); let R = [...G.P3, ...(hurt ? ['rc'] : [])].filter(i => !L.includes(i) && alive(W, i)); if (hurt) { const h = [...G.P3, 'rc'].filter(i => W.byId[i]?.men.some(m => m.state === 'down' && !m.stable)); if (h.length) R = h; } const sub = !/다른\s*(?:분대|부대)(?:들)?(?:을|를)?\s*(?:지원|엄호|도와)/.test(t); if (R.length) t = t.replace(/다른\s*(?:분대|부대)(?:들)?(?:은|는|도|이|가)?\s*/, sub ? R.map(i => N[i]).join(', ') + '는 ' : N[R.sort((a, b) => W.byId[b].contactT - W.byId[a].contactT)[0]]); } { t = armor9(t, W, last); }
  const S = t.split(/[!?\n]+|\.(?!\d)/).map(s => s.trim()).filter(s => /[가-힣0-9]/.test(s)), L = []; let carry = '';
  for (const s of S) { const verb = TASK.test(s) || USE.test(s) || /[가-힣](?:해|라|고|줘|자|봐|나|까|게|워|어|아)\s*$/.test(s), bare = /^\s*(?:[1-4]분대|수색조|박격포반)[\s,]*$/.test(s); if (!verb && S.length > 1 && !BIG.test(s) && (bare || G.placesOf(s, W).length)) { carry += s + ' '; continue; } L.push(carry + s); carry = ''; } if (carry) L.push(carry.trim());
  const cx = { last: [].concat(last || W.last || []).filter(Boolean), w: null }, out = [];
  for (const c of L) { const P = clause(c, W, cx); if (!P) continue; for (const g of P) { if (!g.ids.length && !g.need && !g.why && g.ids[0] !== 'hq') g.ids = cx.last.slice(); const p = out[out.length - 1]; if (p && !p.need && !g.need && !p.report && !g.report && !p.call && !p.why && !g.why && String(p.ids) === String(g.ids) && g.steps.length && p.steps.length) { p.steps.push(...g.steps.filter(s => !(s.sweep && p.steps.some(q => q.sweep)))); p.force ||= g.force; continue; } if (!g.steps.length && !g.need && !g.report && !g.call && !g.why && L.length > 1 && out.length) { if (g.force) p.force = 1; continue; } out.push(g); } const u0 = P.find(g => g.ids.length && g.ids[0] !== 'hq'), u9 = [...new Set(P.filter(g => !g.need && g.ids[0] !== 'hq').flatMap(g => g.ids))].filter(i => i !== 'mt'), u = u0 && P.length > 1 && u9.length > 2 ? { ids: u9 } : u0; if (u && !P.some(g => g.steps.some(s => s.act === 'pol0' || s.act === 'pol1'))) cx.last = u.ids; }
  // 물러나라는 말과 포격 요청이 함께 있으면 먼저 물리고 쏜다
  const a = out.findIndex(g => g.ids[0] === 'hq'); if (a >= 0 && out.some(g => g.steps.some(s => s.act === 'retreat'))) { const g = out.splice(a, 1)[0]; g.after = 1; out.push(g); }
  for (const g of out) if (!g.need) { const x = g.steps.find(s => s.place?.miss); if (x) g.need = { w: x.place.name, miss: 1, tgt: /^표적 \d/.test(x.place.name) ? 1 : 0 }; }
  if (!out.length) return L.length && cx.w ? [grp(cx.wu?.length ? cx.wu : [...G.P3, 'rc'], [{ act: 'pol1', w: cx.w, place: null }])] : null;
  return out;
}
G.parseOrder = read; G.forceSaid = t => FORCE.test(t);
})(typeof window === 'undefined' ? globalThis : window);
