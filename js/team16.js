// 11.16 협동 효과 셋: 연막 뒤 돌격, 다른 분대가 제압하는 동안의 측면 공격, 시에라가 봐 주는 박격포. 실제로 효과가 났을 때만 분대장이 무전으로 알린다
(function (G) {
const M = G.M, S = G.Sim.prototype; if (M.isC || G.SO9) return;
const hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), foot = s => !s.side && s.id !== 'mt' && s.id !== 'rc' && s.id !== 'kt' && !s.hv;
const B = G.TEAM16 = { gap: 90, smk: .45, flk: .16, brk: .5 }; // gap 같은 말을 다시 하기까지, smk 연막 돌격 때 적이 움츠러드는 정도, flk 측면 공격 때 1초마다, brk 절반이 쓰러지면 무너짐
const line = (sim, s, k, pri = 1) => { const T = sim.tm16 ||= {}; if (sim.t - (T[k] ?? -999) < B.gap) return; T[k] = sim.t; sim.say(s, [k], pri); };
const press = (sim, L, v) => { for (const m of L) { m.sup = Math.min(1, m.sup + v * (1.4 - (m.nerve || .5) * .6)); m.shock = Math.max(m.shock || 0, sim.t + 1.5); } };
const cmd0 = S.command; S.command = function () {
  cmd0.call(this); const t = this.t; if (this.over || this.learn) return; const E = this.squads.filter(s => s.side && this.ok(s).length).map(s => ({ s, c: this.mid(s), L: this.ok(s) })), F = this.squads.filter(s => foot(s) && this.ok(s).length > 1).map(s => ({ s, c: this.mid(s), n: this.ok(s).length }));
  for (const f of F) {
    const s = f.s, e = E.slice().sort((a, b) => near(a.c, f.c) - near(b.c, f.c))[0]; if (!e) continue; const d = near(e.c, f.c);
    // 1. 연막 뒤 돌격: 적과 나 사이를 연막이 가린 동안 다가가 피해 없이 바로 앞에 닿는다
    const k = s.sm16; if (!k) { if (M.smokes.length && d > 24 && d < 110 && s.step?.act === 'attack' && M.smokeOn(f.c.x, f.c.z, e.c.x, e.c.z) >= 3 && !(t - (s.smT16 ?? -99) < 40)) s.sm16 = { t, n: f.n, e: e.s, d }; }
    else if (f.n < k.n || t - k.t > 50 || !this.ok(k.e).length) { s.sm16 = null; s.smT16 = t; } else { const c = this.mid(k.e); if (near(c, f.c) < 20 && k.d - near(c, f.c) > 12) { s.sm16 = null; s.smT16 = t; press(this, this.ok(k.e), B.smk); this.stats.smk16 = (this.stats.smk16 || 0) + 1; this.rec(s, '협동', '연막 뒤로 돌격해 피해 없이 도착'); line(this, s, 'x6smoke'); } }
    // 2. 측면: 다른 분대가 쏘아 눌러 둔 적을 60도 넘게 벌어진 쪽에서 가까이 친다
    const q = s.fl16; if (q && t - q.t < 40) { const L = this.ok(q.e); if (!q.br && L.length <= q.n * (1 - B.brk)) { q.br = 1; press(this, L, .5); this.rec(s, '협동', '측면 공격으로 적이 무너짐'); if (L.length) line(this, s, 'x6break'); } if (t - (s.lf ?? -99) < 2.5 && L.length && near(this.mid(q.e), f.c) < 75) press(this, L, B.flk); continue; }
    if (t - (s.flT16 ?? -99) < 30 || s.step?.act !== 'attack' && t - (s.lf ?? -99) > 3) continue;
    for (const g of E) { const D = near(g.c, f.c); if (D > 60 || !g.L.some(m => m.seen) || g.L.some(m => m.tgt?.s === s)) continue; const o = F.find(o => o !== f && t - (o.s.lf ?? -99) < 4 && near(o.c, g.c) < 130 && (o.s.supp && hyp(o.s.supp.x - g.c.x, o.s.supp.z - g.c.z) < 18 || o.s.men.some(m => m.tgt?.s === g.s)) && Math.abs(Math.atan2(Math.sin(Math.atan2(f.c.x - g.c.x, f.c.z - g.c.z) - Math.atan2(o.c.x - g.c.x, o.c.z - g.c.z)), Math.cos(Math.atan2(f.c.x - g.c.x, f.c.z - g.c.z) - Math.atan2(o.c.x - g.c.x, o.c.z - g.c.z)))) > 1.05); if (!o || this.avgSup(g.s) < .25) continue;
      s.fl16 = { t, e: g.s, n: g.L.length }; s.flT16 = t; this.stats.flk16 = (this.stats.flk16 || 0) + 1; this.rec(s, '협동', `${o.s.name}가 제압하는 적의 측면에 도착`); line(this, s, 'x6flank'); break; }
  }
};
// 3. 시에라가 표적을 볼 수 있으면 레이저가 없어도 박격포 탄착이 좁아진다
const see = (sim, x, z) => { const s = sim.byId.rc; if (!s || !sim.ok(s).length) return false; const y = M.h(x, z) + 1.5; return sim.ok(s).some(m => !m.panic && near(m, { x, z }) < 240 && M.los(m.x, M.h(m.x, m.z) + (m.up || 0) + 1.5, m.z, x, y, z) >= 0); };
const ob0 = S.obsAt; S.obsAt = function (x, z, dry) { const r = ob0.call(this, x, z, dry); if (r !== 1 || !this.mt16 || this.learn || !see(this, x, z)) return r; this.ob16 = { t: this.t, x, z }; return 3; };
// 이 거리 안에 아군이 있으면 쏘기 전에 묻는다. 탄착이 넓게 흩어질 때는 더 멀리까지 본다
S.mortR = function (x, z) { return this.learn || M.isC || ob0.call(this, x, z) === 2 || see(this, x, z) ? 21 : 28; };
const mo0 = S.mortar; S.mortar = function (s, q) { const o = this.ob16; this.mt16 = q?.act === 'fire'; try { return mo0.call(this, s, q); } finally { this.mt16 = false; const n = this.ob16; if (n && n !== o) { this.stats.obs16 = (this.stats.obs16 || 0) + 1; const rc = this.byId.rc; this.later(6, () => !this.over && this.ok(rc).length && line(this, rc, 'x6obs')); } } };
const ef0 = S.effect; S.effect = function (v) { ef0.call(this, v); const o = this.ob16; if (o && v.k > 1 && this.t - o.t < 60 && hyp(o.x - v.x, o.z - v.z) < 25 && !this.over) { this.ob16 = null; this.later(5, () => !this.over && line(this, v.s, 'x6hit')); } };
})(window);
