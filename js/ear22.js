// 11.22 명령 읽기: 실제 전투 기록에서 잘못 알아들은 말을 바로잡는다 (combo21.js 다음, main.js 앞에서 불러온다)
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, '');
const U1 = '(?:알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오)', HD = new RegExp('^\\s*(?:' + U1 + '|전\\s*(?:부대|분대))'), ID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap' };
const NB = { 두: 2, 세: 3, 네: 4, 다섯: 5, 여섯: 6, 일곱: 7, 여덟: 8, 아홉: 9, 열: 10 }, NUM = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9, 십: 10 };
// ---------- 지도에 있는 이름 ----------
let P0 = null, N0 = []; const names = W => { const P = W?.T?.places || M.places || []; if (P !== P0) { P0 = P; N0 = [...new Set([...P.flatMap(p => [p.name, ...(p.alias || [])]), ...M.buildings.flatMap(b => [b.nm, b.pl])].filter(n => n && nm(n).length > 1))].sort((a, b) => nm(b).length - nm(a).length); } return N0; };
const loose = n => [...nm(n)].join('\\s*');
// 네 글자 이상 이름에서 한 글자만 다르고 소리가 비슷하면 그 이름으로 본다. "파란지봉집" → "파란 지붕 집"
const near = (t, W) => {
  const h = HD.exec(t)?.[0] || '', body = t.slice(h.length), L = names(W); if (L.some(n => nm(n).length > 3 && new RegExp(loose(n)).test(body))) return t;
  const at = []; let c = ''; for (let i = 0; i < body.length; i++) if (/[가-힣a-z0-9]/i.test(body[i])) { c += body[i]; at.push(i); }
  let b = null, bs = .2; for (const n of L) { const k = nm(n), l = k.length; if (l < 4 || /\d/.test(k)) continue; for (let i = 0; i + l <= c.length; i++) { if (i && at[i] - at[i - 1] < 2) continue; const w = c.slice(i, i + l); let x = 0; for (let j = 0; j < l; j++) x += w[j] !== k[j]; if (x !== 1) continue; const d = G.soundLike(w, k); if (d < bs) { bs = d; b = [at[i], at[i + l - 1] + 1, n]; } } }
  return b ? h + body.slice(0, b[0]) + b[2] + ' ' + body.slice(b[1]) : t;
};
// ---------- 글 다듬기: 마이크로 들은 글에만 쓴다 ----------
G.fix22 = (raw, W) => {
  let t = String(raw || '').replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  t = t.replace(new RegExp('^((?:' + U1 + '[\\s,]+)*)(?:별타|엘타|헬타|텔타|벨타|댈타|델다|델터|겔타|펠타|멜타|젤타|데타)(?=[\\s,]|$)'), '$1델타').replace(/^천\s*(?:부대|분대)/, '전 부대');
  t = t.replace(/(^|\s)(?:멍커|왕커|엉커|멍카|벙카|방커|몽커|봉커|벙커)(?:의|에)?(?=\s|$)/g, (m, a) => a + '벙커' + (/[의에]$/.test(m) ? '에' : ''));
  t = t.replace(/드\s?[롯롭론](?=\s*(?:날려|날리|보내|공격|띄워|정찰))/g, '드론 ').replace(/특수\s*모기/g, '특수무기');
  t = t.replace(/(^|\s)(?:판촉|판척|판첩|판쳐|판철|반처|판쳤)(?=\s|$|로|를|을|쏴|써|발|사격|파우스트)/g, '$1판처');
  t = t.replace(/기아\s?집|기왓\s?집|기와\s?짚/g, '기와집').replace(/(^|\s)(?:우에로|우외로|우애로|우회도|우해로)(?=\s|$|로|에|를)/g, '$1우회로').replace(/우회로\s*(?:로\s*)?통해(?:에|서)?/g, '우회로로');
  t = t.replace(/(\d)\s*번\s*(?:참모|차모|참으|참오|차호|참우)\S?(?=(?:로|에|를|가|는)?(?:\s|$))/g, '$1번 참호').replace(/표적\s*([일이삼사오육칠팔구십])\s*쪽/g, (_, n) => `표적 ${NUM[n]} 쪽`);
  t = t.replace(/(부상자?|부상병|환자|치료|구조)(\S*\s*)(구|치료|조치)\s*회$/, '$1$2$3해').replace(/(치료)\s*회$/, '$1해').replace(/((?:부상|환자|다친|쓰러진)[^,.]*?)처치/g, '$1치료');
  if (/^빅터/.test(t)) t = t.replace(/(?:포역|포경|포겸|복용|복역|폭역|포옹)(?:해|하라)?$/, '포격').replace(/표적\s*식(?=\s|$)/, '표적 10'); t = t.replace(/(다가오는|보이는)\s*척(?=\s)/, '$1 적').replace(/적의\s*(?=포격|사격|저격)/, '적 ');
  t = t.replace(new RegExp('^(' + U1 + '\\s+\\S+?)\\s*(?:을|를)?\\s*(?:쫓아|쫒아|좇아|뒤쫓아|쫓아서|쫒아서)\\s*(?:가|갈)\\S*$'), (m, a) => new RegExp(U1 + '$').test(a) ? a + ' 따라가' : m);
  t = near(t, W);
  // 이름 뒤에서 끊긴 "점령": "감나무 집 잡", "파출소점", "양복점점"
  for (const n of names(W)) { const r = new RegExp('^(' + U1 + '.*?|전\\s*부대\\s*)(' + loose(n) + ')\\s*(?:을|를)?\\s*(?:점\\s*[0-9]\\s*해|점\\s*(?:점|력|려|녕|영|면|념|령)?\\s*(?:애|해|에)?|잡)$'); if (r.test(t)) { t = t.replace(r, (_, a) => `${a.trimEnd()} ${n} 점령`); break; } }
  return t.replace(/\s+/g, ' ').trim();
};
// ---------- 뜻 바로잡기: 글과 음성 모두 ----------
// "부상자 구하지 말고 기와집에 숨어 있어": 앞의 일은 하지 않고 뒤의 일만 한다
const NOAID = /(?:다른\s*(?:분대|부대)\s*)?(?:부상자?|부상병|환자|아군|우사|우상)?\s*(?:들)?\s*(?:을|를)?\s*(?:구하러\s*)?(?:구하|구조하|치료하|돕|도우러\s*가|구하러\s*가|나가|나오|움직이)지\s*(?:말고|말아|마라|마)\s*/;
// "거긴 5번 참호가 아니야 뒷산이야": 잘못 갔다고 알리는 말은 갈 곳이 아니다
const WRONG = /(?:거긴|거기는|거기|여긴)\s.*?아니(?:야|잖아|다|고)\s*(?:\S+(?:이야|이잖아|잖아|다)\s+)?/;
const TIMES = /(?:지금\s*)?(?:이동한|간|움직인|방금)\s*(?:거|것|거리)?\s*(?:보다|의)?\s*(두|세|네|다섯|여섯|일곱|여덟|아홉|열|\d+)\s*배/;
const units = t => [...t.matchAll(new RegExp(U1, 'g'))].map(m => ID[m[0]]);
const spot = (t, W) => { const m = /표적\s*(\d+)/.exec(t), e = m && W.view.enemies.find(e => e.n === +m[1]); if (e) return { name: '표적 ' + e.n, x: e.x, y: e.y }; const P = G.placesOf(G.canon(t), W).filter(p => !p.rel && !p.miss); return P[P.length - 1] || null; };
const AID = /(?:부상|환자|다친|쓰러진)[^,.]*(?:치료|조치|구해|구하|구조|구호|챙|살려|돌봐)|치료/;
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  if (!W?.byId || /\?[1-6]/.test(text)) return p0(text, W, last); let t = String(text).trim();
  if (HD.test(t) && WRONG.test(t)) { const k = t.replace(WRONG, ' ').replace(/\s+/g, ' ').trim(); if (/이동|가|공격|정찰/.test(k.replace(HD, ''))) t = k; }
  t = t.replace(/(^|\s)1\s*미터/g, '$110미터');
  t = t.replace(/((?:부상|환자|다친|쓰러진)[^,.]*?)처치/g, '$1치료');
  // "기와집"과 "큰 기와집"이 다 있으면 그 부대가 들어가 있거나 더 가까이 있는 집으로 본다
  if (/(^|\s)기와집/.test(t) && !/큰\s*기와집/.test(t)) { const s = W.byId[units(t)[0]], B = k => M.buildings.find(b => (b.nm || b.pl) === k), a = B('기와집'), b = B('큰 기와집'); if (s && b && W.mid) { const c = W.mid(s), d = q => q ? hyp(q.x - c.x, q.z - c.z) : 1e9; if (!a || d(b) < 45 && d(b) < d(a)) t = t.replace(/(^|\s)기와집/, '$1큰 기와집'); } }
  // 앞의 이동보다 몇 배 더
  const x = TIMES.exec(t); if (x) { const u = units(t)[0] || last?.[0], r = W.byId[u]?.mv22, n = NB[x[1]] || +x[1]; if (r && n) { const q = [r.rel[0] * n, r.rel[1] * n], d = Math.round(hyp(...q)); return [{ ids: [u], steps: [{ act: 'move', place: { ...r.pl, name: String(r.pl.name).replace(/\d+\s*m?$/, '').trim() + ` ${d}m`, rel: q } }], spread: null, report: false }]; } }
  let no = 0; if (NOAID.test(t)) { const k = t.replace(NOAID, ' ').replace(/\s+/g, ' ').trim(); no = 1; t = k.replace(HD, '').trim() ? k : k + ' 대기'; }
  const c = G.fix17(t, W), u = units(c), I = u.filter(i => /^p\d$/.test(i));
  // "큰 기와집 보이는 적 사격": 들어가지 않고 그 자리의 적을 쏜다
  if (I.length && I.length === u.length && !/드론|판처|C4|수류탄|유탄|연막|점령|진입|돌격/.test(c) && /적(?:을|를|들)?\s*(?:사격|쏴|쏘|포격|제압)\S*$/.test(c)) { const p = spot(c, W); if (p && !/^표적/.test(p.name)) return [{ ids: I, steps: [{ act: 'suppress', place: p }], spread: null, report: false }]; }
  const L = p0(t, W, last); if (!L) return L;
  if (no) for (const g of L) for (const q of g.steps || []) { q.na22 = 1; if (q.act === 'clear' && !q.stay) q.stay = 1; }
  // 부상자가 있는 자리를 말했으면 그 자리로 간다
  if (AID.test(t)) for (const g of L) for (const q of g.steps || []) if (q.act === 'aid' && !q.man) { const p = spot(t, W); if (p) q.at22 = { x: p.x, z: p.y, name: p.name }; }
  return L;
};
const rn0 = S.run; S.run = function (P, text) {
  for (const g of P || []) if (!g.need && !g.why) for (const i of g.ids || []) { const s = this.byId[i]; if (!s || !g.steps?.length) continue; s.na22 = g.steps.some(q => q.na22) ? this.t : 0; const q = g.steps[g.steps.length - 1]; s.mv22 = q.act === 'move' && q.place?.rel ? { rel: q.place.rel.slice(), pl: q.place } : q.act === 'move' ? null : s.mv22; }
  return rn0.call(this, P, text);
};
const sy0 = G.sayStep; G.sayStep = (q, W) => q.act === 'aid' && q.at22 ? `${q.at22.name} 쪽 부상자 구하기` : sy0(q, W);
// ---------- 음성 ----------
const ok = P => !!P?.length && P.every(g => g.ids?.length && !g.need && !g.why && g.steps?.length), out = t => ({ text: t, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] });
const COM = /(?:너|네|니)(?:가|희가|희)?\s*안\s*(?:구해|치료해|도와)/;
const w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.read9) return w0(r, sim); try {
    let t = G.fix22(r.free, sim); const h = HD.test(t);
    if (h && COM.test(t)) return out(HD.exec(t)[0].trim() + ' 부상자 구해'); // "너가 안 구해서 부상자가 죽잖아"
    if (h && /왜\s/.test(t)) { const P = sim.read9(t); if (P?.length && P.every(g => g.why)) return out(t); }
    // 부대를 부르지 않은 벙커 공격: 바로 앞에 벙커를 친 부대가 이어서 친다
    if (!h && /^벙커/.test(t) && /날려|날리|쏴|공격|때려|부숴/.test(t)) { const g = sim.lastP?.length === 1 && sim.lastP[0], q = g && g.steps?.[0], e = q?.place && sim.view.enemies.find(e => !e.gone && e.ar?.bk && hyp(e.x - q.place.x, e.y - q.place.y) < 20), n = e && sim.byId[g.ids[0]]?.name; if (n) { const y = `${n} 벙커에 ${/드론/.test(t) || !/드론|판처|수류탄|C4|연막|고폭/.test(t) && q.act === 'dstrike' ? '드론 공격' : /연막/.test(t) || q.act === 'smoke' ? '연막' : q.act === 'nade' ? '수류탄 투척' : g.ids[0] === 'mt' ? '포격' : '공격'}`; if (ok(sim.read9(y))) return out(y); } }
    if (h && (NOAID.test(t) || WRONG.test(t) || TIMES.test(t) || t !== r.free.replace(/\s+/g, ' ').trim()) && ok(sim.read9(t)) && sim.read9(t).every(g => g.steps.every(q => q.place || q.unit || !['clear', 'attack', 'move'].includes(q.act)))) return out(t);
    return w0(t === r.free ? r : { ...r, free: t }, sim);
  } catch (e) { return w0(r, sim); }
};
})(window);
