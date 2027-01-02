// 지원 작전과 공적 화면. 카드 모양은 중대 관리 화면(hq.css)을 따른다 (merit.js 다음에 불러온다)
(function (G) {
const Co = G.Co, SO = G.SO, L9 = G.LV9, MR = G.MR9, T = G.TX.so, UN = G.UNIT, $ = i => document.getElementById(i);
const LK = '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2h1v7H4V7zm1.500 0h3V5a1.500 1.500 0 0 0-3 0z"/></svg>', CK = '<svg class="ck" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';
const AT = { so_patrol: '구름재 목장', so_cmdr: '절골 암자', so_rescue: '물돌이 마을', so_cargo: '층층골 다랑이논', so_post: '곶머리 해안 초소', so_drone: '한들 농공단지', so_comms: '외봉산 중계소', so_ambush: '세갈래 길목' };
const where = o => `${AT[o.op]} 일대`, cond = o => `${T.time[o.time]}, ${T.wx[o.wx]}`;
// 부대마다 그 부대 병사의 사진. 소총 분대 넷은 서로 다른 장면이다 (img/unit)
const uimg = u => `img/${{ p1: 'unit/u1', p2: 'unit/u2', p3: 'unit/u3', p4: 'unit/u4', rc: 'unit/sn', mt: 'unit/mt' }[u] || 'big/' + u}.webp`, rifle = u => /^p/.test(u), nm = u => UN[u] || G.UFULL?.[u] || '', QX = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v10M3 8h10" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>';
/* 하드는 임무 종류마다 노멀로 한 번 완수한 뒤에 열린다 */ const eff = o => L9.fit(o.op, diff);
let box = null, diff = 'normal', sel = null, U = [], say = '', X = {}, ed = '';
const shell = () => { if (box) return box; const d = document.createElement('div'); d.id = 'sov'; d.className = 'hide'; d.setAttribute('role', 'dialog'); d.innerHTML = '<div id="sob"></div>'; document.body.append(d); d.onclick = click; addEventListener('keydown', e => { if (e.key === 'Escape' && !d.classList.contains('hide') && comp.classList.contains('hide')) { e.stopImmediatePropagation(); e.preventDefault(); ed ? (ed = '', draw()) : sel ? (sel = null, X.sel?.(null), draw()) : shut(); } }, true); return box = d; };
const shut = () => { shell().classList.add('hide'); X.done?.(); }, head = (h, sub, r = '') => `<header><h2>${h}</h2><p>${sub}</p>${r}<span class="pt">보유 전공<b>${Co.S.pt}</b></span></header>`;
const card = (cls, a, h, img, ck, body, ft) => `<li class="hqc ${cls}" ${a}><h4>${h}</h4><div class="ph"><img src="${img}" alt="" draggable="false">${ck}</div>${body}<div class="ft">${ft}</div></li>`;
const lvl = () => `<div class="slv" role="group" aria-label="난이도"><strong>난이도</strong>${(L => L9.row(L ? diff : 'normal', L, T.hard))(SO.KEYS.some(k => L9.open('so_' + k)))}</div>`;
const pageA = () => { const L = SO.list(), q = SO.st(); return head(T.title, T.sub, `<span>${T.cnt}<b>${q.n}</b></span>`) + lvl() + `<ul class="sol">${L.map((o, i) => { const k = T.k[o.k]; return card('can', `data-o="${i}" data-k="${o.k}"`, `<span>${k.n}</span><small>${T.units(SO.KIND[o.k].u)}</small>`, `img/so/${o.k}.webp`, '', `<p>${k.d}</p><dl><dt>장소</dt><dd>${where(o)}</dd><dt>상황</dt><dd>${cond(o)}</dd><dt>전공</dt><dd class="pay"><b>${SO.pay(o.k, eff(o))}</b><small>${Co.DN[eff(o)]}</small></dd></dl>`, `<button class="buy" data-o="${i}"><span>${T.pick}</span><span>›</span></button>`); }).join('')}</ul><footer><button data-gd>${T.gd.again}</button><button data-x>닫기</button></footer>`; };
// 출동 부대의 장비 줄: [칸, 이름, 그림, 지금 장비, 설명]. 소총 분대는 특수무기와 수류탄, 시에라는 저격총과 특수장비 두 칸
const cut = k => `img/cut/${k}.webp`, AX = k => G.TX.aux[k], RI = { th: 'th', sup: 'supr', las: 'las', ghi: 'ghi', mdr: 'mdr' }, SI = { cl: 'clay', fl: 'flr', at: 'atm', md: 'mdk', dg: 'dgun' }, two = x => x.replace(/<br>/g, ' ');
const nds = u => { const n = Co.nadeT(u), s = Co.smk(u); return [n - s, s, n]; };
const rows = u => {
  const S = Co.S, g = T.gr, gt = G.TX.gun;
  if (rifle(u)) { const k = S.kit[u], [a, b, n] = nds(u), q = Co.slot(u); return [['kit', g.kit, cut(k), g.k[k][0], 1], ['nd', g.nd, cut(b > a ? 'gs' : 'gf'), n ? g.nq(a, b) : G.TX.nd.none, n && Co.smkOn(u)], ...(q ? [['sl', g.sl, cut(SI[q]), AX(q)[0], 1]] : [])]; }
  if (u === 'rc') return [['gun', g.gun, cut(S.gun === 'am' ? 'am' : 'k14'), S.gun === 'am' ? gt.am : gt.k14, 1], ...[0, 1].map(i => { const k = S.rg[i]; return ['rg' + i, g.rg(i + 1), k ? cut(RI[k]) : '', k ? AX(k)[2] && k === 'las' ? AX(k)[2] : AX(k)[0] : g.none, 1]; })];
  return [];
};
// 바꾸기를 누르면 사진 자리에 고를 장비가 나온다: [값, 그림, 이름, 설명, 쓰는 중, 못 쓰는 까닭]
const opts = (u, r) => {
  const S = Co.S, g = T.gr, gt = G.TX.gun, aft = G.TX.co.aft8;
  if (r === 'kit') return ['pz', 'c4', 'dr'].map(k => [k, cut(k), g.k[k][0], g.k[k][1], S.kit[u] === k]);
  if (r === 'sl') return Object.keys(Co.SL).map(k => [k, cut(SI[k]), AX(k)[0], two(AX(k)[1]), Co.slot(u) === k, Co.slOpen(k) ? '' : Co.slCan(k) ? g.buy : AX(k)[2]]);
  if (r === 'gun') return ['k14', 'am'].map(k => [k, cut(k), gt[k], gt.d[k], (S.gun === 'am' ? 'am' : 'k14') === k, k === 'am' && !S.am ? g.am : '']);
  const i = +r[2]; return ['th', 'sup', 'las', 'ghi', 'mdr'].map(k => [k, cut(RI[k]), AX(k)[0], two(AX(k)[1]), S.rg[i] === k, k === 'th' && Co.lock28?.('th') ? Co.lock28('th') : k !== 'th' && !S.own[k] ? (Co.gOpen(k) ? g.buy : G.TX.co.aft8(G.TX.op[Co.gAt(k)][0])) : k === 'sup' && S.gun === 'am' ? gt.noSup : S.rg[1 - i] === k ? g.dup : '']);
};
const edit = (u, r) => {
  const h = `<h5>${rows(u).find(x => x[0] === r)?.[1] || ''}<button data-ex aria-label="닫기">✕</button></h5>`, g = T.gr;
  if (r === 'nd') { const [a, b, n] = nds(u), lo = Co.smk0(u); return `<div class="soe">${h}<div class="nq"><figure><img src="${cut('gf')}" alt=""><b>${a}</b><span>${G.TX.nd.he}</span></figure><figure><img src="${cut('gs')}" alt=""><b>${b}</b><span>${G.TX.nd.sm}</span></figure></div><div class="nb"><button data-nd="-1" ${b <= lo ? 'disabled' : ''}>${g.he}</button><button data-nd="1" ${b >= n ? 'disabled' : ''}>${g.sm}</button></div></div>`; }
  return `<div class="soe">${h}<ul>${opts(u, r).map(([v, im, n, d, on, no]) => `<li><button data-ev="${v}" class="${on ? 'on' : ''}" aria-pressed="${!!on}" ${no && !on ? 'disabled' : ''}><img src="${im}" alt=""><span><b>${n}${on ? `<mark>${G.TX.gun.on}</mark>` : ''}${r === 'kit' && sel && T.k[sel.k].f.includes(v) ? `<em class="ft9">${T.fit}</em>` : ''}</b><small>${no && !on ? LK + no : d}</small></span></button></li>`).join('')}</ul></div>`;
};
const head2 = u => { if (!Co.S.men[u] && Co.lv19) { const v = Co.lv19(u); return [v, `숙련도 ${G.TX.co.skT[v]}`]; } const m = Co.S.men[u] || [], c = m.filter(Boolean).length; return [m.length ? Co.skt(Co.skill(u)) : 2, m.length ? `${c}/${m.length}명, ${G.TX.co.skT[Co.skt(Co.skill(u))]}` : '']; };
const slot9 = (u, i) => {
  if (!u) return `<section class="sos no">${QX}<b>${T.empty(i + 1)}</b><p>${T.emptyD}</p></section>`;
  const [l, s] = head2(u), R = rows(u), r = ed.startsWith(u + ':') ? ed.slice(u.length + 1) : '', ex = G.TX.ext[u];
  return `<section class="sos" data-c="${u}"><div class="sp"><img src="${uimg(u)}" alt="" draggable="false"></div>${r ? edit(u, r) : ''}<div class="si"><h4>${Co.emblem ? G.mark(u, '', l) : ''}<span>${nm(u)}</span><small>${s}</small></h4>${R.length ? `<ul>${R.map(([k, n, im, v, ok]) => `<li class="${r === k ? 'on' : ''}">${im ? `<img src="${im}" alt="">` : '<i></i>'}<span><small>${n}${k === 'kit' && sel && T.k[sel.k].f.includes(Co.S.kit[u]) ? `<em class="ft9">${T.fit1}</em>` : ''}</small><b>${v}</b></span>${ok ? `<button data-ed="${u}:${k}" aria-label="${n} ${T.gr.chg}" aria-expanded="${r === k}">${T.gr.chg}</button>` : ''}</li>`).join('')}</ul>` : `<p>${T.un[SO.tag(u)]}</p>${ex?.[2] ? `<dl><dt>${G.TX.gun.good}</dt><dd>${ex[2]}</dd>${ex[3] ? `<dt>${G.TX.gun.bad}</dt><dd>${ex[3]}</dd>` : ''}</dl>` : ''}`}<button class="rm" data-rm="${u}">${T.rm}</button></div></section>`;
};
const pageB = () => {
  const k = T.k[sel.k], n = SO.KIND[sel.k].u, A = SO.units(), inf = U.some(rifle), c = A.length > 8 ? Math.ceil(A.length / 2) : Math.max(6, A.length);
  return head(k.n, `${where(sel)}. ${cond(sel)}.`, `<span>난이도<b>${Co.DN[eff(sel)]}</b></span><span>${T.base}<b class="g">${SO.pay(sel.k, eff(sel))}</b></span>`)
    + `<div class="sod"><strong>${k.d}</strong><p>${k.a}</p>${T.st?.[sel.k] ? `<ol aria-label="${T.ord}">${T.st[sel.k].map(x => `<li>${typeof x === 'function' ? x('').trim() : x}</li>`).join('')}</ol>` : ''}</div><h3>${T.out9}<b>${U.length}/${n}</b>${say || !inf ? `<em role="status">${say || T.rifle}</em>` : ''}</h3><div class="sou" style="--n:${n}">${Array.from({ length: n }, (_, i) => slot9(U[i], i)).join('')}</div><h3>${T.can9}</h3><ul class="sot${A.length > 8 ? ' w2' : ''}" style="--n:${c}">${A.map(u => { const on = U.includes(u), t = SO.tag(u), fit = k.f.includes(t) || k.f.includes(u), [l, s] = head2(u); return `<li><button data-u="${u}" class="${on ? 'on' : ''}" aria-pressed="${on}"><img src="${uimg(u)}" alt="" draggable="false">${on ? `<i>${CK}${T.on9}</i>` : ''}${fit ? `<em>${T.fitw[t] || T.fitw[u] || T.fit}</em>` : ''}<span>${Co.emblem ? G.mark(u, '', l) : ''}<b>${nm(u)}</b><small>${s}</small></span></button></li>`; }).join('')}</ul><footer><button data-b>${T.back}</button><button data-co>중대 관리</button><p></p><button class="go" data-go ${U.length && inf ? '' : 'disabled'}>${T.go}</button></footer>`;
};
const pageM = () => { if (MR.claim().length) Co.save(); const K = MR.keys, n = K.filter(MR.done).length; return head(T.mr.title, T.mr.sub, `<span>${T.mr.done}<b>${n}/${K.length}</b></span><span>${T.mr.got}<b>${MR.sum()}</b></span>`) + `<ul class="mrl">${K.map(k => { const [p, m] = MR.D[k], v = MR.val(k), d = MR.done(k); return `<li class="${d ? 'dn' : ''}"><svg viewBox="0 0 48 48" aria-hidden="true">${IC(k)}</svg><div><h4>${T.mr.L[k][0]}</h4><p>${T.mr.L[k][1]}</p></div><b>${d ? CK : ''}+${p}</b><u><i style="width:${v / m * 100}%"></i></u><small>${d ? T.mr.done : m > 1 ? `${v}/${m}` : '0/1'}</small></li>`; }).join('')}</ul><footer><button data-x>닫기</button></footer>`; };
// 공적 표지: 방패 안에 선 몇 개로 그린 표식
const SY = { first: 'M16 31l8-16 8 16M19 26h10', ready: 'M15 18h18M15 24h18M15 30h18', hours: 'M24 14v10l7 4M24 12a12 12 0 1 0 .1 0', all: 'M24 13v22M13 24h22M16 16l16 16M32 16 16 32', ops: 'M16 34V13M16 14h16l-4 5 4 5H16', alive: 'M24 34c-8-5-11-9-11-13a5.500 5.500 0 0 1 11-2 5.500 5.500 0 0 1 11 2c0 4-3 8-11 13z', clean: 'M15 24l7 7 12-14', fast: 'M14 16l9 8-9 8M24 16l9 8-9 8', brief: 'M14 17h20v12H24l-6 5v-5h-4z', voice: 'M24 13a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0v-6a4 4 0 0 1 4-4M15 23a9 9 0 0 0 18 0M24 32v4', snipe: 'M24 12v8M24 28v8M12 24h8M28 24h8M24 15a9 9 0 1 0 .1 0', mortar: 'M17 33l10-18 5 3-10 18M14 35h20', drone: 'M20 24h8M16 18l16 12M32 18 16 30M12 18h8M28 18h8M12 30h8M28 30h8', tank: 'M13 30h22l-3 5H16zM17 29v-6h12v6M29 25h8', ace: 'M24 12l3.500 7.500 8 1-6 5.500 1.600 8L24 30l-7.100 4 1.600-8-6-5.500 8-1z', few: 'M18 20a3 3 0 1 0 .1 0M30 20a3 3 0 1 0 .1 0M13 33c0-5 2-7 5-7s5 2 5 7M25 33c0-5 2-7 5-7s5 2 5 7', hard: 'M12 33l8-15 5 8 3-5 8 12z', top: 'M24 12c1 6 8 8 8 15a8 8 0 0 1-16 0c0-4 3-5 4-8 2 1 3 3 3 5 2-3 2-7 1-12z', nok9: 'M14 31h14l8-8M17 31a3 3 0 1 0 .1 0M14 14l20 20', aid: 'M21 14h6v7h7v6h-7v7h-6v-7h-7v-6h7z' };
const IC = k => `<path class="sh" d="M24 2l19 6v16c0 11-8 18-19 22C13 42 5 35 5 24V8z"/><path class="sy" d="${SY[k]}"/>`;
const draw = () => { const b = shell().firstChild; b.className = X.m ? 'so-m' : sel ? 'so-b' : 'so-a'; b.innerHTML = X.m ? pageM() : sel ? pageB() : pageA(); };
const pre = o => { const n = SO.KIND[o.k].u, A = SO.units(), k = T.k[o.k], P = A.filter(u => /^p/.test(u)).sort((a, b) => k.f.includes(SO.tag(b)) - k.f.includes(SO.tag(a))), F = A.filter(u => !/^p/.test(u) && k.f.includes(u)), R = [P[0], ...F.slice(0, 1), ...P.slice(1), ...F.slice(1)].filter(Boolean); return [...new Set(R)].slice(0, n); };
function click(e) {
  const b = e.target.closest('button,li.hqc'); if (!b || b.disabled) return; const d = b.dataset;
  if (d.gd !== undefined) return guide(0); if (d.x !== undefined) return shut(); if (d.b !== undefined) { sel = null; say = ed = ''; X.sel?.(null); return draw(); } if (d.d) { diff = d.d; X.diff?.(diff); return draw(); }
  if (d.o !== undefined) { sel = SO.list()[+d.o]; U = pre(sel); say = ed = ''; draw(); shell().scrollTop = 0; X.sel?.(sel, U, +d.o); return; }
  if (d.co !== undefined) return X.co?.(() => draw());
  if (d.ed) { ed = ed === d.ed ? '' : d.ed; return draw(); } if (d.ex !== undefined) { ed = ''; return draw(); }
  if (d.ev) { const [u, r] = ed.split(':'); r === 'kit' ? Co.setKit(u, d.ev) : r === 'sl' ? Co.slotSet(u, d.ev) : r === 'gun' ? Co.gunSet(d.ev) : Co.rgSet(+r[2], d.ev); ed = ''; return draw(); }
  if (d.nd) { const u = ed.split(':')[0]; Co.smkSet(u, Co.smk(u) + +d.nd); return draw(); }
  if (d.rm) { U = U.filter(u => u !== d.rm); say = ed = ''; return draw(); }
  if (d.u) { const n = SO.KIND[sel.k].u; say = ed = ''; if (U.includes(d.u)) U = U.filter(u => u !== d.u); else if (U.length >= n) say = T.full(n); else U.push(d.u); return draw(); }
  if (d.go !== undefined) { if (!U.some(rifle)) return; SO.set(sel, SO.units().filter(u => U.includes(u))); box.classList.add('hide'); X.go(G.SO9.op); }
}
// 지원 작전 안내: 행보관이 다섯 장으로 알려 준다. 처음 열릴 때 한 번 저절로 나오고, 목록에서 다시 볼 수 있다. 넘기면 음성도 멈춘다
let gd = null; const mute = () => window.snd?.vo?.cut?.();
const guide = (first, after) => { if (gd) return; const g = T.gd, d = gd = document.createElement('div'); let i = 0; d.id = 'sgd'; d.setAttribute('role', 'dialog'); d.setAttribute('aria-label', T.title); document.body.append(d);
  const end = go => { if (!gd) return; gd = null; mute(); removeEventListener('keydown', key, true); d.remove(); if (!Co.S.soT) { Co.S.soT = 1; Co.save(); } if (go) $('mso').click(); else after?.(); };
  const show = () => { const [h, p, im] = g.L[i], z = i === g.L.length - 1; d.innerHTML = `<div><div class="gi"><img src="img/${im}.webp" alt=""></div><section><small>${g.by}</small><h3>${h}</h3><p>${p}</p><footer><i>${g.L.map((_, k) => `<u class="${k === i ? 'on' : ''}"></u>`).join('')}</i>${z ? '' : `<button data-s>${g.skip}</button>`}<button data-n class="go">${z ? first ? g.go : g.ok : g.nx}</button></footer></section></div>`; d.querySelector('.go').focus({ preventScroll: true }); mute(); window.snd?.vo?.radio?.([p], { vo: 'ser' }); };
  const next = () => ++i < g.L.length ? show() : end(first), key = e => { if (e.key === 'F11' || e.key === 'Tab' || e.key === 'Enter' || e.code === 'Space') return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'ArrowLeft' && i) { i--; show(); } else if (e.key === 'ArrowRight') next(); };
  d.onclick = e => { const b = e.target.closest('button'); if (b) b.dataset.s !== undefined ? end() : next(); }; addEventListener('keydown', key, true); show(); };
// 시작 화면이 보이고 다른 창이 없을 때만 저절로 연다
SO.guide = () => { clearTimeout(SO.gt); SO.gt = setTimeout(() => { if (Co.S?.soT || !SO.open() || gd || !$('menu') || !$('loadg')?.classList.contains('hide')) return; if (!$('comp').classList.contains('hide') || (box && !box.classList.contains('hide')) || $('styx')) return void SO.guide(); guide(1); }, 500); };
// 11.29: 결과 창에서 중대 관리로 나가도 안내를 먼저 보여 준다. 닫으면 가려던 화면(after)을 연다
SO.first29d = after => { if (Co.S?.soT || !SO.open() || gd) return after(); guide(1, after); };
// 시작 화면과 잇는다. o: { m: 공적 화면인지, diff, setDiff, go, co, done }
SO.view = o => { X = { ...o, diff: o.setDiff }; diff = L9.ok(o.diff); sel = null; say = ''; shell().classList.remove('hide'); if (!o.m && !Co.S.lsv) { Co.S.lsv = 1; Co.save(); } if (!o.m && o.pick !== undefined && SO.list()[o.pick]) { sel = SO.list()[o.pick]; U = pre(sel); } draw(); if (sel) X.sel?.(sel, U, o.pick); if (!o.m && !Co.S.soT) guide(0); };
// 같은 정규 작전에서 두 번 이상 졌을 때의 도움말. 이기면 사라지고, 메뉴의 것은 지원 작전을 열어 보면 사라진다
SO.tips = () => { document.querySelectorAll('.tip9').forEach(e => e.remove()); const L = [...document.querySelectorAll('#ops button')].filter(b => SO.hint(b.dataset.o)), h = c => `<p class="tip9 ${c}">${T.tip.join('<br>')}</p>`; for (const b of L) b.insertAdjacentHTML('afterend', h('')); if (L.length && !Co.S.lsv) $('mso').insertAdjacentHTML('beforeend', h('mn')); };
// 불러오는 화면의 글
SO.load = LG => { const o = G.SO9; if (!o) return; const q = s => LG.querySelector(s), k = T.k[o.kind]; q('.no').textContent = ''; q('h2').textContent = k.n; q('.wh').textContent = `${where(o)}. ${cond(o)}`; q('.ms').textContent = k.d; q('.tp').textContent = k.a; };
})(window);
