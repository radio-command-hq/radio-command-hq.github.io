// 11.29 나들목 기록: 연막 후퇴, 트럭에 싣기, 여덟 방향, "넘지 말고", 장갑차 측면 사격, 탄약 더미 포격, 보급보다 공격이 먼저 (bunk29a.js 다음에서 불러온다)
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, O9 = G.orders29a, U1 = '(?:알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오)', N1 = { 일: 1, 이: 2, 삼: 3, 산: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
const ID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap' }, ids = t => Object.keys(ID).filter(u => t.includes(u)).map(u => ID[u]);
// ---------- 1. 마이크가 잘못 적은 낱말. 음성에만 쓴다 ----------
const FIX = [
  [/(?:목급|복급|보금|보급|고급)\s*(?=트럭)/g, '보급 '], [/복급(?=\s|은|을|를|받)/g, '보급'], [/연막\s*(?:단|당|판|탐)(?=\s|을|$)/g, '연막탄'], [/뿌리이?면서/g, '뿌리면서'],
  [/벙커\s*(?:의|에)\s*(?:씹포|십포|씹퍼|씨포|시포|세퍼|세포|씨퍼|시퍼)/g, '벙커에 C4'], [/탄약\s*(?:더이|더니|덤이|더비|도미|더미이)/g, '탄약 더미'],
  [/측면\s*(?:을|으로)?\s*(?:소라고|소라|쏘라고|쏴라고|소아|싸라고)\s*$/, '측면 사격'], [/(참호|참오|차호|초소|창고|고지|마을|건물)\s*(?:돌려|돌겨|돌격격|돌경)\s*$/, '$1 돌격'],
  [new RegExp('(' + U1 + ')\\s*(?:를|을)?\\s*(?:움|엄|음|옴|업)\\s*(?:코|호|고|포|호해)\\s*$'), '$1 엄호'], [/(으?로)\s*로부터\S*\s*$/, '로']
];
const STALE = /(?:싫어+|싫어요|시러|시로|실로|씨러|시러어|실러|실어어+|싣러|시어)\s*(?:줘|라)?\s*$/;
const fix = (raw, W) => {
  let t = ' ' + String(raw || '').replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(); const P = W.T.places.map(p => p.name).concat(M.buildings.map(b => b.nm || '')); for (const [a, b] of FIX) t = t.replace(a, b);
  t = t.replace(/(표적)\s*([일이삼산사오육칠팔구])(?=\s*(?:적\s*)?(?:벙커|보병|장갑|기관총|전차))/g, (_, a, n) => `${a} ${N1[n]} `);
  if (/트럭/.test(t)) t = t.replace(/(\d|두|한|하나|둘)\s*대\s*/g, '$1대 ').replace(STALE, '실어');
  if (/연막/.test(t) && !P.some(n => /호텔/.test(n))) t = t.replace(/호텔(?:해|하|로|퇴)?\s*$/, '후퇴');
  // "흘리랑 델타도": 앞쪽 이름도 부대다
  t = t.replace(new RegExp('^\\s*([가-힣]{2,3})(이?랑|하고|과|와)\\s+(?=' + U1 + ')'), (m, a, j) => { if (ID[a]) return m; const u = O9.like(a, W, .62); return u && !t.slice(m.length).includes(u) ? u + j + ' ' : m; });
  return t.replace(/\s+/g, ' ').trim();
};
const full = P => P?.length && P.every(g => !g.need && !g.why && g.ids?.length && g.steps?.length);
const w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.read9 || sim.learn || M.isC) return w0(r, sim);
  try {
    const f = fix(r.free, sim), same = f === r.free.replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(), out = text => ({ text, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] });
    const t = O9.units(O9.fixed(f), sim)[0], P = () => sim.read9(t);
    if (/연막.*(?:후퇴|철수|물러|퇴각)/.test(t)) return out(t);
    if (NOX.test(t) && full(P())) return out(t);
    if (!same && /트럭/.test(t) && P()?.every(g => !g.need)) return out(t);
    if (NOSUP.test(t) && /공격|사격|점령|돌격|이동|후퇴|엄호/.test(t) && !/트럭/.test(t)) { const a = bare(t); if (ids(a).length && full(sim.read9(a))) return out(t); if (!ids(a).length) { const b = a.replace(/^.*?(?=공격|사격|점령|돌격|이동|후퇴|엄호|표적)/, ''); return out('보급받지 말고 ' + b); } }
    if (!same) { const Q = P(); if (ids(t).length && full(Q)) return out(t); return w0({ ...r, free: f, words: [] }, sim); }
  } catch (e) { G.err29a = e; }
  return w0(r, sim);
};
// ---------- 2. 읽기: 글과 음성 모두 ----------
const NOSUP = /(?:탄약\s*)?보급(?:은|을)?\s*(?:(?:그만|안)\s*)?(?:받지|받기|받|하지|가지|기다리지)?\s*(?:말고|말아|마라고|멈추고|그만두고|중단하고|취소하고)/, bare = t => t.replace(NOSUP, ' ').replace(/\s+/g, ' ').trim();
const D8 = { 동남: '남동', 서남: '남서', 동북: '북동', 서북: '북서' }, dir = t => t.replace(/(동남|서남|동북|서북)(?=\s*(?:쪽|측|편|방향|방면))/g, m => D8[m]);
// "고속도로 넘지 말고 동쪽으로 20미터 이동"
const NOX = /(\S+(?:\s\S+)?)\s*(?:을|를)?\s*(?:넘어가지|넘지|건너지|넘어서지)\s*(?:는\s*)?말고\s*(?=.*(?:쪽|앞|뒤).*\d+\s*(?:미터|m))/i;
const cut = (W, s, q, p) => { // 넘지 말라는 곳 앞에서 멈춘다
  const c = W.mid(s), k = q.place, x = k.rel ? c.x + k.rel[0] : k.x, z = k.rel ? c.z + k.rel[1] : k.y; if (!(x >= 0) || !(z >= 0)) return; const D = hyp(x - c.x, z - c.z) || 1, road = /도로|길|로$|철도|철길|강|천|냇물/.test(p.name) && M.roads?.length ? M.roads.slice().sort((a, b) => M.lineDist(p.x, p.y, a) - M.lineDist(p.x, p.y, b))[0] : null, near = (X, Z) => road && M.lineDist(p.x, p.y, road) < 20 ? M.lineDist(X, Z, road) < 9 : hyp(X - p.x, Z - p.y) < (p.r || 10); if (near(c.x, c.z)) return;
  for (let d = 2; d <= D + 4; d += 2) if (near(c.x + (x - c.x) / D * d, c.z + (z - c.z) / D * d)) { const e = Math.max(0, d - 4), w = M.nearWalk(c.x + (x - c.x) / D * e, c.z + (z - c.z) / D * e); q.place = { name: `${p.name} 앞`, x: w[0], y: w[1], r: 6, t: 'spot' }; return; }
};
const lastAct = W => { for (let i = W.hist.length - 1, n = 0; i >= 0 && n < 3; i--) { const h = W.hist[i]; if (!h.g?.some(g => g.steps?.length)) continue; if (W.t - h.t > 75) return null; n++; const q = h.g.find(g => g.steps?.length).steps.at(-1); if (q) return q.act; } return null; };
const dump = W => { const g = W.op16; return g && M.op === 'junc' ? g : null; };
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  if (!W?.byId || !W.T || !W.ok || W.learn || M.isC) return p0(text, W, last); let t = dir(String(text || '')), m;
  const no = NOSUP.test(t) && !/트럭/.test(t); if (no) t = bare(t);
  const x = /말고/.test(t) && NOX.exec(t), xp = x && G.placesOf(G.canon(x[1]), W).filter(p => !p.rel).pop(); if (xp) { const u = ids(G.nick(x[1])).map(i => Object.keys(ID).find(k => ID[k] === i)).join(' '); t = (t.slice(0, x.index) + ' ' + u + ' ' + t.slice(x.index + x[0].length)).replace(/\s+/g, ' ').trim(); }
  const n = G.nick(t), I = ids(n).filter(i => W.byId[i] && W.ok(W.byId[i]).length);
  // "트럭 알파 브라보 충원해줘, 무기는 드론": 그 무기를 싣고 차례로 보급한다
  if (/트럭/.test(n) && I.length && /충원|보충|보급|채워/.test(n) && !/왜|말고/.test(n) && (/충원/.test(n) || /무기는|싣고|실어서|실어다|가지고/.test(n))) { const k = [['dr', /드론/], ['pz', /판처/], ['c4', /C4|씨포/i]].find(k => k[1].test(n)), R = [{ ids: I.filter(i => i !== 'mt' || I.length === 1), steps: [{ act: 'resup', truck: 1, place: null, force: 0 }], spread: null, report: false }], full = k && W.trucks.some(q => q.st !== 'dead' && q.sp.filter(z => z === k[0]).length >= 2); return 0 /* 40o: 특수 장비는 종류를 골라 싣지 않는다 */ && k && !full ? [{ ids: ['hq'], steps: [{ act: 'tkload', place: null, L: [k[0], k[0]] }], spread: null, report: false }, ...R] : R; }
  // "트럭 마이크 보급 왜 안 해줘": 모자라면 보내고, 오는 중이면 트럭 상태를 알린다
  if (/트럭|보급/.test(n) && I.length === 1 && /보급/.test(n) && /왜\s*안|안\s*(?:해|와|오)/.test(n) && W.trucks.length) { const s = W.byId[I[0]], on = W.trucks.some(k => k.who === s) || W.tq.some(q => q.s === s); return !on && W.lack(s) ? [{ ids: I, steps: [{ act: 'resup', truck: 1, place: null, force: 0 }], spread: null, report: false }] : [{ ids: [], steps: [], spread: null, report: false, why: 'truck' }]; }
  // "연막탄 뿌리면서 후퇴": 부대를 안 불렀으면 앞서 부른 부대가 제 연막탄을 던지고 물러난다
  if (!I.length && /연막.*(?:후퇴|철수|물러|퇴각)/.test(n) && !/전\s*부대|모두|전부|다\s/.test(n)) { const L = [].concat(last || W.last || []).filter(i => i !== 'mt' && W.byId[i] && W.ok(W.byId[i]).length); t = !L.length ? t.replace(/^.*연막\S*(?:\s*(?:치|뿌|쳐|터)\S*)?\s*/, '') : (L.length > 3 ? '전 부대' : L.map(i => Object.keys(ID).find(k => ID[k] === i)).join(' ')) + ' ' + t; }
  const P = p0(t, W, last); if (!P) return P;
  if (xp) for (const g of P) for (const q of g.steps || []) if (q.place && q.act === 'move' && W.byId[g.ids?.[0]]) cut(W, W.byId[g.ids[0]], q, xp);
  // "빅터 탄약 더미 포격": 곳이 빠지면 아무 표적이나 쏘게 되므로 반드시 넣는다
  const d = /탄약\s*더미|쌓인\s*탄약|적\s*탄약/.test(t) && dump(W); if (d) for (const g of P) if (g.ids?.[0] === 'mt' && g.steps?.some(q => q.act === 'fire' && !q.place)) { if (d.st === 'hid' || d.dead || d.st === 'done') return [{ ids: ['mt'], steps: [], spread: null, report: false, why: 'ans28', a: d.st === 'hid' ? '적 탄약 더미를 아직 찾지 못했습니다. 표적이나 장소를 불러 주십시오.' : '적 탄약 더미는 이미 부서졌습니다.' }]; for (const q of g.steps) if (q.act === 'fire' && !q.place) q.place = { ...(d.pl || { name: d.n, x: d.x, y: d.z }) }; }
  for (const g of P) for (const q of g.steps || []) {
    // "마이크도 농기계 창고로": 들어가 싸우라는 말이 없으면 그리로 간다. 앞 명령이 후퇴였으면 함께 물러난다
    if (q.act === 'clear' && q.place && !/점령|들어|안으로|안에|진입|공격|확보|장악|수색|소탕|돌격|제압|탈환/.test(t)) { const s = W.byId[g.ids?.[0]], also = new RegExp(U1 + '도(?:\\s|$)').test(n); if (also && lastAct(W) === 'retreat') q.act = 'retreat'; else if (s?.hv) q.act = 'move'; }
    // "마이크 장갑차 측면 공격"
    if (/측면|옆구리|옆면|후면/.test(t) && g.ids?.some(i => W.byId[i]?.hv && W.byId[i].hv !== 'ap') && ['cover', 'attack', 'move', 'suppress', 'fire'].includes(q.act) && /장갑|표적|전차/.test(t) && (!q.place || /^표적/.test(q.place.name))) { const a = car(W, q.place, W.byId[g.ids[0]]); if (a) { const e = W.view.enemies.find(e => e.ar === a); q.act = 'cover'; q.side29a = a; if (e) q.place = { name: '표적 ' + e.n, x: a.x, y: a.z, r: 6 }; } }
  }
  return P;
};
const car = (W, p, s) => { const A = W.armor.filter(a => a.side !== 0 && a.state === 'ok' && a.known && !a.bk && !a.dummy), c = W.mid(s); if (p) { const b = A.filter(a => hyp(a.x - p.x, a.z - p.y) < 22)[0]; if (b) return b; } return A.sort((a, b) => hyp(a.x - c.x, a.z - c.z) - hyp(b.x - c.x, b.z - c.z))[0]; };
const say0 = G.sayStep; G.sayStep = (q, W) => q.side29a && q.place ? q.place.name + ' 측면 사격' : say0(q, W);
// ---------- 3. 장갑차 옆을 쏠 자리가 있는지. 옮겨 가서 쏘는 일은 crew.js의 hvWatch가 한다 ----------
const flank = (W, s, a) => { const g = s.hw, Q = [{ x: a.x, z: a.z, y: M.h(a.x, a.z) + 1.5, ar: 1, e: a, pr: 1 }]; return W.hvHit(g.k, g.x, g.z, Q[0]) ? 0 : W.hvFind(s, Q, 110) || W.hvFind(s, Q, 190, null, 1); };
// ---------- 4. 새 명령이 보급보다 먼저다 ----------
const GO = new Set(['attack', 'clear', 'move', 'retreat', 'recon', 'snipe', 'cover', 'follow', 'suppress', 'c4', 'pzf', 'nade', 'dstrike']);
const drop = (W, s, k, x) => { if (s.step?.k === k) { s.step = s.path = null; } s.steps = s.steps.filter(q => q.act !== 'resup'); s.loadT = 0; s.gar0 = null; for (const m of s.men) { m.ln = 0; if (m.anim === 'aid' && !m.task) m.anim = null; } W.tkHalt(k); s.tk8 = null; (W.sup8 ||= []).push({ t: W.t, n: s.name, x: '보급 중단. 새 명령을 먼저 수행' }); W.rec(s, '중단', x); };
S.busy29a = function (s) {
  if (!s.or29a) return false; if ([s.step, ...s.steps].some(q => q && !q.sub && GO.has(q.act))) return true; const k = this.trucks.find(k => k.who === s && k.st === 'park'), c = this.mid(s); if (!k || hyp(k.x - c.x, k.z - c.z) < 45) { s.or29a = null; return false; }
  // 명령을 마친 자리가 트럭에서 멀면 되돌아오지 않고 트럭이 그리로 간다
  if (!s.or29a.w) s.or29a.w = 1, this.later(.1, () => { s.or29a = null; if (k.who === s && k.st === 'park' && s.step?.k !== k) { s.tk8 = null; this.tkHalt(k); this.rec(s, '자체 판단', '자리를 지키고 트럭을 가까이 부름'); this.callTruck(s); } }); return true;
};
const as0 = S.assign; S.assign = function (s, st, app, ...a) {
  if (!s.side && Array.isArray(st) && !this.learn && !M.isC) {
    const q = st.find(q => q.side29a); if (q && s.hw && q.side29a.state === 'ok' && flank(this, s, q.side29a) === null) this.info(s, '장갑차 옆을 쏠 자리가 없습니다. 드론이나 판처를 건의합니다.');
    const hard = !app && st.some(q => GO.has(q.act)) && !st.some(q => q.act === 'resup'); if (!app && st.some(q => !G.SOFT.has(q.act))) s.or29a = hard ? { t: this.t } : null;
    if (hard && s.id !== 'mt') { const k = this.trucks.find(k => k.who === s && (k.st === 'park' || k.st === 'go')), no = this.t - (s.ns29a ?? -99) < 20; s.tkW = null; if (no) this.tq = this.tq.filter(q => q.s !== s); if (k && (k.st === 'park' || no)) drop(this, s, k, '새 명령을 받아 보급을 멈춤'); }
  }
  // "시에라 보이는 적 저격": 200m 안에 적이 없어도 다른 부대가 보고한 적이 있으면 그쪽으로 숨어서 다가가 쏜다
  if (sn(this, s) && Array.isArray(st) && !app && st.length === 1 && st[0].act === 'snipe' && !st[0].place && !st[0].unit && !st[0].nop) { const e = farFoe(this, s, 0, 60); if (e && hyp(e.x - this.mid(s).x, e.y - this.mid(s).z) >= 200) st = [{ ...st[0], place: { name: '표적 ' + e.n, x: e.x, y: e.y, r: 6 } }]; const r = as0.call(this, s, st, app, ...a); if (s.wt19 > this.t) s.wt19 = this.t + 1e5; return r; }
  return as0.call(this, s, st, app, ...a);
};
const sn = (W, s) => s.id === 'rc' && !s.side && !W.learn && !W.over && !M.isC && W.ok(s).length > 0, farFoe = (W, s, lo, age) => { const c = W.mid(s), d = e => hyp(e.x - c.x, e.y - c.z); return W.view.enemies.filter(e => !e.gone && !e.ar && W.t - e.lt < age && d(e) > lo && d(e) < 340).sort((a, b) => d(a) - d(b))[0]; };
// 쏠 적을 기다리는 동안 먼 곳에서 적이 새로 보고되면 그쪽 저격 자리로 간다
const br0 = S.brain; S.brain = function (s) {
  if (sn(this, s) && s.wt19 > this.t + 200 && !s.step && !s.steps.length && this.t > (s.fw29a || 0)) { s.fw29a = this.t + 12; const e = farFoe(this, s, 200, 20); if (e && this.avgSup(s) < .2) { s.wt19 = 0; s.hold = 0; s.path = null; s.step = { act: 'snipe', x: e.x, z: e.y, name: '표적 ' + e.n, n19: e.n }; this.rec(s, '자체 판단', `표적 ${e.n}번이 멀어 저격할 수 있는 곳으로 다가감`); } }
  return br0.call(this, s);
};
const tk0 = S.take; S.take = function (text, ...a) { const t = String(text || ''); if (NOSUP.test(t) && !/트럭/.test(t)) { const U = ids(G.nick(t)); for (const s of this.squads) if (!s.side && (U.length ? U.includes(s.id) : [].concat(this.last || []).includes(s.id))) s.ns29a = this.t; } return tk0.call(this, text, ...a); };
// 수류탄이나 유탄만 모자라도 트럭이 간다. 채울 것이 없으면 말없이 잊지 않고 까닭을 말한다
const few = (W, s) => W.ok(s).some(m => m.nade < m.n2 || (m.smk || 0) < (m.s2 || 0) || m.w.g === 'gl' && m.gl < m.g8);
const us0 = S.tkUse; S.tkUse = function (k, s) { return us0.call(this, k, s) || s.id !== 'mt' && k.am > .05 && few(this, s); };
const ct0 = S.callTruck; S.callTruck = function (s, o = {}) {
  if (s && !s.side && !this.learn && !M.isC) { s.or29a = null; const T = this.trucks.filter(k => k.st !== 'dead' && k.st !== 'burn'); if (T.length && s.id !== 'mt' && this.lack(s) && !this.lackT(s).length && this.ammoNeed(s) <= .03 && !few(this, s)) return this.info(s, '탄약이 거의 차 있습니다. 트럭은 다음 부대로 보내 주십시오.'); } return ct0.call(this, s, o);
};
// 물자를 바꿔 싣는 동안에도 기다리던 부대를 잊지 않는다
const ln0 = S.tkLoadNow; if (ln0) S.tkLoadNow = function (...a) { const Q = [...this.trucks.filter(k => k.st === 'go' && k.who && !k.who.side).map(k => ({ s: k.who, o: {} })), ...this.tq], _ = Q.forEach(q => { q.s.tk8 = null; }), r = ln0.apply(this, a); if (!this.learn) for (const q of Q) if (!this.tq.some(z => z.s === q.s)) this.tq.push(q); return r; };
})(window);
