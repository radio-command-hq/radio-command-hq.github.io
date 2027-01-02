// 11.30 로미오를 줄루처럼: 명단 없이 참가한 작전 수로 숙련도가 오른다. 강화 칸의 글도 여기서 맞춘다
// company.js, spec-co.js, hq.js, shop19.js 뒤, 시작 화면과 전투 결과가 함께 쓴다
// S.xs에 'ap', S.xn.ap = 참가한 작전 수, S.rs30j = 공석을 기다리는 대기 인원
(function (G) {
const Co = G.Co, TX = G.TX; if (!Co) return; const XN0 = [0, 1, 3, 6], INF = ['p1', 'p2', 'p3', 'p4'], own = () => !!Co.S?.xs?.includes('ap'), rs = () => Co.S?.rs30j || [], esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const X = TX.rm30j = { nm: '대기', h: '대기 인원', d: '공석이 생기면 먼저 배치한다.', role: '배치 대기', mv: (n, L, k) => `로미오 승무원 ${n}명을 재배치했습니다.`, mvD: (L, k) => [L.length ? `공석 배치: ${L.join(', ')}` : '', k ? `대기 인원: ${k}명` : ''].filter(Boolean).join('<br>') };
Object.defineProperty(G.UNIT, 'rs', { value: X.nm, enumerable: false, configurable: true });
// ---------- 옛 저장: 숙련도는 이어 가고, 승무원은 공석이나 대기 인원으로 옮긴다 ----------
const mig = S => {
  if (!S) return S; if (S.rs30j) S.rs30j = (Array.isArray(S.rs30j) ? S.rs30j : []).filter(m => m && typeof m.n === 'string' && Array.isArray(m.d)); if (!S.men.ap) return S;
  const M = S.men.ap.filter(Boolean), sk = M.length ? M.reduce((a, m) => a + Co.SK[m.r], 0) / M.length : 0, to = []; delete S.men.ap;
  S.xs = [...new Set([...(Array.isArray(S.xs) ? S.xs : []), 'ap'])]; S.xn ||= {}; S.xn.ap = Math.max(S.xn.ap || 0, XN0[Co.skt(sk)]);
  const L = M.slice(); for (const u of INF) { if (!S.men[u]?.some(Boolean)) continue; for (let i = 0; i < S.men[u].length && L.length; i++) if (!S.men[u][i]) { const m = L.shift(); m.j = 0; S.men[u][i] = m; to.push([u, m]); } Co.sort(S, u); }
  S.rs30j = [...(S.rs30j || []), ...L]; if (M.length) S.nt30j = { n: M.length, to: to.map(([u, m]) => Co.nm(u, m.r, m.n)), k: L.length }; return S;
};
{ const f = Co.fix; Co.fix = S => mig(f(S)); } if (Co.S) { mig(Co.S); Co.save(); }
// ---------- 창설과 편성 ----------
Co.mk30j = () => { const S = Co.S, c = Co.SUPS.ap[1]; if (own() || !Co.supOpen('ap') || S.pt < c) return false; S.pt -= c; (S.xs ||= []).push('ap'); (S.xn ||= {}).ap ??= 0; if (S.sup.length < 2) S.sup.push('ap'); Co.save(); return true; };
{ const f = Co.supOn; Co.supOn = () => { const L = f(); return Co.S.sup.filter(u => L.includes(u) || u === 'ap' && own()); }; }
// ---------- 대기 인원 ----------
Co.rsv30j = id => { const i = rs().findIndex(m => m.id === id); return i < 0 ? null : { u: 'rs', i, m: rs()[i] }; };
{ const f = Co.role; Co.role = (u, i) => u === 'rs' ? X.role : f(u, i); }
if (Co.abil18) { const f = Co.abil18; Co.abil18 = (m, u, ...a) => u === 'rs' ? '' : f(m, u, ...a); }
{ const f = Co.move; Co.move = (id, u, i) => {
  const S = Co.S, p = Co.rsv30j(id); if (!p && u !== 'rs') return f(id, u, i); if (p && u === 'rs') return false;
  // 대기 인원이 들어가는 자리(v, k)와 나오는 병사
  let v = u, k = i, r = p?.i; if (!p) { v = Co.units().find(q => S.men[q].some(m => m?.id === id)); if (!v) return false; k = S.men[v].findIndex(m => m?.id === id); r = i; } const n = rs()[r], o = S.men[v]?.[k]; if (!n || !S.men[v] || k >= S.men[v].length) return false;
  S.men[v][k] = n; n.j = 0; if (o) { o.j = 0; rs()[r] = o; } else rs().splice(r, 1); Co.sort(S, v); Co.save(); return true;
}; }
// 보충할 때는 대기 인원부터 넣는다
{ const f = Co.recruit; Co.recruit = u => { const S = Co.S; if (rs().length) for (const q of u ? [u] : Co.units()) { for (let i = 0; i < S.men[q].length && rs().length; i++) if (!S.men[q][i]) { const b = rs().reduce((a, m, j) => m.r > rs()[a].r ? j : a, 0), m = rs().splice(b, 1)[0]; m.j = 0; S.men[q][i] = m; } Co.sort(S, q); } return f(u); }; }
// ---------- 작전 결과: 참가한 작전 수로 오른 숙련도 ----------
{ const f = Co.settle; Co.settle = (sim, ...a) => { const nw = !sim.co9, t0 = Co.lv19('ap'), R = f(sim, ...a); if (nw && R && own()) { const b = Co.lv19('ap'); if (b > t0) (R.tier ||= []).push({ u: 'ap', a: t0, b }); if (R.sup === 'ap') delete R.sup; } return R; }; }
// ---------- 중대 관리 화면 ----------
{ const e = document.createElement('style'); e.textContent = `
.hqe{grid-template-rows:54px minmax(0,1fr) auto auto auto 64px!important}@media(max-height:839px){.hqe{grid-template-rows:46px minmax(0,1fr) auto auto auto 58px!important}}.hqe .lv{height:auto!important;min-height:46px;overflow:visible!important;padding-bottom:8px}
.fxn .mx30j{display:flex;flex-wrap:wrap;gap:0 12px}.fxn .mx30j b{white-space:nowrap}
.rs30j h3 small{font-weight:400}`; document.head.append(e); }
const v0 = Co.view; Co.view = (el, st) => {
  v0(el, st); const ml = el.querySelector('.ml'); if (ml && !st.first) {
    if (Co.S.nt30j) { st.nt30j = Co.S.nt30j; delete Co.S.nt30j; Co.save(); } if (st.nt30j) { const q = st.nt30j, p = document.createElement('p'); p.className = 'nwl'; p.setAttribute('role', 'status'); p.innerHTML = `<b>${X.mv(q.n)}</b><span>${X.mvD(q.to.map(esc), q.k)}</span>`; ml.prepend(p); }
    if (rs().length) { const s = document.createElement('section'); s.className = 'rs30j'; s.innerHTML = `<h3><em>${X.h} ${rs().length}명<small>${X.d}</small></em></h3><div class="mr">${rs().map(m => { const p = Co.power(m); return `<button data-m="${m.id}" class="r${m.r}${Co.pk(m) ? ' wt' : ''}${st.sel === m.id ? ' on' : ''}${st.mv === m.id ? ' mv' : ''}"><em>${Co.RK[m.r]}${Co.badge(m.r)}</em><b>${esc(m.n)}</b><span>${X.role}</span><u class="pw t${Co.tier(p)}"><b>${p}</b><i><s style="width:${Math.min(100, p)}%"></s></i></u>${Co.pk(m) ? `<q>${TX.co.wait9}</q>` : ''}</button>`; }).join('')}</div>`; ml.append(s); }
  }
  // 한 묶음의 강화 칸은 글이 가장 긴 칸에 높이를 맞춘다
  for (const u of el.querySelectorAll('.hqu')) { const L = [...u.querySelectorAll('.hqe .lv')]; if (!L.length) continue; const fit = () => { if (!u.isConnected) return; for (const e of L) e.style.minHeight = ''; const h = Math.max(...L.map(e => e.offsetHeight)); if (h) for (const e of L) e.style.minHeight = h - 18 + 'px'; }; fit(); let w = 0; new ResizeObserver(() => { const q = Math.round(u.getBoundingClientRect().width); if (q !== w) { w = q; fit(); } }).observe(u); }
};
})(window);
