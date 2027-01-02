// 12.1 로미오, 줄루, 오스카의 숙련도. 보통에서 시작해, 투입되어 살아남은 승리로 오르고, 파괴되거나 전멸하면 한 단계 떨어진다
// shop19.js, rm30j.js, unlock28.js 뒤에 온다. 저장: S.xt40u[부대] = { l: 단계(1 보통, 2 숙련, 3 정예), c: 이 단계에서 채운 작전 수 }
(function (G) {
const Co = G.Co, TX = G.TX, SP = G.Spec; if (!Co) return; const U = ['ap', 'sf', 'kt'], is = u => U.includes(u), NEED = { 1: 2, 2: 3 }, TOP = 3, SK = TX.co.skT, NM = { ap: '로미오', sf: '줄루', kt: '오스카' };
const lv0 = Co.lv19, own = u => u === 'ap' ? !!Co.S?.xs?.includes('ap') : !!SP?.own?.(u);
const good = q => q && typeof q === 'object' && q.l >= 1 && q.l <= TOP && q.c >= 0;
const get = u => { const S = Co.S, q = S?.xt40u?.[u]; return good(q) ? q : { l: Math.max(1, Math.min(TOP, lv0(u) || 0)), c: 0 }; }; // 이미 쓰던 부대는 지금 단계를 이어 간다
const pin = () => { const S = Co.S; if (!S.xt40u || typeof S.xt40u !== 'object') S.xt40u = {}; for (const u of U) if (own(u) && !good(S.xt40u[u])) S.xt40u[u] = get(u); };
Co.lv19 = u => is(u) ? get(u).l : lv0(u);
const left = u => { const q = get(u); return q.l < TOP ? Math.max(1, NEED[q.l] - q.c) : 0; };
Co.left40u = u => { if (!is(u)) return ''; const n = left(u); return n ? `<i class="lf40u">${SK[get(u).l + 1]}까지 ${n}회</i>` : ''; };
const RULE = { ap: '작전 성공과 차량 생존 시 1회 인정\n차량 파괴 시 한 단계 하락', sf: '투입된 작전 성공과 생존 시 1회 인정\n전멸 시 한 단계 하락', kt: '투입된 작전 성공과 2대 생존 시 1회 인정\n2대 모두 파괴 시 한 단계 하락' };
const tr0 = Co.tr19; Co.tr19 = (u, t) => { if (!is(u)) return tr0(u, t); const q = get(u), k = t ?? q.l, L = TX.tr19[u], n = left(u); return `${L.map(([a, d], i) => `${i === k ? '★' : i > k ? '☆' : ''}${SK[i]}: ${a}${d ? '. ' + d : ''}`).join('\n')}\n${n ? `${SK[q.l + 1]}까지 작전 ${n}회` : '최고 숙련도'}\n${RULE[u]}`; };
// 이번 작전에서 어떻게 되었나: up 살아남음, half 오스카 한 대만 잃음, down 파괴되거나 전멸
Co.fate40u = (sim, u) => {
  const s = sim.squads?.find(s => s.id === u && !s.side && !s.wait9); if (!s) return ''; if (u === 'ap') return s.hw?.st === 'dead' ? 'down' : 'up';
  if (u === 'kt') { const K = (sim.tks || []).filter(k => k.s === s), n = K.filter(k => k.st !== 'dead').length; return !K.length ? '' : !n ? 'down' : n < K.length ? 'half' : 'up'; }
  return s.men.some(m => !['dead', 'down', 'surr'].includes(m.state)) ? 'up' : 'down'; };
const s0 = Co.settle; Co.settle = (sim, ...a) => {
  if (sim.co9 || !sim.over || G.M?.isC) return s0(sim, ...a); pin(); const F = {}; for (const u of U) if (own(u)) F[u] = Co.fate40u(sim, u);
  const R = s0(sim, ...a), S = Co.S; if (!R) return R; R.tier = (R.tier || []).filter(q => !is(q.u)); R.xr40u = [];
  for (const u in F) { const f = F[u]; if (!f) continue; const q = S.xt40u[u], a = q.l; let y;
    if (f === 'down') { q.l = Math.max(1, a - 1); q.c = 0; y = { ap: '차량 파괴', sf: '전멸', kt: '2대 모두 파괴' }[u]; } else if (!R.win) y = '작전에 성공하지 못해 인정되지 않음'; else if (f === 'half') y = '1대 파괴로 인정되지 않음'; else { y = '작전 성공, 생존'; if (a < TOP && ++q.c >= NEED[a]) { q.l = a + 1; q.c = 0; } }
    R.xr40u.push({ u, a, b: q.l, y, n: left(u) }); }
  if (R.xr40u.length) Co.save(); return R; };
const h0 = Co.html; Co.html = R => { const L = R?.xr40u; if (!L?.length) return h0(R);
  return h0(R) + `<h3>지원부대 숙련도</h3><ul class="xr40u">${L.map(q => `<li class="${q.b > q.a ? 'up' : q.b < q.a ? 'dn' : ''}"><b>${NM[q.u]}</b><em>${q.b !== q.a ? `${SK[q.a]} → ${SK[q.b]}` : SK[q.b]}</em><span>${q.y}</span><i>${q.n ? `${SK[q.b + 1]}까지 작전 ${q.n}회` : '최고 숙련도'}</i></li>`).join('')}</ul>`; };
const e = document.createElement('style'); e.textContent = `.hqc h4 .sk19 .lf40u{font-style:normal;font-weight:500;color:#e9e2cc;margin-left:7px;padding-left:7px;border-left:1px solid #6b664f}
.xr40u{list-style:none;margin:0;padding:10px 26px;background:rgba(18,19,14,.86)}.xr40u li{display:grid;grid-template-columns:90px 130px 1fr auto;gap:14px;align-items:baseline;padding:8px 0;font-size:16px}.xr40u li+li{border-top:1px solid #3a3a30}.xr40u em{font-style:normal;font-weight:700}.xr40u .up em{color:#ffd76a}.xr40u .dn em{color:#ff9d84}.xr40u i{font-style:normal;color:var(--dim)}`; document.head.append(e);
})(window);
