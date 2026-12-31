// 비슷한 소리로 찾기와, 플레이하면서 배우기
// G.near(들은 글, 전장) → { text, fz, ok, K, d }: 목록에 없는 말도 소리가 가장 가까운 게임 낱말로 읽는다
// G.Learn: 확인된 발음을 이 컴퓨터에만 글자로 남긴다. 목소리는 남기지 않는다
(function (G) {
// ---------- 소리의 거리 ----------
const { C0, V0, E0 } = G.SND, code = new Map(), J = []; // 자모 하나를 번호로
const id = (k, v) => { const s = k + ':' + v; let n = code.get(s); if (n === undefined) { code.set(s, n = J.length); J.push([k, v]); } return n; };
const jm = c => { const k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? [id(3, c)] : [id(0, k / 588 | 0), id(1, (k % 588) / 28 | 0), ...(k % 28 ? [id(2, k % 28)] : [])]; };
// 받침이 다음 글자로 넘어가는 소리: 정찰해 = 정차래, 공격해 = 공겨캐
const LK = { 1: 0, 4: 2, 7: 3, 8: 5, 16: 6, 17: 7, 19: 9, 20: 10, 22: 12, 23: 14, 24: 15, 25: 16, 26: 17 }, LH = { 1: 15, 7: 16, 17: 17, 22: 14 };
const CS = new Map(), cs = (a, b) => { if (a === b) return 0; const k = a * 4096 + b; let v = CS.get(k); if (v === undefined) { const p = J[a], q = J[b], f = p[0] === 2 ? p : q[0] === 2 ? q : null, g = f === p ? q : p; v = f && g[0] === 0 && p[0] !== q[0] ? LK[f[1]] === g[1] ? .2 : LH[f[1]] === g[1] ? .3 : 1.4 : p[0] !== q[0] ? 1.4 : [C0, V0, E0][p[0]]?.[p[1] + ',' + q[1]] ?? 1; CS.set(k, v); } return v; }, gp = a => J[a][0] === 2 ? .55 : J[a][0] === 0 && (J[a][1] === 11 || J[a][1] === 18) ? .5 : 1;
const nm = s => s.replace(/[^가-힣a-z0-9]/gi, '').toLowerCase();
// ---------- 낱말 나무 ----------
const node = () => ({ k: new Map(), w: null }), put = (r, s, w) => { let n = r, L = 0; for (const c of nm(s)) for (const j of jm(c)) { let m = n.k.get(j); if (!m) n.k.set(j, m = node()); n = m; L++; } if (L) (n.w ||= []).push({ ...w, L, s: nm(s) }); };
const build = (words, suf) => { const R = { root: node(), suf: {}, says: new Map() }; for (const w of words) for (const s of w.say) { if (w.cls === 'J' && s.length < 2 && w.id === 'x') { put(R.root, s, { cls: 'J', id: 'x', cost: .7, one: 1 }); continue; } put(R.root, s, { cls: w.cls, id: w.id, cost: w.cost || 0 }); if (w.cls !== 'J' && !R.says.has(nm(s))) R.says.set(nm(s), w.cls + '|' + w.id); } for (const [c, L] of Object.entries(suf)) { const r = R.suf[c] = node(); for (const s of L) if (typeof s === 'string') put(r, s, { suf: 1 }); else for (const x of s.say) put(r, x, { cls: s.cls, id: s.id }); } return R; };
// 시작 자리에서 나무를 따라가며 가까운 낱말을 모두 찾는다
const scan = (r, T, cut, p0, lim) => { const S = [], end = Math.min(cut.length - 1, p0 + 14), a = cut[p0], n = cut[end] - a, at = new Map(); for (let e = p0 + 1; e <= end; e++) at.set(cut[e] - a, e); const row = [0]; for (let j = 0; j < n; j++) row.push(row[j] + gp(T[a + j]));
  const go = (nd, q, dep) => { if (nd.w) for (const w of nd.w) for (const [j, e] of at) { const d = q[j] / Math.max(w.L, j), one = w.s.length < 2, two = w.s.length < 3; if (d <= (w.one || one ? 0 : w.suf ? .3 : two ? Math.min(lim, .3) : lim) + 1e-6) S.push({ w, e, d, c: q[j] }); } if (dep > 44) return; for (const [k, m] of nd.k) { const g = gp(k), o = [q[0] + g]; let mn = o[0]; for (let j = 1; j <= n; j++) { const v = Math.min(q[j] + g, o[j - 1] + gp(T[a + j - 1]), q[j - 1] + cs(k, T[a + j - 1])); o.push(v); if (v < mn) mn = v; } if (mn <= Math.min(5, 1.2 + dep * .4)) go(m, o, dep + 1); } };
  go(r, row, 0); return S; };
// 전체를 낱말로 나눈다. 버린 글자는 벌점
const split = (raw, R, lim, SK = 1.7) => { const words = raw.split(/\s+/).map(nm).filter(Boolean), s = words.join(''); if (!s || s.length > 60) return []; const gap = new Set([0]); let n = 0; for (const w of words) gap.add(n += w.length); const T = [], cut = [0]; for (const c of s) { T.push(...jm(c)); cut.push(T.length); }
  const A = Array.from({ length: s.length + 1 }, () => []); A[0].push({ c: 0, L: [], sk: 0, cl: null }); const memo = {};
  for (let i = 0; i < s.length; i++) { const key = h => h.cl + '#' + h.L.filter(k => 'UPAMXTC'.includes(k.cls)).map(k => k.id).join(); const seen = {}, H = A[i].sort((a, b) => a.c - b.c).filter(h => { const k = key(h); return seen[k] ? 0 : seen[k] = 1; }).slice(0, 14); if (!H.length) continue; const W = scan(R.root, T, cut, i, lim), F = {};
    for (const h of H) { A[i + 1].push({ c: h.c + SK, L: h.L, sk: h.sk + 1, cl: null, sg: h.sg === undefined || h.sg[1] !== i ? [i, i + 1] : [h.sg[0], i + 1], SG: h.sg && h.sg[1] === i || !h.sg ? h.SG : [...(h.SG || []), h.sg] }); const edge = gap.has(i) ? 0 : .25;
      for (const m of W) A[m.e].push({ ...h, c: h.c + m.c * (lim > .5 ? 2.5 : 1) + .45 + edge + (gap.has(m.e) ? 0 : .12) + m.w.cost * .6, cl: m.w.cls, L: [...h.L, { cls: m.w.cls, id: m.w.id, d: m.d, txt: s.slice(i, m.e), say: m.w.s }] });
      if (h.cl && R.suf[h.cl]) { for (const m of F[h.cl] ||= scan(R.suf[h.cl], T, cut, i, .3)) A[m.e].push({ ...h, c: h.c + m.c + .1, cl: m.w.cls === 'S' ? 'S' : null, L: [...h.L, m.w.cls === 'S' ? { cls: 'S', id: m.w.id, d: m.d, txt: s.slice(i, m.e) } : { suf: 1, d: m.d, txt: s.slice(i, m.e) }] }); } } }
  return A[s.length].sort((a, b) => a.c - b.c).map(h => ({ ...h, n: s.length, s, SG: h.sg ? [...(h.SG || []), h.sg] : [] })); };
// ---------- 지금 있는 부대, 장소, 표적, 가진 무기로 좁힌 낱말 ----------
let K0 = '', R0 = null; const vocab = sim => { const S = sim?.squads?.filter(s => !s.side) || [], own = [S.some(s => s.dr > 0), S.some(s => s.c4 > 0), S.some(s => s.men.some(m => m.pz > 0))].map(Number).join(''), k = G.lexKey(sim) + own; if (k === K0 && R0) return R0; K0 = k; const X = G.lexicon(sim), no = w => sim && w.cls === 'A' && (/^드론/.test(w.id) && own[0] === '0' || /^C4/.test(w.id) && own[1] === '0' || /^판처/.test(w.id) && own[2] === '0'); return R0 = build(X.words.map(w => no(w) ? { ...w, cost: (w.cost || 0) + 1 } : w), X.suf); };
const NEG = /중[단지]|멈[춰추]|그만|스톱|지\s*마|말[고라]|취소|않|안\s*돼/, STOP = /정지|대기|중지|중단|말고|그만|멈추|취소|회피|아끼지|방어|피해/, core = L => L.filter(k => 'UPATC'.includes(k.cls) && k.cls);
G.near = (raw, sim, lim = .34) => {
  raw = (raw || '').replace(/(건물|집)\s*1포/g, '$1 씨포');
  const H = split(raw || '', vocab(sim), lim); const b = H[0]; if (!b) return null; const C = core(b.L); if (!C.length || b.sk > b.n * .4) return null; const sg = h => core(h.L).map(k => k.id).join('|'), alt = H.find(h => sg(h) !== sg(b)), W = b.L.filter(k => k.suf || k.cls).map(k => ({ cls: k.cls, id: k.id, suf: k.suf, txt: k.txt, p: -k.d * 4, fr: 0 }));
  if (NEG.test(raw)) for (let i = W.length - 1; i-- > 0;) if (W[i].cls === 'A' && /^(?:정지|사격 중지)$/.test(W[i + 1].id || '') && !STOP.test(W[i].id)) { if (/사격/.test(W[i].id)) W[i + 1].id = '사격 중지'; W.splice(i, 1); } // "공격하지 말라"
  const q = G.words0({ free: raw, words: W, lp: 0, freeLp: 0 }, sim); if (q.none || !q.text) return null; if (NEG.test(raw) && !STOP.test(q.text)) return null; // 멈추라는 말을 하라는 뜻으로 짐작하지 않는다
  const d = Math.max(...C.map(k => k.d)); if (!NEG.test(raw) && /정지|중지/.test(q.text) && d > .2) return null; return { ...q, d, fz: q.fz === 1 || d > .27 || b.sk > 2 || alt && alt.c - b.c < .3 && d > .12 ? 1 : 0, tie: alt && alt.c - b.c < .3 && d > .12 || C.some(k => k.cls === 'U' && k.d > .27), near: 1 }; };
G.nearK = (text, sim) => { const h = split(text, vocab(sim), .1)[0]; return h ? core(h.L).filter(k => !(k.cls === 'A' && !k.id)) : []; };
// ---------- 배우기 ----------
const KEY = 'heard9', NEED = 2, L = G.Learn = {
  D: {}, v: 0,
  load() { try { const o = JSON.parse(localStorage.getItem(KEY)); for (const [k, n] of Object.entries(o || {})) if (/^[UPAT]\|[^|]{1,30}\|[가-힣a-z0-9]{2,14}$/.test(k) && n > 0) L.D[k] = Math.min(9, +n || 0); } catch { } L.v++; },
  save() { L.v++; try { const E = Object.entries(L.D).sort((a, b) => b[1] - a[1]).slice(0, 900); L.D = Object.fromEntries(E); localStorage.setItem(KEY, JSON.stringify(L.D)); } catch { } },
  clear() { L.D = {}; L.v++; try { localStorage.removeItem(KEY); } catch { } },
  get n() { return Object.values(L.D).filter(n => n >= NEED).length; },
  // 낱말표에 더할 것. 기본 낱말이 늘 먼저다
  words(ok) { const M = {}; for (const [k, n] of Object.entries(L.D)) { if (n < NEED) continue; const [c, i, t] = k.split('|'); if (ok(c, i)) (M[c + '|' + i] ||= []).push(t); } return Object.entries(M).map(([k, say]) => { const [cls, i] = k.split('|'); return { cls, id: cls === 'T' ? +i : i, say, cost: .2 }; }); },
  // 들린 글 raw 가 사실은 명령 text 였다고 확인됐다. 달라진 낱말만 센다. s: 더할 값
  teach(raw, text, sim, s = 1) {
    const W = G.nearK(text, sim); if (!W.length || !raw) return []; const base = vocab(sim), ids = new Set(W.map(k => k.cls + '|' + k.id)), X = G.lexicon(sim), sub = X.words.filter(w => ids.has(w.cls + '|' + w.id)), out = [];
    const add = (k, t, x) => { t = nm(t); if (t.length < 2 || t.length > 14 || !'UPAT'.includes(k.cls) || base.says.has(t) && s > 0 && !(L.D[`${k.cls}|${k.id}|${t}`] >= 0) || NEG.test(t) !== STOP.test(k.id) && k.cls === 'A') return; const q = `${k.cls}|${k.id}|${t}`; L.D[q] = Math.min(9, (L.D[q] || 0) + x * s); if (L.D[q] <= 0) delete L.D[q]; out.push(q); };
    const want = W.map(k => k.cls + '|' + k.id), H = split(raw, build(sub, X.suf), .55, 2).slice(0, 20).map(h => { const got = core(h.L), has = got.map(k => k.cls + '|' + k.id); return { h, got, miss: want.filter(k => !has.includes(k)), bad: new Set(has).size < has.length || got.some(k => k.d > .02 && k.txt.length < 2) }; }).filter(q => !q.bad);
    const A = H.find(q => !q.miss.length && q.h.sk < 2 && q.got.map(k => k.cls + '|' + k.id).join() === want.join()), B = H.find(q => q.miss.length === 1 && want.length > 1 && q.h.SG.length === 1 && q.got.length === want.length - 1 && q.got.every(k => k.d < .15) && q.h.SG[0][1] - q.h.SG[0][0] >= 2 && q.h.SG[0][1] - q.h.SG[0][0] <= 8);
    if (A) { for (const k of A.got) if (k.d > .02) add(k, k.txt, 1); }
    // 나머지는 또렷한데 한 낱말만 모르는 말로 했다: 자주 쓰는 표현으로 세 번 확인되면 배운다
    else if (B) { const [a, z] = B.h.SG[0], [c, i] = B.miss[0].split('|'); add({ cls: c, id: i }, B.h.s.slice(a, z), .67); }
    if (out.length) L.save(); return out; },
};
L.load();
})(window);
