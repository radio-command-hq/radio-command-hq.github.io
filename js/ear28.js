// 11.28 명령 읽기: 평소 말투, 두 부대에 한꺼번에 내린 명령, 물음에 대답하기 (train27.js 다음, main.js 앞에서 불러온다)
// 여기서 뜻이 분명한 말만 먼저 읽고, 나머지는 지금까지의 읽기에 그대로 넘긴다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, clamp = M.clamp, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, '');
const ID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap' }, NICK = Object.fromEntries(Object.entries(ID).map(([a, b]) => [b, a])), U1 = '(?:' + Object.keys(ID).join('|') + ')', FOOT = ['p1', 'p2', 'p3', 'p4'];
const HD = new RegExp('^\\s*(?:' + U1 + '|전\\s*부대)'), N1 = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 }, NH = { 한: 1, 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 };
const ok = (W, i) => !!W.byId[i] && W.ok(W.byId[i]).length > 0, units = t => [...new Set([...t.matchAll(new RegExp(U1, 'g'))].map(m => ID[m[0]]))], grp = (ids, steps, o) => ({ ids, steps, spread: null, report: false, ...o });
const spot = (t, W) => { const m = /표적\s*(\d+)/.exec(t), e = m && W.view.enemies.find(e => e.n === +m[1]); if (e) return { name: '표적 ' + e.n, x: e.x, y: e.y }; const P = G.placesOf(G.canon(t), W).filter(p => !p.rel && !p.miss); return P[P.length - 1] || null; };
const obj = W => { const O = W.T.objective; return O && { x: O.x, y: O.y, r: O.r, name: O.name }; };
// ---------- 글 다듬기 1: 마이크가 잘못 적은 말. 음성에만 쓴다 ----------
const SU = [['브라보', '브화보|불화보|돌라보|돌아보(?=는|도|가)|보라보(?!\\s*색)|브라본|브라보본|부라보|브라부'], ['시에라', '시애란|시에란|시애라|씨에라|시애나|시어라'], ['빅터', '비터|비타|비토|픽터|빅타|빅토|빅더'], ['찰리', '철리|천리|잘리|찰니|촬리']].map(([u, a]) => [u, new RegExp('(^|\\s)(?:' + a + ')(은|는|이|가|도|을|를|야)?(?=\\s|$)', 'g')]);
const heard = raw => {
  let t = ' ' + String(raw || '').replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  for (const [u, r] of SU) t = t.replace(r, (_, a, j) => a + u + (/^[은이을]$/.test(j || '') ? { 은: '는', 이: '가', 을: '를' }[j] : j || ''));
  t = t.replace(/(^|\s)(?:결혼|더론|드롱|드론은|들론)(?=\s)/g, '$1드론').replace(/(?:기환|귀한|귀완|기완|귀안|기한)\s*(?=시켜|시키|해|하)/g, '귀환').replace(/기\s*지\s*로/g, '기지로').replace(/토럭|트럭은/g, '트럭').replace(/(보급)하다(?=\s*$)/, '$1해');
  t = t.replace(/(\d|[일이삼사오육칠팔구한두세네])\s*번\s*(?:참\s*[가-힣]{1,2}|차보|차모|찬호|잠호|참)(?:\s*후)?(?=\s)/g, (_, n) => { const j = /(?:로|까지|를|가|는)(?=\s*$)/.exec(_)?.[0]; return `${N1[n] || NH[n] || n}번 참호${j || (/[해에의]$/.test(_.trim()) ? '에' : '')}`; }).replace(/번 참호\s*(?:에의|의|해)(?=\s)/g, '번 참호에');
  t = t.replace(/박격포\s*(?:사|서|쏘|소|싸|쏴|쌓|샤)(?=\s*$)/, '박격포 쏴').replace(/연막\s*(?:서|사|소|쏘|싸|써)(?=\s*$)/, '연막 쏴').replace(/(폭탄|포탄)\s*탔어(?=\s*$)/, '$1 다 쏴').replace(/(?:어호|어허|업호|여호|어후)(?=해|하|\s)/g, '엄호').replace(/왜\s*(?:웠소|왔소|왔서|와써|웠어)/, '왜 왔어');
  t = t.replace(/(?:목이|모기|목에)\s*(?=노획)/, '무기 ').replace(/표일(?=\s)/, '표적 1').replace(/(^|\s)표적\s*([일이삼사오육칠팔구])(?:의|에)(?=\s)/g, (_, a, n) => `${a}표적 ${N1[n]}에`).replace(/(^|\s)전\s*군\s*대(?=\s)|(^|\s)전\s*군(?=\s)/g, ' 전 부대').replace(/(빅터)\s*(?:포요|포역|포겨|보격|포겨고|포여)(?=\s*$)/, '$1 포격').replace(/정찰례(?=\s*$)/, '정찰해').replace(/(^|\s)안\s*전\s*하\s*게(?=\s)/g, '$1안전하게').replace(/전\s+진\s*(?=해|하)/g, '전진');
  return t.replace(/\s+/g, ' ').trim();
};
// ---------- 글 다듬기 2: 사람마다 다르게 말하는 것을 한 가지로. 글과 음성 모두 ----------
const SAY = [
  [/(^|\s)(?:우선|일단|그러면|그럼|자|야|음|어|아)(?=\s+\S)/g, '$1'],
  // 되풀이해 재촉하는 말끝
  [/하\s*(?:라니까|라고\s*(?:했잖아|했어|했지|했는데)?|라구|라니깐)\s*$/, '해'], [/(?<=[가-힣])(가|와)라(?:니까|니깐|고|구)\s*$/, '$1'], [/(^|\s)가(?:라니까|라고|라구|라니깐)\s*$/, '$1가'], [/쏘(?:라고|라니까|라구)\s*$/, '쏴'],
  // "학교 대신 교회로", "1번 말고 2번": 뒤의 것이 명령이다
  [/(?:(?<=\s)|^)(?:표적\s*\d+|\d+\s*번\s*\S+|(?!\S*지\s*말고)\S+)\s*(?:말고|대신에?)\s+(?=\S+\s+\S|\S+(?:로|에|를|을)\s)/, m => /지\s*말고|그\s*대신|(?:움직|쏘|가)\S*\s*말고/.test(m) ? m : ''],
  [/자리\s*(?:를\s*)?(?:잡아|잡고\s*있어|잡고\s*대기해|지켜)(?:\s*줘|라)?\s*$/, '방어해'], [/탄약(?:을)?\s*(?:챙기|받|채우)고(?=\s)/, '탄약 보급하고'], [/(기관총\s*사수|저격수|사수|지휘관|장교|분대장|무전병)(?:부터|먼저|을|를)?\s*(?:먼저\s*)?(?:잡아|처치해|없애)\S*\s*$/, (_, a) => (/기관총/.test(a) ? '기관총' : a) + '부터 처리해'], [/연막(?:탄)?(?:을)?\s+(\S+(?:\s*(?:쪽|앞|근처))?에)\s*(?:좀\s*)?(?:쏴|쳐|깔아)(?=\s|$)/, '$1 연막 쏴'], [/^((?:(?!수류탄|연막|C4|씨포|드론|유탄).)*?)(?:한\s*번\s*더|또|하나\s*더)\s*던져\S*$/, '$1수류탄 던져'], [/(?:^|(?<=\s))저\s+(?=기관총|저격수|사수|장갑차|적)/, ''],
  // 번호
  [/표적\s*(한|두|세|네|다섯|여섯|일곱|여덟|아홉|열)\s*번(?:째)?(?=으로|로|까지|에|을|를|\s*(?:공격|사격|포격|저격|전진|이동|돌격|드론|판처|수류탄|정찰|제압|엄호|$))/g, (_, n) => '표적 ' + NH[n]],
  [/표적\s*(?:1|일)\s*([일이삼사오육칠팔구])(?=\s|으로|로|에|을|를|번|$)/g, (_, n) => '표적 1' + N1[n]], [/표적\s*(이|삼)?십\s*([일이삼사오육칠팔구])?(?=\s|으로|로|에|을|를|번|$)/g, (_, a, b) => '표적 ' + ((a ? N1[a] : 1) * 10 + (b ? N1[b] : 0))], [/(표적\s*\d+)\s*(?:본|봉|공|온|번)\s*하고/g, '$1 공격하고'],
  // 때리기
  [/(쳐|처)\s*들어\s*가(?=\s|$|라|서|자|고)/g, '돌격해'], [/(?:박살|작살|아작)\s*(?:을\s*)?(?:내|냈|나)\S*/g, '공격해'], [/(?:접수|차지|점거)\s*(?=해|하|$|\s)/g, '점령'], [/(표적\s*\d+|참호|초소|건물)(?:을|를)?\s*(?:조지|족쳐|끝장\s*내)\S*/g, '$1 공격해'],
  [/까\s*$/, m => m], [/수류탄\s*(?:좀\s*)?(?:까|굴려|먹여|넣어)\S*/g, '수류탄 던져'], [/(?:포탄|고폭탄|폭탄|박격포)(?:을|를)?\s*(?:좀\s*)?(?:떨궈|떨어뜨려|떨어트려|떨구|날려|쏟아|퍼부)\S*/g, m => /다\s|전부/.test(m) ? m : '포격해'], [/연막(?:탄)?\s*(?:을|를)?\s*(?:좀\s*)?(?:쳐|깔아|뿌려|터뜨려|터트려|피워|쏴)\s*(?:줘|라|봐)?(?=\s*$)/, '연막 사격'],
  // 물러나기, 멈추기, 숨기
  [/(?:^|(?<=\s))(?:튀어|내빼|도망쳐|도망가|토껴|빠져나와|발\s*빼)(?:라)?\s*$/, '후퇴'], [/(?:짱\s*박혀|짱박고|쳐박혀|처박혀)\s*(?:있어|있어라|있으라고)?/g, '숨어 있어'], [/몸\s*(?:을\s*)?(?:숙여|낮춰|숨겨)\S*/g, '엄폐해'],
  // 엄호, 정찰
  [/(?:(?:를|을|의)?\s*뒤(?:를)?\s*(?:좀\s*)?봐\s*(?:줘|줘라|주고)|커버\s*(?:쳐|해|좀)?\s*(?:줘|줘라|해|주고)?)(?=\s|$)/g, ' 엄호해'], [/(?:좀\s*)?(?:보고\s*와|훑어\s*봐|염탐해|봐\s*봐|보고\s*오라고)\S*\s*$/, '정찰해'], [/전진에서\s*(?=정찰)/, '전진해서 '],
  [/(?:다친|쓰러진)\s*(?:애|대원|사람|병사)(?:들)?/g, '부상자'], [/부상자\s*(?:좀\s*)?(?:봐|챙겨|살펴)\s*(?:줘|라|봐)?\s*$/, '부상자 치료해'],
  // 무기 줍기
  [/(?:적\s*)?(?:떨어진\s*|남은\s*|죽은\s*\S+\s*)?(?:무기|총|총기|장비)(?:을|를)?\s*(?:좀\s*)?(?:노획|주워|줍|수거|회수)\S*/, '전사자 장비 챙겨'], [/(?:떨어진|버려진)\s*(?:무기|총|총기|장비)(?:을|를)?\s*(?:챙|가져)\S*/, '전사자 장비 챙겨'],
  [new RegExp('(' + U1 + ')(?:한테|에게|쪽으로|옆에|곁에)\\s*(?:가서\\s*)?(?:좀\\s*)?붙어\\S*'), '$1 따라가'], [/표적(?:에|을|를)?\s*(?:대해서?|향해서?)(?=\s)/, '표적'],
  // 모두
  [/(^|\s)(?:애들|대원들|부대들|분대들)\s*(?:다|전부|모두)?(?=\s)/g, '$1전 부대'], [/(^|\s)(?:다들|모두들|전부\s*다)(?=\s)/g, '$1전 부대'],
  // 드론
  [/((?:공격\s*)?드론(?:을|으로|은)?\s.*?)(?:에|에다|에다가)?\s*(?:갖다|갔다|가져다|갖다가|가서)?\s*(?:들이\s*)?(?:박아|꼬라\s*박아|꼴아\s*박아|갖다가아)\S*/, '$1에 공격'],
  // "거기서 뭘 보려고": 명령 뒤에 붙인 혼잣말
  [/(?<=[해라고가]\s|정찰에\s|정찰\s|전진\s)(?:거기서?|저기서?|지금)?\s*(?:뭘|뭐|무슨)\s[^,.]*(?:라고|려고|냐|니|거야|는데)\s*$/, ''],
];
const plain = t => { let x = t; for (const [a, b] of SAY) x = x.replace(a, b); return x.replace(/\s+/g, ' ').trim() || t; };
// ---------- 물음 ----------
// 물건이나 일을 묻는 말이다. "거기 있어", "숨어 있어"처럼 시키는 말은 물음이 아니다
const IT = [['dr', /드론|무인기/, '드론', '대'], ['nade', /수류탄/, '수류탄', '개'], ['gl', /유탄/, '유탄', '발'], ['pz', /판처(?:파우스트)?/, '판처파우스트', '발'], ['c4', /C\s*-?4|씨포|폭약/i, 'C4', '개'], ['sm', /연막탄?/, '연막탄', '발'], ['he', /고폭탄|포탄|폭탄|박격포탄/, '고폭탄', '발'], ['am', /탄약|총알|실탄|탄창|탄(?=\s)/, '탄약', '']];
const LEFT = /(?:몇\s*(?:대|개|발|명|번|놈)|얼마나|얼마)|(?:남아|남았|남은\s*(?:거|게|것)|있|없|떨어졌|떨어진)\s*(?:있)?\s*(?:어|냐|나|니|지|나요|는지|어요|습니까|을까|던가|는가|대)?\s*$/, DID = /(?:했|됐|되었|끝났|왔|갔|도착했|찾았|잡았|죽었|맞았|마쳤|봤)(?:어|냐|나|니|지|어요|습니까)\s*$|(?:다\s*돼\s*가|하고\s*있)(?:어|냐|나|니)\s*$/;
const ORD = /(?:남은|있는)\s*(?!거|게|것|지)|해\s*$|[쏴줘라]\s*$|(?:쏴|던져|날려|보내|써|공격|사격|포격|정찰|이동|점령)\s*(?:해|하고|라)/;
const askOf = (t, W) => {
  if (/[?？]\s*$/.test(t)) t = t.replace(/[?？\s]+$/, ''); const b = t.replace(new RegExp('^(?:' + U1 + '(?:는|은|이|가|도|야)?[\\s,]*)+'), '').trim(), u = units(t).filter(i => W.byId[i]); if (!b) return null;
  if (/왜\s*(?:안|못)\s*(?:쏴|쏘|사격|때리|공격)\S*\s*(?:해|하|고)?\S*$/.test(b) && u.length) return { k: 'why', u };
  if (/왜\s/.test(b + ' ') && u.length && !/쏘|쏴|사격|때리/.test(b) && !/하라고|공격해|이동해/.test(b.replace(/라고\s*했\S*/, ''))) return { k: 'why', u };
  if (/트럭|보급\s*차/.test(b) && (LEFT.test(b) || /어디|언제|왔/.test(b))) return { k: 'truck', u };
  if (/드론/.test(b) && /(?:어디|배터리)/.test(b) && /(?:있|남|돼|됐|야)(?:어|냐|나|니|지)?\s*$|몇|얼마/.test(b)) return { k: 'item', it: IT[0], u };
  for (const q of IT) if (q[1].test(b)) { const x = b.replace(q[1], ' ').trim(); if (/^(?:은|는|이|가|도|좀|아직|지금|더|너희|너네|거기|그쪽|\s)*(?:몇|얼마|남|있|없|다\s*(?:떨어|썼)|떨어)/.test(x) && !ORD.test(x) && (LEFT.test(b) || /다\s*썼/.test(b))) return { k: 'item', it: q, u }; }
  if (/^(?:지금|너|너희|현재|\s)*(?:뭐|뭘|무엇을?)\s*(?:해|하|하고\s*있)(?:\S*)?$/.test(b)) return { k: 'do', u };
  if (/부상자|다친|환자|사상자/.test(b) && /몇|얼마|[있없](?:어|냐|나|니|지)\s*$|누구/.test(b)) return { k: 'hurt', u };
  if (/누구|누가|몇\s*명/.test(b) && /죽|전사/.test(b)) return { k: 'dead', u };
  if (/(?:^|\s)(?:적|적군|적들|놈들)(?:이|은|는|들이)?\s/.test(b + ' ') && /(?:어디|몇|얼마|있(?:어|냐|나|니)\s*$|남았)/.test(b) && !/있는지|확인|찾아|정찰/.test(b)) return { k: 'foe', u };
  if (/점령|확보/.test(b) && /얼마|언제|몇\s*초|남았|왜/.test(b)) return { k: 'take', u };
  if (/몇\s*명|인원|병력/.test(b) && /몇|얼마|남|있/.test(b) && !/보내|이동|공격/.test(b)) return { k: 'men', u };
  if (/어디\s*(?:야|냐|니|있어|있냐|있나|쯤|까지\s*갔|가고?\s*있?)/.test(b) && u.length) return { k: 'where', u };
  if (DID.test(b) && !/부상|치료|라고|는데|다음|면\s/.test(b)) return { k: 'did', u, b };
  return null;
};
const cnt = (W, s, k) => { const L = W.ok(s), sum = f => L.reduce((a, m) => a + (m[f] || 0), 0); return k === 'dr' ? s.dr || 0 : k === 'c4' ? s.c4 || 0 : k === 'he' ? s.he || 0 : k === 'sm' ? s.id === 'mt' ? s.sm || 0 : sum('smk') : sum(k); };
const near = (W, x, z) => { let b = null, bd = 60; for (const p of W.T.places) { if (!p.name || p.n) continue; const d = hyp(p.x - x, p.y - z) - (p.r || 0) * .5; if (d < bd) { bd = d; b = p.name; } } return b; };
const answer = (W, q, last) => {
  const own = q.u.length ? q.u : [], J = G.josa, N = i => NICK[i] || W.byId[i]?.name, L1 = own.length ? own : (q.k === 'item' || q.k === 'truck' || q.k === 'hurt' || q.k === 'dead' || q.k === 'foe' || q.k === 'take' || q.k === 'men') ? [] : [].concat(last || W.last || []).filter(i => W.byId[i]).slice(0, 2), on = L1.filter(i => ok(W, i)), t = W.t;
  if (L1.length && !on.length) return `${J(N(L1[0]), '은', '는')} 응답이 없습니다.`;
  if (q.k === 'item') { const [k, , n, c] = q.it; if (k === 'am') return (on.length ? on : [...FOOT, 'rc'].filter(i => ok(W, i))).map(i => `${N(i)} ${Math.round(Math.min(1, W.ammo(W.byId[i])) * 100)}%`).join(', ') + ' 남았습니다.'; const A = (on.length ? on : [...FOOT, 'rc', 'mt'].filter(i => ok(W, i))).map(i => [i, cnt(W, W.byId[i], k)]), H = A.filter(a => a[1] > 0); if (H.length) return `${n}, ${H.map(([i, v]) => `${N(i)} ${v}${c}`).join(', ')} 남았습니다.`; if (!on.length) return `${J(n, '이', '가')} 남은 부대가 없습니다.`; const O = [...FOOT, 'rc', 'mt'].filter(i => !on.includes(i) && ok(W, i)).map(i => [i, cnt(W, W.byId[i], k)]).filter(a => a[1] > 0)[0]; return `${N(on[0])}에 ${J(n, '이', '가')} 없습니다.${O ? ` ${N(O[0])}에 ${O[1]}${c} 있습니다.` : ''}`; }
  if (q.k === 'hurt') { const H = W.men.filter(m => !m.side && m.state === 'down' && (!on.length || on.includes(m.s.id))), c = {}; for (const m of H) c[m.s.id] = (c[m.s.id] || 0) + 1; return H.length ? `부상자 ${H.length}명입니다. ${Object.entries(c).map(([i, n]) => `${N(i)} ${n}명`).join(', ')}.` : '쓰러진 부상자는 없습니다.'; }
  if (q.k === 'dead') { const D = W.men.filter(m => !m.side && m.state === 'dead' && m.name && (!on.length || on.includes(m.s.id))); return D.length ? `전사 ${D.length}명입니다. ${D.slice(0, 4).map(m => `${N(m.s.id)} ${m.name}`).join(', ')}${D.length > 4 ? ` 등` : ''}.` : '전사자는 없습니다.'; }
  if (q.k === 'men') return (on.length ? on : W.squads.filter(s => !s.side && W.ok(s).length && N(s.id)).map(s => s.id)).map(i => `${N(i)} ${W.ok(W.byId[i]).length}명`).join(', ') + ' 싸울 수 있습니다.';
  if (q.k === 'foe') { const c = on.length ? W.mid(W.byId[on[0]]) : null, V = W.view.enemies.filter(e => !e.gone).sort((a, b) => c ? hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z) : b.lt - a.lt); if (!V.length) return '지금 확인된 적이 없습니다.'; return `확인된 적은 ${V.length}곳입니다. ${V.slice(0, 3).map(e => { const p = near(W, e.x, e.y); return `표적 ${e.n}${p ? ` ${p} 쪽` : ''}`; }).join(', ')}.`; }
  if (q.k === 'where') return on.map(i => { const c = i === 'mt' ? W.gun : W.mid(W.byId[i]), p = near(W, c.x, c.z), s = W.byId[i].step; return `${N(i)}, ${p ? `${p} 근처입니다` : '이동 중입니다'}${s?.name && s.act !== 'defend' ? `. ${G.ro(s.name)} 가고 있습니다` : ''}.`; }).join(' ');
  return null;
};
// ---------- 읽기 ----------
const NOASK = P => !!P?.length && P.every(g => !g.need && !g.why && g.ids?.length && (g.steps?.length || g.report));
const p0 = G.parseOrder, raw28 = (t, W, last) => p0(t, W, last);
// 부대마다 나눈 도막. 목적어로 나온 부대("찰리를 엄호")에서는 나누지 않는다
const cut = t => { const L = [], r = new RegExp('(?:(?<=[고며서면라해지가줘어])|(?<=,)|(?<=동안|사이에|다음에?))\\s+(?=(?:' + U1 + '|전\\s*부대|나머지)(?:(?:는|은|가|이|도|,)\\s|\\s+(?!(?:를|을)|엄호|지원|따라|보호|커버|한테|에게|쪽|뒤|옆|앞)))', 'g'); let a = 0, m; while (m = r.exec(t)) { const h = t.slice(a, m.index).trim(); if (new RegExp('^(?:' + U1 + '|전\\s*부대)(?:는|은|가|이|도|,)?$').test(h)) continue; L.push(h); a = m.index + m[0].length; } L.push(t.slice(a).trim()); return L.filter(Boolean); };
const tail = s => s.replace(/\s*\S+는\s*동안$/, '').replace(/(?:하|시키)고\s*$/, '해').replace(/가고\s*$/, '가').replace(/멈추고\s*$/, '정지').replace(/쏘고\s*$/, '쏴').replace(/막고\s*$/, '막아').replace(/숨고\s*$/, '숨어').replace(/(?:하며|하면서)\s*$/, '해').replace(/[,\s]+$/, '');
const COVER0 = new RegExp('^(' + U1 + ')(?:는|은|가|이|도)?\\s*(?:뒤에서\\s*|계속\\s*)?엄호\\s*(?:해|해줘|해라|하고|하라)?$');
const multi = (t, W, last) => {
  if (units(t).length < 2 && !/전\s*부대|나머지/.test(t)) return null; const C = cut(t); if (C.length < 2) return null; const out = []; let prev = null;
  for (const [i, c0] of C.entries()) {
    let c = tail(c0); const m = COVER0.exec(c); if (m) { const o = prev?.ids?.find(j => j !== ID[m[1]] && j !== 'mt' && NICK[j]) || units(C[i + 1] || '').find(j => j !== ID[m[1]] && j !== 'mt'); if (o) { out.push(grp([ID[m[1]]], [{ act: 'cover', unit: o, sup: 1, place: null }])); continue; } }
    // "쏟아붓는 동안", "그동안", "포격 끝나면"은 앞의 일과 함께, 또는 뒤에 한다는 말이다
    const wt = /(?:포격|사격|폭격)?\s*(?:이|가)?\s*(?:끝나면|멈추면|그치면|끝나고)\s*/.exec(c); if (wt) c = c.replace(wt[0], ' '); c = c.replace(/^(?:\S+는\s*동안|그\s*동안|그\s*사이에?|동시에)\s*/, '').replace(/\s+/g, ' ').trim();
    const P = read(c, W, last); if (!P?.length) return null; for (const g of P) { const pl = prev?.steps?.map(q => q.place).filter(p => p && !p.rel).pop(); if (!g.need && pl) for (const q of g.steps || []) if ((q.act === 'attack' || q.act === 'snipe') && !q.place && !q.unit && /돌격|공격|진입|점령/.test(c)) { q.place = pl; } if (wt && prev?.ids[0] === 'mt' && !g.need) g.delay = Math.round(8 + Math.min(20, prev.steps[0]?.per || 5) * 1.5); out.push(g); } prev = P.find(g => g.ids?.length && !g.need) || prev;
  }
  return out;
};
const ALLV = /(?:다|전부|모두|몽땅|싹|죄다|모조리|있는\s*대로|남은\s*(?:거|것)?)/, POUR = /쏟아\s*(?:부|붓)|퍼\s*(?:부|붓)|털어|비워|다\s*(?:써|쏴|쏘|날려)|전부\s*(?:써|쏴|쏘|날려)|모두\s*(?:써|쏴|쏘)|몽땅\s*(?:써|쏴|쏘)/;
// 적 지휘소: 대대가 알려 준 추가 목표가 지휘소면 그곳, 아니면 지금 목표. 우리 본부로 읽히면 안 된다
const post = (t, W, S) => { const r = /(?:적|적군|놈들)(?:의)?\s*(?:지휘소|본부|사령부|지휘부)/; if (!r.test(t)) return t; const g = W.op16, p = g && /지휘소/.test(g.n || '') && g.st !== 'hid' ? { x: g.x, z: g.z, name: '적 지휘소' } : W.T.objective && { x: W.T.objective.x, z: W.T.objective.y, name: W.T.objective.name }; if (!p) return t; const q = G.wxy(p.x, p.z), k = v => String(Math.round(v)).padStart(3, '0'), X = k(clamp(q[0], 6, M.MW - 6)), Z = k(clamp(q[1], 6, M.MD - 6)); S.p = { key: `좌표 ${X} ${Z}`, name: p.name, x: p.x, y: p.z }; return t.replace(r, S.p.key); };
const RES = new RegExp('^(' + U1 + '|전\\s*부대)?(?:는|은|도|가|이|,)?\\s*(?:(?:다시|계속|이어서|하던|가던|원래|아까)\\s*)*(?:(?:거|일|것|대로|명령|임무)(?:을|를|로)?\\s*)?(?:(?:다시|계속|이어서|이어|그대로)\\s*)*(?:재개|시작|진행|계속|가|출발|움직여|이어\\s*가|해)?(?:해|하라|해라|시켜|라|해줘|하자|하도록)?$');
const resume = (t, W, last) => {
  if (!/재개|(?:다시|계속|이어서|하던|가던|원래)/.test(t) || /한\s*번\s*더|또/.test(t) || !RES.test(t) || !/재개|시작|진행|계속|(?:하던|가던|원래)\s*(?:거|일|것|대로|명령|임무)|다시\s*(?:가|출발|움직여|이동)/.test(t)) return null;
  if (/^(?:다시|계속)\s*해?$/.test(t)) return null; const u = units(t), A = [...FOOT, 'rc', 'k6', 'k4', 'ap'].filter(i => ok(W, i)), I = u.length ? u.filter(i => ok(W, i)) : A.filter(i => W.byId[i].hl28), L = I.length ? I : [].concat(last || W.last || []).filter(i => ok(W, i)), H = L.filter(i => W.byId[i].lo28?.length);
  if (!H.length) return L.length ? [grp(L, [], { why: 'ans28', a: '멈춘 명령이 없습니다. 할 일을 불러 주십시오.' })] : null; return H.map(i => grp([i], W.byId[i].lo28.map(q => ({ ...q, rs28: 1 }))));
};
const read = (t, W, last) => {
  const Q = askOf(t, W); if (Q) { if (Q.k === 'truck') return [grp([], [], { why: 'truck' })]; if (Q.k === 'why' || Q.k === 'do') { const L = Q.u.length ? Q.u : [].concat(last || W.last || []).slice(0, 2); if (L.length) return [grp(L, [], { why: 'do28' })]; } if (Q.k === 'did') { const L = Q.u.length ? Q.u : [].concat(last || W.last || []).slice(0, 2); return [grp(L, [], { why: /점령|확보/.test(t) ? 'take28' : 'do28' })]; } if (Q.k === 'take') return [grp(Q.u, [], { why: 'take28' })]; const a = answer(W, Q, last); if (a) return [grp(Q.u, [], { why: 'ans28', a })]; }
  const R = resume(t, W, last); if (R) return R; const S0 = {}; let x = post(t, W, S0), m;
  // 번호 없이 "초소"라고만 하면 명령받은 부대에서 가장 가까운 초소다
  if (/(?:^|\s)초소(?=에|로|를|을|까지|쪽|\s|$)/.test(x) && !/번\s*초소/.test(x) && !W.T.places.some(p => p.name === '초소' || p.alias?.includes('초소'))) { const i = units(x).find(i => ok(W, i)) || [].concat(last || W.last || [])[0], c = i && ok(W, i) && W.mid(W.byId[i]), n = c && (M.nests || []).filter(n => !n.gone && n.no).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0]; if (n) x = x.replace(/(^|\s)초소/, `$1${n.no}번 초소`); }
  const fin = L => { if (L && S0.p) for (const g of L) for (const q of g.steps || []) if (q.place?.name?.startsWith(S0.p.key)) q.place = { ...q.place, name: S0.p.name, nm8: S0.p.name, x: S0.p.x, y: S0.p.y, r: 8 }; return L; };
  // 여러 부대
  { const a = multi(x, W, last); if (a) { const b = p0(x, W, last), U = i => i.flatMap(g => g.need ? [] : g.ids || []); if (NOASK(a) && (!NOASK(b) || a.some(g => g.delay || g.steps.some(q => q.act === 'cover' && q.unit)) || /쏟아|퍼부|동안|몽땅/.test(x) || units(x).some(i => U(a).includes(i) && !U(b).includes(i)) || b.some(g => g.ids?.length > 1 && !cut(x).some(c => g.ids.every(i => units(c).includes(i)))) || U(a).length !== new Set(U(a)).size !== (U(b).length !== new Set(U(b)).size))) return fin(a); } }
  const u = units(x), one = u.length === 1 ? u[0] : null, all = /전\s*부대/.test(x);
  // 연막이 떨어진 뒤의 돌격: 이미 쏜 연막이 있으면 떨어질 때를 기다리고, 없으면 빅터가 먼저 쏜다
  if ((m = /연막(?:탄)?(?:이|을)?\s*(?:떨어지|터지|쳐지|깔리|퍼지|피어오르|치|쏘)(?:면|고\s*나면|거든|고\s*나서)\s*/.exec(x))) { const r = x.replace(m[0], ' ').replace(/표적(?:에|을|를|으로)?\s*(?=돌격|공격|진입)/, '').replace(/\s+/g, ' ').trim(), P = read(r.replace(/뛰어(?:가|들어)?(?:라)?\s*$/, '이동'), W, last); if (NOASK(P) && !P.some(g => g.ids[0] === 'mt')) { const pl = P[0].steps.find(q => q.place && !q.place.rel)?.place, sh = W.shells.filter(s => s.sm), lt = W.lastTgt, to = pl || (sh[0] ? { x: sh[0].x, y: sh[0].z, name: lt?.name || '연막' } : lt) || obj(W); for (const g of P) for (const q of g.steps) if (q.act === 'attack' && !q.place) q.place = pl || lt || obj(W);
    if (sh.length) { const d = Math.max(2, Math.round(Math.max(...sh.map(s => s.t)) - W.t + 2)); for (const g of P) g.delay = d; return fin(P); } const c = to && ok(W, P[0].ids[0]) ? W.mid(W.byId[P[0].ids[0]]) : null; if (c && M.smokeOn?.(c.x, c.z, to.x, to.y) >= 1.5) return fin(P); const mt = W.byId.mt; if (ok(W, 'mt') && mt.sm > 0 && to) { for (const g of P) g.delay = 11; return fin([grp(['mt'], [{ act: 'smoke', place: to }]), ...P]); } return [grp(P[0].ids, [], { need: { why: '연막탄이 없습니다', alt: ['연막 없이 실시', r] } })]; } }
  // 남은 포탄을 한곳에 모두 쏜다
  if ((one === 'mt' || !one && !all && /포탄|고폭탄|폭탄/.test(x) && !/드론/.test(x)) && POUR.test(x) && (ALLV.test(x) || /쏟아|퍼부|퍼붓/.test(x)) && !/연막/.test(x)) { const p = spot(x, W); if (p) return fin([grp(['mt'], [{ act: 'fire', place: p, per: 99, he: 1 }])]); }
  // "4번 참호에 폭격해": 드론이나 K9이 아니면 박격포다
  if (/폭격/.test(x) && !/드론|K9|자주포|항공|공습/.test(x) && (!u.length || one === 'mt')) x = (one ? '' : '빅터 ') + x.replace(/폭격(?:해\s*버려|하라고|시켜)?/, '포격'); if (!u.length && /박격포/.test(x) && /쏴|쏘|때려|포격|날려/.test(x)) x = '빅터 ' + x.replace(/박격포(?:로|를|가)?/, ' ').replace(/\s+/g, ' ').trim().replace(/(쏴|때려)\s*(?:줘|라|버려)?$/, '포격');
  // 드론 되돌리기, 드론으로 살펴보기, 남은 드론으로 공격하기
  if (/드론/.test(x) && /귀환|복귀|돌아\s*오|돌아와|불러\s*들|되돌|회수|철수/.test(x)) x = (one ? NICK[one] + ' ' : '') + '드론 복귀'; else if (/드론/.test(x) && /정찰|살펴|봐|보고/.test(x) && /날려|띄워|보내/.test(x)) x = x.replace(/(?:을|를)?\s*(?:날려서?|띄워서?|보내서?)\s*/, '으로 ').replace(/드론으로으로/, '드론으로'); else if (/드론/.test(x) && /남은/.test(x) && !/다\s|전부/.test(x)) x = x.replace(/남은\s*(?:거|것)?(?:로|으로)?\s*/, '');
  // 탄약을 받고 나서 할 일
  if (one && (m = new RegExp('^(' + U1 + ')\\S*\\s+탄약\\s*보급(?:하고|해서|한\\s*다음에?)\\s+(\\S.*)$').exec(x))) { const a = p0(`${m[1]} 탄약 보급`, W, last), b = read(`${m[1]} ${m[2]}`, W, last); if (NOASK(a) && NOASK(b) && b.length === 1) return fin([{ ...a[0], steps: [...a[0].steps, ...b[0].steps] }]); }
  // 모두 보급
  if (/보급|채워|채우/.test(x) && /(?:^|\s)(?:다|전부|모두|싹)(?:\s|$)|전\s*부대/.test(x) && !u.length && !/몇|까지|실어/.test(x)) { const A = [...FOOT, 'rc', 'mt'].filter(i => ok(W, i)), tr = /트럭|보급\s*차/.test(x); if (A.length) return [grp(tr ? A : A.filter(i => i !== 'mt'), [{ act: 'resup', place: null, ...(tr ? { truck: 1, force: 0 } : {}) }])]; }
  // "찰리 전진하라니까": 갈 곳을 말하지 않은 한 부대의 전진. 하던 이동이 있으면 이어 가고, 없으면 앞으로 조금 나간다
  if (one && one !== 'mt' && one !== 'rc' && new RegExp('^' + U1 + '(?:는|은|도|가|이)?\\s*(?:앞으로\\s*)?(?:좀\\s*)?(?:계속\\s*|더\\s*|빨리\\s*)*(?:전진|진격|앞으로\\s*(?:좀\\s*)?(?:가|나가|이동))(?:해|하라|해라|하자)?$').test(x) && !W.learn && !M.isC) { const s = W.byId[one], q = s.step, l = s.lo28?.[s.lo28.length - 1], c = W.ok(s).length && W.mid(s), p = l?.place; if (c) { if (p && !p.rel && ['move', 'attack', 'clear', 'recon'].includes(l.act) && hyp(p.x - c.x, p.y - c.z) > 14) return [grp([one], s.lo28.map(q => ({ ...q })))]; if (!/앞으로/.test(x)) x = NICK[one] + ' 앞으로 40미터 이동'; else x = NICK[one] + ' 앞으로 25미터 이동'; } }
  const L = p0(x, W, last); if (!L) return L;
  for (const g of L) { if (g.need || g.why || !g.steps) continue;
    // 저격으로 지원하라는 말은 저격 한 가지다
    if (g.steps.length > 1 && g.steps.some(q => q.act === 'snipe')) g.steps = g.steps.filter(q => !(q.act === 'join' && !q.unit && !q.place)); if (g.steps.length > 1 && /거기서|저기서/.test(x)) { const k = g.steps[g.steps.length - 1]; if (k.act === 'halt' && !/정지|멈|대기|서\s*$/.test(x)) g.steps.pop(); }
    // 어디인지 말하지 않은 점령은 지금 목표를 점령하라는 말이다. 가까운 참호의 적을 쫓아가지 않는다
    if (/점령|탈환|확보|장악/.test(x) && !W.learn && !M.isC && !/표적|적을|적\s/.test(x)) for (const q of g.steps) if ((q.act === 'attack' || q.act === 'snipe') && !q.place && !q.unit && !q.foe && obj(W)) { q.place = obj(W); if (q.act === 'attack') q.adv = 1; } }
  // "알파 쳐들어가"를 이동이 아니라 공격으로 읽었는지 확인한다
  return fin(L);
};
G.parseOrder = (text, W, last) => { if (!W?.byId || !W.T || !W.ok || /\?[1-6]/.test(text)) return p0(text, W, last); const t0 = G.nick(String(text)).replace(/\s+/g, ' ').trim(); let t = plain(t0); try { const L = read(t, W, last); if (L || t === t0) return L; } catch (e) { G.err28 = e; } return p0(text, W, last); };
// ---------- 멈추기 전의 명령을 적어 둔다 ----------
const rn0 = S.run; S.run = function (P, text) {
  for (const g of P || []) if (!g.need && !g.why && !g.call && g.steps?.length) for (const i of g.ids || []) { const s = this.byId[i]; if (!s) continue; const a = g.steps[0].act; if (a === 'halt') { const n = (s.step && !s.step.sub ? 1 : 0) + s.steps.filter(k => !k.sub).length; if (s.lo28) s.lo28 = s.lo28.slice(-Math.max(1, n)); s.hl28 = 1; } else if (!G.SOFT?.has(a) && !/^(?:pol|d(?:strike|recon|back)|qclear|firefree|holdfire|hug|do)/.test(a)) { s.lo28 = g.steps.map(q => ({ ...q, rs28: 0 })); s.hl28 = 0; } }
  return rn0.call(this, P, text);
};
// ---------- 물음에 대답하기 ----------
const tell = (sim, g, s, x) => { const n = s ? NICK[s.id] || s.name : '통신병'; sim.view.log.push({ t: sim.t, from: 'ASK', name: s?.name || n, text: x, k: ++sim.k }); (g.R || sim.cR).log.push({ t: sim.t, u: s?.name || n, kind: '대답', text: x }); sim.fx.push({ k: 'fail', info: 1, s: s || null, name: s?.name || n, text: x }); };
const why0 = S.whyNot; S.whyNot = function (g, text) {
  if (g.why === 'ans28') return tell(this, g, null, g.a); if (g.why === 'take28') return why0.call(this, { ...g, ids: [], why: 1 }, '점령');
  if (g.why === 'do28') { for (const i of g.ids) { const s = this.byId[i]; if (!s || !this.leader(s)) { tell(this, g, null, `${G.josa(NICK[i] || i, '은', '는')} 응답이 없습니다.`); continue; } tell(this, g, s, `${NICK[i] || s.name}: ${this.stuckWhy(s)}.`.replace(/\.\.$/, '.')); } return; }
  return why0.call(this, g, text);
};
// ---------- 음성 ----------
const out = t => ({ text: t, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] });
// 뜻을 아는 낱말로만 된 말인지 본다. 모르는 낱말이 있으면 소리로 짐작하는 읽기에 맡긴다
const VB = '공격|사격|포격|저격|제압|엄호|방어|수비|사수|점령|확보|이동|정찰|탐지|정지|대기|후퇴|철수|퇴각|치료|돌격|투척|감시|보급|전진|진격|매복|합류|지원|복귀|귀환|회수|폭파|폭격|발사|재정비|중지|집결|진입|점거|재개|엄폐|시작|진행|계속|확인|준비|노획|박아|도착|끝|멈춰|기다려|숨어|쏴|던져|때려|날려|보내|불러|지켜|버텨|막아|따라|챙겨|살려|채워|들어|나와|돌아|쏟아|퍼부|붙어|움직|올라|내려|뛰어|달려|가만|봐', WD = new RegExp('^(?:' + VB + ')(?:해|하|해라|하라|해줘|하고|해서|하며|하면서|시켜|가|가고|와|라|줘|봐|버려|부어|붓고|있어|했어|됐어|났어|하는|붓는|여|주고|봐줘|오게|오라고|와서|지|지고|지면|나면)*$'), W2 = /^(?:가|가라|가서|가고|와|와라|쏴|써|적|적군|적의|적이|적을|보이는|남은|남아|남았어|있어|없어|있나|몇|얼마나|왜|왔어|안|어디|다|전부|모두|전|부대|빨리|신속히|은밀히|조용히|안전하게|바로|즉시|지금|다시|계속|이어서|하던|거|대로|앞으로|뒤로|뒤에서|옆에서|옆으로|왼쪽|오른쪽|북쪽|남쪽|동쪽|서쪽|앞|뒤|옆|근처|주변|쪽|안에|안으로|내부|건물|참호|초소|부상자|부상병|환자|트럭|표적|드론|수류탄|유탄|판처|판처파우스트|C4|연막|연막탄|고폭탄|포탄|폭탄|박격포|K9|좀|더|자리|제자리|그|거기|저기|여기|동안|대|개|발|명|번|\d+|\d+번|\d+미터|\d+대|\d+발|떨어지면|터지면|깔리면|끝나면|동시에|먼저|그리고|무기|장비|전사자|총|알아서|시켜|기지|본부|본진|원래|가던|자유|상황|보고|탄약)$/;
const JO = /(?:에서|으로|까지|부터|한테|에게|이랑|하고|로|에|을|를|은|는|이|가|도|와|과|랑|의|만)$/;
const known = (t, W) => { let x = ' ' + t + ' '; for (const n of [...new Set([...W.T.places.flatMap(p => [p.name, ...(p.alias || [])]), W.T.objective?.name, ...M.buildings.flatMap(b => [b.nm, b.pl])].filter(n => n && nm(n).length > 1))].sort((a, b) => b.length - a.length)) x = x.replace(new RegExp('(?<=\\s)' + [...nm(n)].join('\\s*') + '(?=\\s|으로|에서|까지|부터|로|에|을|를|은|는|이|의|안|쪽)', 'g'), '번'); return x.trim().split(/[\s,]+/).filter(w => { const v = w.replace(JO, ''); return !(ID[w] || ID[v] || W2.test(w) || v && W2.test(v) || WD.test(w) || v && WD.test(v)); }); };
const full = (P, t) => NOASK(P) && P.every(g => g.steps.every(q => q.place || q.unit || !['clear', 'move'].includes(q.act))) && units(t).every(i => P.some(g => g.ids.includes(i) || g.steps.some(q => q.unit === i)));
const w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.read9 || sim.learn) return w0(r, sim);
  try { const h = heard(r.free), t = plain(h); if (/(?:^|\s)초소(?=에|로|를|을|까지|쪽|\s|$)/.test(t) && !/번\s*초소/.test(t) && units(t).length === 1) { const Q = sim.read9(t); if (Q?.length && Q.every(g => !g.need && !g.why && g.steps?.length && g.steps.every(q => q.place))) return out(t); } const P = sim.read9(t); if (P?.length) { if (P.every(g => g.why === 'ans28' || g.why === 'do28' || g.why === 'take28' || g.why === 'truck')) return out(t); if (P.every(g => g.steps.length && g.steps.every(q => q.rs28))) return out(t); if (known(t, sim).length === 0 && full(P, t) && (units(t).length || HD.test(t) || t !== r.free.trim())) return out(t); if (t !== r.free.replace(/\s+/g, ' ').trim()) { const w = w0({ ...r, free: t }, sim), Q = !w.none && w.text && sim.read9(w.text); if ((w.none || !w.text || w.fz === 1 || !full(Q, t)) && full(P, t) && known(t, sim).length < 2) return out(t); return w; } } const w = w0(t === r.free ? r : { ...r, free: t }, sim); if (!w.none && w.text) return w; if (full(P, t) && known(t, sim).length < 2 && (units(t).length || t !== r.free.trim() || /드론|보급|박격포|포격|폭격|총\s*공격|전\s*부대|트럭/.test(t))) return out(t); return w0(r, sim); } catch (e) { G.err28 = e; return w0(r, sim); }
};
// 한 부대의 명령만 알아들었을 때, 못 알아들은 부대를 말없이 빼지 않는다
const tk0 = S.take; S.take = function (text, v, fz, lost) { const P = v && this.read9(text), N = P?.length > 1 && P.some(g => !g.need && g.steps?.length) ? P.filter(g => g.need && !g.need.ask8 && g.ids?.length && this.byId[g.ids[0]] && units(G.nick(text)).includes(g.ids[0])) : []; const r = tk0.call(this, text, v, fz, lost); for (const g of N) { const s = this.byId[g.ids[0]]; if (this.leader(s)) this.fail(s, g.need.miss ? `${G.josa(g.need.w, '을', '를')} 찾지 못했습니다. 갈 곳을 다시 불러 주십시오` : g.need.why || '할 일을 듣지 못했습니다. 다시 불러 주십시오', g); } return r; };
G.fix28 = t => plain(heard(t)); G.say28 = { plain, heard, known, cut, askOf };
})(window);
