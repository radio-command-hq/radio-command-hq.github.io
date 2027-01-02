// 11.30 적 정예 부대(정예, m.kit 2. 병사들의 욕은 "광신도"): 가까이서 보거나 총소리를 듣고 알아채고, 병사들이 특별하게 반응한다. 적의 수와 솜씨는 바꾸지 않는다. 정예의 싸움 방식(물러서지 않고 밀고 나옴)은 7번에 있다
// 병사에 붙이는 값: m.id30b(적: 장비를 알아봄), m.an30b(적: 보고한 부대), m.cv30b, m.lw30b(아군: 엄폐할 때, 몸을 낮춘 때). 분대: s.pr30b(알아보는 정도), s.al30b(놀란 때), s.fr30b, s.ch30b(말한 때). 판: sim.e30b
(function (G) {
const M = G.M, S = G.Sim.prototype, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), rnd = (a, b) => a + Math.random() * (b - a);
// see 맨눈, rc 시에라의 조준경, dr 드론, ear 총소리(m). need 알아보는 데 드는 정도(바로 앞에서 1초 남짓, 먼 끝에서 5초쯤)
const C = G.EL30B = { dt: .25, see: 75, night: .55, rc: 190, dr: 45, ear: 130, need: 1.3, gap: 25, by: 140,
  // 정예의 싸움 방식. zeal 0이면 모두 끔. hot 맞붙은 뒤 밀고 나오기까지(초), again 다시 나오기까지, times 한 분대가 나오는 횟수, max 한꺼번에 나오는 분대, min 나오는 데 드는 인원, odds 앞의 아군이 이 배수보다 적을 때, aid 싸우는 옆 분대를 도우러 나서는 거리(m), sup 이보다 눌리면 안 나옴, far 나오는 거리(m), give 투항 권고에 귀 기울일 확률
  zeal: 1, hot: 4, again: 35, times: 3, max: 3, min: 3, odds: 2.5, aid: 90, sup: .5, far: 105, give: .2 };
// 표지판의 장비: 0 모름, 1 일반 부대, 2 정예
const kit = G.kit30b = e => { let r = 0, u = 0; if (e.fs && !e.ar) for (const m of e.fs) if (m.id30b) { if (m.kit === 2) return 2; r = 1; } else if (m.state === 'ok') u = 1; return u ? 0 : r; }; // 아직 못 알아본 적이 섞여 있으면 모름
const cls = m => m.nerve < .42 || m.rank <= 1 ? 'r' : m.rank >= 4 || m.nerve > .78 ? 'v' : 'n';
const foot = s => !s.side && /^(?:p\d|rc|sf)$/.test(s.id), snip = s => !!s.snipe || s.step?.act === 'snipe', soft = s => s.roe === 'stealth' || s.roe === 'ambush';

// ---------- 1. 알아보기 ----------
const look = sim => {
  const t = sim.t, B = new Map(), put = (q, v, s, how) => { const b = B.get(q); if (!b || b.v < v) B.set(q, { v, s, how }); };
  for (const m of sim.men) { if (m.side || m.state !== 'ok' || m.panic) continue; const R = m.s.id === 'rc' ? C.rc : C.see * (M.night || M.dark ? C.night : 1);
    for (const [e, d] of m.vis) { if (!e.side || e.id30b || !e.seen || e.state !== 'ok' || !e.kit) continue; if (d < R) put(e.s, 1.25 - d / R, m.s, 'eye'); else if (t - e.fireT < .6 && d < C.ear) put(e.s, .45, m.s, 'ear'); } }
  for (const d of sim.drones) if (!d.foe && d.s) for (const e of sim.men) if (e.side && !e.id30b && e.kit && e.seen && e.state === 'ok' && t - e.spotT < 1 && hyp(e.x - d.x, e.z - d.z) < C.dr) put(e.s, .8, d.s, 'drone');
  for (const [q, b] of B) { if ((q.pr30b = (q.pr30b || 0) + b.v * C.dt) < C.need) continue; q.pr30b = 0; for (const m of q.men) m.id30b = 1; if (q.men.some(m => m.kit === 2)) meet(sim, q, b.s, b.how); }
};

// ---------- 2. 만났을 때 ----------
// 말풍선은 분대마다 30초, 분대 사이 3초를 띄운다
const chat = (sim, s, E, k, w) => sim.later(w, () => { if (sim.t - (s.ch30b ?? -99) < 30 || sim.t - (sim.e30b.ch ?? -99) < 3) return; const e = E.find(m => m.state === 'ok'), L = sim.ok(s).filter(m => !m.panic).sort((a, b) => e ? near(a, e) - near(b, e) : 0), m = L[Math.random() * Math.min(3, L.length) | 0]; if (m && sim.talk(m, k, { a: .7 })) s.ch30b = sim.e30b.ch = sim.t; });
// 정예 북한군은 세 번에 한 번쯤 제 말(EL30E)을 한다. 화난 아군 앞에 정예가 있으면 욕이 바뀐다
const own = (m, k) => { if (m.side) { const L = m.kit === 2 && !M.isC && m.s.kind9 !== '국군 복장의 적' && G.EL30E[k]; return L && Math.random() < .35 ? L : null; } return k === 'rage' && Math.random() < .6 && [...m.vis.keys()].some(e => e.kit === 2 && e.id30b && e.state === 'ok') ? G.TALK.el30c[cls(m)] : null; }, last30 = [];
// 최근에 나온 말은 다시 나오지 않게 같은 목록의 다른 말로 바꾼다
const USED = [], ut0 = S.utter; S.utter = function (m, text, p, k) { const O = own(m, k); if (O) { const A = O.filter(x => !last30.includes(x)); if (A.length) { text = A[Math.random() * A.length | 0]; last30.push(text); if (last30.length > 12) last30.shift(); } } if (/^el30/.test(k)) { const D = G.TALK[k.replace(/a$/, '')], L = D && Object.values(D).find(L => Array.isArray(L) && L.includes(text)); if (L) { const A = L.filter(x => !USED.includes(x)); if (USED.includes(text)) text = A.length ? A[Math.random() * A.length | 0] : L.slice().sort((a, b) => USED.indexOf(a) - USED.indexOf(b))[0]; const i = USED.indexOf(text); if (i >= 0) USED.splice(i, 1); USED.push(text); if (USED.length > 30) USED.shift(); } } return ut0.call(this, m, text, p, k); };
// 정찰로 이미 알려진 정예 부대와 다른 분대가 처음 총을 맞댔을 때: 그 분대도 놀라고 말한다
const face = sim => { const t = sim.t, Y = sim.e30b; for (const s of sim.squads) { if (!foot(s) || s.id === 'rc' || t - s.contactT > 2 || soft(s)) continue; let g = null; for (const m of sim.ok(s)) { for (const [e, d] of m.vis) if (e.an30b && e.state === 'ok' && e.seen && d < 120 && !e.an30b.met.has(s)) { g = e.an30b; break; } if (g) break; } if (!g) continue; g.met.add(s); alarm(sim, s); if (!Y.hot) { Y.hot = t; if (t - Y.at > 8) { Y.at = t; sim.say(s, ['el30'], 3); } } chat(sim, s, g.men, 'el30', rnd(.8, 1.8)); } };
// 특수부대(kind9)는 저마다 따로 보고하는 말이 있어 표지판만 바꾼다
const meet = (sim, q, s, how) => {
  const t = sim.t, Y = sim.e30b; if (q.kind9 || q.men.some(m => m.an30b) || !foot(s) && how !== 'drone') return; const o9 = { men: q.men.slice(), t, met: new Set() }; for (const m of q.men) m.an30b = o9; Y.n++; Y.L.push(o9); sim.stats.el30b = Y.n;
  const hid = q.calm || !q.thr && t - q.contactT > 6, e = sim.view.enemies.find(e => !e.gone && !e.ar && e.fs && q.men.some(m => e.fs.has(m))); sim.rec(s, '보고', `${e ? `표적 ${e.n}, ` : ''}${G.TX.el30b.rec}`);
  // 같은 말이 겹치지 않게, 바로 이어서 또 만나면 표지판으로만 알린다
  if (t - Y.at > C.gap) { const k = Y.n > 1 ? 'el30x' : how === 'drone' ? 'el30d' : hid ? 'el30q' : 'el30'; Y.at = t; sim.say(s, [e ? ['tgt', e.n] : null, k], 3);
    if (Y.n === 1) sim.later(5, () => { const c = sim.mid(s), o = sim.squads.filter(o => foot(o) && o !== s && /^p\d/.test(o.id) && sim.ok(o).length > 1 && !soft(o) && near(sim.mid(o), c) < C.by).sort((a, b) => near(sim.mid(a), c) - near(sim.mid(b), c))[0]; if (o) sim.say(o, ['el30n'], 1); }); }
  if (how === 'drone') return; if (!hid) { Y.hot ||= t; o9.met.add(s); alarm(sim, s); } chat(sim, s, q.men, hid || soft(s) ? 'el30q' : 'el30', 1.2);
};

// ---------- 3. 몸으로 하는 반응: 놀란 뒤 몇 초 동안만. 자리에 있는 병사가 바로 옆 엄폐물로 붙거나 몸을 낮춘다. 명령으로 걷는 병사와 저격, 은밀, 화기 부대는 그대로 둔다 ----------
const GO = new Set(['move', 'retreat', 'follow', 'via', 'clear', 'recon', 'snipe', 'resup', 'pzf', 'c4', 'join', 'avoid', 'climb', 'aid']);
const alarm = (sim, s) => { const t = sim.t; if (t - (s.al30b ?? -999) < 150) return; s.al30b = t; for (const m of sim.ok(s)) { const c = cls(m); m.cv30b = t + (c === 'v' ? .15 : c === 'n' ? rnd(.3, .8) : rnd(.8, 1.6)); m.lw30b = c === 'r' ? t + rnd(1.5, 2.6) : 0; m.cd = Math.max(m.cd || 0, 0) + (c === 'v' ? .2 : c === 'n' ? .9 : 1.8); } /* 놀라서 한 박자 늦게 쏜다. 빨리 숨는 이득과 비겨 난이도가 그대로다 */ };
const th0 = S.think; S.think = function (m) {
  const r = th0.call(this, m), s = m.s, t = this.t; if (!(t - (s.al30b ?? -99) < 9) || m.side || this.learn) return r;
  if (m.goal || m.task || m.panic || m.cl || m.lock || m.anim || m.up || m.win || m.state !== 'ok' || soft(s) || snip(s) || s.step && GO.has(s.step.act) || M.trenchG[M.ci(m.x, m.z)] || this.inb(m) >= 0) return r;
  if (m.cv30b && t > m.cv30b) { m.cv30b = 0; const T = m.tgt || s.thr; if (T && M.coverAt(m.x, m.z, T.x, T.z) < .4) this.cover(m, m.x, m.z, 4.5, T, '엄폐'); }
  if (!m.goal && t < m.lw30b) { m.st = 2; m.act = '몸을 낮춤'; } return r;
};

// ---------- 4. 계속 맞설 때와 이겼을 때 ----------
const under = sim => { const t = sim.t; for (const s of sim.squads) { if (!foot(s) || t - (s.fr30b ?? -99) < 55 || t - (s.al30b ?? t) < 12) continue; const m = sim.ok(s).find(m => m.sup > .2 && !m.panic && [...m.vis.keys()].some(e => e.kit === 2 && e.id30b && e.state === 'ok' && t - e.fireT < 1.5)); if (m && sim.talk(m, m.md === 'rage' ? 'el30c' : 'el30f', { a: .6 })) s.fr30b = t; } };
const won = sim => { const t = sim.t, Y = sim.e30b; for (const o of Y.L.slice()) { if (o.men.some(m => m.state === 'ok')) { o.q = 0; continue; } if (t - (o.q ||= t) < 2.5) continue; Y.L.splice(Y.L.indexOf(o), 1);
  const K = new Map(); let n = 0; for (const m of o.men) { const s = m.kb && !m.kb.side && m.kb.s; if (s?.men) { n++; K.set(s, (K.get(s) || 0) + 1); } } const b = [...K].sort((a, b) => b[1] - a[1])[0]; if (!b || n < o.men.length * .6) continue; const s = b[0]; if (!foot(s) || b[1] < n / 2 || !sim.ok(s).length) continue; sim.stats.el30w = (sim.stats.el30w || 0) + 1;
  if (t - Y.wt > C.gap) { Y.wt = t; sim.say(s, ['el30w'], 2); } sim.later(2, () => { const L = sim.ok(s).filter(m => !m.panic), m = L.find(m => o.men.some(e => e.kb === m)) || L[0]; if (m && !soft(s)) sim.talk(m, 'el30w', { a: .8 }); }); } };

// 처음 한 번의 안내. 안내 창 하나를 같이 쓰므로 다른 안내가 떠 있으면 기다린다
const X = G.TX.ls28, L8 = G.LS28; if (X && L8) { X.L.elite = G.TX.el30b.card; L8.CMD.elite = sim => { const E = sim.view.enemies.filter(e => !e.gone && kit(e) === 2 && sim.t - e.lt < 60); if (!E.length) return ''; const c = L8.CMD.snipe(sim), v = sim.byId.mt, k = E.find(e => sim.ok(v || { men: [] }).length && v.he > 0 && sim.gun?.st === 'set' && hyp(e.x - sim.gun.x, e.y - sim.gun.z) < G.MTR && !sim.men.some(m => !m.side && m.state !== 'dead' && hyp(m.x - e.x, m.z - e.y) < 30)); return k ? `${v.name} 표적 ${k.n} 사격` : c && E.some(e => c.includes(`표적 ${e.n} `)) ? c : ''; }; }
const card = sim => { const Y = sim.e30b; if (!L8 || !X || Y.c || !Y.n || G.sim !== sim || !G.rig || L8.now() || sim.prop || sim.voice.some(q => q.hq) || sim.t - Y.at < 6) return; if (+L8.seen().elite > 0) { Y.c = 1; return; } const k = L8.CMD.elite(sim); if (!k) return; Y.c = 1; L8.show(sim, 'elite', k); };

const st0 = S.step; S.step = function (dt) { const r = st0.call(this, dt); if (M.isC || this.learn || this.over) return r; const Y = this.e30b ||= { n: 0, at: -99, wt: -99, nx: 0, L: [] }, t = this.t; if (t < Y.nx) return r; Y.nx = t + C.dt; look(this); if (C.zeal) push(this); if (Y.n) { face(this); won(this); under(this); card(this); } return r; };

// ---------- 5. 화면: 표지판과 지도 ----------
const X9 = G.TX.el30b, sof = e => !!e.fs && [...e.fs].some(m => m.elite && m.id30b), IC = '<svg class="k30b" viewBox="0 0 12 12"><path d="M1 6.2 6 1.6l5 4.6M1 10.6 6 6l5 4.6"/></svg>';
G.sign30b = (e, t, old) => { const k = M.isC ? 1 : kit(e), N = G.tgn(e, t); if (old) return ['unk', `<b>?</b> ${N}${k === 2 ? `<small>${sof(e) ? X9.lsof : X9.last}</small>` : ''}`]; if (M.isC) return ['con', `${N}<small>적 ${e.cnt}명</small>`]; return [k === 2 ? 'con el30b' : 'con', `${k === 2 ? IC : ''}${N}<small>${X9[k === 2 ? sof(e) ? 'sof' : 'n' : k ? 'o' : 'u'](e.cnt)}</small>`]; };
G.panel30b = (m, e) => M.isC ? '' : ', ' + X9.P[m ? m.id30b && m.kit ? m.kit === 2 && m.elite ? 3 : m.kit : 0 : kit(e) === 2 && sof(e) ? 3 : kit(e)];
// 작전 지도의 마름모: 정예는 바깥 테두리를 한 겹 더 두른다
G.tag30b = q => q.E.some(e => kit(e) === 2) ? ', ' + (q.E.some(sof) ? X9.lsof : X9.last) : '';
G.ring30b = (g, q, r, k) => { if (!q.E.some(e => kit(e) === 2)) return; const R = r + 4.5 * k; g.beginPath(); g.moveTo(0, -R); g.lineTo(R, 0); g.lineTo(0, R); g.lineTo(-R, 0); g.closePath(); g.lineWidth = 4 * k; g.strokeStyle = '#fff'; g.stroke(); g.lineWidth = 2.2 * k; g.strokeStyle = '#8c0f08'; g.stroke(); };

// ---------- 6. 명령의 "정예 부대", "특수 부대", "광신도": 보이는 정예 가운데 명령받는 부대와 가장 가까운 표적으로 읽는다 ----------
const TAIL = '(?:\\s*(?:부대|분대|병력|병사|놈|녀석|새끼)?\\s*들?)(?:을|를|은|는|이|가|에게|한테|의)?(쪽으로|쪽에|쪽|으로|로)?(?=\\s|$)', VB = /공격|사격|저격|포격|폭격|제압|처리|쏴|쏘|돌격|드론|수류탄|판처|연막|정찰|감시|이동|접근|조준|잡아/;
const SURE = new RegExp('(^|\\s)(?:저|그|적)?\\s*(?:정예|정애|정에|광신도|특수\\s*부대|특수\\s*분대)' + TAIL), LIKE = new RegExp('(^|\\s)(?:저|그|적)?\\s*(?:정혜|정례|정레|정녜|전예|쩡예|청예|종예|[광강관]\\s?[신심싱]\\s?[도토또두])' + TAIL);
const UI = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap' };
const read30 = (sim, text) => { const t = String(text || ''), sure = SURE.test(t), R = sure ? SURE : LIKE; if (!sure && !(LIKE.test(t) && VB.test(t))) return null; if (/특수\s*[부분]대/.test(t) && sim.byId.sf) return null; /* 특전사가 있으면 아군을 부르는 말일 수 있다 */
  const L = sim.view.enemies.filter(e => !e.gone && !e.ar && kit(e) === 2), u = Object.keys(UI).find(n => t.includes(n)), s = sim.byId[u ? UI[u] : [].concat(sim.last || [])[0]] || sim.squads.find(s => foot(s) && sim.ok(s).length); if (!L.length) return sure ? { s: u ? s : null } : null;
  const c = sim.ok(s).length ? sim.mid(s) : sim.mid(sim.squads.find(s => !s.side && sim.ok(s).length)), e = L.sort((a, b) => (sim.t - a.lt > 20) - (sim.t - b.lt > 20) || hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; return { text: t.replace(R, (_, a, b) => `${a}표적 ${e.n}${b ? (/쪽/.test(b) ? ' ' + b : '으로') : ''}`).replace(/\s+/g, ' ').trim(), e }; };
G.read30b = read30;
const wd0 = G.words; if (wd0) G.words = (r, sim) => { if (r?.free && sim?.read9 && !sim.learn && !M.isC) { const f = r.free.replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim(), q = read30(sim, f); if (q?.text) return wd0({ ...r, free: q.text, words: [] }, sim); if (q) return { text: f, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }; } return wd0(r, sim); };
const tk30 = S.take; S.take = function (text, ...a) { if (!this.learn && !M.isC) { const q = read30(this, text); if (q?.text) text = q.text; else if (q) return this.fail(q.s, X9.none); } return tk30.call(this, text, ...a); };

// ---------- 7. 정예의 싸움 방식: 겁먹어 달아나지 않고 스스로 항복하지 않으며, 아군이 흔들리면 밀고 나온다. 일반 북한군은 그대로다 ----------
const el = m => C.zeal && m.side && m.kit === 2 && !M.isC;
// 겁: 생각하는 동안만 담력을 높게 본다. 킬로 포격과 C4의 충격은 그대로 받는다
const th2 = S.think; S.think = function (m) { if (!el(m) || m.nerve >= .95) return th2.call(this, m); const v = m.nerve; m.nerve = .95; try { return th2.call(this, m); } finally { if (m.nerve === .95) m.nerve = v; } };
const my0 = S.mayYield; S.mayYield = function (m) { return el(m) ? false : my0.call(this, m); };
const yl0 = S.yielding; S.yielding = function (s, q, l, c) { if (!q.done) for (const e of this.men) if (el(e) && e.state === 'ok' && !(e.nz30b > this.t)) { e.nz30b = this.t + 20; if (Math.random() > C.give) e.yT = this.t; } return yl0.call(this, s, q, l, c); };
const tr0 = S.tier; S.tier = function (s) { const r = tr0.call(this, s); return s.side && C.zeal && s.md && !s.kind9 && !M.isC ? Math.max(r, 3) : r; };
// 밀고 나오기: 맞붙은 지 얼마 지났고, 덜 눌려 있고, 앞의 아군이 적거나 흔들릴 때. 길과 방법은 분대 전술(tactics.js)이 고르고, 끝나면 제자리로 돌아간다
const push = sim => { const t = sim.t, Y = sim.e30b; if (t < (Y.zx || 0)) return; Y.zx = t + 1; const E = sim.squads.filter(s => s.side && s.md && !s.kind9 && !s.hv && s.men.length); let on = 0; for (const s of sim.squads) if (s.side) { if (t - s.contactT < 4) s.h30b ||= t; else s.h30b = 0; }
  for (const s of E) { const l = sim.ok(s).filter(m => !m.panic), p = s.zp30b; if (!l.length) continue; if (p?.on) { if (!s.step || s.step.act !== 'attack' && s.step.act !== 'clear' && !s.step.sub || t - p.t > 75) { p.on = 0; if (s.step === p.q || s.step?.act === 'attack') { s.step = s.path = null; } } else { on++; if (!p.say && t - (Y.pt30 ?? -99) > 40) { const e = l.find(m => m.seen && m.id30b), f = e && sim.squads.filter(f => foot(f) && sim.ok(f).some(a => a.vis.has(e))).sort((a, b) => near(sim.mid(a), e) - near(sim.mid(b), e))[0]; if (f) { p.say = 1; Y.pt30 = t; sim.say(f, ['el30p'], 2); } } } }
    // 에워싸였거나 혼자 남았을 때의 말
    if (t - s.contactT < 6 && !(t - (s.zr30b ?? -99) < 45)) { const c = sim.mid(s), A = sim.men.filter(m => !m.side && m.state === 'ok' && hyp(m.x - c.x, m.z - c.z) < 70), one = l.length === 1 && s.n0 > 3; if (one || A.length > 3 && A.some(a => A.some(b => (a.x - c.x) * (b.x - c.x) + (a.z - c.z) * (b.z - c.z) < -.3 * near(a, c) * near(b, c)))) { s.zr30b = t; sim.talk(l[0], one ? 'ez30last' : 'ez30ring'); } } }
  for (const s of E) { if (on >= C.max) return; const p = s.zp30b ||= { n: 0, t: -99, h: 0 }, l = sim.ok(s).filter(m => !m.panic && !m.task), q = s.step, pat = !!s.loop || q && ['recon', 'move'].includes(q.act) && !q.fast; let T = s.thr; if (t - s.contactT > 4 || !T || T.off) { p.h = 0; if (t - s.contactT < 15 || t < 60) continue; /* 옆 분대가 싸우고 있으면 도우러 나선다 */ const c = sim.mid(s), o = l.length > 3 && sim.squads.find(o => o !== s && o.side && !o.kind9 && o.thr && !o.thr.off && t - o.contactT < 3 && t - (o.h30b || t) > 8 && sim.ok(o).length && near(sim.mid(o), c) < C.aid); if (!o) continue; T = o.thr; } else p.h ||= t;
    if (p.n >= C.times || p.h && t - p.h < C.hot || t - p.t < C.again || l.length < C.min || s.tc || !pat && (q && (q.act !== 'defend' || !q.set && !q.done) || s.steps.length) || s.sent || s.flee || s.roe === 'hold' || s.ride || sim.avgSup(s) > C.sup) continue;
    const c = sim.mid(s), d = hyp(T.x - c.x, T.z - c.z); if (d > C.far || d < 16) continue; const A = sim.men.filter(m => !m.side && m.state === 'ok' && hyp(m.x - T.x, m.z - T.z) < 28), sh = A.filter(m => m.panic || m.sup > .45 || m.s.step?.act === 'retreat').length; if (!A.length || !(A.length <= l.length * C.odds || sh >= A.length * .4) || sim.armor.some(a => a.side === 0 && a.state === 'ok' && hyp(a.x - T.x, a.z - T.z) < 60)) continue;
    const w = M.nearWalk(T.x, T.z), h = q?.act === 'defend' ? q : { act: 'defend', x: s.ax ?? c.x, z: s.az ?? c.z, r: 11 }; p.n++; p.t = t; p.on = 1; p.say = 0; on++; s.gar = null; s.path = null; s.hold = 0; s.tcN = 0; s.hdT = t; /* 제자리에 묶어 두는 전술은 고르지 않는다 */ s.loop = false; if (s.roe === 'ambush' || s.roe === 'stealth') s.roe = 'free'; p.q = s.step = { act: 'attack', x: w[0], z: w[1], z30b: 1 }; s.steps = [{ act: 'defend', x: h.x, z: h.z, r: h.r || 11 }]; sim.stats.zp30b = (sim.stats.zp30b || 0) + 1; sim.talk(sim.leader(s), 'ez30push', { a: 0 }); } };
// 진 뒤: 정예는 빌지 않는다
const BEG = /항복이오|살려 주|나가겠소|총 버렸소/, ut2 = S.utter; S.utter = function (m, text, p, k) { return ut2.call(this, m, m.side && m.kit === 2 && !M.isC && BEG.test(text) ? G.EL30E.surr[Math.random() * G.EL30E.surr.length | 0] : text, p, k); };
if (G.Ret) { const rt0 = G.Ret.tick; G.Ret.tick = function (sim, vis) { const r = rt0.call(this, sim, vis); for (const m of G.Ret.L) if (m.kit === 2 && !M.isC && G.Ret.SAY.includes(m.say)) m.say = G.EL30E.off[m.i % G.EL30E.off.length]; return r; }; }
const c = document.createElement('style'); c.textContent = `
#labels .el30b{background:rgba(112,6,10,.96);border:2px solid #ffc9bb;box-shadow:0 0 0 1px #5a0206,0 0 9px rgba(255,60,36,.75);padding:1px 8px}
#labels .el30b small{color:#ffe3da;font-weight:700}
#labels .k30b{width:13px;height:13px;margin:0 5px -1px 0;fill:none;stroke:#fff;stroke-width:2.1;stroke-linecap:square}`; document.head.append(c);
})(window);
