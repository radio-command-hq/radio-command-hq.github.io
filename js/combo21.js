// 11.21 부대 조합: 두 부대가 손을 맞춰 적을 제압한 때를 세어 결과 화면에 전술 이름을 보여 준다
// 보기만 한다. 무작위 값을 쓰지 않고 명중, 피해, 움직임, 전공은 바꾸지 않는다 (up1111.js 뒤, main.js 앞)
(function (G) {
const M = G.M, Co = G.Co, S = G.Sim?.prototype, T = G.TX.cb21, K = Object.keys(T.L); if (!S || M.isC) return;
const hyp = Math.hypot, ATK = ['attack', 'clear', 'assault'], COV = ['cover', 'suppress'], foot = s => !!s && !s.side && s.id !== 'rc' && s.id !== 'mt' && !s.hv;
// 전술마다 모아야 하는 제압 수와 그 시간(초)
const NEED = { smoke: 2, scout: 2, cover: 3, fire: 2, pincer: 3, snipe: 2, drone: 2, tank: 1 }, SPAN = 60, NEAR = 60;
const of = s => s.cb21 ||= { sh: new Map(), k: [], sn: [], n: {}, q: {} };
// 짧은 시간에 몰린 제압만 한 번의 성공으로 친다. 성공하면 다시 처음부터 모은다
const hit = (s, k) => { const D = of(s), L = D.q[k] = (D.q[k] || []).filter(t => s.t - t < SPAN); L.push(s.t); if (L.length >= NEED[k]) { D.n[k] = (D.n[k] || 0) + 1; D.q[k] = []; } };
const covers = (s, me, x, z) => s.squads.some(o => o !== me && !o.side && s.ok(o).length > 1 && s.t - (o.lf ?? -99) < 12 && s.t - (o.cv21 ?? -99) < 12 && (c => hyp(c.x - x, c.z - z) < 220)(s.mid(o)));
const smoked = (s, a, x, z) => [...of(s).sh.values()].some(b => b.sm && s.t > b.t + 2 && s.t < b.t + 70 && M.segD21(b.x, b.z, a.x, a.z, x, z) < 22);
M.segD21 = (x, z, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, k = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); return hyp(ax + dx * k - x, az + dz * k - z); };
// 1초마다: 날아가는 포탄의 떨어질 곳, 돌격 중인 분대, 엄호 중인 부대를 적어 둔다
const cmd0 = S.command; S.command = function () {
  cmd0.call(this); if (this.over) return; const D = of(this), t = this.t; for (const b of this.shells) if (!D.sh.has(b)) D.sh.set(b, { x: b.x, z: b.z, t: b.t, sm: !!b.sm });
  for (const [b, q] of D.sh) if (t > q.t + 80) D.sh.delete(b);
  for (const q of this.squads) if (!q.side) { const a = q.step?.act; if (ATK.includes(a)) q.at21 = t; /* 엄호할 자리에 닿으면 할 일 칸은 비고 엄호 구역(cvP)만 남는다 */ if (COV.includes(a) || q.step?.cov || q.cvP && t < q.cvP.end || q.hv) q.cv21 = t; }
};
// 적을 처음 찾은 부대를 적어 둔다. 드론은 조종한 분대와 따로 친다
const con0 = S.contacts; S.contacts = function (s, foes, ...a) { if (!s.side) for (const e of foes) if (e.side) e.sp21 ||= { s, dr: !!e.dn && s.id !== 'rc', t: this.t }; return con0.call(this, s, foes, ...a); };
const cr0 = S.credit; S.credit = function (by, e, bay) {
  const r = cr0.call(this, by, e, bay); if (this.over || !by || by.side || !e.side) return r; const D = of(this), t = this.t, q = by.s, sp = e.sp21, gun = by === this.fdc || this.bw === '박격포탄';
  if (sp && t - sp.t < 240) { if (gun && sp.s.id === 'rc') hit(this, 'scout'); if (sp.dr && q !== sp.s) hit(this, 'drone'); }
  if (q?.id === 'rc') { D.sn.push({ x: e.x, z: e.z, t }); return r; }
  if (gun || !foot(q) || !(t - q.at21 < 20) || hyp(by.x - e.x, by.z - e.z) > NEAR) return r;
  if (smoked(this, by, e.x, e.z)) hit(this, 'smoke'); if (covers(this, q, e.x, e.z)) hit(this, 'cover');
  if ([...D.sh.values()].some(b => !b.sm && t > b.t + 1 && t < b.t + 75 && hyp(b.x - e.x, b.z - e.z) < 32)) hit(this, 'fire');
  if (D.sn.some(k => t - k.t < 75 && hyp(k.x - e.x, k.z - e.z) < 30)) hit(this, 'snipe');
  // 협공: 가까이 모인 적을 두 분대가 70도 넘게 벌어진 방향에서 잡았다
  const g = Math.atan2(by.x - e.x, by.z - e.z); D.k = D.k.filter(k => t - k.t < 40); if (D.k.some(k => k.q !== q && hyp(k.x - e.x, k.z - e.z) < 25 && Math.abs(Math.atan2(Math.sin(k.g - g), Math.cos(k.g - g))) > 1.22)) hit(this, 'pincer'); D.k.push({ q, g, x: e.x, z: e.z, t });
  return r;
};
const ad0 = S.armorDead; S.armorDead = function (a, by, how) { const ok = a.state === 'ok' && !a.bk && !this.over; const r = ad0.call(this, a, by, how); if (ok && a.state !== 'ok' && by && !by.side && foot(by.s) && /판처|C4/.test(how || '') && (covers(this, by.s, a.x, a.z) || smoked(this, by, a.x, a.z))) hit(this, 'tank'); return r; };
// ---------- 저장: 전술마다 성공한 횟수. 예전 저장에는 없으므로 없으면 0으로 본다 ----------
const book = () => { const o = Co.S.cb21, B = {}; for (const k of K) if (o && +o[k] > 0) B[k] = Math.min(9999, o[k] | 0); return B; };
const st0 = Co.settle; Co.settle = (sim, ...a) => { const nw = !sim.co9, R = st0(sim, ...a); if (nw && sim.over) { const n = of(sim).n, B = book(); R.cb21 = K.filter(k => n[k]).map(k => ({ k, first: !B[k] })); for (const k of K) if (n[k]) B[k] = (B[k] || 0) + n[k]; Co.S.cb21 = B; Co.save(); } return R; };
// ---------- 결과 화면: 점수표 바로 위 ----------
const css = document.createElement('style'); css.textContent = '#cb21{margin-top:18px;background:rgba(18,19,14,.86);border-top:3px solid var(--gold);padding:14px 26px 18px}#cb21 h3{display:flex;align-items:baseline;gap:14px;margin:0 0 10px}#cb21 h3 small{font-size:15px;font-weight:500;color:#cfc7b0}#cb21 ul{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}#cb21 li{min-height:98px;box-sizing:border-box;padding:10px 12px;background:rgba(40,41,32,.9);border-left:3px solid #6d6a55;word-break:keep-all}#cb21 b{display:block;font-size:17px;line-height:1.3;color:var(--ink)}#cb21 span{display:block;text-wrap:balance;margin-top:4px;font-size:14px;line-height:1.4;color:#cfc7b0}#cb21 em{display:inline-block;margin-top:6px;font-style:normal;font-size:13px;color:#cfc7b0}#cb21 .on{border-color:var(--gold);background:linear-gradient(90deg,#3b3417,#23241c 80%)}#cb21 .on b{color:var(--gold)}#cb21 .on em{padding:1px 8px;background:var(--gold);color:#1a1608;font-weight:700}#cb21 .no{display:grid;place-items:center;background:none;border:1px dashed #5a5846;color:#8d8976;font-size:14px}@media(max-width:760px){#cb21 ul{grid-template-columns:repeat(2,minmax(0,1fr))}}'; document.head.append(css);
G.cbHtml21 = (R, B) => { const now = new Map((R.cb21 || []).map(q => [q.k, q])), L = K.filter(k => B[k]).sort((a, b) => now.has(b) - now.has(a)), li = k => { const q = now.get(k); return `<li class="${q ? 'on' : ''}"><b>${T.L[k][0]}</b><span>${T.L[k][1]}</span><em>${q ? q.first ? T.nw : '이번 작전 성공' : T.c(B[k])}</em></li>`; }; return `<h3>${T.h}<small>${T.n(L.length, K.length)}</small></h3><ul>${L.map(li).join('')}${`<li class="no">${T.no}</li>`.repeat(K.length - L.length)}</ul>`; };
const tips0 = Co.tips; Co.tips = el => { tips0(el); const R = window.sim?.co9; if (el?.id !== 'end' || !R) return; let e = document.getElementById('cb21'); if (!e) { e = document.createElement('section'); e.id = 'cb21'; document.getElementById('ends').before(e); } e.innerHTML = G.cbHtml21(R, book()); };
})(window);
