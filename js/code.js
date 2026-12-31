// 말투 학습: 되물음에 고른 답과, 바로 고쳐 말한 명령에서만 배운다. 말을 부대, 장소, 행동으로 나누어 틀린 부분만 익힌다
// 글만 이 컴퓨터에 남긴다. 녹음은 남기지 않는다. 부분을 익히는 일은 near.js의 G.Learn이 맡는다
(function (G) {
const KEY = 'talk9', OLD = 'radioCode', MAX = 80, X = () => G.TX.code, A = () => X().act, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), act = id => A().find(a => a[0] === id);
const UN = ['알파', '브라보', '찰리', '델타', '시에라', '빅터', '마이크', '골프', '로미오', '전 부대', '전 분대', '나머지 부대', '전원', '모두', '전부', '다 같이', '전 병력', '중대'], unit = t => UN.find(u => String(t).trim().startsWith(u)) || '', bare = t => String(t).trim().slice(unit(t).length).trim();
const PL = /초소|벙커|파출소|축사|창고|교회|학교|참호|기와집|샛말|읍내|주유소|정류장|시장|앞산|뒷산|느티나무|철길|다리|묘지|급수탑|비닐|물류|요금소|고지|마을|표적/;
// 행동만 남긴다: 부대, 장소, 표적, 좌표는 뗀다
const core = t => { const W = String(t).trim().split(/\s+/), U9 = /^(?:알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오|전원|모두|전부|전부대|전분대|중대)(?:야|아|는|은|도|가|이|를|을|와|과|랑|만|한테|에게)?[,]?$/, N9 = /^(?:전|나머지|부대|분대|다|같이|병력|저기|여기|거기|저쪽|이쪽|그쪽|\d+번|\d+|[A-H][1-8])(?:로|으로|에|를|을|은|는|도)?[,]?$/i, P9 = new RegExp(`^\\S*(?:${PL.source}|초소|헬기장|약수터|바위|정류장|벙커|사격장|연병장|본부|건물)\\S*$`); let i = 0; while (i < W.length && (U9.test(W[i]) || N9.test(W[i]) || P9.test(W[i]))) i++; return W.slice(i).filter((w, k, L) => L.length < 2 || !P9.test(w)).join(' '); };
// L: { h 들린 말, t 알아들은 명령, k 함께 익힌 부분 } 또는 직접 넣은 { h, a 행동 }
const C = G.Code = {
  L: [], v: 0,
  load() {
    let o = null; try { o = JSON.parse(localStorage.getItem(KEY)); } catch { } if (o) C.L = (Array.isArray(o.L) ? o.L : []).filter(e => e && typeof e.h === 'string' && nm(e.h).length > 1 && (act(e.a) || typeof e.t === 'string' && e.t)).slice(0, MAX).map(e => ({ h: e.h.slice(0, 60), ...(act(e.a) ? { a: e.a } : { t: e.t.slice(0, 80), k: (Array.isArray(e.k) ? e.k : []).filter(k => typeof k === 'string').slice(0, 6) }) }));
    else { // 옛 음어집에서 옮긴다. 장소까지 통째로 행동이 되어 버린 것은 버린다
      let q = null; try { q = JSON.parse(localStorage.getItem(OLD)); } catch { } for (const e of Array.isArray(q?.L) ? q.L : []) { if (!e || typeof e.p !== 'string' || !act(e.a) || PL.test(e.p)) continue; const h = e.p.slice(0, 40).replace(/(쏠\s*수\s*있는|보이는)\s*척/, '$1 적'); if (nm(h).length > 1 && !C.L.some(x => nm(x.h) === nm(h))) C.L.push({ h, a: e.a }); } C.save(); }
    C.v++;
  },
  save() { C.v++; try { localStorage.setItem(KEY, JSON.stringify({ L: C.L })); } catch { } },
  // 직접 넣은 말은 행동 낱말로 쓴다
  words() { return C.L.filter(e => e.a).map(e => ({ cls: 'A', id: act(e.a)[1], say: [nm(e.h)], cost: 0 })); },
  sub(t) { if (!t) return t; for (const e of C.L.filter(e => e.a).sort((a, b) => b.h.length - a.h.length)) { const p = nm(e.h); if (p.length < 2) continue; const r = new RegExp('(^|[\\s,.!?])' + [...p].join('[\\s,.!?]*') + '(?=$|[\\s,.!?])', 'i'); if (r.test(t)) return t.replace(r, (_, a) => a + act(e.a)[1]); } return t; },
  // 똑같이 들린 말이면 배운 명령을 돌려준다. 부대만 다르면 부대를 바꾸어 쓴다
  hit(raw) { const k = nm(raw), u = unit(raw), b = nm(bare(raw)); if (k.length < 3) return null; for (const e of C.L) if (e.t && nm(e.h) === k) return e.t; if (u && b.length > 2) for (const e of C.L) if (e.t && unit(e.h) && unit(e.t) === unit(e.h) && nm(bare(e.h)) === b) return u + ' ' + bare(e.t); return null; },
  // 확인된 한 쌍을 배운다. 원래 바르게 알아듣던 말은 바꾸지 않는다
  learn(raw, text, sim) { raw = String(raw || '').trim(); text = G.nick ? G.nick(String(text || '').trim()) : String(text || '').trim(); if (nm(raw).length < 3 || nm(raw).length > 40 || !text || nm(raw) === nm(text)) return; const k = G.Learn?.teach(raw, text, sim, 2) || []; C.L = C.L.filter(e => nm(e.h) !== nm(raw)); C.L.unshift({ h: raw.slice(0, 60), t: text.slice(0, 80), k }); for (const e of C.L.splice(MAX)) C.un(e); C.save(); },
  // 취소하거나 고쳐 말했으면 버린다
  drop(raw) { const k = nm(raw), n = C.L.length; if (!k) return false; C.L = C.L.filter(e => { if (!e.t || nm(e.h) !== k) return true; C.un(e); return false; }); if (C.L.length < n) C.save(); return C.L.length < n; },
  un(e) { const D = G.Learn; if (!D || !e.k?.length) return; for (const k of e.k) if (!C.L.some(o => o !== e && o.k?.includes(k))) delete D.D[k]; D.save(); },
  clear() { C.L = []; C.save(); G.Learn?.clear(); },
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
  const row = (e, i) => `<li><q>${esc(e.h)}</q><i>→</i><b>${esc(e.a ? act(e.a)[1] : e.t)}</b>${S.dx === i ? `<small>${T.delQ}</small><button data-cz="${i}" class="rd">${T.del}</button><button data-cw>${T.no9}</button>` : `<small></small><button data-cx="${i}">${T.del}</button>`}</li>`;
  const pick = () => { const w = nm(S.h); return A().map(a => [a, w.length > 1 ? (a[3].test(S.h) ? 0 : Math.min(...[a[1], ...a[4].split(', ')].map(q => G.soundLike(w, nm(q))))) : 1]).sort((p, q) => p[1] - q[1]).map(q => q[0]); };
  const put = t => { S.h = core(t).slice(0, 30); S.bad = S.h || !String(t).trim() ? 0 : 1; S.vt = S.bad ? T.e.sh : ''; };
  const draw = () => {
    el.className = 'cdb tk9'; el.innerHTML = `<header><h3>${T.h}</h3><p>${T.d}</p></header>
<section class="cmy"><h4>${T.mine}<small>${C.L.length ? T.mineN(C.L.length) : ''}</small></h4>${C.L.length ? `<ul>${C.L.map(row).join('')}</ul>` : `<p class="nt">${T.none}</p>`}</section>
<section class="cad"><h4>${T.addH}</h4><p class="nt">${T.addD}</p><form class="cfm one"><button type="button" data-cm class="go" aria-pressed="${S.vs === 'on'}" ${S.vs === 'think' ? 'disabled' : ''}>${S.vs === 'on' ? T.stop : S.vs === 'think' ? T.voT : T.voB}</button><input name="h" maxlength="30" autocomplete="off" aria-label="${T.pH}" placeholder="${T.pH}" value="${esc(S.h)}"></form>${S.vs === 'on' ? `<p class="lvp">${G.LVL}<span data-quiet hidden>${T.quiet}</span></p>` : ''}${S.vt ? `<p class="${S.bad ? 'bad' : 'nt'}" role="status">${S.vt}</p>` : ''}
<div class="pk9">${S.h.length > 1 && S.vs !== 'on' ? `<p><b>${T.pick(esc(S.h))}</b></p><p class="cpk top">${pick().slice(0, 5).map(a => `<button data-cp="${a[0]}">${a[1]}</button>`).join('')}</p>${T.grp.map(([g, ids]) => `<h5>${g}</h5><p class="cpk">${ids.map(act).filter(Boolean).map(a => `<button data-cp="${a[0]}">${a[1]}</button>`).join('')}</p>`).join('')}` : ''}</div></section>`;
    const f = el.querySelector('form'); f.onsubmit = e => { e.preventDefault(); put(f.h.value); draw(); }; f.h.onchange = () => { if (f.h.value === S.h) return; put(f.h.value); S.all = 0; setTimeout(draw, 0); };
  };
  const hear = (k, t) => { if (!el.isConnected) return drop(); S.vs = k === 'on' || k === 'think' ? k : ''; S.bad = 0; if (k === 'on') S.vt = T.voOn; else if (k === 'none') { S.vt = T.voX; S.bad = 1; } else if (k === 'fail') { S.vt = t; S.bad = 1; } else if (k === 'ok') { put(t); S.all = 0; } else S.vt = ''; draw(); };
  let pk = 0, t0 = 0; const lv = (r, on) => { if (!on) return; el.style.setProperty('--lv', Math.min(1, r * 14).toFixed(2)); pk = Math.max(pk, r); const q = el.querySelector('[data-quiet]'); if (q) q.hidden = !(pk < .006 && performance.now() - t0 > 2500); };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.disabled) return; const d = b.dataset; if (!Object.keys(d).length) return;
    if (d.cm !== undefined) { if (S.vs === 'on') return V().v.up(); pk = 0; t0 = performance.now(); return grab(hear, lv); }
    if (d.cl !== undefined) S.all = 1; else if (d.cx !== undefined) S.dx = +d.cx; else if (d.cw !== undefined) S.dx = null; else if (d.cz !== undefined) { const [q] = C.L.splice(+d.cz, 1); if (q) C.un(q); S.dx = null; C.save(); }
    else if (d.cp) { const h = core(S.h); S.bad = 1; if (nm(h).length < 2 || PL.test(h)) S.vt = T.e.sh; else { S.bad = 0; C.L = C.L.filter(e => nm(e.h) !== nm(h)); C.L.unshift({ h, a: d.cp }); C.L.splice(MAX); C.save(); S.vt = T.ok(esc(h), act(d.cp)[1]); S.h = ''; S.all = 0; } }
    draw();
  };
  draw();
};
})(window);