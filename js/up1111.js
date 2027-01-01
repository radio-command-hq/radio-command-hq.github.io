// 11.11 전투 규칙: 야간투시경, 개인 연막탄, 시에라 장비 두 칸(열상, 소음기, 표적지시기, 길리슈트, 소형 정찰 드론)
(function (G) {
const S = G.Sim.prototype, M = G.M, Co = G.Co, hyp = Math.hypot, rnd = (a, b) => a + Math.random() * (b - a), pick = L => L[Math.random() * L.length | 0], near = (a, b) => hyp(a.x - b.x, a.z - b.z);
// 중대 관리 화면이 아직 합쳐지지 않았을 때 쓰는 임시 값
Co.nvg ||= camp => Co.S?.up?.nvg ? 1 : 0; Co.rg ||= (k, camp) => k === 'th' ? true : !camp && Co.S?.aux === k;
const NV = { rc: 200, rf: 150, eye: 112, ef: 86, flash: 138 }, HALF = 35 * Math.PI / 180; // 투시경은 바라보는 쪽 35도 안에서만 멀리 본다. 시에라의 열상보다는 짧다
const a0 = S.add; S.add = function (...a) {
  const s = a0.apply(this, a); if (a[1] || !s) return s; const camp = !!M.isC;
  if (a[6]) { s.nv = M.night && Co.nvg(camp) ? 1 : 0; if (s.nv && s.id !== 'rc') for (const m of s.men) { m.aim = Math.min(.98, m.aim * 1.35); m.qu = (m.qu || 1) * .8; } /* 어둠 속에서 표적이 또렷해 더 잘 맞히고, 발밑이 보여 조용히 움직인다 */ if (Co.nade && s.id !== 'kt') s.men.forEach((m, i) => { const q = Co.nade(s.id, i, camp); if (!q) return; m.n2 = m.nade = q[0]; m.s2 = m.smk = q[1] || 0; }); }
  if (s.id === 'rc') { s.rg = {}; for (const k of ['th', 'las', 'ghi', 'mdr']) s.rg[k] = !!Co.rg(k, camp); s.rg.sup = !!Co.rg('sup', camp) && !s.men.some(m => m.w.am); if (s.rg.ghi) for (const m of s.men) { m.ghi = 1; m.gh29d = .4; /* 11.29: 길리슈트는 쏘지 않을 때만 숨긴다. 쏠 때 숨기는 것은 소음기 */ } } return s;
};
// 특전사: 원래 갖고 있던 연막(sg)과 고른 연막탄을 하나로 센다. 어느 쪽 이름으로 쓰든 같은 수가 준다
const u0 = S.specUnits; if (u0) S.specUnits = function (...a) { const r = u0.apply(this, a), s = this.byId.sf; if (s) s.men.forEach((m, i) => { const q = Co.nade?.('sf', i, !!M.isC); if (q) { m.n2 = m.nade = q[0]; m.sg = Math.max(m.sg || 0, q[1] || 0); } m.s2 = m.sg || 0; Object.defineProperty(m, 'smk', { configurable: true, enumerable: true, get() { return this.sg || 0; }, set(v) { this.sg = v; } }); }); return r; };
const g0 = S.gearUp; S.gearUp = function (...a) { const r = g0.apply(this, a), s = this.byId.rc; this.flashes ||= []; if (s?.rg) { if (s.rg.mdr && !this.learn) s.dr = 2; if (!s.rg.th) { s.th = 0; if (this.TOE0) this.TOE0.th = 0; if (s.sp0) s.sp0.th = 0; } } return r; };
S.nv9 = function (m, e) { if (!m.s.nv || m.side || m.s.id === 'rc') return null; const a = Math.atan2(e.x - m.x, e.z - m.z) - m.dir; return Math.abs(Math.atan2(Math.sin(a), Math.cos(a))) < HALF ? NV : null; };
const mv0 = S.move; S.move = function (m, dt) { return mv0.call(this, m, m.ghi ? dt * (m.s.gmv19 || .8) : dt); }; // 길리슈트는 느리다
const th0 = S.thermal; S.thermal = function (s, ...a) { if (s.rg && !s.rg.th) return this.fail(s, '이번 작전에는 열상 장비를 가져오지 않았습니다'); return th0.call(this, s, ...a); };
// ---------- 소형 정찰 드론: 200미터까지, 15초 동안 날고 돌아온다. 빠르고 잘 맞지 않는다 ----------
let RNG = 200, FLY = 15; G.MDR19 = k => { RNG = Math.round(200 * k); FLY = 15 * k; }; const d0 = S.drone; S.drone = function (s, q) {
  if (s.id !== 'rc') return d0.call(this, s, q); if (!s.rg?.mdr) return this.fail(s, '이번 작전에는 드론을 가져오지 않았습니다'); if (q.nst) this.info(s, '소형 드론은 공격할 수 없어 살피기만 하겠습니다.');
  if (q.act === 'dback') { const L = this.drones.filter(d => d.s === s); if (!L.length) return this.fail(s, '떠 있는 드론이 없습니다'); for (const d of L) d.st = 'back'; return; }
  const c = this.mid(s); let p = q.place; if (p) { const d = hyp(p.x - c.x, p.y - c.z); if (d > RNG + 60) { this.fail(s, `너무 멉니다. 소형 드론은 ${RNG}미터까지만 갑니다`); return false; } if (d > RNG) { p = { ...p, x: c.x + (p.x - c.x) * RNG / d, y: c.z + (p.y - c.z) * RNG / d }; this.info(s, `소형 드론이 닿는 ${RNG}미터까지만 살피겠습니다.`); } } else { const h = this.view.enemies.filter(e => !e.gone && hyp(e.x - c.x, e.y - c.z) < RNG).sort((a, b) => b.lt - a.lt)[0], O = this.T.objective, x = h ? h.x : O.x, y = h ? h.y : O.y, d = hyp(x - c.x, y - c.z) || 1, k = Math.min(1, RNG / d); p = { x: c.x + (x - c.x) * k, y: c.z + (y - c.z) * k, name: h ? '표적 ' + h.n : d > RNG ? O.name + ' 쪽' : O.name }; }
  const n = this.drones.length, r = d0.call(this, s, { ...q, act: 'drecon', place: p, fresh: 1 }); for (const d of this.drones.slice(n)) d.mini = 1; return r;
};
const f0 = S.fly; S.fly = function (dt) {
  f0.call(this, dt); const t = this.t; for (const d of this.drones) if (d.mini && d.st !== 'up') { const x = Math.sin(d.hd) * d.v * dt * .6, z = Math.cos(d.hd) * d.v * dt * .6; if (d.st !== 'orbit') { d.x += x; d.z += z; } for (const k in d.hot) d.hot[k] = Math.max(0, d.hot[k] - dt * .62); if (d.st !== 'back' && t > d.t0 + FLY) { d.st = 'back'; this.rec(d.s, '완료', d.cnt ? `소형 드론으로 적 ${d.cnt}명 확인하고 돌아옴` : '소형 드론에 보인 적 없음', d.R); if (!d.cnt) this.say(d.s, ['none'], 1); } }
};
// ---------- 개인 연막탄 ----------
const R = 6, SEC = 30, LN = { aid: ['연막 친다! 가서 데려와!', '연막 친다!'], back: ['연막 친다! 뒤로 빠져!', '연막 친다!'], go: ['연막 친다! 연기 끼면 뛰어!', '연막 친다!'], pin: ['연막 친다!'] }, WHY = { aid: '쓰러진 전우를 데려오려고', back: '물러나는 길을 가리려고', go: '트인 곳을 건너려고', pin: '사격이 심해' };
S.toss9 = function (m, x, z, k) {
  const t = this.t, b = (1.2 - (m.aim || .5)) * 3; x += (Math.random() + Math.random() - 1) * b; z += (Math.random() + Math.random() - 1) * b; if (m.s.id === 'sf') { m.s.smT = t + 30; return this.smokeAt(m, x, z); } m.smk--; m.anim = 'throw'; m.animT = t; m.cd = Math.max(m.cd || 0, 1.4); m.face = m.dir = Math.atan2(x - m.x, z - m.z); if (k) this.shout(m, pick(LN[k]), 1); this.note(m, '연막탄을 던졌다'); this.flashes.push({ sm: 1, r: R, sec: SEC, x: m.x, z: m.z, tx: x, tz: z, t0: t + .35, land: t + 1.2, boom: t + 1.9, by: m, b: -1 });
};
S.psmoke = function (s) {
  const t = this.t, T = s.thr; if (!T || t < (s.skT || 0) || t - s.contactT > 7 || this.over || !this.flashes || t < (s.smT || 0)) return; const l = this.ok(s), gn = s.hv || s.id === 'mt' ? s.men.find(m => m.state === 'ok') : null, H = l.filter(m => m.smk > 0 && m !== gn && !m.panic && !m.task && m.anim !== 'throw' && this.inb(m) < 0); if (!H.length) return;
  const c = this.mid(s), D = hyp(T.x - c.x, T.z - c.z); if (D < 18) return; const ux = (T.x - c.x) / D, uz = (T.z - c.z) / D, act = s.step?.act, run = l.filter(m => m.goal && m.goal.run >= 1.5).length, few = Math.min(2, l.length * .4), cv = l.reduce((a, m) => a + M.coverAt(m.x, m.z, T.x, T.z), 0) / l.length, tot = l.reduce((a, m) => a + (m.smk || 0), 0), as9 = ['attack', 'clear'].includes(act) && (run > few || s.tc?.k === 'hold'), av = this.avgSup(s), sk = Math.max(0, Math.min(1, s.skill ?? .5)); let k = null, p = null; if (s.id === 'rc' && av < .05) return; /* 시에라는 들키기 전에는 연막으로 자리를 알리지 않는다 */
  const v = l.map(m => m.task?.v && m.task.st !== 1 ? m.task.v : 0).find(v => v && v.state === 'down' && M.coverAt(v.x, v.z, T.x, T.z) < .5);
  if (v) { const d = hyp(T.x - v.x, T.z - v.z) || 1, q = Math.min(6, d * .4); k = 'aid'; p = [v.x + (T.x - v.x) / d * q, v.z + (T.z - v.z) / d * q, v.x, v.z]; }
  else if (act === 'retreat' && run > few && av > .08) { k = 'back'; p = [c.x + ux * 9, c.z + uz * 9, c.x, c.z]; }
  else if (D < 115 && (as9 && cv < .6 && D > 24 || act === 'move' && run > few && cv < .5 && av > .06 && D > 28)) { const q = Math.min(21, D * .42); k = 'go'; p = [c.x + ux * q, c.z + uz * q, c.x, c.z]; }
  else if (av > .4 && cv < .4) { const q = Math.min(15, D * .4); k = 'pin'; p = [c.x + ux * q, c.z + uz * q, c.x, c.z]; }
  if (!k || M.smokeOn(p[2], p[3], T.x, T.z) > 0 || M.smokes.some(q => hyp(q.x - p[0], q.z - p[1]) < 10) || this.flashes.some(f => f.sm && hyp(f.tx - p[0], f.tz - p[1]) < 14)) return; if ((k === 'go' || k === 'pin') && tot < 2) return; /* 부상자를 데려오거나 물러날 때 쓸 한 발은 남긴다 */ if (Math.random() > .45 + .5 * sk) { if (sk < .4 && Math.random() < .3) s.skT = t + 9; return; } // 서툰 분대는 늦거나 떠올리지 못한다
  const F = H.filter(m => hyp(m.x - p[0], m.z - p[1]) < 27).sort((a, b) => b.aim - a.aim); if (!F.length) return; s.skT = t + 24 + (1 - sk) * 14; const two = k === 'go' && F.length > 1 && sk > .45 && l.reduce((a, m) => a + (m.smk || 0), 0) > 2; if (two) { this.toss9(F[0], p[0] - uz * 4.5, p[1] + ux * 4.5, k); this.toss9(F[1], p[0] + uz * 4.5, p[1] - ux * 4.5); } else this.toss9(F[0], p[0], p[1], k); if (k === 'go' && as9 && D < 75) s.duck = Math.max(s.duck || 0, t + 2.6); /* 연막이 퍼진 뒤에 나아간다 */ this.stats.psm = (this.stats.psm || 0) + (two ? 2 : 1); this.rec(s, '자체 판단', `${WHY[k]} 연막탄 ${two ? 2 : 1}발을 던짐`);
};
const br0 = S.brain; S.brain = function (s) { const r = br0.call(this, s); if (!s.side && !this.learn && s.men.some(m => m.s2)) this.psmoke(s); return r; };
// ---------- 말로 부르기 ----------
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  const t = G.canon(text), rc = /수색(?:조|대|팀|분대)|시에라/.test(t); if (rc && /드론|무인기/.test(t) && !/[1-4]\s*분대|박격포반|중화기조/.test(t)) { const p = G.placesOf(t, W).filter(p => !p.rel)[0]; return [{ ids: ['rc'], steps: [/복귀|돌아와|돌려|회수|철수/.test(t) ? { act: 'dback', place: null } : { act: 'drecon', place: p || null, nst: /공격|때려|자폭|타격|폭격/.test(t) ? 1 : 0 }], spread: null, report: false }]; }
  const L = p0(text, W, last); if (!rc && Array.isArray(L)) for (const g of L) if (g.ids?.[0] === 'rc' && g.steps?.some(q => q.act === 'dstrike')) { const o = ['p1', 'p2', 'p3', 'p4'].find(i => W.byId[i]?.dr > 0); if (o) g.ids = [o]; } return L;
};
})(window);