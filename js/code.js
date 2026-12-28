// 중대 음어집: 자기만의 말을 등록해 두면 다음 작전부터 그 뜻으로 알아듣는다
// 글만 이 컴퓨터에 남긴다. 녹음은 남기지 않는다. 발음을 저절로 배우는 일은 near.js의 G.Learn이 따로 한다
(function (G) {
const KEY = 'radioCode', X = () => G.TX.code, A = () => X().act, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(), esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), MAX = 60;
const act = id => A().find(a => a[0] === id), like = (a, b) => G.soundLike(nm(a), nm(b));
const names = () => [...Object.values(G.UNIT), '수색조', '박격포반', ...[1, 2, 3, 4].map(n => n + '분대')];
const C = G.Code = {
  L: [], Q: [], auto: 1, tut: 0, v: 0,
  load() { try { const o = JSON.parse(localStorage.getItem(KEY)) || {}; C.L = (Array.isArray(o.L) ? o.L : []).filter(e => e && typeof e.p === 'string' && nm(e.p).length > 1 && act(e.a)).slice(0, MAX).map(e => ({ p: e.p.slice(0, 40), a: e.a, ...(e.k ? { k: 1 } : {}), h: (Array.isArray(e.h) ? e.h : []).filter(h => typeof h === 'string' && nm(h).length > 1).slice(0, 6) })); C.Q = (Array.isArray(o.Q) ? o.Q : []).filter(e => e && typeof e.p === 'string').slice(0, 20).map(e => ({ p: e.p.slice(0, 40), a: act(e.a) ? e.a : '' })); C.auto = o.auto === 0 ? 0 : 1; C.tut = o.tut ? 1 : 0; } catch { } C.v++; },
  save() { C.v++; try { localStorage.setItem(KEY, JSON.stringify({ L: C.L, Q: C.Q, auto: C.auto, tut: C.tut })); } catch { } },
  // 뜻으로 적은 말을 게임에 있는 행동으로 바꾼다
  read(m) { const t = String(m || '').trim(); if (nm(t).length < 2) return null; return A().find(a => nm(a[1]) === nm(t) || nm(a[2]) === nm(t)) || A().find(a => a[3].test(t)) || null; },
  near(m) { const t = nm(m); return A().map(a => [a, Math.min(...[a[1], a[2], ...a[4].split(', ')].map(w => like(t, w)))]).sort((p, q) => p[1] - q[1]).slice(0, 6).map(q => q[0]); },
  // 원래 알아듣던 말인지. 그 말의 행동을 돌려준다
  old(p) { const k = nm(p), w = (G.ACTL || []).find(w => w.say.includes(k)); if (w) return { a: C.read(w.id), t: w.id }; for (const [id, s] of Object.entries(G.SYN || {})) if (s.split('|').some(q => nm(q) === k)) return { a: C.read(id), t: id }; return null; },
  // 등록하지 않아도 알아듣는 말인지. 잘못 들린 글자까지 바로잡아서 본다
  base(p) { const o = C.old(p); if (o?.a) return o.a; const y = G.tidy9?.(p) || p; return y !== p ? C.read(y) : null; },
  same(a, b) { const g = x => ({ follow: 1, followcover: 1, defend: 2, wait: 2, stop: 2, cease: 3, noengage: 3, take: 4, attack: 4 })[x] || x; return g(a) === g(b); },
  // 잘못 등록된 것으로 보이는 음어: 원래 다른 뜻으로 알아듣는 말인데 중대장이 확인한 적이 없다. 확인할 때까지 쓰지 않는다
  sus(e) { if (e.k) return null; const b = C.base(e.p); return b && !C.same(b[0], e.a) ? b : null; },
  check(p, a, ed) { const E = X().e, k = nm(p); if (k.length < 3) return { no: E.sh }; if (k.length > 20) return { no: E.lg }; if (C.L.some(e => e !== ed && nm(e.p) === k)) return { no: E.dup }; if (!ed && C.L.length >= MAX) return { no: E.full }; const u = names().find(n => k.includes(nm(n))); if (u) return { no: E.unit(u) }; const o = C.old(p), b = C.base(p); return o || b ? b && a && C.same(b[0], a[0]) ? { ok: E.same } : { warn: E.old(b ? b[2] : o.t) } : {}; },
  // 이미 있는 음어를 고친다. 말이 그대로면 들은 소리도 남긴다
  edit(e, p, id, k) { p = String(p).trim().replace(/\s+/g, ' '); if (nm(p) !== nm(e.p)) e.h = []; e.p = p; e.a = id; if (k) e.k = 1; else delete e.k; C.save(); return e; },
  add(p, id, k) { const e = { p: String(p).trim().replace(/\s+/g, ' '), a: id, ...(k ? { k: 1 } : {}), h: [] }; C.L.unshift(e); C.Q = C.Q.filter(q => nm(q.p) !== nm(p)); C.save(); return e; },
  // 음성 낱말표에 더할 것
  words() { return C.L.filter(e => !C.sus(e)).map(e => ({ cls: 'A', id: act(e.a)[1], say: [...new Set([nm(e.p), ...e.h.map(nm)])], cost: 0 })); },
  // 명령 글 속의 음어를 기본 말로 바꾼다
  sub(t) {
    if (!C.L.length || !t) return t; const cand = C.L.filter(e => !C.sus(e)).flatMap(e => [e.p, ...e.h].map(p => ({ e, p: nm(p) }))).sort((a, b) => b.p.length - a.p.length);
    for (const { e, p } of cand) { if (p.length < 3) continue; const r = new RegExp('(^|[\\s,.!?은는이가도])' + [...p].join('[\\s,.!?]*') + '(?=$|[\\s,.!?])', 'i'); if (r.test(t)) return t.replace(r, (_, a) => `${a}${/\s$/.test(a) || !a ? '' : ' '}${act(e.a)[1]}`); }
    // 부대 이름을 뺀 나머지가 음어와 거의 같은 소리일 때
    const m = /^(\s*(?:(?:[1-4]\s*분대|수색조|박격포반?|중화기조|척탄조|기갑조|전\s*부대)(?:은|는|이|가|도|,)?\s*)*)(.+?)[\s.!?]*$/.exec(t); if (!cand.length || !m || nm(m[2]).length < 4) return t; const b = cand.map(c => [c, like(m[2], c.p)]).sort((a, b) => a[1] - b[1])[0]; return b && b[1] < .16 ? m[1] + act(b[0].e.a)[1] : t;
  },
  // 작전이 끝나면 못 알아들은 말, 되물은 말, 바로 고쳐 말한 말을 모은다. 등록은 중대장이 "맞다"를 눌러야 한다
  collect(log, sim) {
    if (!C.auto) return 0; const O = [], strip = t => { let x = ' ' + String(t || '') + ' '; for (const n of [...names(), ...(sim?.T?.places || []).flatMap(p => [p.name, ...(p.alias || [])]), ...(G.M?.buildings || []).map(b => b.nm)].filter(n => n && n.length > 1).sort((a, b) => b.length - a.length)) x = x.replace(new RegExp(n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s*') + '(?:까지|으로|로|에서|에|은|는|이|가|을|를|도|랑|와|과)?(?=\\s|,)', 'g'), ' '); return x.replace(/표적\s*\S+/g, ' ').replace(/[,.!?]/g, ' ').replace(/\s+/g, ' ').trim(); };
    // 뜻은 짐작하지 않고, 바로 이어서 실제로 실행된 행동을 쓴다
    const RUN = { follow: 'followcover', join: 'follow', cover: 'cover', attack: 'attack', clear: 'take', defend: 'defend', recon: 'recon', retreat: 'retreat', halt: 'stop', holdfire: 'cease', firefree: 'free', avoid: 'noengage', snipe: 'snipe', aid: 'aid', resup: 'ammo', thermal: 'th', drecon: 'drrec', dstrike: 'dr', pzf: 'pz', c4: 'c4', smoke: 'smoke', fire: 'he', move: 'move' }, ran = R => { const S9 = (R?.g || []).filter(g => !g.need && !g.why).flatMap(g => g.steps || []); return S9.length && S9.every(q => q.act === S9[0].act) && RUN[S9[0].act] ? act(RUN[S9[0].act]) : null; };
    const put = (raw, good, R) => { const y = strip(G.tidy9?.(raw) || raw), p = y, k = nm(p); if (k.length < 3 || k.length > 20 || C.base(p) || C.base(strip(raw)) || p.split(' ').length > 2 && p.split(' ').some(w => nm(w).length > 1 && C.old(w)) || C.L.some(e => like(e.p, p) < .2) || O.some(q => like(q.p, p) < .25)) return; const g = good && strip(good), a = C.read(p) || ran(R) || (g ? C.read(g) : null); if (a && Math.min(g ? like(p, g) : 1, like(p, a[1])) < .32) return; O.push({ p, a: a ? a[0] : '' }); };
    (log || []).forEach((l, i) => { if (!l.raw || l.st === 'run' || l.st === 'ans') return; const m = log.slice(i + 1).find(m => m.st === 'run' && m.t - l.t < 25); l.st === 'ask1' ? put(l.raw, l.text, l.R) : put(l.raw, m?.text, m?.R); });
    const H = sim?.hist || []; H.forEach((R, i) => { if (R.via !== '입력' || !R.text || !R.log?.some(e => e.kind === '실패' && /이해하지|알아듣지/.test(e.text || ''))) return; const n = H.slice(i + 1).find(n => n.t - R.t < 25 && n.g?.some(g => g.steps?.length)); put(R.text, n?.text, n); });
    const N = O.slice(0, 10).filter(q => !C.Q.some(o => nm(o.p) === nm(q.p))); if (N.length) { C.Q = [...N, ...C.Q].slice(0, 20); C.save(); } return N.length;
  },
};
C.load();
// ---------- 마이크로 말해 보기 ----------
const V = () => G.Asr; let old = null;
const grab = (cb, lv) => { const v = V(); if (!v || v.st !== 'ready' || !v.v) return cb('fail', v?.text || X().voF); if (!old) old = { ...v.h }; const set = o => Object.assign(v.h, o); set({ read: r => { const t = (r.free || '').trim(); return { text: t, none: !t }; }, start: () => cb('on'), think: () => cb('think'), none: () => cb('none'), cancel: () => cb('idle'), result: (q, m) => cb(m.heard?.trim() ? 'ok' : 'none', m.heard?.trim()), fail: () => cb('fail', X().voF), level: (r, on) => lv(r, on) }); (async () => { if (await v.v.openMic()) return cb('fail', X().voF); if (!v.v.down(true)) cb('none'); })(); };
// 한 번 누르고 여러 번 말해도 말한 횟수대로 센다. 조각마다 잘 들렸는지 따로 본다
const cutN = (t, p) => { const n = nm(t), k9 = nm(p); let k = 1, b = 9; for (let i = 1; i <= 4; i++) { const d = like(n, k9.repeat(i)); if (d < b - .001) { b = d; k = i; } } const w = String(t).split(/\s+/).filter(x => nm(x)); let P = [t]; if (k > 1) { P = []; let c = ''; const L = n.length / k; w.forEach((x, i) => { c += (c ? ' ' : '') + x; const nx = w[i + 1] ? nm(c + w[i + 1]).length : 1e9; if (P.length < k - 1 && Math.abs(nm(c).length - L) <= Math.abs(nx - L)) { P.push(c); c = ''; } }); if (c) P.push(c); while (P.length < k) P.push(k9); } return P.map(x => ({ t: x, ok: like(x, k9) < .45 })); };
C.cut = cutN;
// 단추를 누르기 전 0.6초의 소리까지 쓰려면 마이크가 미리 열려 있어야 한다
const warm = () => { const v = V(); if (v?.st === 'ready' && v.v && !v.v.micOn) v.v.openMic().catch(() => { }); };
const drop = () => { const v = V(); if (old && v) { try { v.v?.cancel(); } catch { } for (const k in v.h) delete v.h[k]; Object.assign(v.h, old); } old = null; };
// ---------- 화면 ----------
C.view = (el, st) => {
  const T = X(), S = st.cd ||= { p: '', m: '', ts: C.tut ? -1 : 0 }, row = (e, i) => `<li><q>${esc(e.p)}</q><i>→</i><b>${act(e.a)[2]}</b>${S.dx === i ? `<small>${T.delQ}</small><button data-cz="${i}" class="rd">${T.del}</button><button data-cw>${T.no9}</button>` : `<small class="${C.sus(e) ? 'bad' : ''}">${C.sus(e) ? T.sus(C.sus(e)[2]) : e.h.length ? T.heard(e.h.length) : ''}</small>${C.sus(e) ? `<button data-ck="${i}">${T.keep}</button>` : ''}<button data-cv="${i}">${T.say}</button><button data-cg="${i}">${T.ed}</button><button data-cx="${i}">${T.del}</button>`}</li>`, EX = `<ul class="cex">${T.ex.map(([p, m], i) => `<li><q>${p}</q><i>→</i><b>${m}</b><button data-ce="${i}">${T.exB}</button></li>`).join('')}</ul>`;
  const draw = () => {
    const a = S.id ? act(S.id) : null, ed = S.ed && C.L.includes(S.ed) ? S.ed : null, ck = S.done === undefined && a ? C.check(S.p, a, ed) : {}, top = S.ts >= 0 || !C.L.length, vo = S.vo ? C.L.find(e => e.p === S.vo) : null;
    el.className = 'cdb' + (S.ts >= 0 ? ' tut' + S.ts : ''); el.innerHTML = `<header><h3>${T.h}</h3><p>${T.d}</p><button data-ct>${T.again}</button></header>
${C.L.length ? `<section class="cmy"><h4>${T.mine}<small>${T.mineN(C.L.length)}</small></h4><ul>${C.L.map(row).join('')}</ul></section>` : ''}${top ? EX : ''}
<form class="cfm">${ed ? `<p class="nt">${T.edH(esc(ed.p))} <button type="button" data-ch>${T.no9}</button></p>` : ''}<label>${T.p}<input name="p" maxlength="30" autocomplete="off" placeholder="${T.pH}" value="${esc(S.p)}"></label><label>${T.m}<input name="m" maxlength="40" autocomplete="off" placeholder="${T.mH}" value="${esc(S.m)}"></label><button class="go" ${S.p && S.m ? '' : 'disabled'}>${T.ck}</button></form>
<div class="crs" role="status">${S.no ? `<p class="bad">${S.no}</p>` : ''}${a && !S.no ? `<p>${T.und}<b>${a[2]}</b></p>${ck.warn || ck.ok ? `<p class="${ck.warn ? 'bad' : 'nt'}">${ck.warn || ck.ok}</p>` : ''}<p class="cb"><button data-ca class="go">${ed ? T.save : ck.warn ? T.addF : T.add}</button><button data-cn>${T.fix}</button></p>` : ''}${S.pick ? `<p><b>${T.no}</b></p><p class="nt">${T.noD}</p><p class="cpk">${(S.all ? A() : S.pick).map(q => `<button data-cp="${q[0]}">${q[2]}</button>`).join('')}${S.all ? '' : `<button data-cl class="mo">${T.all}</button>`}</p>` : ''}
${vo ? `<p><b>${T.voH(esc(vo.p))}</b><span class="dots">${[0, 1, 2].map(i => `<i class="${i < (S.vn || 0) ? 'f' : ''}"></i>`).join('')}</span></p>${S.vr?.length ? `<p class="vrs">${S.vr.map(r => `<span class="${r.ok ? 'ok' : 'no'}">${esc(r.t)}<b>${r.ok ? T.vOk : T.vNo}</b></span>`).join('')}</p>` : ''}${S.vs === 'on' ? `<p class="lvp">${G.LVL}<span data-quiet hidden>${T.quiet}</span></p>` : ''}<p class="nt">${S.vt || T.voD}</p><p class="cb">${(S.vn || 0) < 3 ? `<button data-cm class="go" aria-pressed="${S.vs === 'on'}" ${S.vs === 'think' ? 'disabled' : ''}>${S.vs === 'on' ? T.stop : S.vs === 'think' ? T.voT : T.voB}</button>` : ''}<button data-cq>${(S.vn || 0) ? T.end : T.voN}</button></p>` : ''}</div>
<section class="cck"><h4>${T.ckH}<label><input type="checkbox" ${C.auto ? 'checked' : ''}>${T.auto}</label></h4><p class="nt">${C.Q.length ? T.ckD : T.autoD}</p>${C.Q.length ? `<ul>${C.Q.map((q, i) => `<li><q>${esc(q.p)}</q><i>→</i>${q.a ? `<b>${act(q.a)[2]}</b>` : `<em>${T.gx}</em>`}<small></small>${q.a ? `<button data-cy="${i}" class="go">${T.yes}</button>` : ''}<button data-cf="${i}">${T.fix}</button><button data-cd="${i}">${T.del}</button></li>`).join('')}</ul>` : ''}</section>
${top ? '' : `<details class="exd"${S.xo ? ' open' : ''}><summary>${T.exH}</summary>${EX}</details>`}
<details class="bsd"${S.bs ? ' open' : ''}><summary>${T.base}</summary><p class="nt">${T.baseD}</p><dl>${A().map(q => `<div><dt>${q[2]}</dt><dd>${q[4]}</dd></div>`).join('')}</dl></details>
${S.ts >= 0 ? `<div class="ctu" role="status"><b>${S.ts + 1}. ${T.tut[S.ts][0]}</b><p>${T.tut[S.ts][1]}</p><button data-cu>${S.ts < 2 ? T.nx : T.end}</button></div>` : ''}`;
    { const r = el.querySelector('.crs'); if (!r.children.length) r.replaceChildren(); }
    el.querySelector('.cex')?.classList.toggle('hi', S.ts === 0); el.querySelector('.cfm').classList.toggle('hi', S.ts === 1); el.querySelector('.crs').classList.toggle('hi', S.ts === 2 || S.ts === 1 && !!(a || S.pick));
    const f = el.querySelector('form'), go = f.querySelector('button'); f.oninput = () => { S.p = f.p.value.trim(); S.m = f.m.value.trim(); S.id = S.pick = S.no = null; S.all = 0; go.disabled = !(S.p && S.m); el.querySelector('.crs').replaceChildren(); };
    f.onsubmit = e => { e.preventDefault(); S.vo = null; S.done = undefined; const c = C.check(S.p, null, S.ed); if (c.no) { S.no = c.no; S.id = S.pick = null; return draw(); } S.no = null; const q = C.read(S.m); if (q) { S.id = q[0]; S.pick = null; } else { S.id = null; S.pick = C.near(S.m); } draw(); };
    el.querySelector('input[type=checkbox]').onchange = e => { C.auto = e.target.checked ? 1 : 0; C.save(); }; el.querySelector('.bsd').ontoggle = e => { S.bs = e.target.open; }; const xd = el.querySelector('.exd'); if (xd) xd.ontoggle = e => { S.xo = e.target.open; };
  };
  const talk = p => ({ vo: p, vn: 0, vs: '', vt: '', vr: [], id: null, pick: null, no: null, ed: null, dx: null }), reg = (p, id) => { const ed = S.ed && C.L.includes(S.ed) ? S.ed : null, k = !!C.check(p, act(id), ed).warn, e = ed ? C.edit(ed, p, id, k) : C.add(p, id, k); warm(); Object.assign(S, talk(e.p), { p: '', m: '' }); if (S.ts === 1) S.ts = 2; draw(); };
  const hear = (k, t) => { if (!el.isConnected) return drop(); S.vs = k; const e = C.L.find(e => e.p === S.vo); if (k === 'on') S.vt = X().voOn; else if (k === 'none') S.vt = X().voX; else if (k === 'fail') S.vt = t; else if (k === 'ok' && e) { const R = cutN(t, e.p); S.vr = [...(S.vr || []), ...R].slice(-6); S.vn = Math.min(3, (S.vn || 0) + R.filter(r => r.ok).length); S.vt = S.vn > 2 ? X().voE : R.some(r => !r.ok) ? X().voA : X().voM(3 - S.vn); for (const r of R) { const n = nm(r.t); if (r.ok && n.length > 1 && n.length < 24 && n.length >= nm(e.p).length * .7 && n !== nm(e.p) && !e.h.some(h => nm(h) === n) && !C.base(r.t) && !names().some(u => n.includes(nm(u)))) e.h = [...e.h, r.t].slice(-6); } C.save(); } draw(); };
  // 소리가 들어오는 만큼 막대가 움직인다. 2.5초 동안 조용하면 마이크를 확인하라고 알린다
  let pk = 0, t0 = 0; const lv = (r, on) => { if (!on) return; el.style.setProperty('--lv', Math.min(1, r * 14).toFixed(2)); pk = Math.max(pk, r); const q = el.querySelector('[data-quiet]'); if (q) q.hidden = !(pk < .006 && performance.now() - t0 > 2500); };
  el.onclick = e => {
    const b = e.target.closest('button'); if (!b) return; e.stopPropagation(); if (b.disabled || !Object.keys(b.dataset).length) return; const d = b.dataset;
    if (d.ce !== undefined) { const [p, m] = X().ex[+d.ce]; Object.assign(S, { p, m, id: null, pick: null, no: null, vo: null, ed: null }); if (S.ts === 0) S.ts = 1; draw(); return el.querySelector('.cfm button').focus(); }
    if (d.ct !== undefined) S.ts = 0; else if (d.cu !== undefined) { if (++S.ts === 2 && !S.vo && C.L.length) Object.assign(S, talk(C.L[0].p)); if (S.ts > 2 || S.ts === 2 && !C.L.length) { S.ts = -1; C.tut = 1; C.save(); } } else if (d.ca !== undefined) return reg(S.p, S.id); else if (d.cn !== undefined) { S.id = null; draw(); return el.querySelector('[name=m]').focus(); }
    else if (d.cp) { S.id = d.cp; S.pick = null; S.m = act(d.cp)[2]; } else if (d.cl !== undefined) S.all = 1;
    else if (d.cm !== undefined) { if (S.vs === 'on') return V().v.up(); pk = 0; t0 = performance.now(); S.vr = (S.vn || 0) ? S.vr : []; return grab((k, t) => { if (k === 'on') { pk = 0; t0 = performance.now(); } hear(k, t); }, lv); } else if (d.cq !== undefined) { drop(); S.vo = null; }
    else if (d.cv !== undefined) { drop(); warm(); Object.assign(S, talk(C.L[+d.cv].p)); draw(); return el.querySelector('[data-cm]')?.focus(); } else if (d.cx !== undefined) S.dx = +d.cx; else if (d.cw !== undefined) S.dx = null; else if (d.cz !== undefined) { const [q] = C.L.splice(+d.cz, 1); if (S.vo === q.p) { drop(); S.vo = null; } if (S.ed === q) Object.assign(S, { ed: null, p: '', m: '', id: null }); S.dx = null; C.save(); }
    else if (d.ck !== undefined) { C.L[+d.ck].k = 1; C.save(); } else if (d.ch !== undefined) Object.assign(S, { ed: null, p: '', m: '', id: null, pick: null, no: null });
    else if (d.cg !== undefined) { drop(); const q = C.L[+d.cg]; Object.assign(S, { ed: q, p: q.p, m: act(q.a)[2], id: null, pick: null, no: null, vo: null, dx: null }); draw(); return el.querySelector('[name=p]').focus(); }
    else if (d.cy !== undefined) { S.ed = null; const q = C.Q[+d.cy], c = C.check(q.p); if (c.no) { S.no = c.no; S.id = null; } else return reg(q.p, q.a); } else if (d.cf !== undefined) { const q = C.Q[+d.cf]; Object.assign(S, { p: q.p, m: q.a ? act(q.a)[2] : '', id: null, pick: null, no: null, vo: null, ed: null }); draw(); return el.querySelector('[name=m]').focus(); } else if (d.cd !== undefined) { C.Q.splice(+d.cd, 1); C.save(); }
    draw();
  };
  draw();
};
C.leave = drop;
})(window);