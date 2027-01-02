// 12.2 말 알아듣기: 초보자의 쉬운 말, 앞말에 이어 하는 말, 적 지휘소, 묻는 말에 대답. 말 읽기 파일 가운데 가장 나중에, main.js 앞에서 불러온다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot;
const ID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap', 줄루: 'sf', 오스카: 'kt' }, UN = Object.keys(ID), U1 = '(?:' + UN.join('|') + ')', NM = i => UN.find(u => ID[u] === i), INF = ['p1', 'p2', 'p3', 'p4'];
const on = (W, i) => { const s = W.byId[i]; return !!s && !s.side && !s.wait9 && !s.coming && W.ok(s).length > 0; }, units = t => UN.map(u => [t.indexOf(u), ID[u]]).filter(k => k[0] >= 0).sort((a, b) => a[0] - b[0]).map(k => k[1]);
const MEM = 90; // 앞말을 이어받는 시간(초)
// ---------- 적 지휘소: 적 지휘소를 아는 작전에서 그냥 "지휘소"는 적 지휘소다. 아군 쪽은 "본부", "전진기지" ----------
const foeHQ = W => W.op16 && /지휘소/.test(W.op16.n || '') && W.op16.st !== 'hid' || /지휘소/.test(W.T?.objective?.name || '') || (W.T?.places || []).some(p => /^적\s*지휘소/.test(p.name || ''));
const ADJ = new RegExp(`(${U1})\\s*(?:적|척|쩍|젓|첫|저)(?:의)?\\s*(?=지휘소|본부|사령부|벙커|참호|박격포|전차|장갑차|탱크|진지|탄약|초소)`, 'g');
const post = (t, W) => { t = t.replace(ADJ, '$1 적 '); if (!/지휘소/.test(t) || !foeHQ(W) || /(?:적|적군|놈들)(?:의)?\s*지휘소|(?:우리|아군|전방|대대|중대)\s*지휘소|지휘소(?:로|까지)?\s*(?:다시\s*)?(?:후퇴|복귀|철수|돌아|퇴각|물러)|본부/.test(t)) return t; return t.replace(/지휘소/, '적 지휘소'); };
// ---------- 마이크가 잘못 적은 말. 음성에만 쓴다 ----------
const fix = (raw, W) => {
  let t = ' ' + String(raw).replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  t = t.replace(/^ (?:아예파|아이파|아파파|알타파|엘파|알바) /, ' 알파 ').replace(/^ (?:찰일리|차리리|찰니) /, ' 찰리 ').replace(/^ (?:브라봉|브라볼|브라버) /, ' 브라보 ').replace(/^ (?:시애라|시혜나|시혜라|시에나|시헤라|지애라|시에 라)(는|은|도)? /, (_, j) => ` 시에라${j || ''} `);
  t = t.replace(/ 시\s*(?:해라|에라) $/, ' 시에라 ').replace(/(지휘)\s+(소)(?=[가-힣\s])/g, '$1$2').replace(/((?:적|척)\s*)(?:진리소|취소소|지위소|지휘서|지의소|집회소|지리소)/g, '$1지휘소').replace(/(?:은패|은페|음폐|은배)(?=\s|하|해)/g, '은폐');
  // 떨어져 적힌 토씨를 붙인다. "그쪽 으로"가 "그쪽 드론"으로 바뀌던 까닭
  t = t.replace(/([가-힣]) (으로|에서)(?= )/g, '$1$2').replace(/공\s?(?:겨격|격격|견격|걱격|껵|겨억)(?= )/g, '공격');
  t = t.replace(/^ (?:있어\s?)?(?:데타|델다|댈타|뎉타|있어데타) /, ' 델타 ').replace(/^ (?:천원|저눤|전언) (?=표적|공격|사격|이동|정지|후퇴|교전)/, ' 전원 ').replace(/(?:판첩|판쳐|판처|판첨|반처|판차)\s*(?:파워스트|파우스트|파워스|파우스|바우스트|파오스트)/g, '판처파우스트').replace(/ (?:씹포|시포|씨포|십포|씨\s?4|시\s?4)(?= |를|로|가)/g, ' C4');
  t = t.replace(/표적\s*\d+\s*(?:보|번|버)\s+(\d+)\s*(?=교전|공격|사격|저격|폭격|폭파)/g, '표적 $1 ').replace(/표적\s*(일|이|삼|사|오|육|칠|팔|구|십)(?= )/g, (_, k) => '표적 ' + ('일이삼사오육칠팔구십'.indexOf(k) + 1)).replace(/표적의 (?=폭격|포격|공격|사격|저격)/g, '표적 2 ');
  return post(TY(t.replace(/\s+/g, ' ').trim()), W);
};
// ---------- 쉬운 말 ----------
const EN = '(?:[아어여]?(?:줘|줄래|주라|주세요|주십시오)|(?:아|어)?\\s?(?:봐|봐라|보자)|버려|버리자|라고|라니까|라|자|요|야지|지|고|서|러|도록|세요|십시오|는\\s?거야|으라고|으라니까|어라|아라|어야지|아야지|었으면|어|아)*(?:\\s?있어(?:라|줘)?|\\s?있자)?';
const X = s => new RegExp('(?:' + s + ')(?![가-힣])', 'g');
// 차례가 중요하다. 앞의 것이 먼저 맞는다
const VB = [
  ['NOFIRE', X(`(?:총\\s*)?(?:쏘|때리|공격하)지\\s?(?:마|말)${EN}|그만\\s?(?:쏴|쏘)${EN}|사격\\s?(?:중지|그만)(?:해)?${EN}`)],
  ['STOP', X(`그만\\s?(?:가|움직여|해|하)${EN}|(?:가|움직이)지\\s?(?:마|말)${EN}|멈춰${EN}|멈추${EN}|멈춤|정지(?:해|하)?${EN}|스톱|스탑|서라|거기\\s?서|그만`)],
  ['RUN', X(`(?:뒤로\\s?)?(?:도망|도망쳐|도망치|튀어|달아나|빠져|빠지|물러|물러나|물러서|피해|대피해|대피하|후퇴해|후퇴하|후퇴|돌아와|돌아오|복귀해|복귀하|복귀|내빼)(?:\\s?(?:가|나와|나))?${EN}|뒤로\\s?(?:가|와|이동)${EN}`)],
  ['HIDE', X(`(?:몸\\s?(?:을|좀)?\\s?)?(?:숨어|숨기|숨겨|숨|엎드려|엎드리|숙여|숙이|낮춰|낮추|가려|웅크려)${EN}|(?:은폐|엄폐|은신)(?:해|하)?${EN}`)],
  ['GUARD', X(`지켜${EN}|지키${EN}|막아${EN}|막고${EN}|버텨${EN}|방어(?:해|하)?${EN}|수비(?:해|하)?${EN}`)],
  ['AID', X(`(?:(?:다친|쓰러진|아픈)\\s?(?:사람|애|애들|놈|병사|대원|친구|분|사람들)|부상자|부상병|환자)(?:들)?(?:을|를|부터|한테)?\\s?(?:좀\\s?)?(?:살려|살리|구해|구하|치료해|치료하|치료|고쳐|도와|데려와|챙겨|봐)(?:\\s?좀)?${EN}`)],
  ['HELP', X(`도와${EN}|도우러\\s?가${EN}|도와주러\\s?가${EN}|살려${EN}|엄호(?:해|하)?${EN}`)],
  ['SMOKE', X(`(?:안\\s?보이게\\s?)?(?:연기|연막)(?:를|을|탄|탄을)?\\s?(?:좀\\s?)?(?:뿌려|쳐|피워|깔아|쏴|터뜨려|던져)?${EN}`)],
  ['LOOK', X(`(?:(?:적(?:이|들이)?\\s?)?(?:어디\\s?)?있는지\\s?)?(?:찾아|찾|살펴|알아|정찰해|정찰하|정찰|수색해|수색|확인해|확인)${EN}|(?:뭐(?:가)?\\s?있(?:는지|나)\\s?)?(?:어디\\s?)?(?:좀\\s?)?(?<![가-힣])(?:봐줘|봐봐|봐라|봐|보고\\s?와|보여줘)`)],
  ['TAKE', X(`(?:뺏|빼앗)${EN}|(?:먹어|차지해|차지하|점령해|점령하|점령|장악해|장악|접수해|접수)${EN}`)],
  ['HIT', X(`(?:총(?:을|도)?\\s?)?(?:쏴|쏘|쏠|갈겨|때려|죽여|죽이|잡아|없애|처치해|처치|해치워|싸워|싸우|조져|사격해|사격하|사격|공격해|공격하|공격|쳐라|쳐부숴)${EN}`)],
  ['STAY', X(`기다려${EN}|기다리${EN}|대기(?:해|하)?${EN}|가만히\\s?있어${EN}|있어${EN}|머물러${EN}`)],
  ['FOLLOW', X(`(?:같이|함께)?\\s?(?:따라가|따라와|따라붙어|따라)${EN}`)],
  ['GO', X(`(?<![가-힣])(?:걸어|뛰어|달려|들어|올라|내려|나|건너|옮겨)?\\s?(?:가|와|갈|간다|가라|오라고)${EN}|보내${EN}|이동(?:해|하|시켜)?${EN}|움직여${EN}|모여${EN}|모이${EN}|출발(?:해|하)?${EN}|전진(?:해|하)?${EN}`)]
];
const FILL = X('망원경으로|망원경|총알|좀|한번|빨리|빨랑|얼른|어서|당장|지금|이제|이번엔|이번에는|이번에|그냥|야|자|어|음|저기요|그|저|그럼|그러면|그리고|그다음|그다음에|다음|다음은|다음엔|제발|일단|먼저|우선|같이|함께|천천히|살살|조심해서|조심히|조용히|몰래|뛰어서|빠르게|계속|다시|바로|잠깐|잠시|잠깐만|위험해|위험하니까|누가|아무나|누구|네가|너|너네|너희|너희들|니들|니가|애들|얘들아|애들아|도착하면|도착해서|가서|거기\\s?가서|너무\\s?멀리\\s?갔어|너무\\s?갔어|했으면|그래|좋아|오케이|쪽|안으로|안에|안|에|로|으로|는|은|이|가|도|을|를|한테|빼고|적|적들|총|총으로|진짜|빨리빨리|해|줘|해줘|하자|부탁해|부탁합니다|에서|보이는');
const ALL = X('(?:우리\\s?)?(?:다들|다|전부|모두|전원|모두들|전부\\s?다|다\\s?같이|다\\s?함께|싹\\s?다|애들\\s?다)(?:들)?'), PAIR = X('둘\\s?다|둘이|두\\s?분대|둘'), THREE = X('셋\\s?다|세\\s?분대');
const DT = /(?:걔네|걔|쟤네|쟤|얘네|그놈들?|저놈들?|이놈들?|그\s?새끼들?|저\s?새끼들?|놈들|저\s?사람들?|그\s?사람들?|저것들?|그것들?|저거|그거|그\s?적|저\s?적|아까\s?(?:그|걔네|놈들?))(?:을|를|부터|한테|도)?(?![가-힣])/g, DP = /(?:거기|그곳|그쪽|저쪽|저기|그리|저리|(?:저|그)\s?(?:집|건물|곳|자리|데|산|길|마을)|아까\s?(?:거기|그곳|거긴))(?:에서|서|으로|에다|까지|에|로|를|을|도|는|좀)?(?![가-힣])/g, HERE = /(?:여기|이리|이쪽|이곳|그\s?자리|제자리)(?:에서|서|으로|에|로|를|을|도)?(?![가-힣])/g;
const BOMB = /(?:폭탄|대포|포탄|고폭탄|포격|폭격|박격포|포)(?:을|를|도|으로|로|좀)?\s?(?:쏴|쏘|떨어뜨려|떨궈|떨어트려|날려|때려|해|하|퍼부어|부어|좀)?\s?(?:줘|라|자|고|주라|주세요|봐)?(?![가-힣])/g;
const places = W => { const L = []; for (const p of W.T.places) for (const n of [p.name, ...(p.alias || [])]) if (n && n.replace(/\s/g, '').length > 1 && p.t !== 'hq') L.push([n, p.name]); const O = W.T.objective?.name; if (O) for (const n of [O, '마을', '목표', '목적지', '목표\\s?지점']) if (!L.some(k => k[0] === n)) L.push([n, O]); return L.sort((a, b) => b[0].length - a[0].length); };
const pd = p => p && { name: p.name, x: p.x, y: p.y };
// 이름으로 다시 부를 수 있는 곳이면 이름, 아니면 좌표
const say = (W, p) => { if (!p) return ''; if (/^표적\s*\d/.test(p.name || '')) return W.view.enemies.some(e => '표적 ' + e.n === p.name && !e.gone) ? p.name : coord(p); return p.name && (W.T.places.some(q => q.name === p.name) || W.T.objective?.name === p.name || /^\d+번 (?:참호|초소|벙커|건물)$/.test(p.name)) ? p.name : coord(p); };
const coord = p => { if (p.x === undefined || !G.wxy) return ''; const q = G.wxy(p.x, p.y), k = v => String(Math.round(v)).padStart(3, '0'); return `좌표 ${k(M.clamp(q[0], 6, M.MW - 6))} ${k(M.clamp(q[1], 6, M.MD - 6))}`; };
const isT = n => /^표적/.test(n || ''), V4 = { move: 'GO', attack: 'TAKE', clear: 'TAKE', snipe: 'HIT', fire: 'HIT', suppress: 'HIT', firefree: 'HIT', auto: 'HIT', defend: 'GUARD', recon: 'LOOK', retreat: 'RUN', cover: 'HELP', join: 'HELP', halt: 'STOP', aid: 'AID', holdfire: 'NOFIRE', smoke: 'SMOKE' };
// 앞의 명령: 부대, 한 일, 곳
const ctx = W => { const c = W.cx41; return c && W.t - c.t < MEM ? c : null; };
const run0 = S.run; S.run = function (P, text) { const r = run0.call(this, P, text); try { const L = (P || []).filter(g => !g.need && !g.why && !g.call && g.ids?.length && g.ids[0] !== 'hq' && g.steps?.length); if (L.length) { const g = L.reduce((a, b) => b.ids.length > a.ids.length ? b : a), all = [...new Set(L.flatMap(g => g.ids))], q = g.steps[g.steps.length - 1], pl = g.steps.map(q => q.place).filter(p => p && p.x !== undefined).pop(), o = this.cx41, keep = ['halt', 'aid', 'holdfire', 'firefree', 'auto'].includes(q.act) || q.act === 'defend' && !pl || /^pol/.test(q.act);
  const one = L.length === 1 || all.length > 4 ? L : [L[L.length - 1]]; if (!/^pol/.test(q.act)) this.cx41 = { t: this.t, ids: all, v: q.act === 'cover' && pl ? 'HIT' : V4[q.act] || null, act: q.act, hide: !!q.hide29a, q, u: q.unit, pl: pl ? pd(pl) : keep && o ? o.pl : null, tg: pl && isT(pl.name) ? pd(pl) : o?.tg || null, R: one }; this.who41 = [...(this.who41 || []).filter(i => !all.includes(i)), ...all].slice(-4); this.by41 = null; } } catch (e) { G.err41o = e; } return r; };
// 부대를 부르지 않았을 때 그 일을 하기에 알맞은 부대
const pick = (W, v, p, not = []) => {
  const L = INF.filter(i => on(W, i) && !not.includes(i)); if (v === 'LOOK' && on(W, 'rc')) return ['rc']; if (!L.length) return on(W, 'rc') ? ['rc'] : []; const d = i => { const s = W.byId[i], c = W.mid(s), E = W.view.enemies.filter(e => !e.gone); const r = p && p.x !== undefined ? hyp(c.x - p.x, c.z - p.y) : v === 'HIT' && E.length ? Math.min(...E.map(e => hyp(e.x - c.x, e.y - c.z))) : 0; return r + (s.step && !['defend', 'halt'].includes(s.step.act) ? 45 : 0) + (1 - W.ok(s).length / (s.n0 || 9)) * 60; }; return [L.sort((a, b) => d(a) - d(b))[0]];
};
const FIT = { TAKE: i => i !== 'mt' && i !== 'rc', GO: i => i !== 'mt', GUARD: i => i !== 'mt' && i !== 'rc', AID: i => INF.includes(i) };
const slots = (t, W) => {
  let w = ' ' + t.replace(/[.,!?…]+/g, ' ').replace(/\s+/g, ' ').trim() + ' '; const o = { U: units(w), also: false, fix: false }, eat = (r, k) => { let hit = false; w = w.replace(r, (...a) => { hit = true; k?.(a); return ' '; }); return hit; };
  if (/(?:으면|라면|자면|다면|이면|는데|더라|거든|습니까|을까|잖아)\s*$/.test(w.trim())) return null;
  // "아니 교회로", "거기 말고 교회": 앞의 명령을 고친다
  o.fix = eat(/^\s*(?:아니다|아니야|아니지|아니|아냐|그게\s?아니라|잘못\s?말했다?|취소하고)(?=\s)/); { const m = new RegExp(`(${U1})(?:는|은|가)?\\s*(?:말고|대신|빼고)\\s*(${U1})(?:가|는|이|은|로)?(?=\\s)`).exec(w); if (m) { o.not = ID[m[1]]; o.U = [ID[m[2]]]; w = w.replace(m[0], ' '); o.fix = true; } } if (eat(/(?:거기|그쪽|저기|그거)\s*말고/)) o.fix = true;
  for (const m of w.matchAll(new RegExp(`(${U1})(는|은|가|이|도|를|을|야|아|랑|와|과|하고|한테|에게)?(?=\\s)`, 'g'))) { if (m[2] === '도') o.also = true; (o.J ||= {})[ID[m[1]]] = m[2] || ''; } w = w.replace(new RegExp(`${U1}(?:는|은|가|이|도|를|을|야|아|랑|와|과|하고|한테|에게)?(?=\\s)`, 'g'), ' '); if (UN.some(u => w.includes(u))) return null;
  eat(/표적\s*(\d+)\s*(?:번)?(?:을|를|에|한테|도|으로|로)?(?=\s)/, a => { o.tg = '표적 ' + a[1]; });
  if (!o.tg) for (const [n, p] of places(W)) { const r = new RegExp('(?<=\\s)' + n.replace(/\s/g, '\\s?') + '(?:\\s?쪽|\\s?안|\\s?앞)?(?:으로|에서|에다|까지|에|로|를|을|도|은|는|좀)?(?=\\s)'); if (r.test(w)) { o.pl = p; o.to = /로(?=\s*$)/.test(r.exec(w)[0]); w = w.replace(r, ' '); break; } }
  o.arr = /도착하면|도착해서|거기\s?가서/.test(w); w = w.replace(/거기\s?가서/, '가서'); if (eat(/본부(?:로|까지|에)?(?=\s)|전진\s?기지(?:로|까지|에)?(?=\s)/)) o.home = 1;
  if (!o.tg && !o.pl) { if (eat(DT)) o.dt = 1; else if (/거기\s?서(?=\s*$)/.test(w)) 0; else if (eat(HERE)) o.here = 1; else if (eat(DP)) o.dp = 1; }
  o.more = eat(/(?:좀\s?)?(?:더|조금\s?더)(?=\s)/); o.fwd = eat(/앞으로(?=\s)|앞쪽으로(?=\s)/); o.again = /(?:다시|계속)(?=\s)/.test(w);
  if (eat(BOMB)) { o.v = 'BOMB'; }
  if (eat(PAIR)) o.n = 2; else if (eat(THREE)) o.n = 3;
  if (!o.v) for (const [k, r] of VB) { r.lastIndex = 0; if (r.test(w)) { r.lastIndex = 0; o.v = k; if (k === 'HIT' && /공격|싸우|싸워|쳐라/.test(w) && !/쏴|쏘/.test(w)) o.atk = 1; w = w.replace(r, ' '); break; } }
  // "가서 숨어 있어"처럼 뒤에 붙은 말
  if (o.v && o.v !== 'GO') { for (const k of ['GO', 'STAY']) { const r = VB.find(v => v[0] === k)[1]; r.lastIndex = 0; w = w.replace(r, ' '); } }
  if (!o.n && eat(ALL)) o.all = 1; if (/(?:^|\s)누가|아무나|누구/.test(w)) o.any = 1; for (let i = 0; i < 2; i++) w = w.replace(FILL, ' '); o.rest = w.replace(/\s/g, ''); return o.rest ? null : o;
};
const RO = n => /^표적|^좌표/.test(n) ? n + '로' : G.ro(n), TAIL = { STOP: '정지', RUN: '후퇴', NOFIRE: '사격 중지', AID: '부상자 치료' };
// 다시 풀어 쓴 명령. ask가 1이면 한 번 확인한다
const easy = (t, W, loose, raw) => { if (raw && raw !== t) { const k = units(raw).length || !units(t).length ? null : easy1(raw, W, loose); if (k) return k; } return easy1(t, W, loose); };
const easy1 = (t, W, loose) => {
  if (!W?.byId || !W.T || !W.ok || M.isC) return null; const c = ctx(W), o = slots(t, W); if (!o) return null; const J = o.J || {};
  let v = o.v, U = o.U.filter(i => W.byId[i]), ask = 0; if (o.U.length && !U.length) return null;
  // "다 후퇴해"는 델타인지 전 부대인지 묻는다(11.29)
  if (o.all && v === 'RUN' && /^다\s*(?:후퇴|철수|복귀)/.test(t.trim())) return null;
  // 부대만 부른 말, 아무 뜻이 없는 말
  if (!v && !o.pl && !o.tg && !o.dt && !o.dp && !o.also && !o.not && !o.fwd && !o.more) return null; if (o.v === 'LOOK' && o.U.length && !['rc', 'mt'].includes(o.U[0]) && !loose && !o.dp && !o.also) return null;
  // 부대를 모두 부르고 앞말과 이을 것이 없는 말은 옛 읽기가 맡는다
  const link = o.also || o.fix || o.dt || o.dp || o.n || o.more && c || o.arr || o.not || o.again && v === 'GO', bare = (o.pl || o.tg) && !v && c; const hp = v === 'HELP' && U.length === 1 && (/도와|도우|살려/.test(t) || /[을를]/.test(J[U[0]] || '')); if (!loose && U.length && !link && !bare && !hp && !(v === 'LOOK' && U[0] === 'rc' && (o.pl || o.tg))) return null;
  // 확인이 필요하거나 옛 읽기가 더 잘 아는 말
  if (v === 'BOMB' && !o.pl && !o.tg && !(c && (o.dp || o.dt))) return on(W, 'mt') ? { text: '빅터 사격', ask: 1 } : null; if (v === 'SMOKE') return loose && on(W, 'mt') ? { text: `빅터 ${o.pl || o.tg || ''} 연막`.replace(/\s+/g, ' ') } : null; if (v === 'FOLLOW' && U.length > 1) return loose && U.length === 2 ? { text: `${NM(U[0])} ${NM(U[1])} 엄호` } : null; if (v === 'HELP' && U.length > 1) return null;
  if (!v && o.fwd) v = 'GO'; const inh = !v; if (inh) { if (!c || !c.v) { if (!U.length || !(o.pl || o.tg)) return null; v = o.tg ? 'HIT' : 'GO'; } else v = c.v; if (v === 'GUARD' && c?.hide) v = 'HIDE'; if (['RUN', 'STOP', 'NOFIRE', 'HELP', 'AID'].includes(v) && (o.pl || o.tg)) v = o.tg ? 'HIT' : 'GO'; if (['GUARD', 'HIDE', 'STAY'].includes(v) && o.to) v = 'GO'; }
  if (v === 'GO' && o.again && !U.length && !o.pl && !o.dp && !o.fwd && c && !o.more) v = 'AGAIN'; if (v === 'GO' && o.again && U.length && !o.pl && !o.dp && !o.fwd && c?.pl) o.dp = 1;
  // 곳과 표적
  let P = o.tg ? { name: o.tg, ...(e => e ? { x: e.x, y: e.y } : {})(W.view.enemies.find(e => '표적 ' + e.n === o.tg)) } : o.pl ? pd(W.T.places.find(p => p.name === o.pl)) || { name: o.pl, x: W.T.objective.x, y: W.T.objective.y } : null, w = P ? P.name : '';
  const nearE = p => { const E = W.view.enemies.filter(e => !e.gone).sort((a, b) => hyp(a.x - p.x, a.y - p.y) - hyp(b.x - p.x, b.y - p.y))[0]; return E ? { name: '표적 ' + E.n, x: E.x, y: E.y } : null; }, take = p => { if (p) { P = p; w = say(W, p); } };
  const need = !P && !o.here && !o.fwd && !o.more && !o.home; if (need && c) { if (o.dt) take(c.tg || (c.pl ? nearE(c.pl) : null)); else if (o.dp || o.arr) take(c.pl || c.tg); else if (o.also && ['GO', 'TAKE', 'HIT', 'GUARD', 'HIDE', 'LOOK', 'FOLLOW'].includes(v)) take(c.pl); else if (inh) take(c.pl); else if (o.not) take(c.pl); }
  if (v === 'FOLLOW') { if (P) v = 'GO'; else if (c?.ids.length && U.length) return { text: `${U.map(NM).join(' ')} ${NM(c.ids[0])} 엄호` }; else return null; }
  // 부대
  if (v === 'HELP') { const H = U[0] || (c?.ids.length === 1 && W.t - W.byId[c.ids[0]]?.contactT < 20 ? c.ids[0] : INF.filter(i => on(W, i) && W.t - W.byId[i].contactT < 20).sort((a, b) => W.avgSup(W.byId[b]) - W.avgSup(W.byId[a]))[0]); if (!H) return { text: t, P: [{ ids: [], steps: [], spread: null, report: false, why: 'ans28', a: '어느 부대를 도울지 말씀해 주십시오.' }] }; if (J[H] === '가' || J[H] === '이' || J[H] === '도' || J[H] === '는' || J[H] === '은') { const T = c?.ids.find(i => i !== H); return T ? { text: `${NM(H)} ${NM(T)} 엄호` } : null; } const m = W.mid(W.byId[H]), k = pick(W, 'HELP', { x: m.x, y: m.z }, [H])[0]; return k ? { text: `${NM(k)} ${NM(H)} 엄호` } : null; }
  let all = false; if (!U.length) {
    if (o.n) { U = (W.who41 || []).slice(-o.n).filter(i => on(W, i)); if (U.length < o.n) return null; }
    else if (o.all) all = true;
    else if (v === 'BOMB') U = on(W, 'mt') ? ['mt'] : [];
    else if (v === 'AID') { const D = W.men.filter(m => !m.side && m.state === 'down'); if (!D.length && !loose) return null; const L = (c?.ids || []).filter(i => INF.includes(i) && on(W, i)); U = L.length === 1 ? L : D.length ? pick(W, 'AID', { x: D[0].x, y: D[0].z }) : L.slice(0, 1); }
    else if (c && !o.any) { const f = FIT[v]; U = c.ids.filter(i => on(W, i) && (!f || f(i))); if (v === 'LOOK' && !U.includes('rc')) U = []; }
    if (!U.length && !all) { if (['STOP', 'RUN', 'HIDE', 'NOFIRE', 'STAY'].includes(v)) { if (o.any) return null; all = true; } else if (v === 'AGAIN' || o.also || o.more || v === 'BOMB') return null; else U = pick(W, v === 'AID' ? 'AID' : v, P); }
  } else if (o.all && !loose) return null;
  if (!all && !U.length) return null; if (!U.every(i => all || on(W, i)) && !loose) return null;
  const pre = o.not && c?.ids.includes(o.not) && on(W, o.not) && o.not !== U[0] ? `${NM(o.not)} 정지, ` : '', I = U.filter(i => i !== 'rc' && i !== 'mt'), n = all ? '전 부대' : '';
  if (v === 'AGAIN') return c.pl && c.v !== 'RUN' ? easyText(W, U, all, c.v === 'STOP' ? 'GO' : c.v, say(W, c.pl), pre, 0, o) : { text: t, old: 1 };
  if (v === 'BOMB') { v = 'HIT'; U = U.filter(i => i === 'mt'); if (!U.length) U = on(W, 'mt') ? ['mt'] : []; if (!U.length || !w) return null; ask = !o.pl && !o.tg ? 1 : 0; }
  // 말하지 않은 곳에 박격포를 쏘게 되면 한 번 확인한다
  if (v === 'HIT' && U.includes('mt') && !o.pl && !o.tg) { const same = c?.ids.length === 1 && c.ids[0] === 'mt' && c.v === 'HIT' && w; if (!w) { const g = W.byId.mt && W.gun, e = g && nearE({ x: g.x, y: g.z }); if (!e || U.length > 1) return null; w = e.name; } if (!same) ask = 1; }
  if (v === 'HIT' && o.dt && !w && !U.includes('mt')) 0; return easyText(W, U, all, v, w, pre, ask, o);
};
const easyText = (W, U, all, v, w, pre, ask, o) => {
  const one = (n, k) => { const r = k === 'rc', m = k === 'mt';
    if (TAIL[v]) return v === 'RUN' && o.home ? `${n} 본부로 후퇴` : v === 'RUN' && w && !isT(w) && o.pl ? `${n} ${RO(w)} 후퇴` : `${n} ${TAIL[v]}`; if (v === 'GO') return o.home ? `${n} 본부로 이동` : w ? `${n} ${RO(w)} 이동` : o.more || o.fwd ? `${n} 앞으로 이동` : `${n} 이동`;
    if (v === 'HIT') return m ? `${n} ${w} 사격` : r ? `${n} ${w} 저격` : w ? `${n} ${w} ${o.atk || !o.v ? '공격' : '사격'}` : o.atk ? `${n} 공격` : `${n} 자유 사격`; if (v === 'TAKE') { const x = w || W.T.objective?.name || ''; return m ? `${n} ${x} 사격` : r ? `${n} ${x} 저격` : `${n} ${x} 공격`; } if (v === 'GUARD') return w ? `${n} ${w}에서 방어` : `${n} 방어`; if (v === 'HIDE') return w ? `${n} ${w} 엄폐` : `${n} 엄폐`;
    if (v === 'STAY') return w ? `${n} ${w}에서 방어` : `${n} 대기`; if (v === 'LOOK') return `${n} ${w} 정찰`; if (v === 'SMOKE') return `${n} ${w} 연막`; return null; };
  let T; if (all) T = [one('전 부대')]; else { const A = U.filter(i => i !== 'rc' && i !== 'mt'), B = ['HIT', 'TAKE'].includes(v) ? ['rc', 'mt'].filter(i => U.includes(i)) : []; const R = B.length ? A : U; T = [R.length && one(R.map(NM).join(' ')), ...B.map(i => one(NM(i), i))].filter(Boolean); }
  if (!T.length || T.some(x => !x)) return null; return { text: (pre + T.join(', ')).replace(/\s+/g, ' ').trim(), ask };
};
// ---------- 두 동작, 벗어나기, 재촉, 잘못 간 것을 짚는 말 ----------
const grp = (ids, steps, o = {}) => ({ ids: [].concat(ids), steps, spread: null, report: false, ...o }), lastU = W => (ctx(W)?.ids || [].concat(W.last || [])).filter(i => on(W, i));
const FWD = new RegExp(`^((?:${U1}(?:는|은|도|가|,|와|랑|하고)?\\s*)+)(?:좀\\s*|빨리\\s*)?앞(?:으로|쪽으로)\\s*(?:좀\\s*|더\\s*)*(?:가서|나가서|이동해서|이동\\s*후(?:에)?|전진해서|가고|가면서)\\s*(.+)$`), PUSH = /(?:^|\s)(?:네|니|너|너희|너네|니들)(?:들)?(?:가|이|는|도)?\s*(?:더\s*|먼저\s*|직접\s*)*앞으로\s*(?:좀\s*|더\s*)*(?:가|나가|나와|이동|움직|붙)/;
const AWAY = /(.+?)\s*(?:에서|한테서|에게서|부터|로부터)\s*(?:좀\s*|멀리\s*|빨리\s*|당장\s*)*(?:멀어|떨어|빠져|빠지|물러|벗어|나와|도망|피해|철수|후퇴|거리를?\s*벌)/;
const two = (t, W, p0, last) => {
  let m = FWD.exec(t); if (m) { const I = units(m[1]).filter(i => on(W, i)), n = I.map(NM).join(' '), v = /은폐|엄폐|숨|엎드|숙/.test(m[2]) ? '엄폐' : /저격/.test(m[2]) ? '저격' : /방어|지켜|막아/.test(m[2]) ? '방어' : /공격|쏴|쏘|사격|싸워/.test(m[2]) ? '공격' : null; if (I.length && v && !places(W).some(([n]) => m[2].includes(n)) && !/표적/.test(m[2])) { const out = []; for (const i of I) { const a = p0(`${NM(i)} 전진`, W, [i])?.[0], b = p0(`${NM(i)} ${v === '공격' && i === 'rc' ? '저격' : v}`, W, [i])?.[0]; if (!a?.steps?.length || !b?.steps?.length) return null; const w = a.steps[a.steps.length - 1].place; for (const q of b.steps) { if (v === '엄폐') q.hide29a = 1; if (!q.place && w && ['defend', 'attack'].includes(q.act)) q.place = { ...w }; /* 지금 자리가 아니라 나간 자리에서 한다 */ } out.push(grp(i, b.steps[0].act === 'attack' ? b.steps : [...a.steps, ...b.steps])); } return out.length > 1 && out.every(g => JSON.stringify(g.steps) === JSON.stringify(out[0].steps)) ? [grp(out.map(g => g.ids[0]), out[0].steps)] : out; } }
  if (PUSH.test(t)) { const I = (units(t).length ? units(t) : lastU(W)).filter(i => on(W, i) && i !== 'mt'); if (I.length) return I.map(i => { const s = W.byId[i], a = p0(`${NM(i)} 전진`, W, [i])?.[0], sn = i === 'rc' && (s.step?.act === 'snipe' || s.steps.some(q => q.act === 'snipe') || ctx(W)?.act === 'snipe'), b = sn && p0('시에라 저격', W, ['rc'])?.[0]; return grp(i, [...(a?.steps || []), ...(b?.steps || [])]); }).filter(g => g.steps.length); }
  m = AWAY.exec(t); if (m && !/본부|기지|건물|집/.test(m[1])) { const e = /표적\s*(\d+)/.exec(m[1]), E = e && W.view.enemies.find(k => k.n === +e[1] && !k.gone), L = places(W).find(([n]) => m[1].replace(/\s/g, '').includes(n.replace(/\s/g, ''))), p = E ? { name: '표적 ' + E.n, x: E.x, y: E.y } : L ? pd(W.T.places.find(q => q.name === L[1])) || (L[1] === W.T.objective.name ? pd(W.T.objective) : null) : /거기|그쪽|저기|그곳/.test(m[1]) ? ctx(W)?.pl : null, I = (units(t).length ? units(t) : lastU(W)).filter(i => on(W, i) && i !== 'mt'); if (!p || !I.length) return null;
    const H = { x: M.OP.hq[0], z: M.OP.hq[1] }; return I.map((i, j) => { const c = W.mid(W.byId[i]), d = hyp(c.x - p.x, c.z - p.y) || 1, h = hyp(H.x - c.x, H.z - c.z) || 1; let x = (c.x - p.x) / d + (H.x - c.x) / h * .6, z = (c.z - p.y) / d + (H.z - c.z) / h * .6; const l = hyp(x, z) || 1, r = M.clamp(75 - d, 30, 55), k = (j - (I.length - 1) / 2) * 14; x /= l; z /= l; const w = M.nearWalk(M.clamp(c.x + x * r + z * k, 8, M.MW - 8), M.clamp(c.z + z * r - x * k, 8, M.MD - 8)); return grp(i, [{ act: 'move', place: { name: `${p.name} 반대쪽`, x: w[0], y: w[1], r: 6 }, fast: false, quiet: false, side: null, over: 0 }]); }); }
  return null;
};
// "찰리 어디 가니", "시에라 왜 안 쏴", "다들 뭐 해": 그 부대가 지금 하는 일과 못 하는 까닭을 스스로 대답한다
const Q1 = /어디\s*(?:가|야|냐|니|있|쯤|로\s*가|까지)|뭐\s*(?:해|하|함)|뭘\s*(?:해|하)|왜\s*(?:안|못|거기|가만|멈|그)|괜찮|무슨\s*일|상황\s*어때/, ASKS = (t, W) => { if (!Q1.test(t) || /적이|적은|적들|놈들|트럭|드론/.test(t) || /(?:공격|점령|이동|저격|정찰|방어)(?:해|하라|해라)\s*$/.test(t)) return null; const U = units(t), all = /(?:^|\s)(?:다들|모두|전부|전\s*부대|애들|다)(?:은|는)?\s/.test(' ' + t); const r = t.replace(new RegExp(U1 + '(?:는|은|가|이|도|야|아)?', 'g'), ' ').replace(/어디|뭐|뭘|왜|다들|모두|전부|전\s*부대|애들|지금|너|너희|네|아직|도대체|대체|거기|거야|거니|건데|괜찮\S*|무슨\s*일\S*|상황|어때|있\S*|가\S*|하\S*|해\S*|함|야|냐|니|쯤\S*|로|안|못|쏴\S*|쏘\S*|움직\S*|공격\S*|사격\S*|저격\S*|멈\S*|까지|그래|그러\S*|은|는|이|다|계속|자꾸|그쪽\S*|그리\S*|이동\S*|저기/g, '').replace(/\s/g, ''); if (r) return null; const I = (all ? [...INF, 'rc'] : U.length ? U : lastU(W).slice(0, 2)).filter(i => W.byId[i]); return I.length ? [grp(I, [], { why: 'q41', w41: /어디/.test(t) ? 'pos' : /왜/.test(t) ? 'why' : 'do' })] : null; };
const stk0 = S.stuckWhy; S.stuckWhy = function (s) {
  const a = stk0.call(this, s); if (s.id !== 'rc' || this.prop?.s === s || /치료|눌려/.test(a)) return a; const q = [s.step, ...s.steps].find(q => q?.act === 'snipe'), L = this.view.enemies.filter(e => !e.gone), c = this.mid(s); if (!q) return s.step ? a : `${s.fo ? '저격할 적을 살피고 있습니다' : '사격 명령을 받지 않아 감시하고 있습니다. 저격 명령을 내려 주십시오'}`;
  if (!L.length) return '확인된 적이 없어 찾고 있습니다'; const y = M.h(c.x, c.z) + 1.3, see = e => this.men.some(m => m.side && m.state === 'ok' && m.seen && hyp(m.x - e.x, m.z - e.y) < 14 && M.los(c.x, y, c.z, m.x, M.h(m.x, m.z) + (m.up || 0) + 1.2, m.z) >= 0), D = L.map(e => [e, hyp(e.x - c.x, e.y - c.z)]).sort((a, b) => a[1] - b[1]), rg = Math.max(0, ...this.ok(s).filter(m => m.w?.g === 'sr').map(m => m.w.rg || 140));
  if (!rg) return '저격수가 쓰러져 저격할 수 없습니다'; const R = D.filter(k => k[1] < rg), v = R.find(k => see(k[0])); if (v) return `표적 ${v[0].n}을 조준하고 있습니다`.replace(/(\d+)을/, (_, n) => G.josa ? G.josa(n, '을', '를') : n + '번을'); if (!R.length) return `가장 가까운 표적 ${D[0][0].n}까지 ${Math.round(D[0][1])}m라 사거리 밖입니다`; return `표적 ${R[0][0].n}이 가려져 보이지 않습니다. 보이는 자리를 찾고 있습니다`.replace(/(\d+)이/, (_, n) => G.josa ? G.josa(n, '이', '가') : n + '번이');
};
const near = (W, x, z) => { let b = null, bd = 60; for (const p of W.T.places) { if (!p.name || p.n) continue; const d = hyp(p.x - x, p.y - z) - (p.r || 0) * .5; if (d < bd) { bd = d; b = p.name; } } return b; };
const why0 = S.whyNot; S.whyNot = function (g, text) {
  if (g.why !== 'q41') return why0.call(this, g, text); for (const i of g.ids) { const s = this.byId[i], n = NM(i), up = s && this.ok(s).length; let x; if (!up) x = '응답이 없습니다.'; else { const c = i === 'mt' ? this.gun : this.mid(s), p = near(this, c.x, c.z); x = this.stuckWhy(s).replace(/\.$/, '') + '.'; if (g.w41 === 'pos' && p) x = `${p} 근처입니다. ${x}`; }
    const nm = up ? s.name : '통신병', y = up ? x : `${n}, ${x}`; this.view.log.push({ t: this.t, from: 'ASK', name: nm, text: y, k: ++this.k }); (g.R || this.cR).log.push({ t: this.t, u: nm, kind: '대답', text: y }); if (g.ids.length < 3) this.fx.push({ k: 'fail', info: 1, s: up ? s : null, name: nm, text: y }); } };
const WRONG = /우리\s*(?:진|본부|편|쪽|기지)|(?:거기|그쪽|저기)(?:가|는)?\s*아니|반대(?:쪽|편|로)|잘못\s*(?:가|간|갔|왔)|그\s*방향\s*아니/, wrongU = (t, W) => { if (!WRONG.test(t) || /공격|점령|정찰|엄호|방어/.test(t)) return null; const U = units(t).filter(i => on(W, i)), L = U.length ? U : lastU(W); return L.length && L.length < 4 ? L : null; };
// "C4 있는 사람", "판처파우스트 누가 갖고 있어": 누가 몇 개 가졌는지 묻는 말
const WHO = t => { const m = /(C4|판처파우스트|판처|드론|유탄|수류탄|연막탄|고폭탄)/.exec(t); return m && (/(?:있는|가진|갖고\s*있는|들고\s*있는|남은|든)\s*(?:사람|분대|부대|병사|애|놈)\S*\s*(?:누구\S*|있\S*|손\S*|대답\S*|어디\S*)?\s*$/.test(t) || /누가|누구|어느\s*(?:분대|부대)/.test(t) && /(?:있|가지|갖|들고|남)\S*\s*\S*$/.test(t)) ? m[1] : null; };
// 부대를 부르지 않은 "폭격", "포격"은 빅터가 한다
const MTR = (n, W) => !units(n).length && !/킬로|드론|자주포|K-?9|중지|그만|취소|말고|하지/.test(n) && /(?:폭격|포격)(?:해|하라|해라|해줘|해\s*줘|부탁\S*)?\s*$/.test(n) && W.byId.mt && /표적\s*\d|[가-힣]{2,}\s+(?:폭격|포격)/.test(n) && !/^\s*(?:전\s*부대|전원|모두|다)/.test(n);
// ---------- 읽기 ----------
const p0 = G.parseOrder; let deep = 0; const good = P => !!P?.length && P.every(g => !g.need && !g.why && g.ids?.length && (g.steps?.length || g.report));
const TY = t => t.replace(/공\s?(?:겨격|격격|견격|걱격|껵|겨억|겱|격ㄱ|ㄱ격)(?=\s|$)/g, '공격').replace(/점려(?=\s|$)|점렁(?=\s|$)/g, '점령').replace(/(^|\s)전투(?:를)?\s*(?:해|하라|해라|하자|해줘|개시|시작|실시)?\s*$/, '$1공격').replace(/^(\s*(?:빅터|박격포반?)\s.*\S\s+)확인(?:해|하라|해라|해줘|해\s*봐)?\s*$/, '$1정찰');
G.parseOrder = (text, W, last) => {
  if (deep || !W?.byId || !W.T || !W.ok || M.isC) return p0(text, W, last); deep = 1;
  try { let t = TY(String(text ?? '')), n = post(G.nick(G.canon(t)).replace(/\s+/g, ' ').trim(), W); if (/적 지휘소/.test(n) && !/적\s*지휘소/.test(t)) t = n;
    // 이름을 부르지 않은 "특수무기 자유 사용"은 모든 분대에 하는 말이다
    if (/^\s*특수\s*무기/.test(n) && !units(n).length && !/전\s*부대/.test(n)) return p0('전 부대 ' + n, W, last);
    // 보병에게 시킨 "폭격", "포격"은 폭파나 공격이다
    { const U = units(n); if (U.length && U.every(i => INF.includes(i)) && /(?:폭격|포격)(?:해|하라|해라|해줘)?\s*$/.test(n) && !/빅터|킬로|드론|요청|유도/.test(n)) { const g = W.op16, x = n.replace(/(?:폭격|포격)(?:해|하라|해라|해줘)?\s*$/, '공격'), mk = g && g.st !== 'hid' && g.n && n.replace(/\s/g, '').includes(g.n.replace(/^적\s*/, '').replace(/\s/g, '')); const P = p0(mk ? n.replace(/(?:폭격|포격)\S*\s*$/, '폭파') : x, W, last); if (good(P)) return P; } }
    { const g = W.op16, m = g && g.st !== 'hid' && g.n && g.x !== undefined && /진지/.test(g.n) && n.replace(/\s/g, '').includes(g.n.replace(/^적\s*/, '').replace(/\s/g, '')) && /(?:공격|점령|이동|가|정찰)(?:해|하라|해라|해줘)?\s*$/.test(n); if (m) { const U = units(n).filter(i => on(W, i) && i !== 'mt'); if (U.length) { const act = /정찰/.test(n) ? 'recon' : /(?:이동|가)(?:해|하라|해라|해줘)?\s*$/.test(n) ? 'move' : 'attack'; return [grp(U, [{ act, place: { name: g.n, x: g.x, y: g.z, r: 7 }, fast: false, quiet: false, side: null, over: 0 }])]; } } }
    { const q = WHO(n); if (q) { const P = p0(`${q} 몇 개 남았어`, W, last); if (P?.length) return P; } } if (MTR(n, W)) { const P = p0('빅터 ' + n.replace(/(?:폭격|포격)\S*(?:\s*줘)?\s*$/, '사격'), W, last); if (P?.length) return P; }
    const A = ASKS(n, W); if (A) return A; const T = two(n, W, p0, last); if (T?.length) return T;
    const e = easy(n, W, false, t); if (e && !e.old) { const P = e.P || p0(e.text, W, last); if (P?.length && (e.P || good(P) || P.some(g => g.steps?.length))) return P; }
    const P = p0(t, W, last); if (!P || !good(P) && !P.some(g => g.why || g.call)) { const k = easy(n, W, true, t), Q = k && !k.old && (k.P || p0(k.text, W, last)); if (Q?.length && (good(Q) || !P)) return Q; } return P;
  } catch (e) { G.err41o = e; return p0(text, W, last); } finally { deep = 0; }
};
const out = (text, fz = 0) => ({ text, fz, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }), w0 = G.words, AGN = /^\s*(?:(?:한\s*(?:번|대|발)\s*더|또|다시)\s*(?:해|쏴|쏘|때려|날려|공격|사격|포격)?[줘라요하해]{0,2}|계속(?:해|하|가)?\S{0,2}|하던\s*(?:거|대로)\s*(?:계속\s*)?(?:해)?\S{0,2})\s*$/;
G.words = (r, sim) => {
  if (!r?.free || !sim?.byId || M.isC) return w0(r, sim); let t = r.free; const pend = sim.prop || sim.sup9 || sim.callT && sim.t - sim.callT < 40 || sim.squads.some(s => s.ck && !s.ck.old && sim.t - s.ck.t < 60), r1 = () => w0(t === r.free ? r : { ...r, free: t, words: [] }, sim), bad = R => !R || R.none || !R.text;
  try {
    t = fix(r.free, sim); const n = G.nick(G.canon(t)).replace(/\s+/g, ' ').trim(); if (pend) { const R = r1(); if (!bad(R)) return R; }
    if (!sim.learn) {
      if (/^\s*(?:모두\s*|다\s*)?특수\s*무기/.test(n) && !units(n).length) { const x = '전 부대 ' + n.replace(/^\s*(?:모두|다)\s*/, ''), P = sim.read9(x); if (P?.length && good(P)) return out(x); }
      if (wrongU(n, sim)) return out(n); if (WHO(n) || ASKS(n, sim)) return out(n); if (MTR(n, sim)) return out('빅터 ' + n.replace(/(?:폭격|포격)\S*(?:\s*줘)?\s*$/, '사격')); { const L = lastU(sim); deep = 1; let T; try { T = two(n, sim, p0, L); } finally { deep = 0; } if (T?.length) return out(units(n).length ? n : T.map(g => NM(g.ids[0])).join(' ') + ' ' + n); }
      if (AGN.test(n) && !units(n).length) { const c = ctx(sim), L = lastU(sim); if (/^\s*(?:계속|하던)/.test(n) && c && L.length) { const s = L.map(i => sim.byId[i]).filter(s => s.lo28?.length); return out(s.length ? `${s.map(q => NM(q.id)).join(' ')} 계속` : c.pl && c.v !== 'RUN' ? easyText(sim, L, false, c.v === 'STOP' ? 'GO' : c.v, say(sim, c.pl), '', 0, {}).text : n); } if (sim.lastP?.length && c) return out('한 번 더'); }
      const e = easy(n, sim, false, t); if (e && !e.old) { if (e.P) return out(n); const P = sim.read9(e.text); if (P?.length && P.every(g => !g.need && !g.why)) return out(e.text, e.ask); }
    }
  } catch (e) { G.err41o = e; t = r.free; }
  const R = r1(); if (!bad(R)) return R;
  try { const n = G.nick(G.canon(t)).replace(/\s+/g, ' ').trim(), k = easy(n, sim, true, t); if (k && !k.old) { const P = k.P || sim.read9(k.text); if (P?.length && P.every(g => !g.need && !g.why)) return out(k.P ? n : k.text, k.ask); } } catch (e) { G.err41o = e; } return R;
};
// 부대를 부르지 않은 "한 번 더"가 앞말을 이어받고, 잘못 가고 있다고 하면 멈추고 어디로 갈지 묻는다
const sd0 = S.send; S.send = function (text, via, H) {
  if (!this.over && !this.learn && !this.prop) { const n = G.nick(G.canon(String(text))), L = wrongU(n, this); if (L) { const nm = L.map(NM).join(' '), r = sd0.call(this, `${nm} 정지`, via, { ...H, raw: H?.raw || text }); const s = this.byId[L[0]], c = this.mid(s), O = this.T.objective?.name, A = [...new Set([foeHQ(this) && '적 지휘소', O, ...this.T.places.filter(p => p.t !== 'hq' && p.t !== 'water' && !p.n).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z)).map(p => p.name)].filter(Boolean))].slice(0, 3); this.propose(s, '멈췄습니다. 어디로 이동합니까?', A.map(p => ({ n: p, v: 0, re: new RegExp('^' + p.replace(/\s/g, '\\s*')), f: () => this.run(this.read9(`${nm} ${G.ro(p)} 이동`) || [], `${nm} ${G.ro(p)} 이동`) })), 0, 0); return r; } } return sd0.call(this, text, via, H); };
G.ear41o = { fix, post, easy, slots, two, asks: ASKS, ctx };
})(window);
