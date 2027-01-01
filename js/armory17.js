// 11.17 무기고와 편성 화면: 장비 옆 설명 창, 작은 비교 창, 새로 열린 장비와 부대 알림. side-view.js 다음에 불러온다
(function (G) {
const Co = G.Co, TX = G.TX, SP = G.Spec, T = TX.a17, op = id => TX.op[id]?.[0] || '', two = x => (x || '').split('<br>');
const CUT = { sup: 'supr', las: 'las', ghi: 'ghi', mdr: 'mdr', rd: 'rdr', dg: 'dgun', cl: 'clay', at: 'atm', md: 'mdk', fl: 'flr', am: 'am' };
// ---------- 열려 있는 것의 목록. 작전 결과 앞뒤를 견주어 새로 열린 것을 찾는다 ----------
const opened = () => { const S = Co.S, L = []; for (const u of ['k6', 'k4', 'ap', 'sf', 'kt']) if (Co.supOpen(u)) L.push(u); for (const k of ['sup', 'las', 'ghi', 'mdr']) if (Co.gOpen(k)) L.push(k); for (const k in Co.SL) if (Co.slCan(k)) L.push(k); if (Co.open(Co.NVO)) L.push('nvg'); if (Co.amOpen()) L.push('am'); return L; };
const has = k => { const S = Co.S; return !!(S.men[k] || S.own[k] || SP?.own?.(k) || k === 'am' && S.am || k === 'nvg' && S.up.nvg); };
const unit = k => !!G.UFULL[k], name = k => unit(k) ? G.UFULL[k] : k === 'am' ? TX.gun.am : k === 'nvg' ? TX.up.nvg[0] : TX.aux[k]?.[0] || '', img = k => unit(k) || k === 'nvg' ? `img/card/${k}.webp` : `img/cut/${CUT[k]}.webp`, how = k => unit(k) ? T.how.unit : `${T.how.buy}, ${TX.hq.pt(Co.cost19(k))}`;
G.New17 = { opened, name, img, how };
const s0 = Co.settle; Co.settle = (sim, ...a) => { if (sim.co9) return s0(sim, ...a); const b = new Set(opened()), R = s0(sim, ...a), N = opened().filter(k => !b.has(k) && !has(k)); if (N.length) { R.new17 = N; const S = Co.S; S.nw17 = [...new Set([...(Array.isArray(S.nw17) ? S.nw17 : []), ...N])]; Co.save(); } return R; };
const list = N => N.map(k => `<li class="${unit(k) ? 'u' : ''}"><img src="${img(k)}" alt=""><div><b>${name(k)}</b><span>${two(unit(k) ? TX.ext[k][0] : k === 'am' ? TX.gun.d.am : k === 'nvg' ? TX.up.nvg[1] : TX.aux[k][1]).join(' ')}</span><em>${how(k)}</em></div></li>`).join('');
// 결과 화면: 한 줄씩 따로 나오던 안내를 그림과 함께 한곳에 모은다
const h0 = Co.html; Co.html = R => { if (!R.new17) return h0(R); const { sup, gear, am } = R; R.sup = R.gear = R.am = undefined; let h; try { h = h0(R); } finally { Object.assign(R, { sup, gear, am }); } return `<h3>${T.h}</h3><ul class="nw17">${list(R.new17)}</ul>` + h; };
// ---------- 설명 창의 글: 용도, 효과, 횟수, 잠긴 까닭 ----------
const tipOf = (k, no) => { const S = Co.S, q = unit(k) ? null : ['pz', 'c4', 'dr'].includes(k) ? [TX.kit[k][0], TX.kit[k][2]] : TX.aux[k]; if (!q) return ''; const [a, b] = T.d29?.[k] || two(q[1]), n = T.n[k]?.(), us = TX.use22(k).split(': ')[1]; return `${q[0]}|${T.t[0]}: ${a}${b ? `\n${T.t[1]}: ${b}` : ''}${us ? `\n사용 부대: ${us}` : ''}${n ? `\n${T.t[2]}: ${n}` : ''}${no ? `\n${T.t[3]}: ${no}` : ''}`; };
Co.tip17 = tipOf;
// 총은 용도와 비교 창 안내
Co.gun17 = (h, d) => `${h}|${T.t[0]}: ${d}\n${T.cmp}`;
// ---------- 중대 관리: 새로 열린 것 띠와 탭 표시 ----------
const TAB = k => unit(k) ? 'sup' : 'kit'; // 구매는 모두 무기고에서 한다
Co.new19 = () => (Array.isArray(Co.S.nw17) ? Co.S.nw17 : []).filter(k => name(k) && !has(k) && !unit(k)); Co.new19u = () => (Array.isArray(Co.S.nw17) ? Co.S.nw17 : []).filter(k => name(k) && !has(k)).length;
const v0 = Co.view; Co.view = (el, st) => {
  v0(el, st); const S = Co.S, N = (Array.isArray(S.nw17) ? S.nw17 : []).filter(k => name(k) && !has(k)); if (!N.length || st.first || el.classList.contains('tu')) return;
  const here = N.filter(k => TAB(k) === (st.tab || 'men')); for (const k of N) { const b = el.querySelector(`nav [data-t="${TAB(k)}"]`); if (b && !b.querySelector('.dot17')) b.insertAdjacentHTML('beforeend', '<i class="dot17"></i>'); }
  // 새 장비를 눌러 보면 그 표시를 지운다. 모두 보면 탭의 점도 사라지고 다시 켜도 뜨지 않는다
  const seen = k => { if (!S.nw17?.includes(k)) return false; S.nw17 = S.nw17.filter(q => q !== k); Co.save(); return true; }, c0 = el.onclick;
  // 마우스를 올리기만 해도 본 것으로 친다. 화면을 다시 그리지 않고 그 자리에서 표시만 지운다
  el.onmouseover = e => { const k = e.target.closest?.('.hqc[data-c]')?.dataset.c; if (!k || !seen(k)) return; const li = el.querySelector(`.hqc[data-c="${k}"]`), m = li?.querySelector('.ph mark'); li?.classList.remove('new'); if (m) m.textContent = TX.shop19.can; const q = el.querySelector(`.st17 [data-see="${k}"]`); if (q) { q.style.visibility = 'hidden'; if (![...el.querySelectorAll('.st17 [data-see]')].some(b => b.style.visibility !== 'hidden')) q.closest('.st17').style.visibility = 'hidden'; } const L = (S.nw17 || []).filter(x => name(x) && !has(x)); for (const t of ['sup', 'kit']) if (!L.some(x => TAB(x) === t)) el.querySelector(`nav [data-t="${t}"] .dot17`)?.remove(); if (!L.some(x => !unit(x))) el.querySelector('[data-kg="2"] .dot17')?.remove(); };
  el.onclick = e => { const b = e.target.closest('button'), g = b?.dataset.see; if (g) { seen(g); if (!unit(g)) { st.tab = 'kit'; st.kg = 2; st.cg = ''; } Co.view(el, st); const li = el.querySelector(`[data-c="${g}"]`); li?.scrollIntoView({ block: 'nearest', inline: 'center' }); li?.classList.add('pop'); return; } const k = e.target.closest('.hqc[data-c]')?.dataset.c || (b?.dataset.sl || b?.dataset.rg || '').split(':')[1], r = k && seen(k); if (r && !b) return Co.view(el, st); return c0(e); };
  if (!here.length) return; const p = document.createElement('p'); p.className = 'st17'; p.setAttribute('role', 'status'); p.innerHTML = `<b>${T.h}</b>${here.map(k => `<button data-see="${k}"><img src="${img(k)}" alt="">${name(k)}<small>${how(k)}</small></button>`).join('')}`; el.querySelector('.pp')?.before(p);
};
})(window);
