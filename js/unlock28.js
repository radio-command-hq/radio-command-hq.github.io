// 11.28 부대와 장비를 차례로 연다. company.js, hq.js, armory17.js, shop19.js, cheat27.js 뒤, 시작 화면과 전투가 함께 쓴다
// 여는 작전만 AT에 적는다. 그 작전이 열리면 부대와 장비도 함께 열리고, 그 뒤로는 앞 작전을 다시 할 때도 쓴다
(function (G) {
const Co = G.Co, T = G.TX.ul28, TX = G.TX; if (!Co) return;
const AT = { p3: 'apple', rc: 'apple', mt: 'town', dr: 'field', pz: 'field', k9: 'mount', c4: 'mount', th: 'junc', truck: 'junc' }, KIT = ['pz', 'c4', 'dr'], UNIT = ['p3', 'rc', 'mt'], ORD = ['p3', 'rc', 'mt', 'dr', 'pz', 'k9', 'c4', 'th', 'truck'];
const at = k => Co.OPS.some(o => o.id === AT[k]) ? AT[k] : 'town', nm = id => TX.op[id]?.[0] || '';
// 11.28 전에 읍내를 이겨 본 저장은 모두 열린 채로 둔다. 기록을 처음부터 다시 시작하면 차례로 열린다
const old = S => { if (S && !S.n28) { S.n28 = 1; if (S.won?.includes('town')) S.all28 = 1; } return S; }; for (const k of ['load', 'reset', 'read']) { const f = Co[k]; Co[k] = (...a) => { const r = f(...a); if (k === 'reset' && Co.S) delete Co.S.all28; old(Co.S); if (k !== 'load') Co.save(); return r; }; } if (Co.S) old(Co.S);
const open = k => { const S = Co.S; return !AT[k] || !!S?.all28 || !!S?.all27 || Co.open(at(k)); };
Co.lock28 = k => open(k) ? '' : (UNIT.includes(k) ? T.unit : k === 'k9' ? T.k9 : T.item)(nm(at(k)));
// 첫 두 전투는 고를 장비가 없어 준비 화면을 거치지 않고 바로 나간다
const early = () => !open('mt'); Co.quick28 = op => op !== 'camp' && early() && !Co.gaps();
// ---------- 아직 받지 않은 특수무기 ----------
{ const q = Co.qty; Co.qty = (u, camp) => !camp && /^p\d/.test(u) && !open(Co.S.kit[u]) ? 0 : q(u, camp); const r = Co.role; Co.role = (u, i) => { const n = r(u, i); return /^p\d/.test(u) && /^(?:대전차 사수|폭파병|드론 조종수)$/.test(n) && !open(Co.S.kit[u]) ? i > 2 && i < 5 ? '유탄수' : '소총수' : n; }; }
{ const u = k => k === 'rc' ? 'th' : k; /* 강화 이름 rc는 시에라의 열상 장비다 */ const o = Co.upOpen; Co.upOpen = k => open(u(k)) && o(k); const w = Co.why19; Co.why19 = k => Co.lock28(u(k)) || w(k); const c = Co.can19; Co.can19 = k => open(u(k)) && c(k); }
// 열상 장비는 나들목부터 지급된다. 그 전에는 편성 칸에 있어도 전투에 가져가지 않는다
{ const g = Co.rg; Co.rg = (k, camp) => k === 'th' && !camp && !open('th') ? false : g(k, camp); }
// ---------- 중대 관리 ----------
const PIC = { p3: 'big/squad', rc: 'card/k14', th: 'card/th', mt: 'card/mt', dr: 'card/dr', truck: 'card/truck', pz: 'card/pz', k9: 'card/k9', c4: 'card/c4' }, LK = '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2h1v7H4V7zm1.500 0h3V5a1.500 1.500 0 0 0-3 0z"/></svg>';
const v0 = Co.view; Co.view = (el, st) => {
  if (early() && !st.prep && ['sup', 'up', 'kit'].includes(st.tab)) st.tab = 'men'; v0(el, st); if (early()) el.querySelectorAll('nav [data-t="sup"],nav [data-t="up"],nav [data-t="kit"]').forEach(b => b.remove());
  for (const s of el.querySelectorAll('section[data-u28]')) { const u = s.dataset.u28, x = Co.lock28(u); if (!x) continue; const h = s.querySelector('h3'); s.classList.add('lk28'); if (s.closest('.hqt')) s.replaceChildren(h, Object.assign(document.createElement('div'), { className: 'hqx off', innerHTML: `<img src="img/${PIC[u]}.webp" alt=""><b>${LK}${x}</b><span>${T.d[u]}</span>` })); else { const e = h.querySelector('em') || h; e.querySelector('small')?.remove(); h.replaceChildren(...[h.querySelector('svg,img,.mk,i'), e].filter(Boolean)); s.replaceChildren(h, Object.assign(document.createElement('p'), { innerHTML: `${LK}${x}` })); } }
};
{ const e = document.createElement('style'); e.textContent = `
.ml .lk28{filter:grayscale(1);opacity:.62}.ml .lk28 p{margin:4px 0 2px;display:flex;align-items:center;gap:7px}.lk28 .lk{width:1em;height:1em;fill:currentColor;flex:none}
.hqt .lk28{filter:grayscale(1)}.hqt .lk28 .hqx b .lk{margin-right:6px}`; document.head.append(e); }
// ---------- 작전 결과: 다음 작전부터 쓰게 된 것 ----------
const st0 = Co.settle; Co.settle = (sim, ...a) => { const b = ORD.filter(k => !open(k)), R = st0(sim, ...a), N = b.filter(open); if (N.length) R.new28 = N; return R; };
const h0 = Co.html; Co.html = R => (R.new28 ? `<h3>${T.h}</h3><ul class="nw17">${R.new28.map(k => `<li class="u"><img src="img/${PIC[k]}.webp" alt=""><div><b>${T.nm[k]}</b><span>${T.d[k].replace('<br>', ' ')}</span></div></li>`).join('')}</ul>` : '') + h0(R);
G.UL28 = { AT, at, open };
})(window);
