// 명령 거부: 민간인, 아군 전차, 아군 차량을 직접 쏘라는 명령만 거부한다. 나머지 명령은 손대지 않고 그대로 넘긴다
// 과녁 바로 뒤에 공격하라는 말이 올 때만 거부한다. 누구 것인지 말하지 않은 "전차 공격해"는 적을 뜻한다
(function (G) {
const S = G.Sim.prototype, R = G.RF, M = G.M; if (!R) return;
const OUR = '(?:아군|우리\\s*(?:군|편|쪽|중대|부대)?)(?:의)?\\s*';
const CIV = '(?:민간인|피난민|주민|시민|민간\\s*(?:차량|차|버스|선박|배)|피난\\s*(?:차량|행렬|버스))', TANK = OUR + '(?:주력\\s*)?(?:전차|탱크|땅크|기갑|K-?2\\s*전차)(?:\\s*(?:부대|여단|분대|소대))?', CAR = OUR + '(?:보급|호송|수송|지원|의무)?\\s*(?:트럭|차량|차|장갑차|자주포|호송대|수송대|구급차|헬기|수송선|여객선|배)';
const WP = '(?:박격포|고폭탄?|포탄|포|K-?9|킬로|자주포|드론|판처(?:파우스트)?|C4|씨포|수류탄|유탄|저격총?|기관총|총|미사일)', ADV = '(?:(?:모두|전부|다|싹|당장|빨리|바로|즉시|지금|그냥|무조건|집중|일제히?)\\s*)*';
const AT = '(?:들)?(?:\\s*(?:을|를)\\s*(?:향해|겨냥해|조준해|노리고|노려)?\\s*|\\s*(?:에게|한테|에다가?|에|쪽으로|쪽에)\\s*(?:대고\\s*)?|\\s*(?:있는\\s*)?(?:위치|자리|곳|데|쪽)(?:를|을|에|에다|으로)\\s*|\\s*)';
// 시키는 말로 끝날 때만 맞는다. "공격하는 적", "쏘지 마", "공격 중지", "공격 지원"은 맞지 않는다
const DO = '(?:(?:공격|사격|포격|폭격|타격|저격|발사|격파|파괴|폭파|사살|제거|처치|격멸|섬멸|소탕|제압)\\s*(?:을|를)?\\s*(?:해\\s*(?:라|줘|주세요|버려|치워)?|하라(?:고|니까)?|하세요|하십시오|하도록(?:\\s*해)?|하자|시켜|개시|실시)?|쏴\\s*(?:라|줘|버려|죽여)?|쏘(?:라(?:고|니까)?|세요|십시오|도록)|죽여\\s*(?:라|버려)?|죽이(?:라고?|세요)|없애\\s*(?:라|버려)?|때려\\s*(?:라|부숴)?|갈겨\\s*(?:라|버려)?|날려\\s*(?:라|버려)?|부숴\\s*(?:라|버려)?|부셔\\s*(?:라|버려)?|박살\\s*내(?:라|버려)?|터뜨려\\s*(?:라|버려)?|쓸어\\s*버려)', END = '\\s*(?:[.!?~,]|$)', AND = '\\s*(?:하고|쏘고|한\\s*(?:뒤|다음))';
const mk = T => new RegExp(`(^|[^가-힣]|적의?\\s*)${T}(?:${AT}(?:${WP}\\s*(?:으로|로)\\s*)?${ADV}|\\s*(?:을|를|에게|한테|에)\\s*${WP}\\s*)(?:${DO}${END}|(?:공격|사격|포격|사살|제거|파괴|격파)?${AND})`, 'i'), RX = { civ: mk(CIV), tank: mk(TANK), car: mk(CAR) };
// 아군 것이 분명한 이름: 보급 트럭, 호송 차량, 수송선. 그 작전에 실제로 있을 때만
const OWN = { tk: mk('(?:보급\\s*(?:트럭|차량|차)|행보관\\s*(?:님\\s*)?(?:트럭|차))'), cv: mk('(?:호송\\s*(?:차량|차|대|트럭)|수송\\s*(?:차량|차|대|트럭))'), sh: mk('(?:수송선|여객선|철수선)') };
const hit = (rx, t) => { const m = rx.exec(t); return m && !/^적/.test(m[1]) && !/적\s*(?:군\s*)?$/.test(t.slice(0, m.index + m[1].length)); };
G.refuse9 = (text, W) => { const t = String(text || '').replace(/\s+/g, ' ').trim(); for (const k in RX) if (hit(RX[k], t)) return k; if (W?.trucks?.length && hit(OWN.tk, t) || W?.conv?.length && hit(OWN.cv, t) || M?.op === 'port' && hit(OWN.sh, t)) return 'car'; return null; };
const MORE = /^(?:.{0,8}\s)?(?:명령이다|명령이야|명령입니다|그냥\s*(?:쏴|해|하라고)|시키는\s*대로\s*해|무조건\s*(?:쏴|해)|쏘라(?:고|니까)|하라(?:고|니까)|까라면\s*까)\s*[.!]*$/;
const pick = (sim, L) => { const u = sim.rfU ||= {}, m = Math.min(...L.map(k => u[k] || 0)), Q = L.filter(k => (u[k] || 0) === m), k = Q[Math.random() * Q.length | 0]; u[k] = m + 1; return k; };
const refuse = (sim, k, text, via, H9, more) => {
  sim.log('CO', '중대장', text); sim.fx.push({ k: 'radio' }); sim.ordT = sim.t; const q = { n: sim.hist.length + 1, t: sim.t, text, via, raw: H9?.raw, g: [], log: [] }; sim.hist.push(q); sim.cR = q;
  // 부른 부대가 대답한다. 부대를 부르지 않았거나 킬로를 불렀으면 행정보급관이 막는다
  const t = G.canon(text), hq = /K-?9|킬로|자주포|155|포병|트럭|행보관|행정보급관/.test(t.replace(new RegExp(CAR, 'i'), '')), L = more ? [sim.byId[sim.rf.s]].filter(Boolean) : hq ? [] : sim.squads.filter(s => !s.side && (t.includes(s.kn) || t.includes(s.name) || s.id === 'mt' && /박격/.test(t))), s = L.find(s => sim.leader(s)) || (!more && !hq && sim.rfN && sim.ok(sim.byId.p1).length ? sim.byId.p1 : null);
  const c = sim.rf && sim.t - sim.rf.t < 90 && sim.rf.n > 0 && Math.random() < .5 || more ? 'more' : k; sim.rf = { t: sim.t, k, s: s?.id, n: (sim.rf?.n || 0) + 1 }; sim.rfN = !sim.rfN;
  if (s) sim.say(s, [pick(sim, R.K.sq[c])], 3); else { const key = pick(sim, R.K.ro[c]); sim.later(.5, () => sim.ser(key)); } sim.rec(s || null, '거부', R.rec[k], q);
};
const send0 = S.send; S.send = function (text, via, H9) {
  if (this.over || M?.isC) return send0.call(this, text, via, H9);
  const v = !!H9?.raw, t = G.canon(text), k = G.refuse9(text, this) || G.refuse9(t, this), r = v ? G.refuse9(H9.raw, this) : null;
  if (v) { // 말로 한 명령: 들린 그대로의 말에 뚜렷이 있을 때만 거부한다. "아군"은 "알파", "적군"과 소리가 비슷하므로, 풀이한 말과 어긋나면 거부하지도 쏘지도 않고 되묻는다
    if (r === 'civ' || r && (k || !/적/.test(t + text)) && !this.squads.some(s => !s.side && [s.name, s.kn].some(n => (t + ' ' + text).includes(n)) && ![s.name, s.kn].some(n => (H9.raw + ' ' + G.canon(H9.raw)).includes(n)))) return refuse(this, r, H9.raw, via, H9);
    if (r || k) return send0.call(this, text, via, { ...H9, fz: 1 });
  } else if (k) return refuse(this, k, text, via, H9);
  if (this.rf && this.t - this.rf.t < 25 && !(this.prop && this.prop.t > this.rf.t) && MORE.test(String(text).trim()) && !this.squads.some(s => s.ck && !s.ck.old)) return refuse(this, this.rf.k, text, via, H9, 1);
  return send0.call(this, text, via, H9);
};
// ---------- 적을 치다가 아군 포탄에 전사자가 났을 때 ----------
const ff0 = S.friendlyHit; S.friendlyHit = function (e, by) {
  ff0.call(this, e, by); if (M?.isC || !e?.s || e.side) return; const sh = by?.name === '킬로' || by?.s?.id === 'mt'; if (!sh) return;
  this.later(7, () => { if (this.over || e.state !== 'dead' || this.t - (this.sadT ?? -99) < 60) return; this.sadT = this.t; const s = this.leader(e.s) ? e.s : null; if (s && Math.random() < .65) this.say(s, [pick(this, R.K.sq.sad)], 2); else this.ser(pick(this, R.K.ro.sad)); });
};
// ---------- 좌표에 쏘라는 명령: 민간인이나 아군 차량이 있으면 아군이 가까울 때처럼 묻는다. 그래도 쏘라면 쏜다 ----------
const dst = (a, x, z) => Math.hypot(a.x - x, a.z - z), CIVS = sim => (sim.civ || []).filter(c => !c.sol && !c.hid && (c.st === 'ok' || c.st === 'hurt'));
const VEH = sim => [...(sim.trucks || []).filter(k => k.st !== 'dead' && k.st !== 'burn' && k.st !== 'base').map(k => [G.tkNm40(k, sim), k]), ...(sim.conv || []).filter(k => k.st !== 'dead' && !(k.hp <= 0)).map(k => ['호송 차량', k]), ...(sim.col || []).filter(k => k.st !== 'dead').map(k => ['기갑 부대', k]), ...(sim.tks || []).filter(k => k.st === 'ok').map(k => ['아군 전차', k])].filter(q => q[1].x !== undefined);
const id0 = S.inDanger; S.inDanger = function (x, z, r) {
  const L = id0.call(this, x, z, r); this.dg9 = null; if (M?.isC) return L; const n = CIVS(this).filter(c => dst(c, x, z) < r).length, V = new Map(); for (const [nm, k] of VEH(this)) if (dst(k, x, z) < r * .7) V.set(nm, (V.get(nm) || 0) + 1);
  if (n) L.push({ s: { id: 'civ', name: `민간인 ${n}명`, men: [], v9: 1 }, n, h: 0, go: 0 }); for (const [nm, k] of V) L.push({ s: { id: 'veh', name: nm, men: [], v9: 1 }, n: k, h: 0, go: 0 }); if (n || V.size) this.dg9 = { t: this.t, k: n ? 'wciv' : L.some(o => !o.s.v9) ? null : 'wcar' }; return L;
};
const fresh = sim => sim.dg9 && sim.dg9.t === sim.t && sim.dg9.k, duck0 = S.duck; S.duck = function (L, sec) { return duck0.call(this, L.filter(o => !o.s.v9), sec); }; const co0 = S.clearOut; S.clearOut = function (F, x, z) { return co0.call(this, F.filter(o => !o.s.v9), x, z); };
const k90 = S.k9; S.k9 = function (k) { const w = k === 'aclose' && fresh(this); return k90.call(this, w ? pick(this, R.K.k9[w]) : k); };
const pr0 = S.propose; S.propose = function (s, text, alts, key, ok, o) { const w = key === 'mclose' && fresh(this); return pr0.call(this, s, text, alts, w ? pick(this, R.K.sq[w]) : key, ok, o); };
// ---------- 중대장이 명령한 화력(킬로, 박격포, 드론, 판처, C4)에 민간인이나 아군 차량이 당했을 때 ----------
const mine = (sim, by, pz) => !!by && !by.side && (by === sim.fdc || by.s?.id === 'mt' || (pz || /드론|C4/.test(sim.bw || '')) && !!sim.byId[by.s?.id]);
const harm = sim => sim.hm9 ||= { cd: 0, ch: 0, V: new Map() }, blame = sim => { // 여러 발이 떨어지는 동안의 피해를 모아 한 번에 말한다
  const h = harm(sim); if (h.w) return; h.w = 1; sim.later(5, () => { h.w = 0; if (sim.over) return; const c = h.cd > (h.cd0 || 0) ? 'hdead' : h.ch > (h.ch0 || 0) ? 'hciv' : 'hcar', first = !(h.said ||= {})[c]; h.cd0 = h.cd; h.ch0 = h.ch; h.said[c] = 1; const own = c === 'hcar' ? 'hcar' : 'hciv';
    if (first) sim.hq(G.HQ[R.K.bn[c][0]]); sim.later(first ? 9 : .5, () => { if (sim.over) return; const s = c !== 'hcar' && Math.random() < .5 && sim.squads.find(s => !s.side && s.id !== 'mt' && sim.leader(s)); s ? sim.say(s, [pick(sim, R.K.sq.hciv)], 3) : sim.ser(pick(sim, R.K.ro[own])); }); });
};
// 피난민을 다루는 쪽이 부른다: 다친 수와 숨진 수. 적이 쏜 것은 세지 않는다
S.civHit = function (by, hurt = 0, dead = 0, pz) { if (M?.isC || this.over || !(hurt || dead)) return; const h = harm(this), own = mine(this, by, pz), P = h.P ||= new Map(), C = h.C ||= new Set(); for (const m of this.civ || []) { const o = P.get(m); if (o === m.st) continue; P.set(m, m.st); if (!own) continue; if (m.st === 'hurt') C.add(m); else if (m.st === 'dead' && C.delete(m)) h.ch--; /* 다쳤던 사람이 숨지면 사망으로만 센다 */ } if (!own) return; h.ch += hurt; h.cd += dead; this.rec(null, '피해', `민간인${dead ? ` 사망 ${dead}명` : ''}${hurt ? ` 부상 ${hurt}명` : ''} (${this.bw || (by === this.fdc ? 'K9 포탄' : '폭발')})`); blame(this); };
const bv0 = S.blastVeh; S.blastVeh = function (x, z, r, by, s, pz) {
  const own = !M?.isC && !this.over && mine(this, by, pz), A = own ? VEH(this).map(([nm, k]) => [nm, k, k.hp]) : []; bv0.call(this, x, z, r, by, s, pz); if (!own) return;
  if (s > 3) for (const k of this.tks || []) if (k.st === 'ok' && this.armorEdge(k, x, z) < 1.5) this.k2Hit(k, .45, by, '155mm 포탄');
  let hit = 0; for (const [nm, k, hp] of A) { const dead = k.st === 'dead' || k.st === 'burn' || k.hp <= 0, v = dead ? 2 : k.hp < hp - .01 ? 1 : 0, V = harm(this).V; if (v > (V.get(k) || 0)) { V.set(k, v); hit = 1; this.rec(null, '피해', `${nm} ${dead ? '파괴' : '파손'} (중대장이 명령한 ${by === this.fdc ? 'K9 포탄' : this.bw || '폭발'})`); } } if (hit) blame(this);
};
// ---------- 전공 감점: 그 작전에서 받을 전공 안에서만 깎는다 ----------
G.PEN9 = { cd: .5, cd2: .1, ch: .1, vd: .3, vh: .1 };
G.harm9 = sim => { const h = sim.hm9; if (!h) return null; const P = G.PEN9, V = [...h.V.values()], vd = V.filter(v => v > 1).length, vh = V.length - vd, ch = Math.max(0, h.ch), L = [['cd', h.cd, h.cd ? P.cd + (h.cd - 1) * P.cd2 : 0], ['ch', ch, ch * P.ch], ['vd', vd, vd * P.vd], ['vh', vh, vh * P.vh]].filter(q => q[1]); return L.length ? { L: L.map(([k, n, p]) => ({ t: R.res[k](n), p: Math.min(1, p) })), p: Math.min(1, L.reduce((a, q) => a + q[2], 0)) } : null; };
const Co = G.Co; if (Co?.settle) {
  const st0 = Co.settle; Co.settle = (sim, op, SR) => { const had = sim.co9, q = st0(sim, op, SR); if (had || op === 'camp') return q; const h = G.harm9(sim); if (!h || !(q.pts > 0)) { if (h) q.pen9 = { ...h, n: 0 }; return q; } const n = Math.round(q.pts * h.p); q.pen9 = { ...h, n, w0: q.pts }; q.pts -= n; Co.S.pt -= n; Co.S.tot -= n; if (Co.S.ops[0]) Co.S.ops[0].pts = q.pts; Co.save(); return q; };
  const me0 = Co.merit; Co.merit = q => { let h = me0(q); const p = q.pen9; if (!p || !h) return h; const pc = v => '−' + Math.round(v * 100) + '%'; h = h.replace('<p class="sum">', `${p.L.map(o => `<p>${o.t}<b>${pc(o.p)}</b></p>`).join('')}<p class="sum">`); return h + `<p class="cor bn9 pn9" style="border-color:#c0513f"><b style="color:#e8806c">${R.res.h(p.n)}</b><span>${p.L.map(o => `${o.t} ${pc(o.p)}`).join(', ')}${p.L.reduce((a, o) => a + o.p, 0) > 1 ? ' (최대 −100%)' : ''}<br>${R.res.why}</span></p>`; };
}
// ---------- 녹음 ----------
if (G.Voice) { const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X12r ??= fetch('voice/index12r.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const q = (await this.X12r)[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '%' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P12r ||= {})[k] ??= fetch(`voice/rf-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t, k.length > 2); this.B.set(id, a); return a;
}; }
})(window);
