// 중대 관리 화면에서 특전사와 K2 전차를 창설하고 고르는 부분. company.js 바로 뒤에 불러온다
(function (G) {
const SP = G.Spec, Co = G.Co, XS = k => k === 'sf' || k === 'kt'; for (const k in SP.UN) G.UFULL[k] = `${SP.UN[k].name}(${G.TX.xs.unit[k]})`;
const L0 = SP.supL; SP.supL = pick => { const L = L0(pick); for (const k of L0()) G.TX.ext[k][1] = `${G.TX.op[SP.opAt(SP.unlock[k])]?.[0] || ''} 승리 시 창설 가능`; return L; };
const op0 = Co.supOpen; Co.supOpen = u => XS(u) ? SP.open(u) : op0(u);
const st0 = Co.supSet; Co.supSet = u => { const S = Co.S; if (u === 'k9' || u === 'kt') { if (u === 'kt' && !SP.own('kt')) return; S.fs = u; Co.save(); return; } if (!XS(u) && u !== 'ap') return st0(u); if (!SP.own(u)) return; S.sup = S.sup.includes(u) ? S.sup.filter(k => k !== u) : [...S.sup, u].slice(-2); Co.save(); };
const fd0 = Co.found; Co.found = k => { if (k === 'ap') return Co.mk30j(); if (!XS(k)) return fd0(k); const S = Co.S; if (SP.own(k) || !SP.open(k) || S.pt < SP.cost[k]) return false; S.pt -= SP.cost[k]; (S.xs ||= []).push(k); if (k === 'kt') S.fs = 'kt'; else if (S.sup.length < 2) S.sup.push(k); return Co.save(), true; };
// 화력 지원: K9 포격과 K2 전차 가운데 하나. 지원부대 두 자리와 따로 고른다 (S.fs: 'k9' 또는 'kt')
SP.fire = () => SP.own('kt') && Co.S.fs === 'kt' ? 'kt' : 'k9';
SP.fireH = (EQ, pro, LK) => { if (!SP.shown('kt')) return ''; const T = G.TX.xs.fire, e = G.TX.ext.kt, f = SP.fire(), on = k => `data-sup="${k}" aria-pressed="${f === k}" class="${f === k ? 'on' : ''}"`; SP.supL(); return `<h3 style="margin-top:22px">${T.h}</h3><p>${T.p}</p><div class="sg"><button ${on('k9')}>${EQ('k9')}<b>${T.k9[0]}</b><span>${T.k9[1]}</span></button>${SP.own('kt') ? `<button ${on('kt')}>${EQ('kt')}<b>${G.UFULL.kt}</b><span>${e[0]}</span>${pro('kt')}</button>` : `<div class="fx lock">${EQ('kt')}<b>${G.UFULL.kt}${SP.open('kt') ? '' : LK}</b><span>${SP.open('kt') ? G.TX.ext.make9 : e[1]}</span></div>`}</div>`; };
const em0 = Co.emblem; Co.emblem = (u, ...a) => XS(u) ? '' : em0(u, ...a);
})(window);