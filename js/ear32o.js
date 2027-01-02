// 12.0 말 알아듣기: 적 차량, "전면을 보여", 사대, C4, RPG, 초소 번호. 말 읽기 파일 가운데 가장 나중에, main.js 앞에서 불러온다
(function (G) {
const M = G.M, hyp = Math.hypot, N1 = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 한: 1, 두: 2, 세: 3, 네: 4 };
const ID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap', 줄루: 'sf', 오스카: 'kt' }, UN = Object.keys(ID), ALLN = UN.join('|');
const AR = '(?:장갑차|전차|탱크)', HIT = /공격|사격|파괴|격파|쏴|쏘|교전|제거|때려|부숴|부셔|부수|잡아|제압|처리|막아|판처|드론|섬멸|박살|C4|씨포|폭파|폭약|던져|투척|발사/, ALLY = /엄호|지원|보호|따라|탑승|승차|태워|하차|수리/;
const P4 = '(?:C\\s*4|씨\\s*포)', units = t => UN.filter(u => t.includes(u)).map(u => ID[u]), places = W => W.T?.places || [];
// ---------- 사대 ----------
const sand = W => places(W).filter(p => /사대$/.test(p.name)).concat((M.nests || []).filter(n => !n.gone && /사대$/.test(n.nm || n.name || '')).map(n => ({ name: n.nm || n.name, x: n.x, y: n.z }))), SB = '(?:사대|4\\s*대|시대|사데|싸대|사때|모래\\s*(?:주머니|벽|방벽|포대)|포대\\s*자루)';
const posts = W => places(W).filter(p => p.s32 || /^\d+번 사대$/.test(p.name)), roofed = () => { const P = M.posts32; return P ? (Array.isArray(P) ? P : [...P.values?.() || []]).filter(p => p.roof && p.no) : []; };
const sandbag = (t, W, last) => {
  // 초소와 사대는 번호를 함께 쓴다(js/cover32.js). 이름을 바꿔 불러도 그 번호의 자리로 간다
  if (/초소/.test(t) && posts(W).length) { t = t.replace(/(\d{1,2})\s*번\s*초소/g, (a, n) => posts(W).some(p => p.name === n + '번 사대') ? n + '번 사대' : a); const R = roofed(); if (R.length && /(?:^|\s)초소(?=에|로|를|을|까지|쪽|\s|$)/.test(t) && !/번\s*(?:초소|사대)/.test(t)) { const i = units(G.nick(t)).find(i => W.byId[i] && W.ok(W.byId[i]).length) || [].concat(last || W.last || [])[0], c = i && W.byId[i] && W.ok(W.byId[i]).length ? W.mid(W.byId[i]) : null; if (c) { const n = R.slice().sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0]; t = t.replace(/(^|\s)초소/, `$1${n.no}번 초소`); } } }
  const L = sand(W); if (!L.length || !new RegExp(SB).test(t) || /드론\s*4\s*대|4\s*대\s*(?:공격|보내|투입)|시대(?=[가-힣]{2})/.test(t) && !/모래/.test(t)) return t;
  t = t.replace(new RegExp('(\\d{1,2}|[일이삼사오육칠팔구한두세네])\\s*번(?:째)?\\s*' + SB, 'g'), (a, n) => { const k = +n || N1[n]; return L.some(p => p.name === k + '번 사대') ? k + '번 사대' : roofed().some(p => p.no === k) ? k + '번 초소' : a; }); if (/번\s*사대/.test(t)) return t;
  const re = new RegExp('(^|\\s)' + (/모래/.test(t) ? '모래\\s*(?:주머니|벽|방벽|포대)' : SB) + '(?=\\s|$|에|로|를|을|까지|쪽|뒤|안)(?!\\s*\\d)'); if (!re.test(t)) return t;
  const i = units(G.nick(t)).find(i => W.byId[i] && W.ok(W.byId[i]).length) || [].concat(last || W.last || [])[0], c = i && W.byId[i] && W.ok(W.byId[i]).length ? W.mid(W.byId[i]) : null, p = L.slice().sort((a, b) => c ? hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z) : 0)[0];
  return t.replace(re, `$1${p.name}`);
};
// ---------- 적 차량: 가장 가까운, 아직 움직이는 차량의 표적 번호로 바꾼다 ----------
const live = W => W.view.enemies.filter(e => e.ar && !e.ar.bk && !e.ar.dummy && e.ar.state === 'ok' && !e.gone);
const near = (W, t, tank, last) => { const i = units(t).find(i => W.byId[i] && W.ok(W.byId[i]).length) || [].concat(last || W.last || [])[0], c = i && W.byId[i] && W.ok(W.byId[i]).length ? W.mid(W.byId[i]) : null, A = live(W), B = A.filter(e => !!e.ar.tank === tank), L = B.length ? B : A; return L.sort((a, b) => c ? hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z) : b.lt - a.lt)[0]; };
const HEAD = new RegExp('^\\s*((?:' + ALLN + '|전\\s*부대)(?:(?:\\s*,\\s*|\\s+|와|과|랑|하고)(?:' + ALLN + '))*)(?=\\s)');
const foe = (t, W, last) => {
  const m = HEAD.exec(t); if (!m) return t; let r = t.slice(m[0].length); if (!new RegExp(AR).test(r)) return t;
  if (!HIT.test(r) && !FACE.test(r)) return t; const ally = new RegExp(AR + '\\s*(?:을|를|의)?\\s*(?:바로\\s*)?(?:뒤|옆|엄호|지원|보호|따라)').test(r) || ALLY.test(r); if (ally && !/적\s*(?:장갑차|전차|탱크)/.test(r)) return t;
  r = r.replace(new RegExp('(표적\\s*\\d+)\\s*(?:번)?\\s*(?:에\\s*있는\\s*|의\\s*)?(?:적\\s*)?' + AR + '(?:을|를|의)?(?=\\s|$|에|한테|로|쪽)'), '$1');
  if (/표적\s*\d/.test(r)) return m[0] + r; const q = new RegExp('(?:적(?:의|군)?\\s*)?(' + AR + ')(?:의|을|를)?(?=\\s|$|에|한테|로|쪽|이|랑|와|하)').exec(r); if (!q) return t; const e = near(W, m[0], q[1] !== '장갑차', last);
  return m[0] + (e ? r.replace(q[0], '표적 ' + e.n) : /적/.test(q[0]) ? r : r.replace(q[0], '적 ' + q[1]));
};
// ---------- 전면을 보여 ----------
const FC = '(?:전면부?|정면|차체|앞면|차\\s*머리|앞쪽|앞(?=을|으로|이\\s))', FACE = new RegExp(FC), NOT = /공격|사격|점령|돌격|쏴|쏘|엄호|정찰|전진|진격|교전|포격|제압|발사|막아|방어/, GO = /(?:이동|전진|후퇴|후진)(?:해서|하고|한\s*(?:다음|뒤|후)에?|\s*후에?|하여)|(?:^|\s)\S*(?:로|까지)\s*가서|도착(?:해서|하면|하고)/;
const TURN = /(?:보여|보이|향하|향해|돌려|돌리|돌아|틀어|틀게|회전|맞춰|맞추|방향|쪽|에게|한테|(?:으|표적\s*\d+)로|에)/, DIR = /(?:^|\s)(북동|북서|남동|남서|동북|서북|동남|서남|동|서|남|북)쪽?(?=\s|$|으로|을|를|에|로|방향)/;
const good = P => P?.length && P.every(g => !g.need && !g.why && g.ids?.length && (g.steps?.length || g.report));
const faceOf = (t, W, last) => {
  if (!FACE.test(t) && !/차체\s*(?:를|을)?\s*(?:돌|틀|회전)/.test(t)) return null; const U = units(t), I = (U.length ? U : [].concat(last || W.last || [])).filter(i => (i === 'ap' || i === 'kt') && W.byId[i] && !W.byId[i].wait9 && W.ok(W.byId[i]).length); if (!I.length || U.some(i => i !== 'ap' && i !== 'kt')) return null;
  const g = GO.exec(t) || /(?:공격|사격)(?:하고|하면서|하며)/.exec(t), atk = g && /공격|사격/.test(g[0]); let pre = null, b = t; if (g) { const k = t.indexOf(g[0]) + g[0].length; pre = t.slice(0, k); b = t.slice(k); if (!FACE.test(b)) return null; } if (NOT.test(b) || /(?:으로|로|까지)?\s*(?:이동|후퇴|후진|물러|따라)/.test(b)) return null; if (!TURN.test(b) && !/전면|차체|앞면/.test(b)) return null;
  let x = b.replace(new RegExp('(?:' + ALLN + ')(?:는|은|도|야|아|,)?', 'g'), ' ').replace(new RegExp(FC + '(?:을|를|이|은|으로|로)?', 'g'), ' ').replace(/(?:을|를|으로|로|에게|한테|에)?\s*(?:계속\s*)?(?:보이|보여|향하|향해|향한|돌려|돌리|돌아|틀어|틀게|회전|맞춰|맞추|둬|두고|놓|대고|유지)\S*/g, ' ').replace(/(?:쪽|방향)(?:으로|을|에|로)?(?=\s|$)/g, ' ').replace(/(?:^|\s)(?:그\s*자리에서|제자리에서|지금|빨리|바로|즉시|좀|너의|차량|해|줘|하라|해라)(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim().replace(/(\d)\s*(?:번|로|을|를|에|에게)$/, '$1');
  let p = null, d = DIR.exec(' ' + b), own = W.byId[I[0]], c = W.mid(own);
  if (/^(?:가장\s*)?(?:위험한\s*)?적(?:들|군)?(?:에게|한테|이|을|쪽)?$/.test(x)) x = '';
  const e = /표적\s*(\d+)/.exec(x), en = e && W.view.enemies.find(k => k.n === +e[1]); if (e && !en) return [{ ids: I, steps: [], spread: null, report: false, why: 'ans28', a: `표적 ${e[1]}번은 확인되지 않습니다. 방향이나 장소를 불러 주십시오.` }];
  if (en) p = { name: '표적 ' + en.n, x: en.x, y: en.y, n32o: en.n };
  else if (x) { const u = UN.find(k => ID[k] === I[0]), q = [x, x.replace(/(?:으로|에서|에게|에|로|을|를)$/, '')].map(k => { try { return p0(`${u} ${k}${ro(k)} 이동`, W, I); } catch { return null; } }).find(P => good(P) && P[0].steps[0]?.place && !P[0].steps[0].place.miss), z = q?.[0].steps[0].place; if (z && !z.rel) p = { name: z.name, x: z.x, y: z.y }; if (d && (!z || z.rel || /쪽/.test(z.name))) p = null; else if (!z) return null; }
  if (d && !p) { const nm = { 동북: '북동', 서북: '북서', 동남: '남동', 서남: '남서' }[d[1]] || d[1], v = G.DIRS.find(k => k[0] === nm), l = hyp(v[1], v[2]); p = { name: nm + '쪽', x: c.x + v[1] / l * 60, y: c.z + v[2] / l * 60, d32o: 1 }; }
  const st = { act: 'face', place: p }; if (pre) { const P = p0(pre.replace(/(?:해서|하고|하면서|하며|한\s*(?:다음|뒤|후)에?|\s*후에?|하여)\s*$/, ''), W, last); if (good(P)) { for (const g of P) if (g.ids.some(i => I.includes(i))) g.steps = atk ? [st, ...g.steps] : [...g.steps, st]; return P; } }
  return [{ ids: I, steps: [st], spread: null, report: false }];
};
// ---------- 글과 음성 모두: 명령 읽기 ----------
const RPG = /RPG|알\s*피\s*지|알피쥐|아르피지|적\s*(?:로켓\s*)?발사관/i, TAKE = /노획|주워|줍|챙겨|챙기|가져|들고|집어|회수|획득/;
const ro = p => { const c = p.charCodeAt(p.length - 1) - 44032, k = c >= 0 && c < 11172 ? c % 28 : 0; return k && k !== 8 ? '으로' : '로'; };
const norm = (t, W, last) => {
  t = t.replace(/알\s*피\s*(?:지|쥐)|아르피지|적\s*(?:의\s*)?(?:로켓\s*)?발사관/g, 'RPG').replace(/(표적)\s*([일이삼사오육칠팔구])(?=\s*(?:로|을|를|에|쪽|방향|향|번)(?:\s|$))/g, (_, a, n) => `${a} ${N1[n]}`).replace(/(번\s*사대)\s*(?:의\s*)?뒤(?:쪽)?(?=\s|에|로|$)/, '$1'); if (RPG.test(t) && TAKE.test(t) && !/공격|사격|발사|쏴/.test(t)) t = t.replace(/(?:노획|주워|줍|챙겨|챙기|가져|들고|집어|회수|획득)\S*(?:\s*(?:와|오|가|줘|라))?\S*/, '노획');
  t = t.replace(/(?:천천히|서서히|살살)\s*(?=후진|후퇴|뒤로|물러)/, '').replace(/후진(?:의|에|해|해서|하여|하면서|으로)?\s+(\S+(?:\s\S+)*?)\s*(?:까지|쪽으로|으로|로)\s*$/, (_, p) => `${p}${ro(p)} 후퇴`);
  // "알파 로미오 뒤로 이동": 로미오까지 물러나지 않고 알파만 따라붙는다
  t = t.replace(new RegExp('^((?:알파|브라보|찰리|델타|시에라|줄루)\\s+)(로미오|오스카|장갑차|전차|탱크)\\s*(?:의\\s*)?(?:바로\\s*)?뒤(?:에서|에|로|쪽에|쪽으로)?\\s*(?:딱\\s*|바짝\\s*)?(?:붙|숨|따라|이동|가|엄폐)\\S*$'), (a, u, v) => { const k = v === '로미오' || v === '장갑차' ? 'ap' : 'kt'; return W.byId[k] && !W.byId[k].wait9 && W.ok(W.byId[k]).length ? u + (k === 'ap' ? '로미오' : '오스카') + ' 따라가' : a; });
  // 맨 앞의 "장갑차", "전차"가 표적이나 장소 앞에 오면 우리 차량을 부른 것이다
  t = t.replace(/^(장갑차|전차|탱크)(?:는|은)?\s+(?=\S+\s+\S|정지|후퇴|후진|멈춰|전면|정면)/, (a, v) => { const k = v === '장갑차' ? 'ap' : 'kt'; return HIT.test(t.slice(a.length).split(' ')[0]) || /^(?:쪽|방향|뒤|옆|에|향)/.test(t.slice(a.length)) || !W.byId[k] || W.byId[k].wait9 || !W.ok(W.byId[k]).length ? a : (k === 'ap' ? '로미오 ' : '오스카 '); });
  return foe(sandbag(t, W, last), W, last);
};
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  if (!W?.byId || !W.T || !W.ok) return p0(text, W, last); if (W.learn || M.isC) { let x = text; try { x = sandbag(String(text), W, last); } catch { } return p0(x, W, last); } let t = String(text), rp = 0;
  try { const s = sandbag(t, W, last), n = G.nick(G.canon(s)), a = units(n).length && s !== t ? n : t; let u = norm(units(n).length ? sandbag(n, W, last) : a, W, last); const F = faceOf(u, W, last); if (F) return F; if (u !== n || s !== t) t = u;
    if (RPG.test(t) && !/노획/.test(t) && /공격|사격|발사|쏴|쏘|파괴|격파/.test(t)) { rp = 1; t = t.replace(/(?:노획한\s*)?(?:적\s*)?(?:RPG|(?:로켓\s*)?발사관)\s*(?:으로|로|를|을)?/i, '판처파우스트 '); } } catch (e) { G.err32o = e; t = String(text); }
  const P = p0(t, W, last); if (rp && P) for (const g of P) for (const q of g.steps || []) if (q.act === 'pzf') q.rp32o = 1; return P;
};
const s0 = G.sayStep; G.sayStep = (q, W) => q.act === 'face' ? (q.place ? q.place.name + (q.place.d32o ? '으로 전면' : ' 방향으로 전면') : '적 방향으로 전면') : q.rp32o ? s0(q, W).replace('판처파우스트', 'RPG') : s0(q, W);
// ---------- 음성에만 쓴다: 마이크가 잘못 적은 말 ----------
const fix = (raw, W) => {
  let t = ' ' + String(raw).replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' '; const P = places(W), nest = n => (M.nests || []).some(k => k.no === +n && !k.gone), tg = n => live(W).some(e => e.n === n);
  t = t.replace(/(^|\s)(?:엘타|앨타|헬타|엘따)(?=\s)/, '$1델타').replace(/(^|\s)(?:로미어|로미여|노미오|로비오|로메오)(?=\s|\d)/, '$1로미오 ').replace(/(^|\s)(?:저|적|점|전구)\s*부대(?=\s)/, '$1전 부대');
  t = t.replace(/표저오/g, '표적 5').replace(/표적\s*고(?=\s)/, () => tg(5) || !tg(9) ? '표적 5' : '표적 9').replace(/(표적)\s*(\d{1,2})\s*일(?=\s*(?:향|으로|로|방향|쪽))/, '$1 $2').replace(/(표적\s*\d{1,2})을?\s*향(?:해서?|하여|하게)/, '$1 방향으로');
  t = t.replace(/공격\s*(?:들은론|들론|드른|들른|드롱)/g, '공격 드론').replace(new RegExp('(' + AR + '|표적\\s*\\d+)(에|에게|한테)?\\s+(?:드|들|들어|드러|드럼|드롱|들은)\\s+(?=공격|보내|날려)'), '$1$2 드론 ');
  const c4 = '(?:씹|씨|시|십|쉬|습|싶|씻|C|c)\\s*(?:뽀|복|뽁|보|포|볶|뿌|폭|뽁)'; t = t.replace(new RegExp('(' + AR + '|표적\\s*\\d+|벙커|초소|참호)(에다|에|을|를|한테)?\\s*' + c4 + '\\s*(?=공|던|투|폭|설|로|를|을|\\s)'), '$1$2 C4 ').replace(new RegExp('(\\s)' + c4 + '(?:를|을|로)?\\s+(?=던져|던지|투척|설치|폭파|공격)'), '$1C4 ');
  t = t.replace(/(\d{1,2})\s*번\s*(?:처소|저소|주소소?|초서|조소|초속|처서|채|체|초수|소초)(?=\s|로|에|까지|를|쪽|앞|뒤)/g, (a, n) => nest(n) ? n + '번 초소' : a);
  t = t.replace(/번\s*자모\s*아래/, '번 참호').replace(/(가게|회관|여관|공장|창고|상회|주택|식당)(?:언팩|언폐|엄팩|엄페)(?=\s)/, '$1 엄폐').replace(/판\s*(?:차|츠|쳐)(?=\s|로)/g, '판처').replace(/호텔(?=해|하|\s*$)/, '후퇴');
  if (P.some(p => p.name === '고갯길')) t = t.replace(/고객길|고개길|고갯낄/g, '고갯길').replace(/고갯길\s*방적/, '고갯길 방향 적');
  if (/로미오|오스카|전차|장갑차/.test(t)) t = t.replace(/(?:점면|점명|전명|정명|전변|전멸|점령|전년|천면)(을|를|으로|이)?\s*(?=보여|보이|향해|돌려|돌리|표적\s*\d+\s*(?:방향|향))/, '전면$1 ').replace(/(방향으로|쪽으로|향해)\s*(?:점면|점명|전명|정명|전변)(?=\s*$)/, '$1 전면');
  return sandbag(t.replace(/\s+/g, ' ').trim(), W);
};
const out = text => ({ text, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] });
const w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.byId || sim.learn || M.isC) return w0(r, sim); const k12 = /(?:적\s*)?(?:폭풍\s*(?:호|우|오|후)|(?:천|전)마\s*(?:-?\s*20|이십|이공|이시|호)?)(?![가-힣]*(?:마을|고지))/g, f12 = r.free.replace(k12, '적 전차').replace(/(^|\s)일본\s*(?=(?:초소|사대|참호|벙커|건물)(?:\s|$|[에로을를으까]))/g, '$11번 '); if (f12 !== r.free) r = { ...r, free: f12, words: [] }; let t = r.free; const a = r.free.replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  try { t = fix(r.free, sim); const n = norm(t, sim); if (UN.some(u => n.startsWith(u)) || FACE.test(n) && !units(n).length && [].concat(sim.last || []).some(i => i === 'ap' || i === 'kt') || /^전 부대/.test(n)) { const face = FACE.test(n) && sim.read9(n); if (face && face.some(g => g.steps?.some(q => q.act === 'face'))) return out(n); if ((t !== a || n !== t) && good(sim.read9(n)) && !(G.say28?.known(n, sim) || []).length) return out(n); } } catch (e) { G.err32o = e; t = a; }
  return w0(t === a ? r : { ...r, free: t, words: [] }, sim);
};
G.ear32o = { fix, norm, faceOf, foe, live };
})(window);
