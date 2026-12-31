// 중대 관리 화면의 새 틀. company.js가 그린 화면을 받아 카드로 다시 꾸민다. company.js와 spec-co.js 뒤에 불러온다
(function (G) {
const Co = G.Co, SP = G.Spec, TX = G.TX, H = TX.hq, T = TX.co, BIG = k => `img/big/${k}.webp`, CARD = k => `img/card/${k}.webp`;
const LK = '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2h1v7H4V7zm1.5 0h3V5a1.5 1.5 0 0 0-3 0z"/></svg>', CK = '<svg class="ck" viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5 6.5 12 13 4.5"/></svg>', AR = d => `<svg viewBox="0 0 10 16" aria-hidden="true"><path d="${d < 0 ? 'M8 2 2 8l6 6' : 'M2 2l6 6-6 6'}"/></svg>`;
{ const t = T.tabs, n = {}; for (const k in t) { n[k] = t[k]; if (k === 'men') n.sup = H.tab; } T.tabs = n; for (const u in G.UFULL) G.UFULL[u] = G.UFULL[u].replace(/(\S)\(/, '$1 ('); }
Co.emblem = (u, c = '') => G.mark(u, c, Co.S.men[u] ? Co.skt(Co.skill(u)) : 0);
const em = u => Co.emblem(u), nm = u => G.UFULL[u], el9 = (t, c, h = '') => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };
// 새로 갖춘 부대와 장비는 큰 그림으로 알린다
const AX = { rd: 'rdr', sup: 'supr', dg: 'dgun', las: 'las', ghi: 'ghi', mdr: 'mdr', md: 'mdk', cl: 'clay', at: 'atm', fl: 'flr' }, XA = Object.fromEntries(Object.entries(AX).map(([a, b]) => [b, a]));
let got = null; const wrap = (f, key, head) => { const o = Co[f]; if (o) Co[f] = (...a) => { const r = o(...a); if (r) got = [key(...a), typeof head === 'function' ? head(...a) : head]; return r; }; };
wrap('found', k => k, H.made); wrap('gBuy', k => AX[k] || k, H.got); wrap('amBuy', () => 'am', H.got); wrap('gunUp', () => 'k2c1', H.got); wrap('upBuy', k => k, k => k === 'nvg' ? H.got : ''); wrap('slBuy', k => AX[k], H.got);
const say = k => G.UFULL[k] ? [nm(k), TX.ext[k][0]] : XA[k] ? TX.aux[XA[k]] : k === 'nvg' ? TX.up.nvg : k === 'am' ? [TX.gun.am, TX.gun.d.am] : TX.rifle[k] || ['', ''];
const show = (box, [k, head]) => { const [n, t] = say(k), d = el9('div', 'hqg', `<img src="${BIG(k)}" alt=""><div><small>${head}</small><h3>${G.UFULL[k] ? em(k) : ''}${n}</h3><p>${t}</p><button>${H.ok}</button></div>`); d.setAttribute('role', 'dialog'); box.append(d); d.onclick = e => { e.stopPropagation(); d.classList.add('off'); setTimeout(() => d.remove(), 220); }; d.querySelector('button').focus({ preventScroll: true }); };
// ---------- 부대 편성 ----------
// 부대 카드 한 장. 모든 카드가 같은 틀과 순서를 쓴다
const card = (k, e, state, foot) => `<li class="hqc ${state}" data-c="${k}"><h4>${em(k)}<span>${nm(k)}</span>${TX.tr19[k] && state !== 'lock' && state !== 'can' ? `<em class="sk19 t${Co.lv19(k)}" tabindex="0" data-tip="${T.skill}|${Co.tr19(k)}">${T.skT[Co.lv19(k)]}</em>` : ''}</h4><div class="ph"><img src="${CARD(k)}" alt="" draggable="false">${state === 'lock' ? LK : state === 'on' ? `<i>${CK}</i>` : ''}</div><p>${e[0]}</p><dl><dt>${TX.gun.good}</dt><dd>${e[2]}</dd><dt class="wk">${TX.gun.bad}</dt><dd>${e[3]}</dd></dl><div class="ft">${foot}</div></li>`;
const price = Co.price19 = (n, c) => `<b>${n}</b><span class="${Co.S.pt < c ? 'no19' : ''}">${H.pt(c)}</span>`, /* 단추에는 언제나 가격을 적고, 모자라면 붉은 글씨로 바꾼다 */ buy = (k, c) => `<button data-found="${k}" class="buy" ${Co.S.pt < c ? 'disabled' : ''}>${price(H.make, c)}</button>`;
const fires = () => SP?.shown('kt') ? ['k9', 'kt'] : [], arrows = `<u></u><button data-hm="-1" class="hqa" aria-label="${H.prev}">${AR(-1)}</button><button data-hm="1" class="hqa" aria-label="${H.next}">${AR(1)}</button>`;
const slots = x => { const S = Co.S, tag = (u, c = '') => `<b class="f ${c}">${em(u)}<span>${nm(u)}</span></b>`; return `<div class="hqs"><strong>${H.slot}</strong>${[0, 1].map(i => S.sup[i] ? tag(S.sup[i]) : x === null ? `<button data-t="sup" class="e17">${H.empty}</button>` : `<b>${H.empty}</b>`).join('')}${fires().length ? tag(SP.fire(), 'fr') : ''}${x || ''}${arrows}</div>`; };
const units = () => {
  const S = Co.S, own = u => u === 'k9' || S.men[u] || SP?.own(u), f = SP ? ['k9', 'kt'] : [], L = [...Object.keys(Co.SUPS), ...(SP?.supL() || [])].filter((u, i, A) => u !== 'kt' && A.indexOf(u) === i); /* 앞으로 열릴 부대도 모두 보인다 */
  const one = (u, on, a, b) => { const e = u === 'k9' ? H.k9 : TX.ext[u]; return own(u) ? card(u, e, on ? 'on' : 'own', `<button data-sup="${u}" aria-pressed="${on}">${on ? CK + b : a}</button>`) : Co.supOpen(u) ? card(u, e, 'can', buy(u, Co.SUPS[u]?.[1] ?? SP.cost[u])) : card(u, e, 'lock', `<em>${LK}<span>${e[1].replace(/(창설 가능)$/, '<i>$1</i>')}</span></em>`); };
  const grp = (h, d, C) => `<section><h3>${h}<small>${d}</small></h3><ul>${C.join('')}</ul></section>`;
  // 델타는 가장 먼저 열 수 있어 맨 왼쪽에 둔다. 창설하면 늘 출동하므로 더는 보이지 않는다
  return `${slots('')}<div class="hqr">${S.men.p4 ? '' : grp(H.rifle, H.rifleD, [card('p4', TX.ext.p4, 'can', buy('p4', Co.NEW))])}${grp(H.sup, H.supD, L.map(u => one(u, S.sup.includes(u), H.pick, H.on)))}${f.length ? grp(H.fire, H.fireD, f.map(u => one(u, SP.fire() === u, H.use, H.used))) : ''}</div>`;
};
// ---------- 장비 강화 ----------
// 창설과 보급 화면은 큰 그림 big, 카드는 카드 크기로 줄인 card, 무기 칸은 배경 없는 cut을 쓴다
const pic = (i, d) => { const k = /eq\/(\w+)/.exec(i.getAttribute('src'))[1]; i.fetchPriority = 'high'; i.loading = 'eager'; i.src = `img/${d}/${k}.webp`; i.draggable = false; i.dataset.k = k; return i; };
const upg = (pp, st) => {
  const r = el9('div', 'hqr'), N = []; for (const u of [...pp.querySelectorAll('ul.ups')]) { const h = u.previousElementSibling; if (u.classList.contains('ex')) { h.remove(); u.remove(); continue; }
    const s = el9('section', ''); u.className = 'hqu' + (u.classList.contains('hi') ? ' hi' : ''); N.push(h.textContent); h.remove(); s.append(u); r.append(s);
    for (const li of u.children) {
      const q = c => li.querySelector(':scope>' + c), b = q('button'), e = q('em'), ph = el9('div', 'ph'), ft = el9('div', 'ft'), lv = el9('div', 'lv'), sh = b?.dataset.shop !== undefined, st = li.classList.contains('lock') ? 'lock' : b ? 'can' : 'on', nm9 = q('h4'), img = pic(q('img'), 'card'), k = img.dataset.k;
      nm9.querySelector('.lk')?.remove(); ph.append(img); ph.insertAdjacentHTML('beforeend', st === 'lock' ? LK : st === 'on' ? `<i>${CK}</i>` : ''); lv.append(...[q('u'), q('.fxn')].filter(Boolean)); if (sh) { b.className = 'shp'; ft.append(b); } else if (b) { const c = +b.querySelector('b').textContent; b.className = 'buy'; b.innerHTML = price(b.firstChild.textContent, c); ft.append(b); } else ft.innerHTML = `<em class="${st === 'on' ? 'dn' : ''}">${st === 'on' ? CK : LK}${e?.textContent || ''}</em>`;
      const p = q('p'), us = q('.us22'); li.className = `hqc hqe ${st}`; li.dataset.c = k; li.replaceChildren(...[nm9, ph, p, us, lv, ft].filter(Boolean));
    } }
  // 묶음은 단추로 골라 하나씩 보여 준다
  const g = pp.closest('.tu') ? 0 : Math.min(st.hg || 0, N.length - 1); [...r.children].forEach((s, i) => { if (i !== g) s.remove(); });
  pp.prepend(el9('div', 'hqs hqj', N.map((n, i) => `<button data-hj="${i}" class="${i === g ? 'on' : ''}">${n}</button>`).join('') + arrows)); pp.append(r);
};
// ---------- 무기 구성 ----------
const kit = (pp, st) => {
  const k = pp.querySelector('.kt'); k.querySelector('.supb')?.remove(); k.className = 'hqr hqt' + (k.classList.contains('hi') ? ' hi' : '');
  // 중대와 지원부대를 단추로 나눠 보여 준다. 훈련 때와 데려갈 부대가 없을 때는 중대만
  const two = !st.first && !pp.closest('.tu') && !!k.querySelector('.spt'), g = two && st.kg ? 1 : 0, sh = two && st.kg === 2; for (const s of [...k.children]) if (s.classList.contains('spt') !== !!g) s.remove(); k.classList.toggle('two', !!g);
  if (st.first) pp.prepend(el9('div', 'hqs', arrows)); else { const w = el9('div', '', slots(null)).firstChild; if (two) { w.classList.add('hqj'); if (!g || sh) w.querySelectorAll('strong,b,.e17').forEach(e => e.remove()); w.insertAdjacentHTML('afterbegin', H.kg.map((n, i) => `<button data-kg="${i}" class="${i === (sh ? 2 : g) ? 'on' : ''}">${n}${i === 2 && Co.new19().length ? '<i class="dot17"></i>' : ''}</button>`).join('')); } pp.prepend(w); }
  if (sh) { const o = el9('div', 'shop19', Co.shop19()); k.replaceWith(o); return; }
  for (const s of k.children) for (const f of [...s.children]) { if (f.matches('h3,.rfp')) continue; if (f.matches('.nds,.spi,button')) continue; const off = f.classList.contains('off') || f.classList.contains('lock'); const sp9 = f.classList.contains('spc'); f.className = `hqx${sp9 ? ' spc' : ''}${off ? ' off' : ''}${f.classList.contains('bl') ? ' bl' : ''}`; f.querySelectorAll('img').forEach(i => pic(i, sp9 ? 'card' : 'cut')); const d = f.querySelector(':scope>div:not(.slp):not(.shn)'); d?.replaceWith(...d.childNodes); f.querySelectorAll('.amb').forEach(b => { const c = +b.querySelector('b').textContent; b.innerHTML = price(TX.gun.buy, c); }); }
  const w = k.querySelector('.rfp'); if (w) { const o = el9('div', 'hqo'), a = k.querySelector('.gb9[aria-expanded="true"]')?.closest('.hqx'); o.append(w); pp.append(o); o.onclick = e => { if (e.target === o) w.querySelector('[data-cg]').click(); }; /* 비교 창은 그 총 바로 옆에 작게 띄운다 */ const at = () => { if (!a?.isConnected) return; const z = +getComputedStyle(document.documentElement).getPropertyValue('--uz') || 1, r = a.getBoundingClientRect(), W = innerWidth / z, V = innerHeight / z, q = w.offsetWidth, x = r.right / z + 10; w.style.left = Math.max(8, x + q + 8 < W ? x : r.left / z - q - 10) + 'px'; w.style.top = Math.max(8, Math.min(V - w.offsetHeight - 8, r.top / z)) + 'px'; }; setTimeout(at, 0); document.getElementById('cotip')?.classList.add('hide'); }
};
const dress = (el, st) => {
  const pp = el.querySelector('.pp'), t = st.tab; if (!pp) return; const rail = t === 'sup' || t === 'up' || t === 'kit'; el.parentNode.classList.toggle('hqw', rail);
  // 출동 전: 작전 설명을 제목 옆으로 올려 무기 칸을 넓게 쓴다
  const bf = el.querySelector('.brf'); if (bf) el.querySelector('header>div').after(bf);
  if (rail) { pp.classList.add('hqp'); if (t === 'sup') pp.innerHTML = units(); else if (t === 'up') upg(pp, st); else kit(pp, st); }
  // 카드 줄: 바퀴와 화살표로 옆으로 넘긴다. 다시 그려도 보던 자리를 지킨다
  const s19 = pp.querySelector('.shop19'); if (s19) { const a = el.parentNode, X = st.hx ||= {}, fit = () => { if (!pp.isConnected || !pp.offsetParent) return; const z = +getComputedStyle(document.documentElement).getPropertyValue('--uz') || 1; pp.style.height = Math.max(430, Math.min(900, (innerHeight - pp.getBoundingClientRect().top) / z - a.scrollTop - el.querySelector('footer').offsetHeight - 6)) + 'px'; }; pp.querySelectorAll('.hqa').forEach(b => b.hidden = true); fit(); s19.scrollTop = X.shop || 0; s19.onscroll = () => { X.shop = s19.scrollTop; }; new ResizeObserver(fit).observe(a); }
  const r = pp.querySelector('.hqr'); if (r) {
    const X = st.hx ||= {}, K = t === 'up' ? t + (st.hg || 0) : t === 'kit' ? t + (st.kg || 0) : t, max = () => r.scrollWidth - r.clientWidth, S = [...r.children], C = [...r.querySelectorAll(t === 'kit' ? ':scope>section' : 'li')], ar = () => { const [a, b] = pp.querySelectorAll('.hqa'); a.hidden = b.hidden = max() < 4; r.style.overflowX = max() < 4 ? 'hidden' : ''; if (max() < 4) r.scrollLeft = 0; a.disabled = r.scrollLeft < 4; b.disabled = r.scrollLeft > max() - 4; };
    // 남은 높이를 재어 한 화면에 맞춘다
    const fit = () => { if (!pp.isConnected || !pp.offsetParent) return; const z = +getComputedStyle(document.documentElement).getPropertyValue('--uz') || 1, a = el.parentNode; pp.style.height = Math.max(430, Math.min(780, (innerHeight - pp.getBoundingClientRect().top) / z - a.scrollTop - el.querySelector('footer').offsetHeight - 6)) + 'px'; const [lo, hi] = { sup: [230, 300], up: [212, 300], kit: r.classList.contains('two') ? [260, 500] : [196, 330] }[t], w = el.querySelector('header').getBoundingClientRect().width / z, gap = 12 * (C.length - S.length) + 24 * (S.length - 1); r.style.setProperty('--cw', Math.max(lo, Math.min(hi, (w - (t === 'kit' ? 12 * (C.length - 1) : gap)) / C.length)) + 'px'); S[S.length - 1].style.marginRight = Math.max(0, r.getBoundingClientRect().right - el.querySelector('header').getBoundingClientRect().right) / z + 'px'; ar(); };
    fit(); r.scrollLeft = X[K] || 0; r.onscroll = () => { X[K] = r.scrollLeft; ar(); }; r.onwheel = e => { if (e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY) || max() < 4) return; e.preventDefault(); r.scrollLeft += e.deltaY; }; new ResizeObserver(fit).observe(el.parentNode); ar();
  }
  if (got) { if (got[1]) show(el, got); else r?.querySelector(`[data-up="${got[0]}"]`)?.closest('li').classList.add('pop'); got = null; }
};
// 시작 화면이 뜨면 바로 그림을 받아 풀어 둔다. 작은 카드 그림이 먼저고 창설 화면의 큰 그림은 맨 나중이다. 받은 그림은 놓지 않아 다시 그려도 바로 보인다
let pre = 0; const keep = [], load = () => { if (pre) return; pre = 1; const U = 'k6,k4,ap,sf,k9,kt,p4'.split(','), A = 'ammo,nade,vest,rec,truck,nvg'.split(','), L = [...[...U, ...A, ...'pz,c4,dr,mdk,clay,atm,flr,am,th,he,k6a,k4a,rdr,supr,las,dgun,ghi,mdr'.split(',')].map(CARD), ...'k2,k3,pz,c4,dr,clay,gf,gs,k14,th,he,sm,rdr,k2c1,k15,am,supr,las,dgun,ghi,mdr,flr,atm,mdk'.split(',').map(k => `img/cut/${k}.webp`), ...U.map(BIG)]; const go = async () => { for (let s; s = L.shift();) { await G.cool15?.(); const i = new Image(); keep.push(i); i.src = s; await i.decode().catch(() => 0); } }; G.imgP = Promise.all([1, 2, 3, 4, 5, 6].map(go)); };
if (document.readyState === 'complete') setTimeout(load, 600); else addEventListener('load', () => setTimeout(load, 600));
// 덜 받은 그림은 숨겼다가 다 받으면 부드럽게 드러낸다
// 아직 못 받은 그림은 받는 대로 보인다. 전장을 짓느라 바빠 신호를 놓쳐도 0.3초마다 살펴 반드시 나타나고, 4초가 지나도 안 오면 다시 청한다
let cT = 0, cL = []; const calm = el => { cL = []; for (const i of el.querySelectorAll('.hqr img,.hqg img,.shop19 img')) { i.decoding = 'sync'; if (i.complete && i.naturalWidth) continue; i.classList.add('ld9'); const f = () => i.classList.remove('ld9'); i.addEventListener('load', f, { once: true }); i.addEventListener('error', f, { once: true }); cL.push([i, performance.now(), 0]); } clearInterval(cT); if (cL.length) cT = setInterval(() => { cL = cL.filter(q => { const [i, t, n] = q; if (!i.isConnected) return 0; if (i.complete && i.naturalWidth) { i.classList.remove('ld9'); return 0; } if (n < 3 && performance.now() - t > 4000) { q[1] = performance.now(); q[2]++; const s = i.getAttribute('src'); i.removeAttribute('src'); i.fetchPriority = 'high'; i.src = s; } return 1; }); if (!cL.length) clearInterval(cT); }, 300); };
const v0 = Co.view; Co.view = (el, st) => { v0(el, st); dress(el, st); calm(el); load(); const c0 = el.onclick; el.onclick = e => { const m = e.target.closest('[data-hm],[data-hj],[data-kg],[data-shop]'); if (!m || el.classList.contains('tu')) return c0(e); if (m.dataset.shop !== undefined) { st.tab = 'kit'; st.kg = 2; st.cg = ''; return Co.view(el, st); } if (m.dataset.kg) { st.kg = +m.dataset.kg; return Co.view(el, st); } if (m.dataset.hj) { st.hg = +m.dataset.hj; return Co.view(el, st); } const r = el.querySelector('.hqr'); r.scrollBy({ left: m.dataset.hm * ((r.querySelector('li') || r.children[0]).offsetWidth + 14) * 2, behavior: 'smooth' }); }; };
})(window);
