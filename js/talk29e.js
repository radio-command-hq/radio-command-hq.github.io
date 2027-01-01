// 11.29 병사들의 말풍선 대화와 던지기 직전의 외침. text/talk29e.js의 말을 쓴다. 전투 규칙은 바꾸지 않는다
// 병사에 붙이는 값: m.d29e(대화 중), m.k29e(연막 까닭), m.sw29e(보초 교대 중). m.c29e(외친 때), m.mo29e(신음 횟수), 분대: s.t29e, s.f29e, s.l29e. 판: sim.y29e. 탄: n.y29e
(function (G) {
const S = G.Sim.prototype, M = G.M, D = G.DLG29e, SOLO = G.SOLO29e, E = G.NKD29e, ES = G.NKS29e, CRY = G.CRY29e, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), near = (a, b) => hyp(a.x - b.x, a.z - b.z);
const wrap = (n, f) => { const o = S[n]; if (!o) throw Error('talk29e: ' + n); S[n] = function (...a) { return f.call(this, o, ...a); }; };
// 최근에 쓴 말은 다시 고르지 않는다
const OLD = {}, pick = (L, k) => { const o = OLD[k] ||= [], A = L.filter(x => !o.includes(x)), v = (A.length ? A : L)[Math.random() * (A.length || L.length) | 0]; o.push(v); if (o.length > L.length * .7) o.shift(); return v; };
// 말풍선 하나. 긴 말은 조금 더 오래 띄운다 (main.js는 sayT부터 2.2초 동안 보여 준다)
const put = (sim, m, text, p) => { const K = m.s.tk ||= { t: -99, p: 0, k: {}, w: [], n: 0 }; K.t = sim.t; K.p = p; K.n++; m.say = text; m.sayT = sim.t + Math.max(0, Math.min(1.4, (text.length - 12) * .07)); sim.fx.push({ k: 'shout', m, text, p }); };

// ---------- 1. 던지거나 쏘기 직전의 외침: 확률이나 말 차례에 막히지 않고 늘 먼저 외친다 ----------
const cry = (sim, m, k) => { const L = CRY[k]?.[m.side && !M.isC ? 'n' : 'a'] || CRY[k]?.a; if (!L || m.state !== 'ok' || sim.t - (m.c29e ?? -9) < 1.2) return; m.c29e = sim.t; m.d29e = null; put(sim, m, pick(L, k + (m.side ? 1 : 0)), 3); };
// 예전 외침은 가끔만 나왔고 던진 뒤에 나오기도 했다. 아래에서 늘 외치므로 겹치지 않게 막는다
const WAS = new Set(['유탄 나간다!', '유탄 간다, 숙여!', '수류탄 던진다!', '까 넣는다, 숙여!', '수류탄 넣는다!', '섬광탄! 눈 감아!', 'C4 던진다! 다 숨어!', '연막 친다!', '연막 친다! 가서 데려와!', '연막 친다! 뒤로 빠져!', '연막 친다! 연기 끼면 뛰어!']);
wrap('shout', function (o, m, t, p) { if (WAS.has(t)) return; if (/^판처파우스트 나간다/.test(t)) return; return o.call(this, m, t, p); });
if (S.toss9) wrap('toss9', function (o, m, x, z, k) { m.k29e = k; return o.call(this, m, x, z, k); });
const LAG = .45; // 유탄은 외치고 0.45초 뒤에 나간다. 수류탄은 팔을 휘두르는 0.5초가 이미 있어 늦추지 않는다
const calls = sim => {
  for (const m of sim.men) { const k = m.task; if (k?.k === 'pz' && k.t1 && !k.y29e) { k.y29e = 1; cry(sim, m, m.pz > 0 ? 'pz' : 'rpg'); } }
  for (const n of sim.nades) { if (n.y29e || n.k4 || n.back) continue; n.y29e = 1; const m = n.by; if (!m?.s?.men?.includes(m) || n.land < sim.t) continue; cry(sim, m, n.c4 ? 'c4' : n.gl ? 'gl' : 'frag');
    if (!n.gl || sim.learn || M.isC) continue; const i = sim.fx.findIndex(f => f.k === 'gl' && f.m === m); if (i < 0) continue; const f = sim.fx.splice(i, 1)[0]; n.t0 += LAG; n.land += LAG; n.boom += LAG; m.cd = Math.max(m.cd || 0, LAG + 1);
    sim.later(LAG, () => { if (m.state === 'ok') { n.x = m.x; n.z = m.z; sim.fx.push(f); return; } const j = sim.nades.indexOf(n); if (j >= 0) { sim.nades.splice(j, 1); m.gl++; } }); } // 외치다 쓰러지면 쏘지 못한다
  for (const n of sim.flashes || []) { if (n.y29e) continue; n.y29e = 1; const m = n.by; if (!m?.s?.men) continue; cry(sim, m, n.sm ? { aid: 'aid', back: 'back', go: 'go' }[m.k29e] && !m.side ? m.k29e : 'smoke' : 'flash'); m.k29e = null; }
};

// ---------- 2. 주고받는 대화 ----------
// 적이 우리를 아직 모르면, 적이 보여도 싸우는 중이 아니다
const hush = sim => !sim.al28 && calmFoe(sim), free = (sim, m, h) => m.state === 'ok' && !m.panic && !m.task && !m.anim && !m.d29e && !m.cl && !m.lock && (h || !m.tgt) && !(m.sup > .1) && sim.t - m.sayT > 5;
const bat = n => { const c = n.charCodeAt(n.length - 1) - 44032; return c >= 0 && c % 28 > 0; };
const up = m => m.lead ? '분대장님' : `${m.name[0]} ${G.RANKS[m.rank]}님`, dn = m => m.name.slice(1) + (bat(m.name) ? '아' : '야');
const fill = (t, a, b) => t.slice(1).replace('{A}', up(a)).replace('{B}', dn(b));
// 그 말이 지금 상황과 맞는가
const house = m => M.buildings.some(b => b.st === 'ok' && hyp(b.x - m.x, b.z - m.z) < 32);
const fits = (q, a, b) => { const t = q.join(' '); if (/저 집|피난|여기 집들/.test(t) && !house(a)) return false; if (/창가/.test(t) && a.s.gar == null) return false; if (/멀쩡합니다|저는 일없습네다/.test(t) && (b.dmg || b.hp < 95)) return false; if (/밤길/.test(t) && !M.night) return false; if (/분대장 동지/.test(t) && !a.lead) return false; if (/안경/.test(t) && !b.gl20 && b.i % 5) return false; if (/탄창 네 개|탄창 두 개/.test(t) && b.mags < 2) return false; return true; };
// 둘을 고른다: A는 계급이 높은 쪽, B는 낮은 쪽. 가까이 있어야 한다
const pair = (sim, L, r, lead) => { const P = []; for (const a of L) for (const b of L) if (a !== b && (a.rank > b.rank || a.lead && a.rank >= b.rank) && !b.lead && (!lead || a.lead) && near(a, b) < r) P.push([a, b]); return P.length ? P[Math.random() * P.length | 0] : null; };
const begin = (sim, kind, a, b, q, side, o = {}) => { const d = { kind, a, b, q, i: 0, at: sim.t, side, ...o }; a.d29e = b.d29e = d; sim.y29e.D.push(d); a.s.t29e = sim.t; (sim.y29e.n[kind] ||= 0); sim.y29e.n[kind]++; return d; };
const stop = (sim, d) => { for (const m of [d.a, d.b]) { if (m.d29e === d) m.d29e = null; if (m.g29e) { if (m.cmd) m.cmd = m.g29e; m.g29e = null; } } const i = sim.y29e.D.indexOf(d); if (i >= 0) sim.y29e.D.splice(i, 1); };
const HOT = new Set(['fight', 'flee', 'loss', 'reinf']);
const TALKP = { s1: 's4', s2: 's3', s3: 's1', s4: 's3', stand: 's1' }; // 서서 말할 때는 몸짓이 바뀐다
const run = (sim, d) => {
  const { a, b, side } = d, t = sim.t; if (a.state !== 'ok' || b.state !== 'ok' || a.d29e !== d || b.d29e !== d || sim.over || near(a, b) > 22 || !HOT.has(d.kind) && (t - a.s.contactT < 3 && !(d.kind === 'quiet' && !sim.al28) && !d.calm || a.panic || b.panic) || d.calm && !a.s.calm) return stop(sim, d);
  if (t < d.at) return; if (d.i >= d.q.length) return stop(sim, d); const l = d.q[d.i++], m = l[0] === 'A' ? a : b, text = fill(l, a, b); if (!side) G.MUTE29e.add(text); put(sim, m, text, 1); d.w = m;
  for (const o of [a, b]) if (o.g29e) { if (o.cmd) o.cmd = o.g29e; o.g29e = null; } if (d.calm && m.cmd && TALKP[m.cmd]) { m.g29e = m.cmd; m.cmd = TALKP[m.cmd]; }
  d.at = t + (HOT.has(d.kind) ? 1.5 : 2) + text.length * .055 + rnd(0, .35);
};
// 지금 이 분대가 나눌 만한 이야기
const SP = s => ['rc', 'mt'].includes(s.id), calmFoe = sim => sim.squads.some(s => s.side && s.calm);
const ally = (sim, s) => {
  const t = sim.t, hs = hush(sim), L = s.men.filter(m => free(sim, m, hs) && !m.tr?.r), c = t - s.contactT, k = s.step; if (L.length < 2 || c < 10 && !hs || s.brk > t) return null; const mv = L.filter(m => m.mv).length > L.length / 2, O = sim.T.objective, c0 = sim.mid(s);
  if (s.f29e && t - s.f29e < 3) return null; const H = []; const C = (k, w) => H.push([k, w]);
  if (s.l29e && t - s.l29e < 100 && c > 12) { if (!mv) C('loss', 9); }
  if (s.id === 'mt') { if (sim.gun && (sim.shells.length || sim.t - (s.fr29 ?? -99) < 8)) return null; C('mt', 5); } else if (s.id === 'rc') C('rc', 5);
  else if (mv) C(s.roe === 'stealth' || k?.snk || k?.quiet || calmFoe(sim) ? 'quiet' : 'move', 5);
  else if (s.roe === 'stealth' || hs && (c < 10 || near(c0, { x: O.x, z: O.y }) < 110)) C('quiet', 5);
  else { if (s.hot29e && c < 70) C('after', 7); if (near(c0, { x: O.x, z: O.y }) < 34 && (sim.holdT > 0 || sim.fin17x || s.hot29e)) C('keep', 6); if (!H.length) { C('wait', 6); C('lead', 2); } if (M.night || M.dark) C('night', 2); if (G.SO9?.wx === 'rain') C('rain', 3); }
  let w = Math.random() * H.reduce((a, h) => a + h[1], 0), kind = null; for (const h of H) if ((w -= h[1]) <= 0) { kind = h[0]; break; } if (!kind) return null; const P = pair(sim, L, kind === 'quiet' ? 7 : mv ? 11 : 9, kind === 'lead'); if (!P) return solo(sim, s, L, kind);
  const Q = D[kind].filter(q => fits(q, ...P)); if (!Q.length) return null; if (kind === 'wait' && Math.random() < .25 && solo(sim, s, L, kind)) return 1; return begin(sim, kind, ...P, pick(Q, kind), 0);
};
const solo = (sim, s, L, kind) => { if (kind !== 'wait' && kind !== 'keep') return null; const m = L[Math.random() * L.length | 0], W = SOLO[G.TK29e(m)]; if (!W) return null; put(sim, m, pick(W, 'solo'), 1); s.t29e = sim.t; (sim.y29e.n.solo ||= 0); sim.y29e.n.solo++; return 1; };
G.TK29e = m => Object.keys(G.TEMPERS || {}).find(k => G.TEMPERS[k] === m.T) || m.T?.id || m.tk;
const foe = (sim, s) => {
  const t = sim.t, see = m => m.seen && m.state === 'ok' && !m.panic && !m.d29e && !m.sw29e && !m.anim && t - m.sayT > 3.5, L = s.men.filter(see); if (!L.length || s.hv && !s.men.length) return null; let kind, W = null;
  if (s.calm) { if (s.wk28) kind = 'patrol'; else { const g = L.filter(m => m.R28 > 40), r = L.filter(m => m.R28 <= 40), x = Math.random();
      if (g.length && r.length && x < .22 && t - (s.sw29e ?? -99) > 45) { const b = g[Math.random() * g.length | 0], a = r.filter(a => a.cmd !== 'sit' && near(a, b) < 16)[0] || r.filter(a => near(a, b) < 16)[0]; if (a) { s.sw29e = t; const d = begin(sim, 'swap', a, b, pick(E.swap, 'swap'), 1, { calm: 1 }); d.sw = [a, b]; return d; } }
      if (g.length && x < .55) { const b = g[Math.random() * g.length | 0], a = L.filter(a => a !== b && a.rank >= b.rank && near(a, b) < 16)[0]; if (a) return begin(sim, 'guard', a, b, pick(E.guard.filter(q => fits(q, a, b)), 'guard'), 1, { calm: 1 }); W = [b, 'guard']; } kind = r.length ? 'rest' : 'guard'; } }
  else if (G.Ret?.is(L[0])) kind = 'flee'; else if (s.l29e && t - s.l29e < 25 && Math.random() < .5) kind = 'loss'; else if (t - s.contactT < 5) kind = 'fight'; else if (s.hot29e && t - s.contactT < 60) kind = 'seek'; else if (s.sent && s.step?.act === 'attack') kind = 'reinf'; else kind = 'alert';
  const P = pair(sim, L, HOT.has(kind) ? 16 : 11); if (P && !W) { const Q = E[kind].filter(q => fits(q, ...P)); return Q.length ? begin(sim, kind, ...P, pick(Q, 'e' + kind), 1, { calm: s.calm }) : null; }
  const k = W ? W[1] : kind, X = ES[k]; if (!X || Math.random() < .5) return null; const m = W ? W[0] : L[Math.random() * L.length | 0]; put(sim, m, pick(X, 'es' + k), 1); s.t29e = t; (sim.y29e.n['혼잣말'] ||= 0); sim.y29e.n['혼잣말']++; return 1;
};
// 보초 교대: 말을 마치면 둘이 정말로 자리를 바꾼다. 도중에 싸움이 나면 그대로 둔다
const swap = (sim, d) => { const [a, b] = d.sw, A = { x: a.x, z: a.z, c: a.g29e || a.cmd, R: a.R28, d: a.dir, k: a.act }, B = { x: b.x, z: b.z, c: b.g29e || b.cmd, R: b.R28, d: b.dir, k: b.act }; a.sw29e = B; b.sw29e = A; for (const [m, q] of [[a, B], [b, A]]) { m.cmd = null; sim.go(m, q.x, q.z, 0, '보초 교대'); q.t = sim.t; } };
const swapTick = sim => { for (const m of sim.men) { const q = m.sw29e; if (!q) continue; if (!m.s.calm || m.state !== 'ok') { m.sw29e = null; continue; } if (m.goal && hyp(m.x - q.x, m.z - q.z) > .7 && sim.t - q.t < 20) continue; m.goal = m.path = null; m.cmd = q.c; m.R28 = q.R; m.dir = m.face = q.d; m.act = q.k; m.sw29e = null; } };

wrap('step', function (o, dt) {
  const r = o.call(this, dt); calls(this); if (this.learn || M.isC || this.over) return r; const t = this.t, Y = this.y29e ||= { at: 0, D: [], n: {}, a: 9, e: 2 };
  for (const d of Y.D.slice()) { const w = d.i; run(this, d); if (d.sw && d.i >= d.q.length && w < d.i) { const q = d; this.later(2.2, () => { if (q.a.s.calm && q.a.state === 'ok' && q.b.state === 'ok' && !this.over) swap(this, q); }); } }
  moan(this); if (t < Y.at) return r; Y.at = t + .5; swapTick(this); for (const s of this.squads) if (t - s.contactT < 1.5 && s.contactT > 0) s.hot29e = 1;
  const na = Y.D.filter(d => !d.side).length, ne = Y.D.filter(d => d.side).length;
  if (t > Y.a && !na) { const L = this.squads.filter(s => !s.side && s.men.length > 1 && t - (s.t29e ?? -99) > (SP(s) ? 50 : 26)).sort((a, b) => (a.t29e ?? -99) - (b.t29e ?? -99) || Math.random() - .5); let k = null; for (const s of L) if (k = ally(this, s)) break; Y.a = t + (k ? rnd(5, 10) : 2.5); }
  if (t > Y.e && ne < 2) { const L = this.squads.filter(s => s.side && s.men.some(m => m.seen && m.state === 'ok') && t - (s.t29e ?? -99) > (s.calm ? 11 : 15)).sort((a, b) => (a.t29e ?? -99) - (b.t29e ?? -99)); let k = null; for (const s of L) if (k = foe(this, s)) break; Y.e = t + (k ? rnd(3, 6.5) : 1.5); }
  return r;
});
// 대화하는 둘은 급하지 않은 다른 말을 끼워 넣지 않는다
wrap('mayTalk', function (o, m, p, k) { return m.d29e && p < 3 && !HOT.has(m.d29e.kind) && this.t - m.s.contactT > 3 ? false : o.call(this, m, p, k); });
// 쓰러져 피를 흘리는 병사는 도움이 올 때까지 가끔 외친다. 한 번에 한 명, 한 사람이 세 번까지
const moan = sim => { const t = sim.t; if (t < (sim.y29e.mo ?? 0)) return; sim.y29e.mo = t + 1; const L = sim.men.filter(m => m.state === 'down' && !m.stable && !m.drag && (m.mo29e || 0) < 3 && t - m.sayT > 7 && (!m.side || m.seen) && m.s?.men); if (!L.length || Math.random() > .4) return; const m = L[Math.random() * L.length | 0]; m.mo29e = (m.mo29e || 0) + 1; put(sim, m, pick(G.DIE29e.moan[m.side ? 'n' : 'a'], 'moan' + m.side), 3); sim.y29e.mo = t + rnd(4, 8); };
// 전우를 잃은 때를 적어 둔다. 숨이 끊어질 때 외마디를 지르기도 한다
wrap('die', function (o, e, ...a) { const w = e.state, r = o.call(this, e, ...a); if (w === 'ok' && e.state === 'dead' && e.s?.men && !M.isC && !this.learn && !e.noV && Math.random() < .5 && this.t - (this.la29e ?? -9) > 1.5) { this.la29e = this.t; put(this, e, pick(G.DIE29e.last[e.side ? 'n' : 'a'], 'last' + e.side), 3); } if (e.state === 'dead' && e.s) e.s.l29e = this.t; return r; });
// 쉬면서 이야기할 때는 서로 마주 본다. 걷거나 지키거나 숨어 있을 때는 보던 쪽을 그대로 본다
const FACE = new Set(['wait', 'after', 'loss', 'lead', 'night', 'rain', 'mt']);
wrap('man', function (o, m, dt) { const r = o.call(this, m, dt), d = m.d29e; if (d && !d.side && FACE.has(d.kind) && !m.goal && !m.tgt && m.state === 'ok' && this.t - m.s.contactT > 9) { const b = d.a === m ? d.b : d.a; m.face = Math.atan2(b.x - m.x, b.z - m.z); } return r; });
// 녹음이 없는 말을 소리 없이 넘기는 것과 북한군 목소리는 voice29e.js가 맡는다
})(window);
