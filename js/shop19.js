// 11.19 무기고의 장비 구매 화면, 잠긴 까닭, 저격 전과 막대, 지원 부대의 숙련도. armory17.js 다음에 불러온다
(function (G) {
const Co = G.Co, TX = G.TX, T = TX.shop19, SP = G.Spec, OPS = Co.OPS, SL = Co.SL, GEAR = Co.GEAR, at = id => OPS.findIndex(o => o.id === id), prev = id => OPS[Math.max(0, at(id) - 1)].id, nm = id => TX.op[id]?.[0] || '';
// ---------- 열리지 않은 작전의 이름은 어디에도 보이지 않는다 ----------
Co.lk19 = s => typeof s === 'string' && s && OPS.some(o => o.id !== 'camp' && nm(o.id) && s.includes(nm(o.id)) && !Co.open(o.id)) ? T.later : s;
const mask = (o, i) => { if (!o) return; let v = o[i]; Object.defineProperty(o, i, { configurable: true, enumerable: true, get: () => Co.lk19(typeof v === 'function' ? v() : v), set: x => { v = x; } }); };
for (const k in SL) mask(TX.aux[k], 2); for (const u in TX.ext) if (Array.isArray(TX.ext[u])) mask(TX.ext[u], 1);
for (const k of ['aft8', 'aft9']) { const f = TX.co[k]; TX.co[k] = n => Co.lk19(f(n)); }
TX.aux.fl[2] = () => TX.co.aft8(nm(prev(Co.NVO))); if (SL.dg) TX.aux.dg[2] = () => TX.co.aft8(nm(SL.dg[1]));
// ---------- 구매 ----------
Co.can19 = k => SL[k] ? Co.slCan(k) : k === 'nvg' ? Co.open(Co.NVO) : k === 'am' ? Co.amOpen() : !!GEAR[k] && Co.gOpen(k);
Co.has19 = k => k === 'nvg' ? !!Co.S.up.nvg : k === 'am' ? !!Co.S.am : !!Co.S.own[k];
Co.cost19 = k => SL[k]?.[3] ?? GEAR[k]?.[2] ?? (k === 'nvg' ? Co.NVC : Co.AMP);
Co.buy19 = k => SL[k] ? Co.slBuy(k) : k === 'nvg' ? Co.upBuy(k) : k === 'am' ? Co.amBuy() : Co.gBuy(k);
Co.why19 = k => SL[k] ? TX.aux[k][2] : k === 'am' ? T.snp : TX.co.aft8(nm(k === 'nvg' ? prev(Co.NVO) : GEAR[k][1]));
Co.snb19 = () => { const n = Math.min(Co.S.snp, Co.AMK); return `<p class="amp snb"><b>${TX.gun.cnt(n, Co.AMK)}</b><i><s style="width:${n / Co.AMK * 100}%"></s></i></p>`; };
// 먼저 열리는 것이 왼쪽에 온다. 같은 때 열리면 싼 것이 먼저다. 장비를 더하면 저절로 들어간다
const when = k => k === 'am' ? 99 : k === 'nvg' || k === 'fl' ? at(prev(Co.NVO)) : GEAR[k] && !GEAR[k][1] ? 0 : at(SL[k]?.[1] || GEAR[k][1]);
const IMG = { nvg: 'nvg', am: 'am' };
Co.shop19 = () => {
  const N = new Set(Co.new19()), LK = '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2h1v7H4V7zm1.5 0h3V5a1.5 1.5 0 0 0-3 0z"/></svg>', CK = '<svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>';
  return `<ul>${[...Object.keys(SL), ...Object.keys(GEAR), 'nvg', 'am'].sort((a, b) => when(a) - when(b) || Co.cost19(a) - Co.cost19(b)).map(k => {
    const own = Co.has19(k), can = !own && Co.can19(k), c = Co.cost19(k), [n, d] = k === 'am' ? [TX.gun.am, TX.gun.d.am] : k === 'nvg' ? TX.up.nvg : TX.aux[k], img = IMG[k] || SL[k]?.[2] || GEAR[k][0];
    return `<li class="hqc s19 ${own ? 'on' : can ? 'can' : 'lock'}${N.has(k) ? ' new' : ''}" data-c="${k}"><h4><span>${n}</span></h4><div class="ph"><img src="img/card/${img}.webp" alt="" draggable="false">${own ? `<i>${CK}</i>` : can ? `<mark>${N.has(k) ? T.nw : T.can}</mark>` : LK}</div><p>${d}</p><small class="us22">${TX.use22(k)}</small><div class="ft">${own ? `<em class="dn">${CK}${T.own}</em>` : can ? `<button data-by="${k}" class="buy" ${Co.S.pt < c ? 'disabled' : ''}>${Co.price19(TX.gun.buy, c)}</button>` : k === 'am' ? Co.snb19() : `<em>${LK}<span>${Co.why19(k)}</span></em>`}</div></li>`;
  }).join('')}</ul>`;
};
// ---------- 지원 부대의 숙련도 ----------
// 명단이 있는 부대는 병사의 계급으로, 특전사와 K2 전차는 참가한 작전 수로 오른다. S.xn[부대] = 참가한 작전 수
const XN = [1, 3, 6], xs = u => u === 'sf' || u === 'kt' || u === 'ap';
{ const f0 = Co.fix; Co.fix = S => { const v = S?.v || 1, r = f0(S); if (r) { if (!r.xn || typeof r.xn !== 'object') r.xn = {}; if (v < 9) for (const u of r.xs || []) if (xs(u)) r.xn[u] ??= 3; /* 이미 쓰던 부대는 숙련에서 시작한다 */ for (const u in r.xn) if (!xs(u)) delete r.xn[u]; else r.xn[u] = Math.max(0, r.xn[u] | 0); } return r; }; }
Co.lv19 = u => xs(u) ? XN.filter(n => (Co.S.xn?.[u] || 0) >= n).length : Co.S.men[u] ? Co.skt(Co.skill(u)) : 0;
Co.tr19 = (u, t = Co.lv19(u)) => { const L = TX.tr19[u]; if (!L) return ''; const nx = xs(u) && XN.find(n => (Co.S.xn?.[u] || 0) < n); return `${L.map(([n, d], i) => `${i === t ? '★' : i > t ? '☆' : ''}${TX.co.skT[i]}: ${n}${d ? '. ' + d : ''}`).join('\n')}\n${xs(u) ? TX.tr19n.xs(nx ? nx - (Co.S.xn?.[u] || 0) : 0) : TX.tr19n.men}`; };
const s0 = Co.settle; Co.settle = (sim, ...a) => { const nw = !sim.co9, R = s0(sim, ...a); if (nw && sim.over && !G.M?.isC) { const S = Co.S; S.xn ||= {}; let k = 0; for (const u of ['sf', 'kt', 'ap']) if (SP?.own?.(u) && sim.squads?.some(s => s.id === u && !s.wait9)) { S.xn[u] = (S.xn[u] || 0) + 1; k = 1; } if (k) Co.save(); } return R; };
})(window);
