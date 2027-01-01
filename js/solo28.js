// 11.28 병사 이름 부르기: 이름을 부르면 그 병사가 대답하고, 명령하면 그 병사만 움직인 뒤 분대로 돌아온다 (ear28.js 다음, main.js 앞)
// 분대의 나머지는 하던 일을 이어 간다. 판단은 분대의 것(brain)을 쓰지 않고 여기서 한 사람 몫만 맡는다
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, clamp = M.clamp, near = (a, b) => hyp(a.x - b.x, a.z - b.z), pick = a => a[Math.random() * a.length | 0], L28 = G.L28, J = G.josa;
const NICK = { p1: '알파', p2: '브라보', p3: '찰리', p4: '델타', rc: '시에라', mt: '빅터', k6: '마이크', k4: '골프', ap: '로미오' }, CREW = ['mt', 'k6', 'k4', 'ap'];
const RK = '(?:이병|일병|상병|병장|하사|중사|상사|원사|준위|소위|중위)', FILL = /^(?:(?:야|어이|자|어|음|여기는\s*중대장|당소\s*중대장)[\s,]+)+/;
// 낱말과 겹치는 이름은 성까지 부르거나 "경호야"처럼 불러야 한다
const WORDY = /^(?:경호|인수|보성|대현|기태|원석|진수|한결|주원|명수|영재)$/, esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const mine = W => W.men.filter(m => !m.side && m.name && !m.pl && m.state !== 'off' && m.state !== 'surr');
const open = W => !!W?.men && !W.learn && !M.isC && !W.over;
// ---------- 누구를 불렀나 ----------
const OBJ = /^(?:을|를|한테|에게|쪽|있는|옆|근처|곁|따라|뒤)(?=\s|$|으로|로|에)/, HELP = /^(?:좀\s*)?(?:치료|구해|살려|데려|업어|부축|챙겨|응급|구하러|구조)/;
const head = (t, L, u) => {
  for (const m of L) { const g = m.name.slice(1), r = new RegExp('^(?:' + esc(m.name) + '(?:\\s*' + RK + ')?(?:님)?|' + esc(g) + '(?:\\s*' + RK + '|(?=[아야이](?:[\\s,.!]|$|랑|하고|는|가))' + (WORDY.test(g) && !u ? '|(?=\\s*,)' : '|(?=[\\s,.!]|$)') + '))(이랑|랑|하고|이하고|과|와|아|야|은|는|이는|이가|이|가|도)?(?=[\\s,.!]|$)[\\s,.!]*').exec(t); if (r) return { m, j: r[1] || '', rest: t.slice(r[0].length) }; }
  return null;
};
G.man28 = (text, W) => {
  if (!open(W)) return null; let t = String(text || '').trim().replace(FILL, ''), u = null; const L = mine(W), un = new RegExp('^(' + Object.values(NICK).join('|') + '|[1-4]\\s*분대|수색조|박격포반)(?:에|의|는|은)?\\s+').exec(t);
  let h = head(t, L); if (!h && un) { const id = Object.keys(NICK).find(i => NICK[i] === G.nick(un[1].replace(/\s/g, ''))); h = head(t.slice(un[0].length), L.filter(m => m.s.id === id), 1); u = id; } if (!h) return null;
  const A = [h.m]; while (h.rest) { const n = head(h.rest, L); if (!n || A.includes(n.m)) break; if (OBJ.test(n.rest) || HELP.test(n.rest)) break; A.push(n.m); h = n; }
  const rest = h.rest.trim(); if (OBJ.test(rest) || HELP.test(rest) && A[0].state === 'down') return null; return { A, rest, u };
};
// ---------- 말하기: 화면 글과 목소리가 같은 문장이다 ----------
const V4 = { 1: 0, 3: 2, 5: 4 }; // 이름이 든 문장은 네 목소리로만 녹음했다
const voice = (m, vo) => Object.create(m, { state: { value: 'ok' }, vo: { value: vo ?? m.vo } });
S.sayM = function (m, keys, pri = 1, o = {}) {
  if (this.over || !m) return; const s = m.s, P = [].concat(keys).map(k => Array.isArray(k) ? G.line(k[0], .6, k[1]) : L28.F[k] ? pick(L28.F[k]) : G.hasLine(k) ? G.line(k, .6) : k).filter(Boolean); if (!P.length) return; const text = P.join(' ');
  this.rec(s, '보고', `${m.name}: ${text}`, o.R); this.log(s.id, `${s.name} ${m.name}`, text); this.fx.push({ k: 'said', s, m, text }); const Q = this.voice, v = { s, m: voice(m, o.vo), parts: P, pri, t: this.t }; let i = Q.length; while (i > 0 && !Q[i - 1].hq && (Q[i - 1].pri || 0) < pri) i--; Q.splice(i, 0, v);
};
// 전사: 분대의 다른 병사가 이름을 말한다. 분대에 남은 사람이 없으면 아무도 대답하지 않는다
const dead28 = (sim, m, R) => { const l = sim.ok(m.s).filter(o => o !== m && o.state === 'ok'), o = l.find(o => !(o.vo in V4)) || l[0]; if (o) sim.sayM(o, [L28.kia(m.name)], 3, { R, vo: V4[o.vo] ?? o.vo }); return !!o; };
const stateOf = (sim, m) => m.panic || m.sup > .7 ? 's28pan' : m.mag <= 0 && m.mags <= 0 ? 's28dry' : m.tgt || sim.t - (m.fireT ?? -99) < 4 && m.fireT > 0 ? 's28fire' : m.hurt ? 's28lh' : m.mags < 2 ? 's28low' : 's28ok';
// ---------- 명령 읽기 ----------
const ANY = ['nade', 'smoke', 'pzf', 'aid', 'dstrike', 'drecon', 'dback', 'halt'], GO = ['move', 'attack', 'clear', 'recon', 'defend', 'ambush', 'climb'], BACK = /복귀|돌아\s*(?:와|가)|합류|분대로|원위치/;
const nest = (W, m) => M.nests.filter(n => !n.gone).sort((a, b) => hyp(a.x - m.x, a.z - m.z) - hyp(b.x - m.x, b.z - m.z))[0];
// 갈 곳이나 쏠 곳을 한 점으로 바꾼다
const spot = (W, m, p) => {
  if (!p) return null; let x = p.x, z = p.y; if (p.rel) { x = m.x + p.rel[0]; z = m.z + p.rel[1]; } if (p.fwd) { x = m.x + Math.sin(M.hdg) * p.fwd; z = m.z + Math.cos(M.hdg) * p.fwd; } if (p.trench) { const n = G.trenchNear(m.x, m.z, p.foe ? 260 : 120); if (n) { x = n[0]; z = n[1]; } }
  const e = /^표적 (\d+)$/.exec(p.name || ''), v = e && W.view.enemies.find(k => k.n === +e[1]); if (v) { const f = !v.ar && W.fixOn(p.name) || v; x = f.x; z = f.y; } if (x === undefined || z === undefined) return null;
  if (p.mod) { const dx = x - m.x, dz = z - m.z, d = hyp(dx, dz) || 1, k = (p.r || 8) * .4 + 9, g = p.mod === '앞' ? -1 : 1; if (p.mod === '옆') { x += -dz / d * k; z += dx / d * k; } else { x += dx / d * k * g; z += dz / d * k * g; } }
  return { x: clamp(x, 4, M.MW - 4), z: clamp(z, 4, M.MD - 4), name: p.name || '그곳', e: v || null, b: p.b };
};
const foe = (W, m, R = 110) => { const e = W.view.enemies.filter(e => !e.gone && W.t - e.lt < 60 && hyp(e.x - m.x, e.y - m.z) < R).sort((a, b) => hyp(a.x - m.x, a.y - m.z) - hyp(b.x - m.x, b.y - m.z))[0]; return e && { x: e.x, z: e.y, name: '표적 ' + e.n, e }; };
// 한 병사의 할 일 목록. 못 하면 까닭(대사 이름)을 돌려준다
const plan = (W, m, rest) => {
  const s = m.s, t = rest.replace(/^(?:너|네가|니가|혼자|혼자서)\s+/, ''); if (BACK.test(t) && !/본부|기지|드론/.test(t)) return { q: [{ k: 'home' }], a: 's28back' };
  let x = `${NICK[s.id]} ${t}`; if (/초소/.test(x) && !/\d\s*번\s*초소/.test(x) && !W.T.places.some(p => /초소/.test(p.name) && x.includes(p.name))) { const n = nest(W, m); if (n) x = x.replace(/초소/, n.no + '번 초소'); }
  const P = W.read9(x), g = P?.find(g => g.ids?.includes(s.id)); if (!g) return { no: 'nomean' }; if (g.report || g.why) return { ask: g, t }; if (g.need || !g.steps?.length) return { no: g.need?.w || /장소|어디/.test(g.need?.why || '') ? 'where' : 'nomean', g };
  const Q = []; let a = null; for (const q of g.steps) { const p = spot(W, m, q.place); let k = q.act, r = null;
    if (/유탄/.test(t) && !/수류탄/.test(t) && ['cover', 'suppress', 'fire', 'attack', 'nade'].includes(k)) k = 'gl'; else if (/저격/.test(t) && ['cover', 'snipe'].includes(k)) k = 'snipe'; else if (k === 'cover' && q.unit && !p) { const u = W.byId[q.unit], c = u && W.mid(u); if (!c) return { no: 's28no', g }; Q.push({ k: 'go', x: c.x, z: c.z, name: u.name, st: 1, u }); a ||= 'q_cover'; continue; } else if (['cover', 'suppress', 'fire'].includes(k)) k = 'fire';
    if (k === 'halt') { Q.push({ k: 'hold' }); a ||= 'q_halt'; continue; }
    if (k === 'nade') { if (!(m.nade > 0)) return { no: 's28ndno', g }; r = p || foe(W, m, 90); if (!r) return { no: 'notgt', g }; a ||= 's28nade'; }
    else if (k === 'gl') { if (!(m.gl > 0)) return { no: 's28glno', g }; r = p || foe(W, m, 150); if (!r) return { no: 'notgt', g }; a ||= 's28gl'; }
    else if (k === 'smoke') { if (!(m.smk > 0)) return { no: 's28smno', g }; r = p || (s.thr && { x: (m.x + s.thr.x) / 2, z: (m.z + s.thr.z) / 2, name: '앞쪽' }); if (!r) return { no: 'where', g }; a ||= 's28smk'; }
    else if (k === 'pzf') { if (!(m.pz > 0)) return { no: 's28pzno', g }; r = p || foe(W, m, 180); if (!r) return { no: 'notgt', g }; a ||= 'q_pz'; }
    else if (k === 'snipe') { if (m.w.g !== 'sr') return { no: 's28srno', g }; r = p || foe(W, m, 190); if (!r) return { no: 'notgt', g }; a ||= 'q_snipe'; }
    else if (k === 'fire') { r = p || foe(W, m, 150); if (!r) return { no: 'notgt', g }; if (m.mag <= 0 && m.mags <= 0) return { no: 's28dry', g }; a ||= 's28fireat'; }
    else if (k === 'dstrike' || k === 'drecon') { if (!m.dop) return { no: 's28drno', g }; if (!(s.dr > 0)) return { no: 's28nodr', g }; Q.push({ k: 'dr', q }); a ||= k; continue; } else if (k === 'dback') { Q.push({ k: 'dr', q }); a ||= 'dback'; continue; }
    else if (k === 'aid') { const V = W.men.filter(v => !v.side && v !== m && v.state === 'down' && !v.stable && near(v, m) < 130), v = V.find(v => t.includes(v.name)) || V.sort((a, b) => near(a, m) - near(b, m))[0]; if (!v) return { no: 's28nohurt', g }; Q.push({ k: 'aid', v }); a ||= 's28aid'; continue; }
    else if (k === 'retreat') { const T = s.thr || { x: m.x + Math.sin(M.hdg) * 50, z: m.z + Math.cos(M.hdg) * 50 }, d = near(m, T) || 1; r = p || { x: m.x + (m.x - T.x) / d * 35, z: m.z + (m.z - T.z) / d * 35, name: '뒤쪽' }; Q.push({ k: 'go', ...r, run: 2, st: 1 }); a ||= 'q_retreat'; continue; }
    else if (GO.includes(k)) { if (!p && ['defend', 'ambush'].includes(k)) { Q.push({ k: 'hold', cv: 1 }); a ||= 'q_defend'; continue; } r = p || (k === 'attack' || k === 'recon' ? foe(W, m) : null); if (!r) return { no: k === 'attack' ? 'notgt' : 'where', g }; if (k === 'attack' && r.e) Q.push({ k: 'fire', ...r, cl: 1 }); else Q.push({ k: 'go', ...r, st: k === 'recon' ? 0 : 1, qt: q.quiet || k === 'recon' ? 1 : 0, run: q.fast ? 2 : 0, see: k === 'recon' ? 1 : 0, atk: k === 'attack' ? 1 : 0 }); a ||= { attack: 'q_attack', clear: 'q_attack', recon: 'q_recon', defend: 'q_defend', ambush: 'q_defend' }[k] || 'q_move'; continue; }
    else if (k === 'join' || k === 'merge') { const u = q.unit && W.byId[q.unit]; if (!u || u === s) return { q: [{ k: 'home' }], a: 's28back', g }; const c = W.mid(u); Q.push({ k: 'go', x: c.x, z: c.z, name: u.name, st: 1, u }); a ||= 'q_move'; continue; }
    else return { no: 's28no', g };
    const ar = r.e?.ar?.state === 'ok' ? r.e.ar : null; Q.push({ k, ...r, ar }); }
  return { q: Q, a, g };
};
// ---------- 명령 내리기 ----------
const join = m => { const o = m.so; if (!o) return; m.so = null; m.s.n28 = Math.max(0, (m.s.n28 || 1) - 1); }, leave = (m, o) => { if (!m.so) m.s.n28 = (m.s.n28 || 0) + 1; if (m.task) { if (m.task.v) m.task.v.drag = false; m.task = m.anim = null; } m.so = o; m.sn28 = o.R || 1; m.goal = m.path = null; m.hold = 0; m.win = null; m.guard = null; };
const AMT = [[/수류탄/, 'nade', '수류탄', '개'], [/유탄/, 'gl', '유탄', '발'], [/판처/, 'pz', '판처', '발'], [/연막/, 'smk', '연막탄', '개'], [/탄약|총알|실탄|탄창/, 'mags', '탄창', '개']];
const order = (sim, m, rest, R, one) => {
  const s = m.s, say = (k, p = 1) => sim.sayM(m, k, p, { R }); if (m.state === 'dead' || m.state === 'down' || !rest) R.g.push({ ids: [s.id], steps: [], report: true, man: m.name }); if (m.state === 'dead') { dead28(sim, m, R); return; } if (m.state === 'down') return say(rest ? 's28down' : 's28hurt', 2);
  if (!rest || /^(?:들리|들려|응답|나와|대답|말해|보고)\S*$/.test(rest)) return say(['s28hi', stateOf(sim, m)]);
  const P = plan(sim, m, rest), crew = CREW.includes(s.id) && !P.ask && P.q?.[0]?.k !== 'home'; if (P.q?.[0]?.k === 'home' && !P.g) P.g = { steps: [{ act: 'join', place: null, unit: s.id }] }; if (crew && P.no) P.no = 's28crew'; if (P.g) R.g.push({ ...P.g, ids: [s.id], man: m.name, R });
  if (P.ask) { if (/어디/.test(rest)) return say([['pos', sim.nearP(m.x, m.z)], stateOf(sim, m)]); const a = /몇|얼마|남|있/.test(rest) && AMT.find(a => a[0].test(rest)); if (a) { const n = m[a[1]] || 0, x = n ? `${a[2]} ${n}${a[3]} 남았습니다.` : `${J(a[2], '이', '가')} 없습니다.`; sim.view.log.push({ t: sim.t, from: 'ASK', name: m.name, text: x, k: ++sim.k }); sim.rec(s, '대답', `${m.name}: ${x}`, R); sim.fx.push({ k: 'fail', info: 1, s, name: m.name, text: x }); return; } return say(stateOf(sim, m)); }
  if (P.no) { say(P.no); return sim.rec(s, '실패', `${m.name}: ${J('명령', '을', '를')} 이행하지 못함`, R); }
  if (crew || m.state === 'ride') return say(m.state === 'ride' ? 's28no' : 's28crew'); if (m.lock || m.cl || m.cb) { if ((one || 0) < 6) return sim.later(1, () => order(sim, m, rest, R, (one || 0) + 1)); return say('s28cant'); }
  say(P.a || 'yes'); if (P.q[0].k === 'home' && !m.so) return; leave(m, { q: P.q, R, t0: sim.t, k0: m.kills }); sim.rec(s, '개인 명령', `${m.name}: ${P.q.map(q => ({ home: '분대로 복귀', hold: '현 위치 대기', go: `${q.name || ''} 이동`, nade: `${q.name}에 수류탄`, gl: `${q.name}에 유탄`, smoke: `${q.name}에 연막탄`, pzf: `${q.name}에 판처파우스트`, snipe: `${q.name} 저격`, fire: `${q.name} 사격`, dr: '드론', aid: q.v ? `${q.v.name} 치료` : '' }[q.k])).join(', 이어서 ')}. 분대의 나머지는 하던 일을 이어 감`, R);
};
const sd0 = S.send; S.send = function (text, via = '', H) {
  const K = G.man28(text, this); if (!K) return sd0.call(this, text, via, H); this.log('CO', '중대장', text); this.fx.push({ k: 'radio' }); this.ordP = this.ordT ?? -99; this.ordT = this.t; this.lastText = text; const R = this.cR = { n: this.hist.length + 1, t: this.t, text, via, raw: H?.raw, g: [], log: [] }; this.hist.push(R);
  K.A.forEach((m, i) => this.later(.7 + i * .9, () => { if (!this.over) try { order(this, m, K.rest, R); } catch (e) { G.err28 = e; this.fail(m.s, '명령을 이해하지 못했습니다. 다시 불러 주십시오', { R }); } }));
};
const te0 = S.tell; S.tell = function (P) { return P.some(g => g.man) ? P.map(g => g.man ? te0.call(this, [g]).replace(this.byId[g.ids[0]]?.name || ' ', g.man) : te0.call(this, [g])).join('. ') : te0.call(this, P); };
// ---------- 분대의 판단에서 뺀다 ----------
let IN = null; const within = (k, f = S[k]) => { S[k] = function (s, ...a) { if (!s?.n28) return f.call(this, s, ...a); const p = IN; IN = s; try { return f.call(this, s, ...a); } finally { IN = p; } }; };
const ok0 = S.ok; S.ok = function (s) { const l = ok0.call(this, s); return IN === s && s.n28 ? l.filter(m => !m.so) : l; };
const ld0 = S.leader; S.leader = function (s) { if (IN !== s || !s.n28) return ld0.call(this, s); IN = null; try { return ld0.call(this, s); } finally { IN = s; } };
const md0 = S.mid; S.mid = function (s) { if (!s.n28 || IN === s) return md0.call(this, s); const l = ok0.call(this, s).filter(m => !m.so); if (!l.length) return md0.call(this, s); return { x: l.reduce((a, m) => a + m.x, 0) / l.length, z: l.reduce((a, m) => a + m.z, 0) / l.length }; };
const as0 = S.assign; S.assign = function (s, st, app, ...a) { if (s?.n28 && !app && !s.side && st.some(q => !G.SOFT.has(q.act))) for (const m of s.men) if (m.so?.stay) { m.so.q = [{ k: 'home' }]; m.so.stay = 0; } return as0.call(this, s, st, app, ...a); };
within('brain'); within('post'); within('assign'); within('garrison'); const ki0 = S.keepIn; S.keepIn = function (m, ...a) { return m.so ? false : ki0.call(this, m, ...a); };
// 혼자 움직이는 병사는 분대의 사격 방침과 표적 대신 자기 명령을 따른다
const mn0 = S.man; S.man = function (m, dt) {
  const o = m.so; if (!o || m.state !== 'ok') return mn0.call(this, m, dt); const s = m.s, K = ['step', 'snipe', 'supp', 'duck', 'roe', 'df'], v = K.map(k => s[k]); s.step = null; s.snipe = o.snp || null; s.supp = o.supp || null; s.duck = 0; if (o.fire) { s.roe = 'free'; s.df = this.t + 1; } const set = K.map(k => s[k]);
  try { return mn0.call(this, m, dt); } finally { K.forEach((k, i) => { if (k === 'supp' && !s.supp && o.supp) o.supp = null; if (s[k] === set[i] || k !== 'roe') s[k] = v[i]; }); }
};
// ---------- 한 사람 몫의 움직임 ----------
const sees = (m, q, up = 1.05) => { const d = hyp(q.x - m.x, q.z - m.z), l = M.los(m.x, M.h(m.x, m.z) + (m.up || 0) + up, m.z, q.x, M.h(q.x, q.z) + 1.2, q.z); return d < m.w.rg * .95 && l >= 0 && l < 1.8; };
// 간다: 1 도착, 0 가는 중, -1 못 감
const walk = (sim, m, q, x, z, tol, run, why) => {
  const t = sim.t, d = hyp(m.x - x, m.z - z); if (d <= tol) { if (m.goal && m.why === why) m.goal = m.path = null; return 1; } if (q.bd === undefined || d < q.bd - 1) { q.bd = d; q.bt = t; } if (t - q.bt > 24) return -1; if (m.panic || m.sup > .85) { q.bt += .15; return 0; }
  if (m.anim && m.anim !== 'throw') m.anim = null; if (m.task && !m.task.k && m.task.v) return 0; if (!m.goal || m.why !== why || hyp(m.goal.x - x, m.goal.z - z) > 3) { m.hold = 0; m.goal = m.path = null; sim.go(m, x, z, run, why); } return 0;
};
const fin = (sim, m, keys) => { const o = m.so; o.q.shift(); o.supp = o.snp = null; o.fire = 0; if (o.q.length) return; const k = m.kills - o.k0; if (keys) sim.sayM(m, [...(k > 0 && !o.stay ? [['got', Math.min(10, k)]] : []), ...[].concat(keys)], 1, { R: o.R }); if (k > 0) sim.rec(m.s, '결과', `${J(m.name, '이', '가')} 적 ${k}명 쓰러뜨림`, o.R); if (!o.stay) o.q = [{ k: 'home' }]; };
const bad = (sim, m) => { const o = m.so; o.q = [{ k: 'home' }]; o.supp = o.snp = null; o.fire = o.stay = 0; sim.sayM(m, 's28cant', 1, { R: o.R }); sim.rec(m.s, '실패', `${J(m.name, '이', '가')} 명령을 이행하지 못하고 분대로 복귀`, o.R); };
const ring = (q, m, r) => { const d = hyp(m.x - q.x, m.z - q.z) || 1; return M.nearWalk(q.x + (m.x - q.x) / d * r, q.z + (m.z - q.z) / d * r); };
const mates = (sim, m, q, r) => sim.men.some(o => !o.side && o !== m && o.state !== 'dead' && o.state !== 'off' && sim.nearGo(o, q, r));
// 던질 만한 거리까지 다가간다. 던져도 되면 1
const reach = (sim, m, q, far, to, r) => { const t = sim.t, d = hyp(m.x - q.x, m.z - q.z); q.t0 ??= t; if (d > far || sim.inb(m) >= 0) { q.w ??= ring(q, m, to); const k = walk(sim, m, q, ...q.w, 1.2, d > 70 && m.sup < .2 ? 1.5 : 2, '개인 명령: 던지러 감'); if (k > 0 && hyp(m.x - q.x, m.z - q.z) > far) { q.w = null; q.n = (q.n || 0) + 1; if (q.n > 3) return -1; } return k < 0 ? -1 : 0; } if (m.sup > .8 || m.panic) return 0; if (r && mates(sim, m, q, r)) { q.c0 ??= t; return t - q.c0 > 12 ? -1 : 0; } return 1; };
const DO = {
  home(sim, m, q, o) { const s = m.s, l = ok0.call(sim, s).filter(k => !k.so); if (!l.length) { o.q = []; o.stay = 1; return; } const c = sim.mid(s); if (near(m, c) < 13 || l.some(k => near(k, m) < 5) && near(m, c) < 22) { join(m); m.sn28 = 0; m.hold = 0; if (m.goal) m.goal = m.path = null; if (!s.step || s.step.act === 'defend') sim.cover(m, c.x, c.z, 9, s.thr, '분대로 복귀'); return; } if (!q.w || hyp(q.w.x - c.x, q.w.z - c.z) > 8) { const w = M.nearWalk(c.x, c.z); q.w = { x: c.x, z: c.z, p: w }; q.bd = undefined; } if (walk(sim, m, q, ...q.w.p, 2, near(m, c) > 45 || s.step ? 2 : 1.5, '개인 명령: 분대로 복귀') < 0) { q.bd = undefined; q.n = (q.n || 0) + 1; if (q.n > 3) { join(m); m.sn28 = 0; } } },
  hold(sim, m, q, o) { if (!q.on) { q.on = 1; m.goal = m.path = null; sim.cover(m, m.x, m.z, q.cv ? 12 : 4, m.s.thr, '개인 명령: 현 위치 대기'); } o.stay = 1; if (o.q.length > 1) o.q.shift(); },
  go(sim, m, q, o) { if (q.u) { const c = sim.mid(q.u); q.x = c.x; q.z = c.z; } if (!q.w || q.u && hyp(q.w[0] - q.x, q.w[1] - q.z) > 14) { const b = q.b >= 0 ? M.buildings[q.b] : null; q.w = M.nearWalk(b ? b.x : q.x, b ? b.z : q.z); q.bd = undefined; } const hot = m.sup > .15 || sim.t - m.s.contactT < 8, k = walk(sim, m, q, ...q.w, q.u ? 9 : 2.2, q.qt ? 3 : q.run || (hot ? 2 : 1.5), q.qt ? '개인 명령: 정찰' : '개인 명령: 이동'); if (k < 0) return bad(sim, m); if (!k) return;
    if (q.see) { q.t1 ??= sim.t; if (sim.t - q.t1 < 5) return; const V = [...m.vis.keys()].filter(e => e.side && e.state === 'ok').length; return fin(sim, m, V ? [['n', Math.min(10, V)], 's28back'] : ['quiet', 's28back']); } const last = o.q.length < 2; if (last) { o.stay = 1; sim.cover(m, m.x, m.z, 6, m.s.thr, '개인 명령: 현 위치 대기'); if (q.atk) { o.fire = 1; } } const f = o.fire; fin(sim, m, last ? 's28stay' : null); o.fire = f; },
  nade(sim, m, q) { const t = sim.t; if (q.e && !q.ar && !q.end) { const f = sim.fixOn(q.name); if (f && hyp(f.x - q.x, f.y - q.z) > 2) { q.x = f.x; q.z = f.y; q.w = null; } } if (q.end) { if (t > q.end) fin(sim, m, 's28thrown'); return; } const k = reach(sim, m, q, 26, 21, 11.5); if (k < 0) return bad(sim, m); if (!k) return; m.nade--; m.goal = m.path = null; m.hold = t + 3; m.anim = 'throw'; m.animT = t; m.cd = 1.6; m.face = m.dir = Math.atan2(q.x - m.x, q.z - m.z); const o = sim.sct((1.1 - m.aim) * 2.4, 3); sim.nades.push({ x: m.x, z: m.z, tx: q.x + o[0], tz: q.z + o[1], t0: t + .5, land: t + 1.9, boom: t + 3.1, side: m.side, by: m }); sim.shout(m, '수류탄 던진다!'); sim.note(m, '중대장의 명령으로 수류탄을 던졌다'); q.end = t + 4.2; },
  smoke(sim, m, q) { const t = sim.t; if (q.end) { if (t > q.end) fin(sim, m, 's28smkd'); return; } const k = reach(sim, m, q, 30, 25, 0); if (k < 0) return bad(sim, m); if (!k) return; m.goal = m.path = null; m.hold = t + 2; sim.toss9(m, q.x, q.z, 'pin'); q.end = t + 2.6; },
  gl(sim, m, q) { const t = sim.t; if (q.end) { if (t > q.end) fin(sim, m, 's28done'); return; } const d = hyp(m.x - q.x, m.z - q.z); if (!q.p && !(d > 26 && d < 150 && sees(m, q))) { q.p = sim.spotFor(m.s, q.x, q.z, 30, 140, 70); if (!q.p) return bad(sim, m); } if (q.p && !q.at) { const k = walk(sim, m, q, ...q.p, 1.5, 2, '개인 명령: 사격 자리로'); if (k < 0) return bad(sim, m); if (!k) return; q.at = 1; } if (m.sup > .8 || m.panic) return; if (mates(sim, m, q, 12)) { q.c0 ??= t; if (t - q.c0 > 10) bad(sim, m); return; } m.goal = m.path = null; m.gl--; m.glT = t + 8; m.cd = 1.8; m.fireT = t; m.face = m.dir = Math.atan2(q.x - m.x, q.z - m.z); const D = hyp(m.x - q.x, m.z - q.z), T = t + .5 + D / 48, o = sim.sct((1.3 - m.aim) * (1 + D * .03), 5); sim.fx.push({ k: 'gl', m, x: q.x, z: q.z }); sim.nades.push({ x: m.x, z: m.z, tx: q.x + o[0], tz: q.z + o[1], t0: t, land: T, boom: T, side: m.side, by: m, gl: 1, warn: true }); sim.shout(m, '유탄 나간다!', .7); sim.note(m, '중대장의 명령으로 유탄을 쏘았다'); m.gln = (m.gln || 0) + 1; q.end = T + 1.4; },
  pzf(sim, m, q) { const t = sim.t; if (q.sh) { if (m.task?.k === 'pz') return; if (m.pz === q.n0) { if ((q.re = (q.re || 0) + 1) > 4) return bad(sim, m); q.sh = 0; q.nx = t + 2; return; } q.end ??= t + 2.4; if (t > q.end) fin(sim, m, 's28done'); return; } if (t < (q.nx || 0)) return; if (q.ar) { const f = sim.armorFace(q.ar, m.x, m.z); q.x = f[0]; q.z = f[1]; } const d = hyp(m.x - q.x, m.z - q.z); if (!q.at && !(d > 24 && d < 200 && sees(m, q))) { q.p ??= sim.pzSpot(m.s, [m], m, q.x, q.z, 60) || (d > 190 ? ring(q, m, 150) : null); if (!q.p) return bad(sim, m); const k = walk(sim, m, q, ...q.p, 1.2, 2, '개인 명령: 발사 자리로'); if (k < 0) return bad(sim, m); if (!k) return; if (!sees(m, q) && !q.r2) { q.r2 = 1; q.p = undefined; return; } } q.at = 1; if (m.sup > .8 || m.panic) return; if (mates(sim, m, q, 13)) { q.c0 ??= t; if (t - q.c0 > 10) bad(sim, m); return; } q.n0 = m.pz; q.sh = 1; m.goal = m.path = null; m.task = { k: 'pz', v: m, x: q.x, z: q.z, t0: t }; },
  fire(sim, m, q, o) { const t = sim.t, R = q.cl ? Math.min(70, m.w.rg) : m.w.rg * .9, d = hyp(m.x - q.x, m.z - q.z); if (!q.at) { if (!(d < R && sees(m, q))) { q.p ??= (d < 190 && !q.cl ? sim.spotFor(m.s, q.x, q.z, 20, R, 70) : null) || ring(q, m, Math.min(R * .8, 90)); const k = walk(sim, m, q, ...q.p, 1.5, 2, '개인 명령: 사격 자리로'); if (k < 0) return bad(sim, m); if (!k) return; if (!sees(m, q) && (q.n = (q.n || 0) + 1) < 3) { q.p = ring(q, m, Math.max(18, d * .6)); q.bd = undefined; return; } } q.at = t; q.k0 = m.kills; o.fire = 1; if (!m.goal) sim.cover(m, m.x, m.z, 3, { x: q.x, z: q.z }, '개인 명령: 사격'); } o.fire = 1; o.supp = { x: q.x, z: q.z, end: t + 4 }; const E = sim.men.some(e => e.side && e.state === 'ok' && e.seen && hyp(e.x - q.x, e.z - q.z) < 18); if (E) q.sn = t; if (t - q.at > 26 || t - q.at > 11 && t - (q.sn ?? q.at) > 7 || m.mag <= 0 && m.mags <= 0) fin(sim, m, m.mag <= 0 && m.mags <= 0 ? ['s28dry', 's28back'] : 's28done'); },
  snipe(sim, m, q, o) { const t = sim.t; if (!q.at) { if (!sees(m, q)) { q.p ??= sim.spotFor(m.s, q.x, q.z, 40, 190, 70); if (!q.p) { sim.sayM(m, ['nosee', 's28back'], 1, { R: o.R }); o.q = [{ k: 'home' }]; return; } const k = walk(sim, m, q, ...q.p, 1.2, 1, '개인 명령: 저격 자리로'); if (k < 0) return bad(sim, m); if (!k) return; } q.at = t; q.k0 = m.kills; m.goal = m.path = null; } o.fire = 1; o.snp = { x: q.x, z: q.z, r: 42 }; if ([...m.vis.keys()].some(e => e.side && e.state === 'ok' && hyp(e.x - q.x, e.z - q.z) < 42)) q.sn = t; if (m.kills > q.k0 && t - (q.sn ?? q.at) > 6 || t - q.at > 40 && t - (q.sn ?? q.at) > 10) fin(sim, m, 's28done'); },
  aid(sim, m, q) { const v = q.v; if (v.state !== 'down' || v.stable) return fin(sim, m, v.state === 'dead' ? 's28cant' : 's28done'); if (m.task?.v === v) return; q.n = (q.n || 0) + 1; if (q.n > 6) return bad(sim, m); if (v.help && v.help !== m && v.help.task?.v === v && v.help.state === 'ok') return fin(sim, m, 's28back'); m.hold = 0; m.goal = m.path = null; v.skip = 0; m.task = { v, st: 0, ord: 1 }; v.help = m; },
  dr(sim, m, q) { q.q = { ...q.q }; if (q.on) { if (sim.t > q.on) fin(sim, m, null); return; } sim.drone(m.s, q.q); q.on = sim.t + 2.4; },
};
const st0 = S.step; S.step = function (dt) {
  const r = st0.call(this, dt); if (this.over) return r; if ((this.so28 = (this.so28 || 0) - dt) > 0) return r; this.so28 = .25;
  for (const s of this.squads) if (s.n28) for (const m of s.men) { const o = m.so; if (!o) continue; if (m.state !== 'ok') { join(m); continue; } if (m.lock || m.cl || m.fl) continue; const q = o.q[0]; try { if (q) DO[q.k](this, m, q, o); else if (!o.stay) o.q = [{ k: 'home' }]; } catch (e) { G.err28 = e; join(m); } } return r;
};
// ---------- 명령받은 병사가 쓰러졌을 때 ----------
const sy0 = S.say; S.say = function (s, parts, ...a) { if (this.mu28 === s && /^(?:kia|cas)$/.test([].concat(parts?.[0])[0])) return; return sy0.call(this, s, parts, ...a); };
const hu0 = S.hurt; S.hurt = function (e, ...a) {
  const o = e.so, w = !e.side && e.state === 'ok' && o && o.q[0]?.k !== 'home' && !o.done; if (!w) return hu0.call(this, e, ...a); const p = this.mu28; this.mu28 = e.s; let r; try { r = hu0.call(this, e, ...a); } finally { this.mu28 = p; }
  if (e.state === 'down') { const R = o.R; join(e); this.rec(e.s, '실패', `${J(e.name, '이', '가')} 다쳐서 명령을 이행하지 못함`, R); this.later(.9, () => { if (e.state === 'down') this.sayM(e, 's28hit', 3, { R }); }); } return r;
};
const di0 = S.die; S.die = function (e, ...a) {
  const R = !e.side && !M.isC && (e.so?.R || e.sn28); if (!R) return di0.call(this, e, ...a); const p = this.mu28; this.mu28 = e.s; try { di0.call(this, e, ...a); } finally { this.mu28 = p; }
  if (e.state !== 'dead') return; if (e.so) join(e); e.sn28 = 0; this.rec(e.s, '실패', `명령을 받은 ${J(e.name, '이', '가')} 전사함`, R.log ? R : undefined); this.later(1, () => { if (!this.over) dead28(this, e, R.log ? R : undefined); });
};
// ---------- 마이크 ----------
const lx0 = G.lexicon; G.lexicon = sim => { const X = lx0(sim); if (!open(sim)) return X; const N = new Set(mine(sim).map(m => m.name)); return { ...X, words: X.words.map(w => w.cls === 'J' && w.id === 'x' && N.has(w.say[0]) ? { ...w, id: 'm:' + w.say[0], say: [...w.say, w.say[0] + '아', w.say[0] + '야'] } : w) }; };
const hg = s => s.replace(/[^가-힣]/g, ''), UN = Object.values(NICK);
// 들린 글의 앞머리가 병사 이름과 소리가 같은지 본다
const ear = (r, sim) => {
  const f = String(r.free || '').trim().replace(FILL, ''), K = G.man28(f, sim); if (K) return { A: K.A, rest: K.rest }; const um = new RegExp('^(' + UN.join('|') + ')\\s+').exec(f), t = um ? f.slice(um[0].length) : f, L = mine(sim).filter(m => !um || NICK[m.s.id] === um[1]), bw = (r.words || []).slice(0, um ? 2 : 1).find(w => /^m:/.test(w.id || '')), B = []; let c = hg(t); if (c.length < 3) return null;
  const w1 = t.split(/[\s,.]+/)[0], kn = !bw && hg(w1).length > 1 && G.say28.known(w1, sim).length === 0; if (kn) return null; for (const m of L) { let b = 9, n = 3; for (const k of [3, 2, 4]) { if (c.length < k) continue; const d = G.soundLike(c.slice(0, k), m.name) + (k === 3 ? 0 : .08); if (d < b) { b = d; n = k; } } B.push([b - (bw?.id === 'm:' + m.name ? .25 : 0), m, n]); } B.sort((a, b) => a[0] - b[0]); const b = B[0]; if (!b || b[0] > .22 || B[1] && B[1][0] - b[0] < .05) return null;
  // 29a: "바보 정미소"를 "박보성"으로 듣지 않는다. 첫 낱말이 부대 이름과 비슷하고 병사 이름은 다음 낱말까지 걸쳐야 맞을 때는 부대로 본다
  if (!um && b[0] > .05 && b[2] > hg(w1).length && hg(w1).length > 1 && G.orders29a?.like(hg(w1), sim)) return null;
  let i = 0, n = 0; while (i < t.length && n < b[2]) if (/[가-힣]/.test(t[i++])) n++; const rest = t.slice(i).replace(new RegExp('^\\s*' + RK + '?(?:아|야|이|은|는|가|도)?(?=[\\s,.!]|$)[\\s,.!]*'), '').trim(); if (OBJ.test(rest) || HELP.test(rest) && b[1].state === 'down') return null; return { A: [b[1]], rest };
};
const wo0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !open(sim)) return wo0(r, sim); let K = null; try { K = ear(r, sim); } catch (e) { G.err28 = e; } if (!K) return wo0(r, sim); const out = t => ({ text: t, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }), nm = K.A.map(m => m.name).join(', '); if (!K.rest) return out(nm); if (/^(?:이제|그만|다시|빨리|\s)*(?:(?:분대|군대|본대|분|부대|원래\s*자리)(?:로)+\s*)?(?:복귀|돌아\s*(?:와|가)|합류|원위치)\S*$/.test(K.rest)) return out(nm + ', 분대로 복귀');
  const u = NICK[K.A[0].s.id]; try { const w = (r.words || []), i = w.findIndex(w => /^m:/.test(w.id || '')), U = { ...(w[0] || {}), cls: 'U', id: K.A[0].s.id }, q = wo0({ ...r, free: `${u} ${K.rest}`, words: [U, ...w.slice(i < 0 ? 0 : i + 1).filter(w => w.cls !== 'U' && !/^m:/.test(w.id || ''))] }, sim), x = !q.none && q.text && G.nick(q.text); if (x && x.startsWith(u) && sim.read9(x)?.length) return out(`${nm}, ${x.slice(u.length).replace(/^[\s,은는이가]+(?=\s|$)|^[\s,]+/, '').trim()}`); } catch (e) { G.err28 = e; } return out(`${nm}, ${K.rest}`);
};
})(window);
