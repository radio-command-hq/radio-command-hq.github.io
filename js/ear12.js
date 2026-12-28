// 실제 작전 기록에서 모은 잘못 들린 말과 잘못 푼 문장을 바로잡는다. 다른 명령 읽기가 모두 준비된 뒤에 불러온다
// 1) G.fix12: 들린 글에서 앞뒤로 보아 하나로 정해지는 말만 고친다  2) G.parseOrder: 문장의 뜻을 바로잡는다
(function (G) {
const nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(), esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), hyp = Math.hypot;
const UA = { 빅터: '뒤어|디어|빅어|빅타|빅토|엑터|액터|백파|백터|벡터|역격포|벗격|피퍼|픽터|믹터', 시에라: '시애라|시해라|시애락|시에락|휘해라|휘에라|기에하라|시계라|시헤라|씨에라|시애', 찰리: '살리|찰니|차리|잘리', 알파: '아아모|알바|알파이|아르파', 브라보: '문어보|불러보|불라보|브라고|브라버|부라보|블라보' };
const REAL = ['알파', '브라보', '찰리', '델타', '시에라', '빅터', '마이크', '골프', '로미오'], NUM = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 }, VERB = /공격|사격|포격|쏴|쏘|때려|이동|정찰|점령|방어|엄호|후퇴|대기|정지|탐지|투척|치료|산개|따라|숨어|엄폐|가(?:라|서|자)?\s*$|해\s*$/;
const TK = '점회|점념|점면|점력|점녕|점영|점려|점형|점령에|정령|셨요|졌요|점', EA = '까지|으로|로|에서|에|을|를|은|는|의';
// 지금 전장의 장소와 건물 이름. 긴 이름부터 본다
let k0 = null, N0 = []; const places = W => { const P = W?.T?.places; if (!P) return []; if (k0 === P) return N0; k0 = P; return N0 = [...new Set([...P.flatMap(p => [p.name, ...(p.alias || [])]), W.T.objective?.name, ...(G.M?.buildings || []).flatMap(b => [b.nm, b.pl])].filter(n => n && nm(n).length > 1))].sort((a, b) => b.length - a.length); };
const loose = n => [...nm(n)].map(esc).join('\\s*');
G.fix12 = (raw, W) => {
  let t = ' ' + String(raw || '').replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' ';
  t = t.replace(/^\s+(?:그|어|음|자|야)\s+(?=\S+\s+\S)/, ' ');
  // 부대 이름은 문장 맨 앞에서만 고친다. 뒤에 할 일이 이어질 때만
  if (VERB.test(t.trim()) || new RegExp('(?:' + TK + '|복역|포역|엄퇴|의언폐|수모|얄상)').test(t)) for (const [u, a] of Object.entries(UA)) { const m = new RegExp('^ (' + a + ')(?=[가-힣\\s])').exec(t); if (m && t.length > m[0].length + 3) { t = ' ' + u + ' ' + t.slice(m[0].length).trimStart(); break; } }
  t = t.replace(/^ 알파\s*보(하고|랑|와)?\s+/, ' 알파, 브라보 ');
  // 부대 이름과 붙어 버린 다음 말을 뗀다
  t = t.replace(new RegExp('^ (' + REAL.join('|') + ')(?!(?:하고|이랑|랑|와|과|은|는|이|가|도|에게|한테|야|아)\\s)(?=[가-힣0-9]{2})'), ' $1 ');
  // 무기와 자세
  t = t.replace(/수루탄|수르탄|수류단|수료탄/g, '수류탄').replace(/\s(?:복역|포역|보격|복격)(?=해|하|\s)/g, ' 포격').replace(/엄퇴|의언폐|언폐|엄페|엄패/g, '엄폐').replace(/얄상|열쌍|얄쌍/g, '열상').replace(/공격\s*(?:격해|껴해)/g, '공격해').replace(/공격\s*들은(?=\s*(?:사용|써|보내|모두))/g, '공격 드론');
  // 참호: 번호나 "가까운" 뒤에서만
  t = t.replace(/(\d|[일이삼사오육칠팔구])\s*(?:번|반|발)\s*(?:가까운\s*)?(?:참모|차모|차로|참으로|참오|참고|참호)/g, (_, n) => (NUM[n] || n) + '번 참호').replace(/(가까운|저|적)\s*(?:참모|차모|참오)/g, '$1 참호');
  t = t.replace(/(참호)\s*(?:의|에|에서|로)?\s*(?:수모|수머)(?=\s)/g, '$1에 숨어').replace(/(참호|\S)에\s*(?:들어온|드러온|들온)\s*(공격|정찰)/g, '$1에 드론 $2');
  // 표적 번호
  t = t.replace(/표적\s*([일이삼사오육칠팔구])(?:번)?(?:의|에게|에|을|를|분)?\s+(?=\S)/g, (_, n) => `표적 ${NUM[n]} `).replace(/표적\s*(\d)\s*(?:번|분|의|에게|에|을|를)+\s+/g, '표적 $1 ');
  // "보이는 척"은 "보이는 적"
  t = t.replace(/(보이는|찾은|있는|발견한|숨은)\s*척(?=들|을|를|에|한테|\s)/g, '$1 적');
  t = t.replace(/(이동해서|이동하고|가서|올라가서|이동)\s*경찰(?=해|하|\s)/g, '$1 정찰');
  t = t.replace(/(?:기준\s*)?(?:우리\s*)?(?:아래로|옆으로|넓게)?\s*(?:펼쳐|펼처|벌려|퍼져|흩어져)\s*(?:줘|죠|라|서)?(?=\s*$)/, ' 산개 ');
  t = t.replace(/(다른|나머지)\s*(?:군대|분대|부대|군데|본대)\s*(?:들)?\s*(?:은|는|이|도)?(?=\s)/g, '나머지 부대');
  // 장소 바로 뒤의 뭉개진 "점령"
  for (const n of places(W)) { const r = new RegExp('(\\s)(' + loose(n) + ')\\s*(?:' + EA + ')?\\s*(?:' + TK + ')(?:을|를)?\\s*(?:해요|해라|해줘|하라|해)?(?=\\s*$)'); if (r.test(t)) { t = t.replace(r, (_, a) => `${a}${n} 점령 `); break; } }
  t = t.replace(/참호\s*(?:점회|점념|점면|점력|점녕|점영|점려|점)\s*(?:해요|해라|해)?(?=\s*$)/, '참호 점령 ');
  if (/생\s*말/.test(t) && places(W).includes('샛말')) t = t.replace(/생\s*말/, '샛말');
  return t.trim();
};
// ---------- 병사 이름: "서유철"은 서규철 ----------
const AID = /치료|응급|살려|구해|구하|챙겨|돌봐/;
G.manOf = (t, W) => { if (!AID.test(t) || !W?.men) return null; const L = W.men.filter(m => !m.side && m.name?.length > 2 && m.state !== 'dead'), h = L.find(m => t.includes(m.name)); if (h) return h; const Q = []; for (const w of String(t).split(/\s+/)) { const k = nm(w).slice(0, 3); if (k.length < 3 || /치료|부상|분대|수색|박격|응급|다친|환자/.test(w)) continue; for (const m of L) { const d = G.soundLike(k, m.name); if (d < .3) Q.push([d - (m.state === 'down' ? .12 : 0), m, w]); } } Q.sort((a, b) => a[0] - b[0]); return Q.length && (Q.length < 2 || Q[1][0] - Q[0][0] > .04) ? Object.assign(Q[0][1], { hw9: Q[0][2] }) : null; };
// ---------- 문장의 뜻 ----------
const UR = '(?:[1-4]\\s*분대|수색조|박격포반?|중화기조|척탄조|기갑조)', base = G.parseOrder, UID = { '1분대': 'p1', '2분대': 'p2', '3분대': 'p3', '4분대': 'p4', 수색조: 'rc', 박격포반: 'mt', 박격포: 'mt' };
const SEEN = new RegExp('(' + UR + ')\\s*(?:이|가|에서)?\\s*(?:찾은|찾아낸|발견한|본|보고한|탐지한|표시한|찍은|찍어\\s*준)\\s*(?:적|표적|놈|애)(?:들)?');
// 그 부대가 찾은 적: 가장 최근에 본 표적 가운데 그 부대에서 가까운 것
const found = (W, id) => { const s = W.byId[id]; if (!s) return null; const c = W.mid(s); return W.view.enemies.filter(e => !e.gone).map(e => [e, hyp(e.x - c.x, e.y - c.z) + Math.min(120, W.t - e.lt)]).sort((a, b) => a[1] - b[1])[0]?.[0]; };
const NOT = /(\S+?)(?:을|를|은|는)?\s*(?:너머로?\s*|위로\s*)?(?:넘어\s*가지|넘지|건너\s*가지|건너지|지나\s*가지|올라\s*가지)\s*(?:는\s*)?말고\s*(.*)$/;
G.parseOrder = (text, W, last) => {
  let t = G.canon(text), m; const man = G.manOf(t, W); if (man?.hw9) { t = t.replace(man.hw9, man.name); delete man.hw9; }
  if ((m = SEEN.exec(t))) { const id = UID[m[1].replace(/\s/g, '')], e = found(W, id); t = t.replace(m[0], e ? `표적 ${e.n}` : '보이는 적'); }
  t = t.replace(/수류탄\s*(?:을|를)?\s*(?:모두\s*|다\s*)?(?:사용|써|쓰)\S*/g, '수류탄 투척').replace(/수류탄\s*(?:으로|로)\s*(?:정리|처리|제압|소탕|해결|공격|잡아|없애|밀어)\S*/g, '수류탄 투척');
  // "앞산 위에 올라가서 정찰": 그곳에 올라 정찰하라는 말이다
  t = t.replace(/(\S*(?:산|고지|언덕|능선))\s*(?:위에|위로|위|꼭대기에|꼭대기로|정상에|정상으로|정상)\s*(?:올라\s*가서|올라서|가서|에서)?\s*(정찰|감시|살펴)/g, '$1 $2');
  // "앞산 넘어가지 말고 뒤쪽에서 대기": 그곳의 아군 쪽에 머문다
  if ((m = NOT.exec(t))) { const p = G.placesOf(m[1], W).filter(p => !p.rel).pop(); if (p) { const u = t.slice(0, m.index).trim() + ' ' + (/[1-4]\s*분대|수색조|박격포|나머지|다른|전\s*부대/.test(m[1]) ? m[1] : ''), L = base(`${u.trim()} ${p.name} 방어`.trim(), W, last); if (L?.length && L.every(g => g.steps?.length)) { const h = W.base0 || G.M.OP?.hq || [0, 0], c0 = { x: h[0], z: h[1] }; for (const g of L) for (const q of g.steps) if (q.place) { const s = W.byId[g.ids[0]], c = s && W.ok(s).length ? W.mid(s) : c0, far = hyp(c.x - p.x, c.z - p.y) < (p.r || 10) + 4 ? c0 : c, d = hyp(far.x - p.x, far.z - p.y) || 1, r = Math.min(d * .8, (p.r || 12) + 14), w = G.M.nearWalk(p.x + (far.x - p.x) / d * r, p.y + (far.z - p.y) / d * r); q.act = 'defend'; q.place = { name: p.name + ' 이쪽', x: w[0], y: w[1], r: 10, t: 'spot' }; delete q.stay; delete q.over; } return L; } } }
  const L = base(t, W, last); if (man && L) for (const g of L) { for (const q of g.steps || []) if (q.act === 'aid') { q.man = man; if (g.ids.length > 1 || !g.ids.length || !new RegExp(UR).test(G.canon(text))) g.ids = [W.ok(man.s).length ? man.s.id : g.ids[0]]; if (g.ids[0] !== man.s.id) q.unit = man.s.id; q.help = 0; } g.need = g.steps?.some(q => q.act === 'aid') ? null : g.need; }
  return L;
};
// ---------- 음성 ----------
const done = P => !!P?.length && P.every(g => g.ids?.length && !g.need && !g.why && (g.steps?.length || g.report)), words = G.words;
const has = (t, W) => { const c = G.canon(t); return G.placesOf(c, W).some(p => !p.rel) || /표적\s*\d|\d+번\s*참호|보이는|적/.test(c); };
G.words = (r, sim) => {
  if (!sim?.read9 || !r.free) return words(r, sim); const raw = r.free.trim(), out = (n, x) => ({ text: n, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }], ...x });
  try {
    // 1) 배운 말이 가장 먼저다
    const L = G.Code?.hit(raw, sim); if (L && done(sim.read9(L))) return out(G.nick(L), { ln9: 1 });
    // 2) 기록에서 모은 말 고치기. 바뀐 글이 온전한 명령이면 그대로 실행한다
    const y = G.fix12(raw, sim), ch = nm(y) !== nm(raw), man = G.manOf(y, sim); if (man) { delete man.hw9; const u = REAL.find(n => y.startsWith(n)) || ''; return out(`${u ? u + ' ' : ''}${man.name} 치료`); }
    if (ch || /넘어\s*가지|넘지|찾은\s*적|발견한\s*적|수류탄|위에\s*올라/.test(y)) {
      const z = G.tidy9?.(y) || y; for (const c of [y, z, G.hear(z, sim).text]) if (done(sim.read9(c)) && (!/점령/.test(y) || has(c, sim)) && !lostP(y, c, sim)) return out(G.nick(G.canon(c)));
      const q = words({ ...r, free: y, words: [], lp: 0, freeLp: 0 }, sim); if (!q.none && q.text && q.fz !== 1 && !lostP(y, q.text, sim)) return q;
      // 3) 장소만 못 알아들었으면 움직이지 않고 장소만 묻는다
      if (lostP(y, q.text || y, sim)) return ask(y, sim, out) || q; return q.none ? words(r, sim) : q;
    }
    const q = words(r, sim); if (lostP(y, q.text || '', sim)) return ask(y, sim, out) || q; return q;
  } catch (e) { return words(r, sim); }
};
// 들어가거나 옮기라고 했는데 장소로 보이는 낱말이 이 전장에 없는 이름일 때
const lostP = (y, c, W) => { const m = new RegExp('^(?:' + REAL.join('|') + ')\\s+([가-힣]{2,6})\\s*(?:안\\s*(?:으로|에)?|으로|로|에)?\\s*(?:들어가|진입|점령|이동|가(?:라|자)?$)').exec(y); if (!m) return false; const w = m[1].replace(/(?:으로|로|에|안)$/, ''); if (/앞|뒤|옆|왼|오른|북|남|동쪽|서쪽|적|건물|참호|본부|빨리|신속|전진|계속|조용|다시|거기|저기|여기|그곳|엄호|드론|정찰|모두|후퇴|분대|함께|같이|조금|표적/.test(w) || REAL.some(u => w.includes(u))) return false; return !G.placesOf(G.canon(c), W).some(p => !p.rel) && !places(W).some(n => G.soundLike(w, nm(n)) < .3); };
const ask = (y, W, out) => { const u = REAL.find(n => y.startsWith(n)); return u ? out(`${u} 이동`) : null; };
})(window);