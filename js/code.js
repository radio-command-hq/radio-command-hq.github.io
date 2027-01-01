// 말투 학습: 되묻거나 못 알아들은 말은 바로 P에 적는다. "맞다"고 답했거나 바로 고쳐 말한 명령, 또는 뜻을 직접 고른 말만 L에 배워 쓴다. 말을 부대, 장소, 행동으로 나누어 틀린 부분만 익힌다
// 글만 이 컴퓨터에 남긴다. 녹음은 남기지 않는다. 부분을 익히는 일은 near.js의 G.Learn이 맡는다
(function (G) {
const KEY = 'talk9', OLD = 'radioCode', MAX = 500, X = () => G.TX.code, A = () => X().act, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), act = id => A().find(a => a[0] === id), num = n => Math.max(1, Math.min(9999, n | 0));
const UN = ['알파', '브라보', '찰리', '델타', '시에라', '빅터', '마이크', '골프', '로미오', '전 부대', '전 분대', '나머지 부대', '전원', '모두', '전부', '다 같이', '전 병력', '중대'], unit = t => UN.find(u => String(t).trim().startsWith(u)) || '', bare = t => String(t).trim().slice(unit(t).length).trim();
const PL = /초소|벙커|파출소|축사|창고|교회|학교|참호|기와집|샛말|읍내|주유소|정류장|시장|앞산|뒷산|느티나무|철길|다리|묘지|급수탑|비닐|물류|요금소|고지|마을|표적/;
// 행동만 남긴다: 부대, 장소, 표적, 좌표는 뗀다
const core = t => { const W = String(t).trim().split(/\s+/), U9 = /^(?:알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오|전원|모두|전부|전부대|전분대|중대)(?:야|아|는|은|도|가|이|를|을|와|과|랑|만|한테|에게)?[,]?$/, N9 = /^(?:전|나머지|부대|분대|다|같이|병력|저기|여기|거기|저쪽|이쪽|그쪽|\d+번|\d+|[A-H][1-8])(?:로|으로|에|를|을|은|는|도)?[,]?$/i, P9 = new RegExp(`^\\S*(?:${PL.source}|초소|헬기장|약수터|바위|정류장|벙커|사격장|연병장|본부|건물)\\S*$`); let i = 0; while (i < W.length && (U9.test(W[i]) || N9.test(W[i]) || P9.test(W[i]))) i++; return W.slice(i).filter((w, k, L) => L.length < 2 || !P9.test(w)).join(' '); };
// L: { h 들린 말, t 알아들은 명령, k 함께 익힌 부분 } 또는 직접 넣은 { h, a 행동 }
const C = G.Code = {
  // P: 뜻을 정하지 않은 말 { h 들린 말, t 짐작한 명령, n 횟수, w 까닭 } 배운 말도 n으로 횟수를 센다
  L: [], P: [], v: 0,
  load() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch { } if (o) C.L = (Array.isArray(o.L) ? o.L : []).filter(e => e && typeof e.h === 'string' && nm(e.h).length > 1 && (act(e.a) || typeof e.t === 'string' && e.t)).slice(0, MAX).map(e => ({ h: e.h.slice(0, 60), ...(act(e.a) ? { a: e.a } : { t: e.t.slice(0, 80), k: (Array.isArray(e.k) ? e.k : []).filter(k => typeof k === 'string').slice(0, 6) }), n: num(e.n), ...(e.f ? { f: 1 } : {}) })), C.P = C.pend(o.P);
    else { // 옛 음어집에서 옮긴다. 장소까지 통째로 행동이 되어 버린 것은 버린다
      let q = null; try { q = JSON.parse(localStorage.getItem(OLD)); } catch { } for (const e of Array.isArray(q?.L) ? q.L : []) { if (!e || typeof e.p !== 'string' || !act(e.a) || PL.test(e.p)) continue; const h = e.p.slice(0, 40).replace(/(쏠\s*수\s*있는|보이는)\s*척/, '$1 적'); if (nm(h).length > 1 && !C.L.some(x => nm(x.h) === nm(h))) C.L.push({ h, a: e.a }); } C.save(); }
    C.v++;
  },
  save() { C.v++; try { localStorage.setItem(KEY, JSON.stringify({ L: C.L, P: C.P })); } catch { } },
  pend: P => (Array.isArray(P) ? P : []).filter(e => e && typeof e.h === 'string' && nm(e.h).length > 1).slice(0, MAX).map(e => ({ h: e.h.slice(0, 60), t: typeof e.t === 'string' ? e.t.slice(0, 80) : '', n: num(e.n), w: ['ask', 'no', 'two', 'x'].includes(e.w) ? e.w : 'x' })),
  // 되묻거나 못 알아들은 말을 바로 적는다. 같은 말은 횟수만 올린다
  miss(raw, t, w, add = 1) { raw = String(raw || '').trim(); const k = nm(raw); if (k.length < 2 || k.length > 40) return false; const l = C.L.find(e => nm(e.h) === k); if (l) { l.n = num(l.n) + add; C.save(); return false; } const p = C.P.find(e => nm(e.h) === k); C.P = C.P.filter(e => e !== p); C.P.unshift({ h: raw.slice(0, 60), t: w === 'no' ? '' : String(t || p?.t || '').slice(0, 80), n: (p ? num(p.n) : 0) + (p ? add : 1), w }); C.P.splice(MAX); C.save(); return true; },
  // 저장 파일에 담고, 불러올 때는 지금 있는 것에 더한다
  out() { return { L: C.L, P: C.P, D: G.Learn?.D || {} }; },
  join(o) { if (!o || typeof o !== 'object') return; const old = { L: C.L, P: C.P }; try { localStorage.setItem(KEY, JSON.stringify({ L: o.L, P: o.P })); } catch { } C.L = []; C.P = []; C.load(); const add = (A, B) => { for (const e of B) { const q = A.find(x => nm(x.h) === nm(e.h)); if (q) q.n = Math.max(num(q.n), num(e.n)); else A.push(e); } return A.slice(0, MAX); }; C.L = add(old.L, C.L); C.P = add(old.P, C.P).filter(e => !C.L.some(l => nm(l.h) === nm(e.h))); C.save(); if (G.Learn && o.D && typeof o.D === 'object') { for (const [k, n] of Object.entries(o.D)) if (/^[UPAT]\|[^|]{1,30}\|[가-힣a-z0-9]{2,14}$/.test(k) && n > 0) G.Learn.D[k] = Math.max(G.Learn.D[k] || 0, Math.min(9, +n || 0)); G.Learn.save(); } },
  // 짧거나 뜻이 여럿인 말: 어느 부대인지, 어디인지 말하지 않은 것은 그때만 맞는 답이라 배우지 않는다
  vague(raw, text) { const u = unit(text), w = String(raw).trim().split(/\s+/)[0] || '', r = nm(raw); if (r.length < 3) return true; if (u && !unit(raw) && !(G.soundLike?.(nm(w).slice(0, u.replace(/\s/g, '').length + 1), nm(u)) < .45)) return true; return /거기|저기|여기|그쪽|저쪽|이쪽|그곳/.test(raw) && !/거기|저기|여기|그쪽|저쪽|이쪽|그곳/.test(text); },
  // 직접 넣은 말은 행동 낱말로 쓴다
  words() { return C.L.filter(e => e.a).map(e => ({ cls: 'A', id: act(e.a)[1], say: [nm(e.h)], cost: 0 })); },
  sub(t) { if (!t) return t; for (const e of C.L.filter(e => e.a).sort((a, b) => b.h.length - a.h.length)) { const p = nm(e.h); if (p.length < 2) continue; const r = new RegExp('(^|[\\s,.!?])' + [...p].join('[\\s,.!?]*') + '(?=$|[\\s,.!?])', 'i'); if (r.test(t)) return t.replace(r, (_, a) => a + act(e.a)[1]); } return t; },
  // 똑같이 들린 말이면 배운 명령을 돌려준다. 부대만 다르면 부대를 바꾸어 쓴다
  hit(raw) { const k = nm(raw), u = unit(raw), b = nm(bare(raw)); if (k.length < 3) return null; for (const e of C.L) if (e.t && nm(e.h) === k) return e.t; if (u && b.length > 2) for (const e of C.L) if (e.t && unit(e.h) && unit(e.t) === unit(e.h) && nm(bare(e.h)) === b) return u + ' ' + bare(e.t); return null; },
  // 확인된 한 쌍을 배운다. 원래 바르게 알아듣던 말은 바꾸지 않는다
  learn(raw, text, sim) { raw = String(raw || '').trim(); text = G.nick ? G.nick(String(text || '').trim()) : String(text || '').trim(); const q = nm(raw), p = C.P.find(e => nm(e.h) === q), o = C.L.find(e => nm(e.h) === q); if (q.length < 3 || q.length > 40 || !text) return false; if (o?.f || o?.a) return false; if (C.vague(raw, text)) { C.miss(raw, text, 'two', 0); return false; }
    // 같은 말을 전에 다른 뜻으로 배웠으면 멋대로 바꾸지 않고 목록에서 고르게 한다
    if (o && nm(o.t) !== nm(text)) { C.L = C.L.filter(e => e !== o); C.un(o); C.miss(raw, text, 'two', num(o.n)); return false; }
    const k = q === nm(text) ? [] : G.Learn?.teach(raw, text, sim, 2) || []; C.P = C.P.filter(e => e !== p); C.L = C.L.filter(e => e !== o); C.L.unshift({ h: raw.slice(0, 60), t: text.slice(0, 80), k: [...new Set([...(o?.k || []), ...k])].slice(0, 6), n: num(o?.n || p?.n) }); for (const e of C.L.splice(MAX)) C.un(e); C.save(); return true; },
  // 취소하거나 고쳐 말했으면 쓰지 않고, 뜻을 고를 목록으로 옮긴다
  drop(raw) { const k = nm(raw), n = C.L.length; if (!k) return false; C.L = C.L.filter(e => { if (!e.t || e.f || nm(e.h) !== k) return true; C.un(e); C.P = C.P.filter(p => nm(p.h) !== k); C.P.unshift({ h: e.h, t: '', n: num(e.n), w: 'no' }); return false; }); const p = C.P.find(e => nm(e.h) === k); if (p) { p.t = ''; p.w = 'no'; } if (p || C.L.length < n) C.save(); return C.L.length < n; },
  un(e) { const D = G.Learn; if (!D || !e.k?.length) return; for (const k of e.k) if (!C.L.some(o => o !== e && o.k?.includes(k))) delete D.D[k]; D.save(); },
  clear() { C.L = []; C.P = []; C.save(); G.Learn?.clear(); },
};
C.load();
// ---------- 마이크로 한 번 말하기 ----------
const V = () => G.Asr; let old = null;
const grab = (cb, lv) => { const v = V(); if (!v || v.st !== 'ready' || !v.v) return cb('fail', v?.text || X().voF); if (!old) old = { ...v.h }; Object.assign(v.h, { read: r => { const t = (r.free || '').trim(); return { text: t, none: !t }; }, start: () => cb('on'), think: () => cb('think'), none: () => cb('none'), cancel: () => cb('idle'), result: (q, m) => cb(m.heard?.trim() ? 'ok' : 'none', m.heard?.trim()), fail: () => cb('fail', X().voF), level: (r, on) => lv(r, on) }); (async () => { if (await v.v.openMic()) return cb('fail', X().voF); if (!v.v.down(true)) cb('none'); })(); };
const drop = () => { const v = V(); if (old && v) { try { v.v?.cancel(); } catch { } for (const k in v.h) delete v.h[k]; Object.assign(v.h, old); } old = null; };
C.leave = drop; C.grab = grab;
// ---------- 화면: 내가 한 말 → 알아들은 명령 ----------
C.view = (el, st) => {
  const T = X(), S = st.cd ||= { h: '', a: '', vs: '', vt: '' };
  const row = (e, i) => `<li><q>${esc(e.h)}</q><i>→</i><b>${esc(e.a ? act(e.a)[1] : e.t)}</b>${num(e.n) > 1 ? `<em>${T.times(num(e.n))}</em>` : ''}${S.dx === i ? `<small>${T.delQ}</small><button data-cz="${i}" class="rd">${T.del}</button><button data-cw>${T.no9}</button>` : `<small></small><button data-cx="${i}">${T.del}</button>`}</li>`;
  // 뜻을 정하지 않은 말: 짐작이 있으면 바로 맞다고 하거나, 뜻을 고르거나, 지운다
  const rowP = (e, i) => `<li class="${S.from === e.h ? 'on' : ''}"><q>${esc(e.h)}</q><em>${T.why[e.w]}${num(e.n) > 1 ? ', ' + T.times(num(e.n)) : ''}</em><small></small>${e.t && !C.vague(e.h, e.t) ? `<button data-py="${i}">${T.is(esc(e.t))}</button>` : ''}<button data-pp="${i}">${T.set}</button><button data-px="${i}">${T.del}</button></li>`;
  const pick = () => { const w = nm(S.h); return A().filter(a => a[0] !== 'th' || !G.Co?.lock28?.('th')).map(a => [a, w.length > 1 ? (a[3].test(S.h) ? 0 : Math.min(...[a[1], ...a[4].split(', ')].map(q => G.soundLike(w, nm(q))))) : 1]).sort((p, q) => p[1] - q[1]).map(q => q[0]); };
  const put = t => { S.h = core(t).slice(0, 30); S.bad = S.h || !String(t).trim() ? 0 : 1; S.vt = S.bad ? T.e.sh : ''; };
  const draw = () => {
    const sc = [...el.querySelectorAll('.cmy ul')].map(u => u.scrollTop), pn = !!el.querySelector('.pnd');
    el.className = 'cdb tk9'; el.innerHTML = `<header><h3>${T.h}</h3><p>${T.d}</p></header>
${C.P.length ? `<section class="cmy pnd"><h4>${T.pend}<small>${T.mineN(C.P.length)}</small></h4><ul>${C.P.map(rowP).join('')}</ul></section>` : ''}<section class="cmy"><h4>${T.mine}<small>${C.L.length ? T.mineN(C.L.length) : ''}</small></h4>${C.L.length ? `<ul>${C.L.map(row).join('')}</ul>` : `<p class="nt">${T.none}</p>`}</section>
<section class="cad"><h4>${T.addH}</h4><p class="nt">${T.addD}</p><form class="cfm one"><button type="button" data-cm class="go" aria-pressed="${S.vs === 'on'}" ${S.vs === 'think' ? 'disabled' : ''}>${S.vs === 'on' ? T.stop : S.vs === 'think' ? T.voT : T.voB}</button><input name="h" maxlength="30" autocomplete="off" aria-label="${T.pH}" placeholder="${T.pH}" value="${esc(S.h)}"></form>${S.vs === 'on' ? `<p class="lvp">${G.LVL}<span data-quiet hidden>${T.quiet}</span></p>` : ''}${S.vt ? `<p class="${S.bad ? 'bad' : 'nt'}" role="status">${S.vt}</p>` : ''}
<div class="pk9">${S.h.length > 1 && S.vs !== 'on' ? `<p><b>${T.pick(esc(S.h))}</b></p><p class="cpk top">${pick().slice(0, 5).map(a => `<button data-cp="${a[0]}">${a[1]}</button>`).join('')}</p>${T.grp.map(([g, ids]) => `<h5>${g}</h5><p class="cpk">${ids.map(act).filter(Boolean).map(a => `<button data-cp="${a[0]}">${a[1]}</button>`).join('')}</p>`).join('')}` : ''}</div></section>`;
    if (pn === !!el.querySelector('.pnd')) el.querySelectorAll('.cmy ul').forEach((u, i) => u.scrollTop = sc[i] || 0);
    const f = el.querySelector('form'); f.onsubmit = e => { e.preventDefault(); S.from = ''; put(f.h.value); draw(); }; f.h.onchange = () => { if (f.h.value === S.h) return; S.from = ''; put(f.h.value); S.all = 0; setTimeout(draw, 0); };
  };
  const hear = (k, t) => { if (!el.isConnected) return drop(); S.vs = k === 'on' || k === 'think' ? k : ''; S.bad = 0; if (k === 'on') S.vt = T.voOn; else if (k === 'none') { S.vt = T.voX; S.bad = 1; } else if (k === 'fail') { S.vt = t; S.bad = 1; } else if (k === 'ok') { put(t); S.all = 0; } else S.vt = ''; draw(); };
  let pk = 0, t0 = 0; const lv = (r, on) => { if (!on) return; el.style.setProperty('--lv', Math.min(1, r * 14).toFixed(2)); pk = Math.max(pk, r); const q = el.querySelector('[data-quiet]'); if (q) q.hidden = !(pk < .006 && performance.now() - t0 > 2500); };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.disabled) return; const d = b.dataset; if (!Object.keys(d).length) return;
    if (d.cm !== undefined) { if (S.vs === 'on') return V().v.up(); pk = 0; t0 = performance.now(); return grab(hear, lv); }
    if (d.py !== undefined) { const e = C.P[+d.py]; if (e) { C.P = C.P.filter(q => q !== e); const k = G.Learn?.teach(e.h, e.t, null, 2) || []; C.L = C.L.filter(q => nm(q.h) !== nm(e.h)); C.L.unshift({ h: e.h, t: e.t, k, n: num(e.n), f: 1 }); C.save(); S.from = S.h = ''; S.bad = 0; S.vt = T.ok(esc(e.h), esc(e.t)); } }
    else if (d.pp !== undefined) { const e = C.P[+d.pp]; if (e) { put(e.h); S.from = e.h; S.all = 0; draw(); el.querySelector('.cad')?.scrollIntoView({ block: 'start', behavior: 'smooth' }); return; } }
    else if (d.px !== undefined) { const [e] = C.P.splice(+d.px, 1); if (e && S.from === e.h) S.from = S.h = ''; C.save(); }
    else if (d.cl !== undefined) S.all = 1; else if (d.cx !== undefined) S.dx = +d.cx; else if (d.cw !== undefined) S.dx = null; else if (d.cz !== undefined) { const [q] = C.L.splice(+d.cz, 1); if (q) C.un(q); S.dx = null; C.save(); }
    else if (d.cp) { const h = core(S.h); S.bad = 1; const kn = G.lexicon?.(null)?.words.some(w => w.cls === 'A' && w.id && w.id !== act(d.cp)[1] && w.say.some(q => nm(q) === nm(h))); if (nm(h).length < 2 || PL.test(h)) S.vt = T.e.sh; else if (kn) S.vt = T.e.kn; else { S.bad = 0; if (S.from) C.P = C.P.filter(e => e.h !== S.from && nm(core(e.h)) !== nm(h)); S.from = ''; C.L = C.L.filter(e => nm(e.h) !== nm(h)); C.L.unshift({ h, a: d.cp, n: 1 }); C.L.splice(MAX); C.save(); S.vt = T.ok(esc(h), act(d.cp)[1]); S.h = ''; S.all = 0; } }
    draw();
  };
  draw();
};
})(window);