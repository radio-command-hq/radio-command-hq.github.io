// 12.1 말 알아듣기: 아군 기갑 차량 엄호, 미사일조 찾기, 정찰 드론, 둘씩 엄호, 앞이 잘린 부대 이름. 말 읽기 파일 가운데 가장 나중에, main.js 앞에서 불러온다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot;
// 빅터 "자유 사격": 1이면 확인되는 적마다 바로 쏘고 아군이 가까울 때만 묻는다. 0이면 12.0처럼 쏠 때마다 묻는다
const FREE40 = 1;
const ID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap', 줄루: 'sf', 오스카: 'kt' }, UN = Object.keys(ID), ALLN = UN.join('|');
const on = (W, i) => { const s = W.byId[i]; return !!s && !s.wait9 && !s.coming && W.ok(s).length > 0; }, units = t => UN.map(u => [t.indexOf(u), ID[u]]).filter(k => k[0] >= 0).sort((a, b) => a[0] - b[0]).map(k => k[1]), NM = i => UN.find(u => ID[u] === i);
const lastOf = (W, last) => [].concat(last || W.last || []).filter(i => on(W, i)), grp = (ids, steps, o = {}) => ({ ids: [].concat(ids), steps, spread: null, report: false, ...o });
const good = P => P?.length && P.every(g => !g.need && !g.why && g.ids?.length && (g.steps?.length || g.report));
// ---------- 이름을 바꾸지 않을 말 ----------
// "아군 전차", "기갑 부대"는 오스카나 로미오가 아니고, "대전차조"는 적이다
const AL = '(?:아군|우리|우군)\\s*(?:의\\s*)?(?:기갑\\s*(?:부대|차량|차)?|전차\\s*(?:부대)?|탱크|장갑차|차량)|기갑\\s*부대', AT = '(?:적(?:의|군)?\\s*)?(?:(?<![분소중부])(?:(?:대\\s*전차|대전자|대장갑)\\s*(?:미사일)?\\s*(?:조|팀|부대|반|사수)|미사일\\s*(?:조|팀|부대|반|사수)))(?!\\s*명)';
const KEEP = new RegExp(`${AT}|${AL}|(?:장갑차|전차|탱크)\\s*(?:\\d|한|두|일|이)\\s*호\\s*차(?=.{0,7}(?:엄호|보호|호위|따라))`, 'g');
const hold = f => (t, ...a) => { const L = []; let x = String(t ?? '').replace(KEEP, m => { L.push(m); return String.fromCharCode(0xE010 + L.length - 1); }); x = f(x, ...a); return L.length && typeof x === 'string' ? x.replace(/[\uE010-\uE0FF]/g, c => L[c.charCodeAt(0) - 0xE010] ?? '') : x; };
G.canon = hold(G.canon); G.nick = hold(G.nick);
// ---------- 아군 기갑 차량: 분대처럼 따라가며 엄호할 수 있게 한 대씩 이름을 준다 ----------
const LIVE = k => k.st !== 'dead' && k.st !== 'out', col = W => (W.col || []).filter(k => k.cl && LIVE(k)), nmOf = k => (k.kd === 'apc' ? '아군 장갑차' : '아군 전차') + (k.nm ? ' ' + k.nm : '');
// 행렬을 따라가다 앞 차에 막히면 포기하지 않고 길이 날 때까지 기다린다
{ const kb = S.ktBrain; S.ktBrain = function (s) { if (String(s.step?.u || '').startsWith('al40')) for (const k of this.tkOk()) if (k.stuck > 5) { k.stuck = 0; k.path = null; } return kb.call(this, s); }; }
const allyU = (W, k0) => { const id = 'al40' + k0.no; if (W.byId[id]) return W.byId[id]; let c = k0;
  // 엄호하던 차량이 부서지면 같은 종류의 다음 차량, 없으면 남은 아무 차량을 이어서 엄호한다
  const K = () => { if (!LIVE(c)) { const L = (W.col || []).filter(LIVE); c = L.find(k => k.kd === k0.kd) || L[0] || c; } return c; };
  return W.byId[id] = { id, get name() { return nmOf(K()); }, get kn() { return nmOf(K()); }, side: 0, hv: 'al', get al40() { return K(); }, steps: [], roe: 'free', get hd() { return K().dir; }, get step() { return K().v > .3 ? { act: 'move' } : null; }, get ax() { return K().x; }, get az() { return K().z; }, men: [{ /* 차량 바로 뒤를 따라간다 */ get x() { const k = K(); return k.x - Math.sin(k.dir) * 12; }, get z() { const k = K(); return k.z - Math.cos(k.dir) * 12; }, get state() { return LIVE(K()) ? 'ok' : 'dead'; }, s: null, sup: 0, rank: 1, xp: 0 }] }; };
const ESC = /엄호|보호|호위|지켜|지키|따라|붙어|붙|함께|같이|뒤로|뒤에|곁/, ALR = new RegExp(`(${AL})\\s*(?:(\\d|한|두|일|이)\\s*(?:호|번)\\s*(?:차|전차|장갑차)?)?`), ALN = /(?:^|\s)(장갑차|전차|탱크)\s*(\d|한|두|일|이)\s*(?:호|번)\s*(?:차|전차|장갑차)?/, NN = { 한: 1, 일: 1, 두: 2, 이: 2 };
const ally = (t, W, last) => {
  let m = ALR.exec(t); const C = col(W); if (!m) { m = ALN.exec(t); if (!m || !C.length) return null; }
  const w = m[1], r = (t.slice(0, m.index) + ' ' + t.slice(m.index + m[0].length)).trim(), x = m[0].trim(); if (!ESC.test(t.slice(m.index + m[0].length)) || /공격|포격/.test(r)) return null;
  const apc = /장갑차/.test(w), tk = /전차|탱크/.test(w), n = +m[2] || NN[m[2]] || 0, U = units(t.slice(0, m.index)); let I = U.filter(i => on(W, i)); if (!I.length) I = lastOf(W, last); I = I.filter(i => i !== 'mt'); if (!C.length) return /아군|우리|우군|부대/.test(w) && !(apc && on(W, 'ap')) && !(tk && on(W, 'kt')) ? [grp(I, [], { need: { w: x, why: M.isR ? '아군 기갑 부대가 아직 도착하지 않았습니다' : '이 전장에는 아군 기갑 부대가 없습니다' } })] : null;
  if (!I.length) return null; const K = C.filter(k => apc ? k.kd === 'apc' : tk ? k.kd !== 'apc' : 1), L = K.length ? K : C, k = n && L.find(k => parseInt(k.nm) === n) || L[0], u = allyU(W, k);
  return [grp(I, [{ act: 'cover', unit: u.id, place: null, ally40: nmOf(k) }])];
};
// ---------- 미사일조: 위치를 알면 그 표적, 모르면 아직 살피지 않은 곳부터 ----------
const ATR = new RegExp(AT), LOOK = /찾|정찰|수색|탐색|확인|탐지|어디|살펴|파악|색출/, HITS = /공격|사격|저격|제거|처리|쏴|쏘|잡아|제압|격멸|섬멸|포격|파괴|없애/;
const team = W => { const V = W.view.enemies.filter(e => !e.gone), L = W.men.filter(m => m.side && m.state === 'ok' && m.known && /미사일|대전차|발사관/.test(m.role || '')); let b = null, bd = 20; for (const m of L) for (const e of V) { const d = hyp(e.x - m.x, e.y - m.z); if (d < bd) { bd = d; b = e; } } return b; };
const spots = W => (W.df?.sp || []).filter(o => !o.chk);
const missile = (t, W, last) => {
  if (!ATR.test(t)) return null; const r = t.replace(ATR, ' '), U = units(r).filter(i => on(W, i)), find = LOOK.test(r), hit = HITS.test(r) && !find, e = hit && team(W); if (e) return t.replace(ATR, '표적 ' + e.n + ' ');
  // "대전차조 차"처럼 끝이 잘려도 찾으라는 말이다
  if (!hit && !find && !/(?:^|\s)(?:차|찾|자|차자|차져|차저|정|드론|들어)\s*$/.test(r)) return t.replace(ATR, '적 ');
  if (hit) { const I = U.length ? U : lastOf(W, last); return [grp(I, [], { need: { w: '미사일조', why: '미사일조 위치를 아직 확인하지 못했습니다', alt: ['시에라 미사일조 정찰', '시에라 미사일조 찾아'] } })]; }
  let I = U; if (!I.length) I = on(W, 'rc') ? ['rc'] : on(W, 'mt') && W.byId.mt.dr > 0 ? ['mt'] : lastOf(W, last); if (!I.length) return null; const used = new Set();
  const P = G.placesOf(r, W).filter(p => !p.rel)[0]; return I.map(i => { const s = W.byId[i], c = W.mid(s), o = P ? null : spots(W).filter(o => !used.has(o)).sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0]; if (o) used.add(o); return grp(i, [{ act: i === 'mt' || /드론/.test(r) && s.dr > 0 ? 'drecon' : 'recon', place: P || (o ? { name: o.n, x: o.x, y: o.z, r: 9 } : null) }]); });
};
// ---------- 정찰 드론: 부대를 부르지 않으면 시에라, 빅터 순서로 맡긴다 ----------
const RD = /정찰\s*(?:용\s*)?드론|드론\s*(?:으로|을|를)?\s*정찰/, drone = (t, W, last) => { if (!RD.test(t) || units(t).length || /공격|자폭|타격|전\s*부대|복귀|회수|돌아/.test(t)) return t; const L = lastOf(W, last), ok = i => on(W, i) && W.byId[i].dr > 0, i = ['rc', 'mt'].filter(ok).sort((a, b) => L.includes(b) - L.includes(a))[0]; return i ? NM(i) + ' ' + t : t; };
// ---------- 글과 음성 모두 ----------
const VG = '(?:엄호|보호|호위)', PAIR = new RegExp(`^((?:${ALLN})(?:\\s*[,와과랑]?\\s*(?:${ALLN}))+(?:은|는|을|를)?\\s*${VG}(?:하고|해라|하라|해|하며|하면서|시켜)?)\\s*,?\\s*(?=(?:${ALLN}))`);
const split = t => { const L = []; let m, r = t; while ((m = PAIR.exec(r))) { L.push(m[1].replace(/(?:하고|하며|하면서)$/, '')); r = r.slice(m[0].length); } return L.length && r ? [...L, r] : null; };
const NEAR = new RegExp('^((?:(?:' + ALLN + ')(?:은|는|도|,)?\\s*)+)(.{2,22}?)\\s*(?:까지|쪽으로|으로|로|에)\\s*(?:계속\\s*|바로\\s*)?(?:접근|전진|이동|진격|다가|나아|근접|기동)\\S*\\s*(?:계속\\s*)?(?:사격|공격|쏴|쏘)\\S*\\s*$');
const clean = t => t.replace(/(^|\s|[가-힣])(?:이|가|은|는)?\s*지금\s+[^,.]{1,26}?(?:에|쪽)\s*있(?:다|어|는데|으니까?|습니다|거든)(?:\s*[,.])?\s+(?=\S)/, '$1 ').replace(/(^|\s)(?:빨리|신속히|신속하게|어서|얼른)\s+(?=조종사)/, '$1').replace(/전진\s*본부/g, '전진기지');
const MVW = /이동|가(?:라|줘|자)?\s*$|전진|진입|올라가지/, ROAD = /다리|도로|제방|둑|길$|교차로|부두|광장/;
const DRK = /드론/, p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  if (!W?.byId || !W.T || !W.ok || W.learn || M.isC) return p0(text, W, last); let t = String(text ?? '');
  try {
    let n = clean(G.nick(G.canon(t)).replace(/\s+/g, ' ').trim()); const n0 = G.nick(G.canon(t)).replace(/\s+/g, ' ').trim(); let ch = n !== n0;
    const A = ally(n, W, last); if (A) return A; if (new RegExp(AL).test(n) && !(M.isR && /기갑/.test(n))) { n = n.replace(/(?:아군|우리|우군)\s*(?=전차|탱크|장갑차|기갑)/g, ''); ch = true; }
    const X = missile(n, W, last); if (Array.isArray(X)) return X; if (X) { n = X; ch = true; }
    if (ALN.test(n) && /엄호|보호|호위|따라/.test(n)) { n = n.replace(/(장갑차|전차|탱크)\s*(?:\d|한|두|일|이)\s*호\s*차/, '$1'); ch = true; }
    if (M.isR) { const z = n.replace(new RegExp(`(^|\\s)(?!${ALLN})(?:큰\\s*|무너진\\s*)?(?!${ALLN})\\S+\\s*[동서남북]쪽(?:에\\s*있는)?\\s+(?=다리(?:로|까지|\\s|$))`), '$1'); if (z !== n) { n = z; ch = true; } }
    const d = drone(n, W, last); if (d !== n) { n = d; ch = true; }
    const B2 = units(n).filter(i => /^p\d/.test(i) && on(W, i)); if (B2.length > 1 && /벙커|토치카|총안|표적/.test(n) && !/엄호|드론/.test(n)) { const b = p0(n, W, last); if (b?.length === 1 && b[0].steps?.[0]?.bk19 && b[0].ids.length === 1) { const rest = n.replace(new RegExp(`(?:${ALLN})(?:은|는|와|과|랑|하고|,)?\\s*`, 'g'), ''), R = B2.map(i => p0(NM(i) + ' ' + rest, W, [i])?.[0]).filter(g => g && !g.need && g.steps?.length); if (R.length > 1) return R; } }
    const Q = split(n); if (Q) { const R = []; for (const q of Q) { const P = p0(q, W, last); if (!good(P)) { R.length = 0; break; } for (const g of P) if (!R.some(o => o.ids.join() === g.ids.join() && JSON.stringify(o.steps) === JSON.stringify(g.steps))) R.push(g); } if (R.length) return R; }
    const m = /(?:면서|하며|해서|하고|가서|까지)/.test(n) && !/표적\s*\d|드론|판처|수류탄|C4/.test(n) && NEAR.exec(n); if (m) { const I = units(m[1]), v = I.every(i => i === 'ap' || i === 'kt'), P = p0(m[1] + ' ' + m[2] + (v ? '로 이동' : ' 공격'), W, last); if (good(P)) { if (v) for (const g of P) { const q = g.steps[g.steps.length - 1]; if (q.place) g.steps = [{ ...q, act: 'move' }, { act: 'attack', place: { ...q.place } }]; } return P; } }
    if (ch) t = n;
  } catch (e) { G.err40o = e; t = String(text); }
  const P = p0(t, W, last); if (!P) return P;
  for (const g of P) for (const q of g.steps || []) {
    if (q.act === 'climb' && q.place && (q.place.b === undefined || q.place.b < 0) && ROAD.test(q.place.name || '') && MVW.test(t)) { q.act = 'move'; delete q.up; }
    if (FREE40 && q.act === 'auto' && !q.fs && !q.place && /자유|알아서|마음대로|마음껏|보이는\s*대로/.test(t)) { q.fs = 1; q.free40 = 1; }
  }
  return P;
};
const s0 = G.sayStep; G.sayStep = (q, W) => q.ally40 ? q.ally40 + ' 엄호' : q.free40 ? '확인되는 적마다 바로 사격' : s0(q, W);
// ---------- 음성에만 쓴다: 마이크가 잘못 적은 말 ----------
const CUT2 = { 라보: '브라보', 로보: '브라보', 에라: '시에라', 스카: '오스카', 미오: '로미오' }, CUT1 = { 루: '줄루', 리: '찰리', 타: '델타', 파: '알파', 터: '빅터', 카: '오스카' };
const COV = '(?:어머|어모|업모|엄어|엄머|엄허|엄후|움호|어멈|어마|우멀|오멀|우머|엄오)(?:에서|에|해라|해|헤|회|하라|하고)?';
const fix = (raw, W) => {
  let t = ' ' + String(raw).replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' ', ask = 0; const P = W.T?.places || [], has = n => P.some(p => p.name === n || p.name.endsWith(' ' + n));
  // 부대 이름
  t = t.replace(/^ (?:로미|노미|로비)(?=\s)/, ' 로미오').replace(/^ (?:달탁|달타|텔타|벨타)(?=\s)/, ' 델타').replace(/^ (?:줄룩|줄룸|쥴루|줄로|절루)(?=\s)/, ' 줄루').replace(/^ (?:치혜라|치에라|쉬에라|피에라|지에라)(?=\s)/, ' 시에라');
  t = t.replace(/^ (라보|로보|에라|스카|미오) (?=\S)/, (a, u) => on(W, ID[CUT2[u]]) ? ` ${CUT2[u]} ` : a).replace(/^ (루|리|타|파|터|카) (?=\S+ )/, (a, u) => on(W, ID[CUT1[u]]) ? (ask = 1, ` ${CUT1[u]} `) : a);
  t = t.replace(/^ 몸이\s*(?=\S+ )/, a => on(W, 'ap') ? (ask = 1, ' 로미오 ') : a);
  // 엄호
  const cv = new RegExp(`((?:${ALLN})(?:을|를)?|호차|전차|장갑차|부대)\\s*${COV}(?=\\s)`, 'g'); t = t.replace(cv, '$1 엄호'); 
  t = t.replace(/장갑\s*(?:차|차이|차가|짜)\s*(?:이|가)?\s*([12일이])\s*(?:러|로|노|호|오|번)\s*차/, (_, n) => `장갑차 ${NN[n] || n}호차`).replace(/전차\s*([12일이])\s*(?:러|로|노|오|번)\s*차/, (_, n) => `전차 ${NN[n] || n}호차`).replace(new RegExp(`(호차)\\s*${COV}(?=\\s)`), '$1 엄호').replace(/^ 아 (?=장갑차|전차)/, ' ');
  // 정찰, 미사일조
  t = t.replace(/(대전차|미사일)\s+조(?=\s)/g, '$1조').replace(/정찰\s*(?:드롱|들온|들어온|드론을|드러온|들은|드론이|트론|들론|드른)\s*(?=사용|띄|보내|날려|투입|출발|써)/, '정찰 드론 ').replace(/정찰\s*드\s*$/, '정찰 드론 ').replace(/(대전차|미사일)\s*(?:저|쪼|죠|조를|초)(?=\s)/g, '$1조').replace(/ (?:정|적|점)\s*(?=(?:대전차|미사일)\s*조)/, ' 적 ').replace(/ 적 적 /g, ' 적 ');
  // 장소와 할 일
  t = t.replace(/기\s*(?:아|와)\s*(?:짐|집|침|칩)|기와지(?=\s)/g, '기와집').replace(/기와지\s*(?:범태|방태|범대|방패|밤어|방어)(?=\s)/, () => (ask = 1, '기와집 방어')).replace(/(부성자|부상상자|부생자|부상짜|부상장)(?=\s|를|을)/g, '부상자').replace(/치료회(?=\s)/, '치료해');
  t = t.replace(/조종(?:석|자|산|서|수)(?=\s|을|를|이)/g, '조종사').replace(/(구출|구조)\s*(?:회|외|헤|애)(?=\s)/, '$1해').replace(/전진\s*(?:본부부|본부|기부|기치)(?=로|\s)/g, '전진기지').replace(/(전진기지로|본부로)\s*(?:후|후태|호퇴|호텔)(?=\s*$)/, '$1 후퇴').replace(/바위\s*(?:불|굴|꿀|볼|군)(?=\s|에)/, a => has('바위굴') ? '바위굴' : a);
  t = t.replace(/^ 빅터 (?:첫|척|적|저)\s*(?:배경|벽격|폭역|포역|포겨)(?=\s*$)/, () => (ask = 1, ' 빅터 보이는 적 공격'));
  return [clean(t.replace(/\s+/g, ' ').trim()), ask];
};
const out = (text, fz = 0) => ({ text, fz, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] });
const OWN = /오스카|줄루|로미오|조종사|데리|전진기지|대전차|미사일|아군|우군|기갑|장갑차|전차|호차|드론|정찰|찾|엄호|보호|따라|접근|전진|사격|복귀|후퇴|본부/, MINE = new RegExp(`${AT}|${AL}|호차`), w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.byId || sim.learn || M.isC) return w0(r, sim); const a = r.free.replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(); let t = a, k = 0;
  try {
    [t, k] = fix(r.free, sim); if (t !== a || MINE.test(t) || split(t) || RD.test(t) || NEAR.test(t) || /조종사/.test(t)) {
      const U = units(t), lead = U.length && UN.some(u => t.startsWith(u)) || !U.length && (RD.test(t) || ATR.test(t) || MINE.test(t) || /조종사|^부상자/.test(t) && lastOf(sim).length);
      const P = lead && !(G.say28?.known(t, sim) || []).some(w => !OWN.test(w)) && sim.read9(t); if (P && (good(P) || P.some(g => g.need?.why && MINE.test(t)))) return out(t, k);
    }
  } catch (e) { G.err40o = e; t = a; k = 0; }
  const R = w0(t === a ? r : { ...r, free: t, words: [] }, sim); if (k && R && !R.none && R.fz !== 1) R.fz = 1; return R;
};
// ---------- 대천교: 부대를 부르지 않은 "도하", "다리 건너", "진입"은 기갑 부대에 하는 말이다 ----------
if (M.isR) { const GO = /^\s*(?:좋아\s*|이제\s*|자\s*|즉시\s*|지금\s*)*(?:다리(?:를|로)?\s*(?:건너|건너가|통과|진입|도하)\S*|도하\S*|진입(?:해|하라|해라|시켜|하도록)?\S{0,2}|건너(?:라|가|가라|와)?)(?:\s*(?:시작|개시|해|하라|해라|명령))?\S{0,2}\s*[.!]*\s*$/, sd0 = S.send; S.send = function (text, via, H) { if (!this.over) { const x = String(text); if (GO.test(x) && (this.df?.ph === 'cross' || /도하/.test(x)) && !units(G.nick(G.canon(x))).length) text = '기갑 부대 진입'; /* 내 전차가 있으면 그냥 "전차"는 오스카다 */ else if (on(this, 'kt') && /^\s*(?:전차|탱크)(?:는|은)?\s/.test(x) && !/기갑|아군/.test(x)) text = x.replace(/전차|탱크/, '오스카'); } return sd0.call(this, text, via, H); }; }
G.ear40o = { fix, ally, missile, split, units, on, nmOf, allyU, FREE40 };
})(window);
