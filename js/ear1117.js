// 11.17 명령 읽기: 실제로 못 알아들은 말을 바로잡는다. norm17은 글과 음성 모두, mis17은 마이크로 들은 글에만 쓴다 (path16.js 다음, main.js 앞에서 불러온다)
(function (G) {
const M = G.M, OP = M.op, AL = '적포진지', END = '(?=$|[\\s,.!?])';
const UW = '(?:알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오|[1-4]\\s*분대|수색조|박격포(?:반|대)?|전\\s*(?:부대|분대))';
const mort = W => OP === 'mount' && ['on', 'no'].includes(W?.op16?.st);
// 적 박격포 진지: "박격포"만 말하면 빅터이고, "진지", "적 박격포", "포진지"는 적의 것이다
const enemy = t => { t = t.replace(/(?:적(?:의|군|군의)?\s*)?박격포(?:반|대)?\s*진지|적(?:의|군|군의)?\s*박격포(?:반|대)?|(?:적(?:의|군|군의)?\s*)?포\s*진지/g, AL); if (!t.includes(AL)) t = t.replace(/박격포(?:반|대)?(?=\s*(?:를|을)?\s*(?:폭파|파괴|부숴|부수|날려|제거|없애))/, AL);
  if (!t.includes(AL) && !/빅터|박격포/.test(t) || /고폭|사격|쏴|포격|폭파|파괴/.test(t) && !t.includes(AL)) t = t.replace(/(^|\s)(?:그\s*)?(?:적\s*)?진지(?=$|\s|를|을|로|에|까지|쪽|가\s|는\s)(?!\s*(?:구축|편성|만들|이동해서|변경))/, (m, a, i, s) => /(?:기관총|방어|우리|아군|참호|K-?6|K-?4)\s*$/.test(s.slice(0, i)) ? m : a + AL); return t; };
// "동쪽이 아니라 서쪽으로": 앞의 것은 버린다
const notA = (t, W) => { const m = /\s*(?:이|가|은|는|으로|로|쪽|에)*\s*(?:아니라|아니고|아니\s+라)\s*,?\s*(?=\S)/.exec(t); if (!m || !m.index) return t; const a = t.slice(0, m.index), b = t.slice(m.index + m[0].length), P = (W?.T?.places || M.places || []).flatMap(p => [p.name, ...(p.alias || [])]).filter(n => n && a.endsWith(n)).sort((x, y) => y.length - x.length)[0]; const k = P ? a.slice(0, -P.length) : a.replace(/(?:(?:북|남)?(?:동|서|남|북)|왼|오른|앞|뒤)\s*쪽?$|\S+$/, ''); return (k.trimEnd() + ' ' + b).trim(); };
const N1 = { 한: 1, 하나: 1, 두: 2, 둘: 2, 세: 3, 셋: 3, 네: 4, 넷: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 };
G.norm17 = (t, W) => {
  t = notA(String(t), W); if (mort(W)) t = enemy(t);
  // 명령이 있을 때까지 들키지 말라는 말은 숨어서 교전을 피하라는 뜻이다
  t = t.replace(/(?:(?:공격|사격|발사|교전|이동)?\s*(?:명령|지시|신호|허락)\s*(?:을\s*내리기\s*)?(?:이\s*|가\s*)?(?:있기\s*)?(?:전|있을\s*때|할\s*때|내릴\s*때)\s*까지(?:는|만)?\s*)?(?:적(?:에게|한테)?\s*)?(?:들키|발각\s*되|노출\s*되|발견\s*되)지\s*(?:말|마|않)\S*(?:\s*(?:것|해|하라|하도록|이동|가라?)(?=$|[\s.!]))?/, m => /이동|가라?$/.test(m) ? '교전 피해서 이동' : '교전 회피').replace(/(?:공격|사격|발사)\s*(?:명령|지시|신호)\s*(?:전|있을\s*때|내릴\s*때)\s*까지(?:는|만)?\s*(?:절대\s*)?(?:쏘|사격\s*하|공격\s*하|교전\s*하)지\s*(?:말|마)\S*(?:\s*것)?/, '사격 중지');
  // "얼음 공장 안에 엄폐": 건물로 들어가서 막는다
  t = t.replace(/(\S)\s*(?:안|내부|속)(?:으로|에서|에|쪽으로)?\s*(?:들어가(?:서)?\s*)?(?:엄폐|은폐|은신|숨어|숨으|몸\s*숨)\S*/, '$1 건물 진입');
  // 아주 짧은 거리도 거리다: 0.1미터는 1미터로 본다. "바로 옆", "붙어서", "가까이"는 벽 바로 옆
  t = t.replace(/(?:0\s*[.,]\s*\d+|영\s*점\s*[일이삼사오육칠팔구])\s*(?:미터|m(?![a-z]))/gi, '1미터').replace(/(?<![\d.])0+(\d+)\s*(?=미터)/g, '$1').replace(/(\S)\s*(?:에|의|쪽)?\s*(?:바로\s*(?:옆|곁)|딱?\s*붙어(?:서)?|가까이|바짝)(?:에|으로|로|에서)?(?=\s|$)/g, '$1 옆으로');
  if (M.op === 'port') t = t.replace(/방어\s*(?:구역|지역|구격|구여)/g, '지킴구역'); /* '방어'를 명령으로 읽지 않게 한다 */
  return t.trim(); };
const per = t => { const m = /(\d{1,2}|한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*발/.exec(t); return m ? Math.min(10, +m[1] || N1[m[1]] || 0) : 0; };
// "알파 다리로 이동, 시에라 알파 엄호": 부대마다 다른 명령이면 나누어 읽는다
const U1 = '(?:알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오)', VB = /이동|공격|투척|던져|던지|사격|쏴|엄호|지원|방어|정찰|점령|돌격|후퇴|엄폐|대기|진입|소탕|폭파|저격|전진|수색|매복|연막|제압|가라|가서|가고|막아|지켜/;
const split = t => { const R = new RegExp(U1, 'g'), S = []; let m, a = 0, e0 = 0; while ((m = R.exec(t))) { if (m.index > a && VB.test(t.slice(e0, m.index)) && !/^\s*(?:를|을|와|과|랑|에게|한테|쪽|방향|옆|뒤|앞|근처)/.test(t.slice(m.index + m[0].length))) { S.push(t.slice(a, m.index)); a = m.index; } e0 = m.index + m[0].length; } S.push(t.slice(a)); return S.map(s => s.replace(/^[\s,.]+|[\s,.]+$/g, '').replace(/\s*(?:그리고|동시에)$/, '')).filter(Boolean); };
const p1 = G.parseOrder, p2 = (t, W, last) => { // 수류탄을 던진 다음 할 일이 있으면 이어서 한다
  const m = /^(.*?수류탄\S*\s*(?:을\s*)?(?:투척|던지|던져|까)\S*?)(?:\s*(?:하고|한\s*(?:후|뒤|다음)|고|서|후|뒤|다음)(?:에)?\s*(?:나서|바로)?\s*,?\s*)(\S.*)$/.exec(t); if (!m || !/공격|돌격|이동|점령|전진|진입|소탕/.test(m[2])) return p1(t, W, last); const A = p1(m[1].replace(/(투척|던)\S*$/, '투척'), W, last), I = A?.[0]?.ids; if (!I?.length) return p1(t, W, last); const n = W.byId?.[I[0]]?.name, B = n && p1(n + ' ' + m[2].replace(new RegExp('^' + U1 + '\\s*'), ''), W, last), q = B?.[0]?.steps?.[0]; if (!q || B[0].need) return p1(t, W, last); if (!q.place && ['attack', 'move', 'clear'].includes(q.act)) { const c = W.mid(W.byId[I[0]]), e = W.view.enemies.filter(e => !e.gone && !e.ar).sort((a, b) => hyp9(a.x - c.x, a.y - c.z) - hyp9(b.x - c.x, b.y - c.z))[0]; if (!e) return A; q.place = { name: '표적 ' + e.n, x: e.x, y: e.y, r: 8 }; } A[0].steps = [...A[0].steps, ...B[0].steps]; return A; }, hyp9 = Math.hypot;
const p0 = (t, W, last) => { const S = split(t); if (S.length > 1 && S.length < 5) { const F = new RegExp('^' + U1), f = F.exec(S[0])?.[0], P = f && S.map(s => p2(new RegExp('^' + U1 + '\\s*(?:는|은|가|이)?\\s*(?:지원|엄호)\\S*$').test(s) ? s.replace(F, u => u + ' ' + f) : s, W, last)); if (P && P.every(p => p?.length && p.every(g => g.ids?.length && !g.need && !g.why && g.steps?.length))) return P.flat(); } return p2(t, W, last); };
// "전 부대"는 출전한 모든 부대다. 박격포반은 공격과 건물 점령을 할 수 없으므로 빼고, 까닭을 알린다
const EV = /(?:전|모든)\s*(?:부대|병력)|전원/, ANY = new Set(['move', 'defend', 'halt', 'retreat', 'avoid', 'holdfire', 'firefree', 'ambush']), HIT9 = new Set(['attack', 'clear']);
const every = (P, t, W) => { if (!EV.test(t) || /나머지|제외|빼고|말고/.test(t) || new RegExp(U1).test(t) || M.isC || !P?.length || P.some(g => g.need || g.why || !g.ids?.length || !g.steps?.length)) return P; const g = P[0], a = g.steps[0].act; if (!g.steps.every(q => ANY.has(q.act) || HIT9.has(q.act))) return P; const had = new Set(P.flatMap(g => g.ids)), hit = g.steps.some(q => HIT9.has(q.act)), I = W.squads.filter(s => !s.side && !had.has(s.id) && W.byId[s.id] && W.ok(s).length); for (const s of I) { if (!hit) { g.ids.push(s.id); continue; } const q = g.steps.find(q => HIT9.has(q.act)); if (s.id === 'rc') P.push({ ...g, ids: ['rc'], steps: [{ act: 'snipe', place: q.place ? { ...q.place, b: undefined } : null }] }); else if (s.id !== 'mt') g.ids.push(s.id); } return P; };
{ const r0 = G.Sim.prototype.run; G.Sim.prototype.run = function (P, text) { const m = this.byId.mt; if (m && !M.isC && this.ok(m).length && EV.test(text) && P.some(g => g.steps?.some(q => HIT9.has(q.act))) && !P.some(g => g.ids?.includes('mt'))) this.later(1, () => !this.over && this.info(m, '박격포반은 돌격할 수 없습니다. 표적을 불러 주시면 포격하겠습니다.')); return r0.call(this, P, text); }; }
G.parseOrder = (text, W, last) => { const t = G.norm17(text, W), P = every(p0(t, W, last), t, W), n = per(t); if (P && t.includes(AL) && W?.op16?.pl) for (const g of P) if (g.ids?.includes('mt')) for (const q of g.steps || []) if ((q.act === 'fire' || q.act === 'smoke') && !q.place) q.place = { ...W.op16.pl }; if (n && P) for (const g of P) if (g.ids?.includes('mt')) for (const q of g.steps || []) if (q.act === 'fire' || q.act === 'smoke') q.per ||= n; return P; };
// ---------- 마이크가 잘못 듣는 말 ----------
const FIX = [
  [/(^|\s)(?:모\s?잡\s?[녀여]|참\s?오\s?점|자\s?모(?=\s*$)|참\s?[오우]\s?(?:점[령녕요렁]?|정령)|차모\s?점\S?|창호\s?점령)\S*/g, '$1참호 점령'], [/(^|\s)참\s?[오우](?=\s|$|로|에|를)/g, '$1참호'],
  [/(^|\s)(?:호퇴|보퇴|후태|후퇘|호태)(?=\s|$|해|하)/g, '$1후퇴'], [/(^|\s)(?:부드|부도|구두)(?=로)/g, '$1부두'], [/관측\s+조(?=\s|$|를|을)/g, '관측조'],
  [/(^|\s)(?:언팩|언\s?폐|어\s?폐|언케|엄페|언페|엄패|언패|엄펴|어페|음폐)(?=\s|$|해|하|로|시)/g, '$1엄폐'],
  [/(^|\s)(?:투\s?호\s?해|투호(?=\s*$)|호텔\s?해|부두\s?해|후태(?:해)?|후테(?:해)?|호퇴(?:해)?|후퇴애)(?=\s|$|라|서)/g, '$1후퇴해'],
  [/(^|\s)(?:판촉|판척|판첩|판쳐|판철|반처)(?=\s|$|로|를|을|쏴|써|발|사격|파우스트)/g, '$1판처'],
  [/^(\s*)(?:케에라|기에라|시해라|시애랑|시애라|시에랑|씨에라|시에나|지에라|시혜라|세에라|키에라|시예라|쉬에라|히에러|히어러|실해라|셰어라|셰에라|쉐에라|쉐어라|히에라|시에러|씨에러)(?=\s|$|는|은|가|도|한테|에게)/, '$1시에라'],
  [/(?<![가-힣])((?:이|삼|사|오|육|칠|팔|구)?백)?((?:이|삼|사|오|육|칠|팔|구)?십)?(오)?\s?(미터|메타|미타)(?=[\s로를,]|$)/g, (m, a, b, c, u) => { if (!a && !b) return m; const D = { 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 }, v = x => x.length > 1 ? D[x[0]] : 1; return (a ? v(a) * 100 : 0) + (b ? v(b) * 10 : 0) + (c ? 5 : 0) + '미터'; }],
  [/(?<!\d)(\d{1,3})\s?터(?=\s|$|이|로|를)/g, '$1미터'], [/(?<![가-힣])(일|이|삼|사|오|육|칠|팔|구)\s?(?:미터|메타)/g, (m, a) => '일이삼사오육칠팔구'.indexOf(a) + 1 + '미터'], [/((?:북|남)?(?:동|서|남|북)쪽)이\s+(?=이동|가|\d)/g, '$1 '], [/(교회)해(?=\s)/g, '$1'], [/양\s?육집|영업집|양\s옥집|양\s?옥\s집/g, '양옥집'], [/교회동(?=\s*$)/g, '교회 이동'],
  [/수\s?르\s?탄|수루탄|수르딴|수류딴|술탄/g, '수류탄'], [/(알파|브라보|찰리|델타|시에라|마이크|골프)\s?시원(?=해|$|\s)/g, '$1 지원'], [/(^|\s)골격(?=\s*$|\s?해|\s)/g, '$1공격'],
  [/표\s?(\d{1,2})(?=\s|$)/g, '표적 $1'], [/(^\s*시에라(?:\s.*)?\s)(?:저녁|적용격|저격격|적격|저역|저격겨)(?=\s*[.!]?$|\s?해|\s?하)/, '$1저격'],
  [/점\s?(?:요|녕|영|렁)(?=\s*$|해|하|\s)/g, '점령'], [/(\S\s+)공(?:해|\s?겨|격|걱|경)?(?=\s*[.!]?$)/, '$1공격'],
];
const EM = /(?:적\s*)?(?:바뀌|박끼|벗|박|밖|백|막|바)\s?(?:껴|격|겨|꺼|켜|끼)\s?(?:어|퍼|포|보|버|호|벗)?\s?진지/g;
G.mis17 = (t, W) => { if (mort(W)) t = t.replace(EM, '적 박격포 진지'); if ((W?.T?.places || M.places).some(p => p.name === '간이역')) t = t.replace(/(^|\s)(?:한의역|간의역|가니역|한이역|간이력|강이역)/g, '$1간이역'); if (G.SO9?.kind === 'cmdr') t = t.replace(/(^|\s)(?:지건|적관|지휘과|지희관|지위관|치휘관)(?=\s|$|을|를)/g, '$1지휘관').replace(/(^|\s)(?:무정기|무전긴|무전끼|무선기)(?=\s|$|를|을)/g, '$1무전기'); if (W?.by16) t = t.replace(/(^|\s)[의우외위]\s?[위회외희해]로로?(?=\s*(?:이동|정찰|공격|찾|확인|가|$))/g, '$1우회로'); for (const [r, k] of FIX) t = t.replace(r, k); return t; };
const w0 = G.words; G.words = (r, sim) => { if (!r?.free) return w0(r, sim); const show = q => q?.text?.includes(AL) ? { ...q, text: q.text.replace(/(?:적\s*)?적포진지/g, '적 박격포 진지') } : q, f = G.mis17(r.free, sim), n = G.norm17(f, sim);
  // 고쳐 읽은 글로 부대와 할 일이 모두 분명하면 그대로 쓴다
  if (n !== r.free && sim?.read9) try { const P = sim.read9(n); if (new RegExp('^\\s*' + UW).test(n) && P?.length && P.every(g => g.ids?.length && !g.need && !g.why && g.steps?.length)) return show({ text: n, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }); } catch { }
  return show(w0(n === r.free ? r : { ...r, free: n }, sim)); };
})(window);
