// 12.0 병사에게 정들게 하는 기록: 별명, 일지, 전우, 추모와 편지. 첫 화면 스크립트의 맨 끝에 불러온다(전투 쪽은 js/bondf120a.js)
// 병사에 붙이는 값 m.b120a = { c: 세는 수, d: 일지, nk: 별명, bd: 전우 번호, bw: 'a' 내가 구함 'b' 나를 구함, by/to: 편지에 쓸 이름 }. 저장에는 S.mem120a(추모 대기), S.tk120a(대화), S.tu120a(쓴 대화)
(function (G) {
const Co = G.Co, B = G.B120a, TX = G.TX, RK = Co.RK, esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])), MAXD = 12, obj = v => v && typeof v === 'object' && !Array.isArray(v);
const bat = w => { const c = w.charCodeAt(w.length - 1) - 44032; return c >= 0 && c % 28 > 0; }, J = { 이: ['이', '가'], 을: ['을', '를'], 에게: ['에게', '에게'] };
const put = (t, o = {}) => t.replace(/\{([A-Za-z])(이|을|에게)?\}(라고|라)?/g, (_, k, j, r) => { const v = String(o[k] ?? ''); return v + (j ? J[j][bat(v) ? 0 : 1] : '') + (r || ''); }).replace(/’(라고|라) /g, (_, r, i, s) => `’${bat(s[i - 1]) ? '이' : ''}${r} `);
const g = m => { const b = obj(m.b120a) ? m.b120a : m.b120a = {}; if (!obj(b.c)) b.c = {}; if (!Array.isArray(b.d)) b.d = []; return b; };
const men = () => Co.units().flatMap(u => Co.S.men[u]).filter(Boolean), byId = id => men().find(m => m.id === id), call = m => `${m.n} ${RK[m.r]}`, opn = id => TX.op[id]?.[0] || TX.so?.op?.[id]?.[0] || TX.co.deadD.side, unit = m => Co.units().find(u => Co.S.men[u].includes(m));
const pick = L => L[Math.random() * L.length | 0];
// 예전 저장이나 손상된 값은 고쳐서 읽는다
const fix0 = Co.fix; Co.fix = S0 => {
  const S = fix0(S0); if (!S) return S; const L = Object.values(S.men).flat().filter(Boolean), ids = new Set(L.map(m => m.id));
  for (const m of [...L, ...(S.dead || [])]) { if (!m || m.b120a === undefined) continue; if (!obj(m.b120a)) { delete m.b120a; continue; } const b = g(m); for (const k in b.c) b.c[k] = Math.max(0, +b.c[k] || 0); b.d = b.d.filter(q => q && Array.isArray(q.e)).slice(-MAXD); for (const q of b.d) q.e = q.e.filter(e => Array.isArray(e) && B.d[e[0]]).slice(0, 2); b.d = b.d.filter(q => q.e.length); if (!B.nk[b.nk]) delete b.nk; if (b.lt && (!obj(b.lt) || !B.lk[b.lt.i])) delete b.lt; if (b.bd !== undefined && !ids.has(b.bd)) delete b.bd; }
  if (S.mem120a && !(obj(S.mem120a) && Array.isArray(S.mem120a.L))) delete S.mem120a; if (S.tk120a && !(obj(S.tk120a) && B.t[S.tk120a.k]?.[S.tk120a.i])) delete S.tk120a; S.tu120a = Array.isArray(S.tu120a) ? S.tu120a.filter(x => typeof x === 'string').slice(-300) : []; return S;
};
const nick = m => B.nk[m?.b120a?.nk]?.[0] || '', line = e => put(B.d[e[0]], { X: e[1], n: e[1], N: B.nk[e[1]]?.[0], r: e[0] === 'promo' ? RK[e[1]] + (bat(RK[e[1]]) ? '으로' : '로') : '' });
// 중요한 것부터. 한 작전에 두 가지까지만 적는다
const PR = { lostb: 100, saved: 95, savem: 91, save: 90, down: 88, tank: 85, bunk: 80, toss: 75, lead: 70, nk: 65, kill1: 60, promo: 50, hurt: 45, ammo: 40, panic: 35, first: 30, kills: 25 }, pr = e => PR[e[0]] + (e[0] === 'kills' && e[1] >= 6 ? 48 : 0);
const write = (m, op, E) => { if (!E.length) return; const D = g(m).d, l = D[D.length - 1], q = l && l.o === op && Date.now() - l.d < 6e4 ? l : (D.push({ o: op, d: Date.now(), e: [] }), D[D.length - 1]); q.e = [...q.e, ...E].sort((a, b) => pr(b) - pr(a)).slice(0, 2); while (D.length > MAXD) D.shift(); };
// ---------- 편지: 이 작전 전까지 겪은 일만 쓴다 ----------
// S.tu120a에는 이미 보인 대화, 편지, 문장이 적힌다. 거기 있는 것은 다시 쓰지 않는다
const used = k => (Co.S.tu120a || []).includes(k), use = k => { (Co.S.tu120a ||= []).push(k); }, fresh = (L, f) => L.map((_, i) => i).filter(i => !used(f(i)));
const letter = m => {
  const b = m.b120a || {}, n = (m.o || 0) - 1, F = fresh(B.lk, i => 'L' + i).filter(i => n >= (B.lk[i].n || 0)), O = F.filter(i => B.lk[i].t === m.t); if (!F.length) return; const i = pick(O.length ? O : F), v = B.lk[i].v, l = { i }; use('L' + i);
  for (const [k, x] of [b.by && byId(b.byI) && ['by', b.by], b.to && byId(b.toI) && ['to', b.to], b.nk && ['nk', b.nk], n >= 2 && ['ops', n]].filter(Boolean)) { const q = fresh(B.lm[k][v], j => `M${k}${v}${j}`); if (!q.length) continue; l.k = k; l.j = pick(q); l.x = x; use(`M${k}${v}${l.j}`); break; } return l;
};
Co.letter120a = l => { const q = B.lk[l.i], t = B.lm[l.k]?.[q.v][l.j]; return [q.p[0], q.p[1], ...(t ? [put(t, { X: l.x, N: B.nk[l.x]?.[0], n: l.x })] : []), ...q.p.slice(2)]; };
// ---------- 전사 처리 ----------
const fill0 = Co.fill; Co.fill = (gone, op, why = {}) => {
  const A = men().filter(m => gone.has(m.id)), K = A.filter(m => why[m.id]?.c !== '포로로 잡힘'), I = new Set(K.map(m => m.id)), keep = new Map(A.map(m => [m.id, m.b120a])), v = m => (m.b120a?.bd !== undefined ? 3 : 0) + (m.b120a?.nk ? 4 : 0) + Math.min(5, m.o || 0) + Math.min(4, m.s || 0), best = K.slice().sort((a, b) => v(b) - v(a))[0], lt = best && letter(best);
  for (const m of men()) { const b = m.b120a; if (gone.has(m.id) || b?.bd === undefined || !gone.has(b.bd)) continue; const o = A.find(q => q.id === b.bd); if (o && I.has(o.id)) write(m, op, [['lostb', call(o)]]); delete b.bd; }
  const r = fill0(gone, op, why), S = Co.S; for (const d of S.dead.slice(0, gone.size + 1)) { const b = keep.get(d.id); if (b && gone.has(d.id)) d.b120a = { c: {}, d: (b.d || []).slice(-6), nk: b.nk }; if (lt && d.id === best.id && gone.has(d.id)) (d.b120a ||= { c: {}, d: [] }).lt = lt; }
  for (const d of S.dead.slice(80)) if (d.b120a) d.b120a.d = []; if (K.length) { const o = S.mem120a, N = K.map(m => m.id).sort((a, b) => (b === best.id) - (a === best.id)); S.mem120a = { op, L: [...N, ...(o?.L || [])].slice(0, 40) }; } return r;
};
// ---------- 전투가 끝나면 ----------
const settle0 = Co.settle; Co.settle = (sim, op, SR) => {
  if (sim.co9 || op === 'camp') return settle0(sim, op, SR); let P = null; try { P = before(sim, op); } catch (e) { console.warn('bond120a', e.message); }
  const R = settle0(sim, op, SR); if (P) try { after(sim, op, R, P); Co.save(); } catch (e) { console.warn('bond120a', e.message); } return R;
};
const before = (sim, op) => {
  Co.fate(sim); const L = sim.men.filter(m => m.co), dead = m => m.state === 'dead' || m.state === 'surr' || m.state === 'down' && !m.stable && !m.try9, P = { L, W: [] }, by = new Map(L.map(m => [m, m.co]));
  for (const m of L) {
    if (dead(m)) continue; const c = m.co, b = g(c), C = b.c, E = [], ev = m.e120a || [], add = (k, n) => { if (n > 0) C[k] = (C[k] || 0) + n; }, has = k => ev.filter(e => e[0] === k);
    if (!c.o) E.push(['first']); if (m.kills && !c.k) E.push(['kill1']); if (m.kills >= 3) E.push(['kills', m.kills]);
    for (const k of ['toss', 'panic', 'lead']) if (has(k).length) E.push([k]); if (m.bunk) E.push(['bunk']); if (m.tank) E.push(['tank']); const am = has('ammo').pop(); if (am && by.get(am[1])) E.push(['ammo', call(am[1].co)]);
    const sv = has('save').pop(); if (sv && by.get(sv[1])) E.push([sv[2] ? 'savem' : 'save', call(sv[1].co)]); const sd = has('saved').pop();
    if (sd && by.get(sd[1])) E.push(['saved', call(sd[1].co)]); else if (m.state === 'down') E.push(['down']); else if (m.hurt && m.state === 'ok' && !m.back9) E.push(['hurt']);
    add('bk', m.bunk); add('tk', m.tank); add('dr', m.drk); for (const k in m.k120a) add(k, m.k120a[k]); add('to', has('toss').length); add('ld', has('lead').length ? 1 : 0); if (m.hurt || m.state === 'down' || m.back9) C.nh = 1;
    if (sv) { b.to = call(sv[1].co); b.toI = sv[1].co.id; } if (sd) { b.by = call(sd[1].co); b.byI = sd[1].co.id; } P.W.push([c, E, m]);
  }
  // 전우: 한 사람이 다른 사람의 목숨을 구했고, 둘 다 살아 돌아왔을 때. 이미 전우가 있으면 그대로 둔다
  P.pair = []; for (const m of L) for (const e of m.e120a || []) if (e[0] === 'save' && e[1].co && !dead(m) && !dead(e[1])) { const a = m.co, c = e[1].co; if (a === c || g(a).bd !== undefined || g(c).bd !== undefined) continue; a.b120a.bd = c.id; c.b120a.bd = a.id; a.b120a.bw = 'a'; c.b120a.bw = 'b'; P.pair.push([a, c, e[2]]); }
  for (const [c, E] of P.W) write(c, op, E); return P;
};
const nkOf = m => { const C = g(m).c, v = { ...C, sv: m.s || 0, ht: m.w || 0, ok: C.nh || m.w ? 0 : m.o || 0 }; return Object.keys(B.nk).find(k => (v[k] || 0) >= B.nk[k][1]); };
const after = (sim, op, R, P) => {
  const S = Co.S, live = new Set(men()), Q = [], N = [];
  for (const [c] of P.W) { if (!live.has(c)) continue; const E = [], p = R.promo.find(q => q.n === c.n); if (p) E.push(['promo', p.r]); if (!c.b120a.nk) { const k = nkOf(c); if (k) { c.b120a.nk = k; E.push(['nk', k]); N.push(c); } } write(c, op, E); const l = c.b120a.d[c.b120a.d.length - 1]; if (l && l.o === op && Date.now() - l.d < 6e4) for (const e of l.e) if (e[0] !== 'nk') Q.push([c, e]); }
  // 결과 화면에는 한두 명의 이야기만. 같은 종류의 일은 한 번만 적는다
  Q.sort((a, b) => pr(b[1]) - pr(a[1])); const T = [], see = new Set(); for (const [c, e] of Q) { if (T.length > 1 || pr(e) < 60) break; const x = /^save/.test(e[0]) ? 'sv' : e[0]; if (see.has(c) || see.has(x)) continue; see.add(c); see.add(x); T.push([c, e]); }
  if (N.length) T.length = Math.min(T.length, 1); R.b120a = { T, N: N.slice(0, 1), P: P.pair.slice(0, 1) };
  // 쉬는 시간의 대화는 작전마다 하나
  const lost = R.lost.filter(m => S.mem120a?.L.includes(m.id)), pairs = men().filter(m => live.has(byId(g(m).bd)) && m.b120a.bw === 'a').map(m => [m, byId(m.b120a.bd)]).filter(([a, b]) => P.W.some(w => w[0] === a) && P.W.some(w => w[0] === b)), nw = P.pair[0]; let t = null;
  const mk = (k, a, c, o = {}) => { const e = a.r === c.r, s = e || a.r > c.r ? a : c, j = s === a ? c : a, K = e ? k + 'E' : k, L = B.t[K]; if (!L) return null; const F = fresh(L, i => K + i).filter(i => o.mv || !B.tm.includes(K + i)); return F.length ? { k: K, i: pick(F), s: s.id, j: j.id, x: o.x, xr: o.xr } : null; };
  if (nw) { const [a, c, mv] = nw; t = a.r === c.r ? mk('save', a, c) : mk(a.r > c.r ? 'saveS' : 'saveJ', a, c, { mv }); t ||= mk('wait', a, c); }
  else if (pairs.length) { const [a, c] = pick(pairs), d = lost.find(m => m.u === unit(a) || m.u === unit(c)); t = d ? mk('dead', a, c, { x: call(d), xr: d.r }) : !R.win ? mk('lose', a, c) : !R.lost.length && Math.random() < .5 ? mk('all', a, c) : mk('wait', a, c); t ||= mk('wait', a, c); }
  S.tk120a = t || undefined; if (!t) delete S.tk120a;
};
// 빈자리를 채우면 남은 사람이 새로 온 병사에게 전사한 사람을 이야기한다
const rec0 = Co.recruit; Co.recruit = u => { const N = rec0(u), S = Co.S; try { if (!S.tk120a && N.length) for (const q of N.slice().sort(() => Math.random() - .5)) { const d = S.dead.find(m => m.u === q.u && m.b120a && !m.b120a.sd && Date.now() - m.d < 6048e5), v = S.men[q.u].find(m => m && m.o > 0 && m.id !== q.m.id && m.r > q.m.r); if (!d || !v) continue; d.b120a.sd = 1; const nk = nick(d), fk = nk ? 'nk' : d.s > 1 ? 'sv' : B.f[d.t] ? d.t : 'calm', I = fresh(B.t.nw, i => 'nw' + i), H = fresh(B.f[fk], i => 'F' + fk + i); if (!I.length || !H.length) break; const h = pick(H); S.tk120a = { k: 'nw', i: pick(I), s: v.id, j: q.m.id, x: call(d), xr: d.r, f: put(B.f[fk][h], { N: nk, n: d.s }), fk: 'F' + fk + h }; Co.save(); break; } } catch (e) { console.warn('bond120a', e.message); } return N; };
// ---------- 부르는 말 ----------
const vS = m => Co.S.men[unit(m)]?.[0] === m ? '분대장님' : `${m.n[0]} ${RK[m.r]}님`, vJ = m => m.n.slice(1) + (bat(m.n) ? '아' : '야'); Object.assign(Co, { put120a: put, call120a: call, vS120a: vS, vJ120a: vJ, nick120a: nick });
// ---------- 결과 화면 ----------
const html0 = Co.html; Co.html = R => { const q = R.b120a, h = html0(R); if (!q || !(q.T.length + q.N.length)) return h; return h + `<h3>${B.resH}</h3><ul class="rb120a">${q.T.map(([c, e]) => `<li><b>${esc(RK[c.r])} ${esc(c.n)}</b><span>${esc(line(e))}</span></li>`).join('')}${q.N.map(c => `<li><b>${esc(RK[c.r])} ${esc(c.n)}</b><span>${esc(put(B.resN, { N: `‘${nick(c)}’` }))}<small>${B.nk[c.b120a.nk][2]}</small></span></li>`).join('')}</ul>`; };
// ---------- 중대 관리 ----------
const diary = m => { const D = (m.b120a?.d || []).slice().reverse(); return D.length ? `<ol class="dy120a">${D.map(q => `<li><b>${esc(opn(q.o))}</b><span>${q.e.map(e => esc(line(e))).join(' ')}</span></li>`).join('')}</ol>` : `<p class="dn120a">${B.none}</p>`; };
const photo = (box, m, dead) => { box.innerHTML = Co.idp(m, dead); const e = box.querySelector('.idp'); if (e && !e.firstChild) Co.photo(m).then(s => { e.innerHTML = `<img src="${s}" alt="">`; }).catch(() => e.remove()); };
const view0 = Co.view; Co.view = (el, st) => {
  view0(el, st); const S = Co.S, tab = st.tab || 'men', tut = !st.first && !st.prep && el.classList.contains('tu');
  if (tab === 'men') {
    for (const e of el.querySelectorAll('button[data-m]')) { const m = byId(+e.dataset.m), n = nick(m), b = e.querySelector('b'); if (n && b) b.insertAdjacentHTML('beforeend', `<small class="nk120a">${n}</small>`); }
    const m = st.sel != null && byId(+st.sel), w = el.querySelector('aside .who'), ac = el.querySelector('aside>.ac:last-of-type');
    if (m && w) { const n = nick(m), b = m.b120a, o = b && byId(b.bd); if (n) w.querySelector('h3')?.insertAdjacentHTML('afterend', `<p class="nq120a">‘${n}’<small>${B.nk[b.nk][2]}</small></p>`); const H = `${o ? `<h4>${B.bdH}</h4><p class="bd120a"><b>${RK[o.r]} ${esc(o.n)}</b><span>${B.bdD}</span></p>` : ''}<h4>${B.dH}</h4>${diary(m)}`; ac ? ac.insertAdjacentHTML('beforebegin', H) : el.querySelector('aside').insertAdjacentHTML('beforeend', H); }
    const t = S.tk120a, s = t && byId(t.s), j = t && byId(t.j), ml = el.querySelector('.ml'); if (t && !(s && j)) delete S.tk120a; else if (t && ml && !tut && !st.mv) { const b = document.createElement('button'); b.className = 'tk120a'; b.innerHTML = `<small>${B.tkH}</small><b>${esc(put(B.tkT, { X: `${RK[s.r]} ${s.n}`, Y: `${RK[j.r]} ${j.n}` }))}</b><span>${B.tkB}</span>`; b.onclick = e => { e.stopPropagation(); talk(t, s, j); b.remove(); }; ml.prepend(b); }
  } else if (tab === 'dead') { const o = S.dead[st.dd], d = el.querySelector('.ddb>div'); if (o && d) { const n = nick(o); if (n) d.querySelector('h4')?.insertAdjacentHTML('afterend', `<p class="nq120a">‘${n}’<small>${B.nk[o.b120a.nk][2]}</small></p>`); if (o.b120a?.d?.length) d.insertAdjacentHTML('beforeend', `<h5>${B.dH}</h5>${diary(o)}`); if (o.b120a?.lt) d.insertAdjacentHTML('beforeend', `<h5>${B.lt}</h5><div class="lp120a">${Co.letter120a(o.b120a.lt).map(x => `<p>${esc(x)}</p>`).join('')}</div>`); } }
  if (S.mem120a && !tut && !document.querySelector('.mm120a')) mem();
};
// 떠 있는 창 하나. Esc와 바깥 단추로 닫힌다
const layer = (c, h, done) => { const d = document.createElement('div'); d.className = c; d.setAttribute('role', 'dialog'); d.setAttribute('aria-modal', 'true'); d.innerHTML = h; const key = e => { if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); off(); } else if (e.key !== 'Tab' && e.key !== 'Enter' && e.key !== ' ') e.stopImmediatePropagation(); }, off = () => { if (d.x) return; d.x = 1; removeEventListener('keydown', key, true); d.classList.add('off'); setTimeout(() => d.remove(), 260); done?.(); }; addEventListener('keydown', key, true); document.body.append(d); return [d, off]; };
const talk = (t, s, j) => {
  const S = Co.S; use(t.k + t.i); if (t.fk) use(t.fk); delete S.tk120a; Co.save(); const L = B.t[t.k][t.i].map(l => [l[0], put(l.slice(1), { S: vS(s), J: vJ(j), X: t.x + (t.xr > (l[0] === 'S' ? s : j).r ? '님' : ''), F: t.f })]);
  const [d, off] = layer('tl120a', `<div class="in120a"><p class="h">${B.tkH}</p><div class="w"><figure><i></i><figcaption>${RK[s.r]} ${esc(s.n)}</figcaption></figure><ol></ol><figure><i></i><figcaption>${RK[j.r]} ${esc(j.n)}</figcaption></figure></div><button>${B.x}</button></div>`), ol = d.querySelector('ol'), F = d.querySelectorAll('figure'); photo(F[0].firstChild, s); photo(F[1].firstChild, j);
  // 줄의 자리를 먼저 잡아 두고 하나씩 보인다. 누르면 모두 보인다
  ol.innerHTML = L.map(([w, x]) => `<li class="${w}">${esc(x)}</li>`).join(''); const I = [...ol.children]; let i = 0, tm = 0; const go = () => { if (!I[i] || !d.isConnected) return; I[i].classList.add('on'); F[0].classList.toggle('on', L[i][0] === 'S'); F[1].classList.toggle('on', L[i][0] === 'J'); tm = setTimeout(go, 1100 + L[i++][1].length * 65); }; tm = setTimeout(go, 350);
  d.onclick = e => { e.stopPropagation(); if (e.target.closest('button') || e.target === d) return clearTimeout(tm), off(); clearTimeout(tm); for (const q of I) q.classList.add('on'); i = I.length; F.forEach(f => f.classList.remove('on')); }; d.querySelector('button').focus({ preventScroll: true });
};
// ---------- 추모 ----------
// 이름은 한 화면에 모으고 편지는 한 통만. 언제든 넘어갈 수 있다
const mem = done => {
  const S = Co.S, q = S.mem120a; delete S.mem120a; Co.save(); const L = (q?.L || []).map(id => S.dead.find(m => m.id === id)).filter(Boolean); if (!L.length) return done?.(); const M = B.mem, one = L.length === 1, A = L.slice(0, L.length > 10 ? 9 : 10), w = L.find(m => m.b120a?.lt), rec = m => [m.o ? put(M.ops, { n: m.o }) : '', m.s ? put(M.sv, { n: m.s }) : m.k ? put(M.k, { n: m.k }) : ''].filter(Boolean).join(', ');
  const [d, off] = layer('mm120a', `<img class="bg" src="img/bunk120a.webp" alt=""><div class="in120a"><p class="h">${esc(opn(q.op))}<b>${M.h}</b></p><ul class="${one ? 'one' : L.length > 5 ? 'two' : ''}">${A.map(m => `<li><b>${RK[m.r]} ${esc(m.n)}</b>${nick(m) ? `<em>‘${nick(m)}’</em>` : ''}<span>${esc(rec(m))}</span></li>`).join('')}${L.length > A.length ? `<li class="mo">${put(M.more, { n: L.length - A.length })}</li>` : ''}</ul><div class="lt"></div><p class="ac">${w ? `<button class="rd">${M.read}</button>` : ''}<button class="sk">${w ? M.skip : M.end}</button></p></div>`, done);
  d.onclick = e => { e.stopPropagation(); if (e.target.closest('.sk')) off(); else if (e.target.closest('.rd')) { d.classList.add('rdg'); d.querySelector('.rd').remove(); d.querySelector('.sk').textContent = M.end; d.querySelector('.lt').innerHTML = `<i></i><div class="lp120a">${Co.letter120a(w.b120a.lt).map(x => `<p>${esc(x)}</p>`).join('')}<p class="sg">${esc(`${RK[w.r]} ${w.n}`)}</p></div>`; photo(d.querySelector('.lt>i'), w, 1); d.querySelector('.sk').focus({ preventScroll: true }); } };
  d.querySelector('button').focus({ preventScroll: true });
};
Co.mem120a = mem;
// 결과 화면에서 나갈 때 먼저 보여 준다
addEventListener('click', e => { const b = e.target.closest?.('#again,#tocom'); if (!b || !Co.S?.mem120a || document.getElementById('end')?.classList.contains('hide')) return; e.preventDefault(); e.stopImmediatePropagation(); mem(() => b.click()); }, true);
})(window);
