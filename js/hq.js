// 중대 관리 화면의 새 틀. company.js가 그린 화면을 받아 카드로 다시 꾸민다. company.js와 spec-co.js 뒤에 불러온다
(function (G) {
const Co = G.Co, SP = G.Spec, TX = G.TX, H = TX.hq, T = TX.co, BIG = k => `img/big/${k}.webp`;
const LK = '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2h1v7H4V7zm1.5 0h3V5a1.5 1.5 0 0 0-3 0z"/></svg>', CK = '<svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>', AR = d => `<svg viewBox="0 0 10 16" aria-hidden="true"><path d="${d < 0 ? 'M8 2 2 8l6 6' : 'M2 2l6 6-6 6'}"/></svg>`;
{ const t = T.tabs, n = {}; for (const k in t) { n[k] = t[k]; if (k === 'men') n.sup = H.tab; } T.tabs = n; for (const u in G.UFULL) G.UFULL[u] = G.UFULL[u].replace(/(\S)\(/, '$1 ('); }
Co.emblem = (u, c = '') => G.mark(u, c, Co.S.men[u] ? Co.skt(Co.skill(u)) : 0);
const em = u => Co.emblem(u), nm = u => u === 'k9' ? TX.xs.fire.k9[0] : G.UFULL[u], el9 = (t, c, h = '') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };
// 새로 갖춘 부대와 장비는 큰 그림으로 알린다
const AX = { rd: 'rdr', sup: 'supr', dg: 'dgun', las: 'las' }, XA = { rdr: 'rd', supr: 'sup', dgun: 'dg', las: 'las' };
let got = null; const wrap = (f, key, head) => { const o = Co[f]; if (o) Co[f] = (...a) => { const r = o(...a); if (r) got = [key(...a), head]; return r; }; };
wrap('found', k => k, H.made); wrap('gBuy', k => AX[k] || k, H.got); wrap('amBuy', () => 'am', H.got); wrap('gunUp', () => 'k2c1', H.got); wrap('upBuy', k => k, '');
const say = k => G.UFULL[k] ? [nm(k), TX.ext[k][0]] : XA[k] ? TX.aux[XA[k]] : k === 'am' ? [TX.gun.am, TX.gun.d.am] : TX.rifle[k] || ['', ''];
const show = (box, [k, head]) => { const [n, t] = say(k), d = el9('div', 'hqg', `<img src="${BIG(k)}" alt=""><div><small>${head}</small><h3>${G.UFULL[k] ? em(k) : ''}${n}</h3><p>${t}</p><button>${H.ok}</button></div>`); d.setAttribute('role', 'dialog'); box.append(d); d.onclick = e => { e.stopPropagation(); d.classList.add('off'); setTimeout(() => d.remove(), 220); }; d.querySelector('button').focus({ preventScroll: true }); };
// ---------- 부대 편성 ----------
// 부대 카드 한 장. 모든 카드가 같은 틀과 순서를 쓴다
const card = (k, e, state, foot) => `<li class="hqc ${state}" data-c="${k}"><h4>${em(k)}<span>${nm(k)}</span></h4><div class="ph"><img src="${BIG(k)}" alt="" draggable="false">${state === 'lock' ? LK : state === 'on' ? `<i>${CK}</i>` : ''}</div><p>${e[0].replace(/<br>/g, ' ')}</p><dl><dt>${TX.gun.good}</dt><dd>${e[2]}</dd><dt class="wk">${TX.gun.bad}</dt><dd>${e[3]}</dd></dl><div class="ft">${foot}</div></li>`;
const price = (n, c) => `<b>${n}</b><span>${Co.S.pt < c ? H.short(c - Co.S.pt) : H.pt(c)}</span>`, buy = (k, c) => `<button data-found="${k}" class="buy" ${Co.S.pt < c ? 'disabled' : ''}>${price(H.make, c)}</button>`;
const fires = () => SP?.shown('kt') ? ['k9', 'kt'] : [], arrows = `<u></u><button data-hm="-1" class="hqa" aria-label="${H.prev}">${AR(-1)}</button><button data-hm="1" class="hqa" aria-label="${H.next}">${AR(1)}</button>`;
const slots = x => { const S = Co.S, tag = (u, c = '') => `<b class="f ${c}">${em(u)}<span>${nm(u)}</span></b>`; return `<div class="hqs"><strong>${H.slot}</strong>${[0, 1].map(i => S.sup[i] ? tag(S.sup[i]) : `<b>${H.empty}</b>`).join('')}${fires().length ? tag(SP.fire(), 'fr') : ''}${x}${arrows}</div>`; };
const units = () => {
  const S = Co.S, own = u => u === 'k9' || S.men[u] || SP?.own(u), f = fires(), L = [...Object.keys(Co.SUPS), ...(SP?.supL(1) || [])];
  const one = (u, on, a, b) => { const e = u === 'k9' ? H.k9 : TX.ext[u]; return own(u) ? card(u, e, on ? 'on' : 'own', `<button data-sup="${u}" aria-pressed="${on}">${on ? CK + b : a}</button>`) : Co.supOpen(u) ? card(u, e, 'can', buy(u, Co.SUPS[u]?.[1] ?? SP.cost[u])) : card(u, e, 'lock', `<em>${LK}${e[1]}</em>`); };
  const grp = (h, d, C) => `<section><h3>${h}<small>${d}</small></h3><ul>${C.join('')}</ul></section>`;
  return `${slots('')}<div class="hqr">${grp(H.sup, H.supD, L.map(u => one(u, S.sup.includes(u), H.pick, H.on)))}${f.length ? grp(H.fire, H.fireD, f.map(u => one(u, SP.fire() === u, H.use, H.used))) : ''}${S.men.p4 ? '' : grp(H.rifle, H.rifleD, [card('p4', TX.ext.p4, 'can', buy('p4', Co.NEW))])}</div>`;
};
// ---------- 장비 강화 ----------
// 전장에서 찍은 그림은 big, 장비 카드는 card, 무기 칸은 배경 없는 cut을 쓴다
const pic = (i, d) => { const k = /eq\/(\w+)/.exec(i.getAttribute('src'))[1]; i.src = `img/${k === 'vest' || k === 'rec' ? 'big' : d}/${k}.webp`; i.draggable = false; i.loading = 'eager'; i.dataset.k = k; return i; };
const upg = (pp, st) => {
  const r = el9('div', 'hqr'), N = []; for (const u of [...pp.querySelectorAll('ul.ups')]) { const h = u.previousElementSibling; if (u.classList.contains('ex')) { h.remove(); u.remove(); continue; }
    const s = el9('section', ''); u.className = 'hqu' + (u.classList.contains('hi') ? ' hi' : ''); N.push(h.textContent); h.remove(); s.append(u); r.append(s);
    for (const li of u.children) {
      const q = c => li.querySelector(':scope>' + c), b = q('button'), e = q('em'), ph = el9('div', 'ph'), ft = el9('div', 'ft'), lv = el9('div', 'lv'), st = li.classList.contains('lock') ? 'lock' : b ? 'can' : 'on', nm9 = q('h4'), img = pic(q('img'), 'card'), k = img.dataset.k;
      nm9.querySelector('.lk')?.remove(); ph.append(img); ph.insertAdjacentHTML('beforeend', st === 'lock' ? LK : st === 'on' ? `<i>${CK}</i>` : ''); lv.append(...[q('u'), q('.fxn')].filter(Boolean)); if (b) { const c = +b.querySelector('b').textContent; b.className = 'buy'; b.innerHTML = price(b.firstChild.textContent, c); ft.append(b); } else ft.innerHTML = `<em class="${st === 'on' ? 'dn' : ''}">${st === 'on' ? CK : LK}${e?.textContent || ''}</em>`;
      const p = q('p'); p.innerHTML = p.innerHTML.replace(/<br>/g, ' '); li.className = `hqc hqe ${st}`; li.dataset.c = k; li.replaceChildren(nm9, ph, p, lv, ft);
    } }
  // 묶음은 단추로 골라 하나씩 보여 준다
  const g = pp.closest('.tu') ? 0 : Math.min(st.hg || 0, N.length - 1); [...r.children].forEach((s, i) => { if (i !== g) s.remove(); });
  pp.prepend(el9('div', 'hqs hqj', N.map((n, i) => `<button data-hj="${i}" class="${i === g ? 'on' : ''}">${n}</button>`).join('') + arrows)); pp.append(r);
};
// ---------- 무기 구성 ----------
const kit = (pp, st) => {
  const k = pp.querySelector('.kt'); k.querySelector('.supb')?.remove(); k.className = 'hqr hqt' + (k.classList.contains('hi') ? ' hi' : ''); if (!st.first) pp.prepend(el9('div', '', slots(`<button data-t="sup" class="chg">${H.chg}</button>`)).firstChild); else pp.prepend(el9('div', 'hqs', arrows));
  for (const s of k.children) for (const f of [...s.children]) { if (f.matches('h3,.rfp')) continue; const off = f.classList.contains('off') || f.classList.contains('lock'); f.className = `hqx${off ? ' off' : ''}${f.classList.contains('bl') ? ' bl' : ''}`; f.querySelectorAll('img').forEach(i => pic(i, 'cut')); const d = f.querySelector(':scope>div:not(.slp):not(.shn)'); d?.replaceWith(...d.childNodes); f.querySelectorAll('.amb').forEach(b => { const c = +b.querySelector('b').textContent; b.innerHTML = Co.S.pt < c ? `<b>${H.short(c - Co.S.pt)}</b>` : `<b>${H.ok9}</b><span>${H.pt(c)}</span>`; }); }
  const w = k.querySelector('.rfp'); if (w) { const o = el9('div', 'hqo'); o.append(w); pp.append(o); o.onclick = e => { if (e.target === o) w.querySelector('[data-cg]').click(); }; }
};
const dress = (el, st) => {
  const pp = el.querySelector('.pp'), t = st.tab; if (!pp) return; const rail = t === 'sup' || t === 'up' || t === 'kit'; el.parentNode.classList.toggle('hqw', rail);
  // 출동 전: 작전 설명을 제목 옆으로 올려 무기 칸을 넓게 쓴다
  const bf = el.querySelector('.brf'); if (bf) el.querySelector('header>div').after(bf);
  if (rail) { pp.classList.add('hqp'); if (t === 'sup') pp.innerHTML = units(); else if (t === 'up') upg(pp, st); else kit(pp, st); }
  // 카드 줄: 바퀴와 화살표로 옆으로 넘긴다. 다시 그려도 보던 자리를 지킨다
  const r = pp.querySelector('.hqr'); if (r) {
    const X = st.hx ||= {}, K = t === 'up' ? t + (st.hg || 0) : t, max = () => r.scrollWidth - r.clientWidth, S = [...r.children], C = [...r.querySelectorAll(t === 'kit' ? ':scope>section' : 'li')], ar = () => { const [a, b] = pp.querySelectorAll('.hqa'); a.hidden = b.hidden = max() < 4; r.style.overflowX = max() < 4 ? 'hidden' : ''; if (max() < 4) r.scrollLeft = 0; a.disabled = r.scrollLeft < 4; b.disabled = r.scrollLeft > max() - 4; };
    // 남은 높이를 재어 한 화면에 맞춘다
    const fit = () => { if (!pp.isConnected || !pp.offsetParent) return; const z = +getComputedStyle(document.documentElement).getPropertyValue('--uz') || 1, a = el.parentNode; pp.style.height = Math.max(430, Math.min(660, (innerHeight - pp.getBoundingClientRect().top) / z - a.scrollTop - el.querySelector('footer').offsetHeight - 6)) + 'px'; const [lo, hi] = { sup: [230, 300], up: [240, 300], kit: [264, 330] }[t], w = el.querySelector('header').getBoundingClientRect().width / z, gap = 12 * (C.length - S.length) + 24 * (S.length - 1); r.style.setProperty('--cw', Math.max(lo, Math.min(hi, (w - (t === 'kit' ? 12 * (C.length - 1) : gap)) / C.length)) + 'px'); S[S.length - 1].style.marginRight = Math.max(0, r.getBoundingClientRect().right - el.querySelector('header').getBoundingClientRect().right) / z + 'px'; ar(); };
    fit(); r.scrollLeft = X[K] || 0; r.onscroll = () => { X[K] = r.scrollLeft; ar(); }; r.onwheel = e => { if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || max() < 4) return; e.preventDefault(); r.scrollLeft += e.deltaY; }; new ResizeObserver(fit).observe(el.parentNode); ar();
  }
  if (got) { if (got[1]) show(el, got); else r?.querySelector(`[data-up="${got[0]}"]`)?.closest('li').classList.add('pop'); got = null; }
};
// 처음 열 때 그림을 미리 받아 두어 탭을 바꿔도 빈 칸이 보이지 않게 한다
let pre = 0; const load = () => { if (pre) return; pre = 1; const L = [...'k6,k4,ap,sf,kt,k9,p4,vest,rec'.split(',').map(BIG), ...'ammo,nade,truck,pz,c4,dr,clay,th,he,k6a,k4a,rdr,supr,las,dgun'.split(',').map(k => `img/card/${k}.webp`), ...'k2,k3,k2c1,k15,k14,am,pz,c4,dr,clay,th,he,sm,rdr,supr,las,dgun'.split(',').map(k => `img/cut/${k}.webp`)]; const go = () => { const s = L.shift(); if (!s) return; const i = new Image(); i.onload = i.onerror = go; i.src = s; }; go(); go(); go(); };
const v0 = Co.view; Co.view = (el, st) => { v0(el, st); dress(el, st); setTimeout(load, 300); const c0 = el.onclick; el.onclick = e => { const m = e.target.closest('[data-hm],[data-hj]'); if (!m || el.classList.contains('tu')) return c0(e); if (m.dataset.hj) { st.hg = +m.dataset.hj; return Co.view(el, st); } const r = el.querySelector('.hqr'); r.scrollBy({ left: m.dataset.hm * ((r.querySelector('li') || r.children[0]).offsetWidth + 14) * 2, behavior: 'smooth' }); }; };
})(window);
