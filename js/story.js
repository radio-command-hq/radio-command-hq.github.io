// 이야기: 작전 사이 장면, 첫 인원 보고, 정전 엔딩. 글은 text/story.js, 소리는 voice/index-st.json과 st-*.webm
// 저장: Co.S.st = { seen: 본 장면, ld: 새로 바뀐 분대장, sr: 마지막 짧은 보고, eff: 유품 보고를 했는지, pv: 구한 조종사, open, end: 봤는지, fin: 마지막 인원 보고, sf: 정전 날까지의 전사자 }
(function (G) {
const Co = G.Co, X = G.STX, OPS = Co.OPS, $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const st = () => { const S = Co.S; if (!S.st || typeof S.st !== 'object') S.st = {}; if (!S.st.seen || typeof S.st.seen !== 'object') S.st.seen = {}; return S.st; }, base = id => OPS.findIndex(o => o.id === id), won = id => !!Co.S?.won.includes(id);
const Y = G.Story = { st, due: '', on: false };
// ---------- 소리 ----------
const PK = {}, vo = () => { const s = G.snd; return s?.c && s.vo?.on ? s.vo : null; };
let ix = null; const index = () => ix ??= fetch('voice/index-st.json').then(r => r.ok ? r.json() : {}).catch(() => ({}));
const pack = k => PK[k] ??= fetch(`voice/st-${k}.webm`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }).catch(e => { console.warn('story voice', k, e.message); return null; });
Y.clip = async (k, t) => { const V = vo(); if (!V) return null; const q = (await index())[k]?.[t]; if (!q) { console.warn('story voice missing', k, t); return null; } const b = await pack(k); return b ? V.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null) : null; };
Y.play = (b, at = 0, g = 1.5) => { const V = vo(); if (!V || !b) return null; const s = V.c.createBufferSource(), n = V.c.createGain(); n.gain.value = g; s.buffer = b; s.connect(n); n.connect(V.out); s.start(V.c.currentTime + at); return s; };
// 7단계 작전 명령은 전투 중의 대대 목소리로 부르므로, 원래 묶음에 없는 말을 여기서 찾아 준다
{ const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) { const N9 = k === 'rnar' && G.INTRO.some(e => e[3] && e[0] === t); if (!N9 && (k !== 'rhq' || !X.order7.includes(t))) return c0.call(this, k, t); const id = 'st' + t; if (this.B.has(id)) return this.B.get(id); const b = await Y.clip(N9 ? 'nar' : 'hq', t); if (!b) return c0.call(this, k, t); this.B.set(id, b); return b; }; }
// ---------- 기록 ----------
const fill0 = Co.fill; Co.fill = (...a) => { const R = fill0(...a); st().ld = R.lead.map(q => q.u); return R; };
const settle0 = Co.settle; Co.settle = (sim, op, SR) => {
  if (sim.co9) return settle0(sim, op, SR); const S = Co.S, first = !won(op), at = new Map(); for (const u of Co.units()) for (const m of S.men[u]) if (m) at.set(m.id, u);
  const R = settle0(sim, op, SR), T = st(); if (op === 'camp') { if (R.given && !T.open) Y.due = 'open'; } else if (R.win) {
    if (op === 'valley' && sim.ms?.pil) T.pv = sim.ms.pil.filter(p => p.st === 'safe').length;
    if (op === 'city' && first) { T.fin = Y.count(sim, at); T.sf = S.dead.length; Y.due = 'end'; }
  }
  if (Y.due) { const n = setInterval(() => { const e = $('end'); if (!e || e.classList.contains('hide')) return; clearInterval(n); $('again').textContent = X.go; $('tocom').classList.add('hide'); }, 200); }
  Co.save(); return R;
};
// 마지막 전투의 인원: 총원, 전사, 후송, 보고할 사람. 보고는 남은 사람 가운데 계급이 가장 높은 병사가 한다
Y.count = (sim, at) => { const Q = {}; for (const m of sim.men) { const c = m.co, u = c && at.get(c.id); if (!u || !X.lead[u]) continue; const q = Q[u] ||= { u, t: 0, d: 0, w: 0, r: -1, x: -1, n: '' }; q.t++; if (!Co.S.men[u].some(o => o?.id === c.id)) { q.d++; continue; } if (m.state === 'down' || m.back9) { q.w++; continue; } if (c.r > q.r || c.r === q.r && c.x > q.x) Object.assign(q, { r: c.r, x: c.x, n: c.n }); } return Object.keys(X.lead).map(u => Q[u]).filter(Boolean); };
Y.now = () => Object.keys(X.lead).map(u => { const L = (Co.S.men[u] || []).filter(Boolean); return L.length ? { u, t: L.length, d: 0, w: 0, r: L[0].r, n: L[0].n } : null; }).filter(Boolean);
// ---------- 짧은 보고: 실제 기록에 맞는 것만, 한 장면에 하나 ----------
// 유품 보고는 명단을 올린 바로 그날이 아니라 다음 작전들에서, 급하지 않은 장면에만 나온다
const EFF = Y.EFF = ['mount', 'junc', 'valley', 'city'];
Y.short = (lost, id) => {
  const S = Co.S, T = st(), W = X.n, n = u => G.UNIT[u], U = Object.keys(X.lead).filter(u => S.men[u]), big = f => U.map(u => [u, S.men[u].filter(f).length]).filter(q => q[1]).sort((a, b) => b[1] - a[1])[0], C = [];
  if (S.dead.length && !T.eff && EFF.includes(id)) return ['eff', [X.eff]]; if (lost >= X.many) return null;
  const ld = (T.ld || []).find(u => S.men[u]?.[0]), gp = big(m => !m), vt = Co.units().flatMap(u => S.men[u]).filter(m => m && m.jd && m.o === 1 && m.k > 0).length;
  if (ld) C.push(['ld', [`${n(ld)} ${X.lead[ld]}이 교체됐습니다.`, `새 ${X.lead[ld]}이 인사드리겠답니다.`]]);
  if (gp && gp[1] < S.men[gp[0]].length) C.push(['gp', [`${n(gp[0])}에 아직 ${W[gp[1]]} 자리가 비어 있습니다.`, '출발하기 전에 채우시는 게 좋겠습니다.']]);
  if (vt > 1) C.push(['vt', ['지난번에 온 보충병들이 이번 작전에서 제 몫을 했습니다.']]);
  return C.find(q => q[0] !== T.sr) || C[0] || null;
};
// 이번에 나올 대사: 앞 작전의 피해와 기록에 따라 고른다
Y.lines = id => {
  const S = Co.S, T = st(), p = OPS[base(id) - 1]?.id, q = S.ops.find(o => o.op === p && o.win), lost = q ? q.lost || 0 : -1, first = Co.units().some(u => S.men[u].some(m => m && m.jd === 0)), hurt = lost < 0 ? '' : lost >= X.many ? 'many' : lost <= (id === 'mount' ? 2 : 0) ? 'few' : 'some';
  const ok = c => !c || c === hurt || c === 'pilot' + T.pv || c === (first ? 'first' : 'nofirst'), L = X.sc[id].filter(e => ok(e[2])).map(e => [e[0], e[1]]), s = Y.short(lost, id); if (s) { T.sr = s[0]; if (s[0] === 'eff') T.eff = 1; let i = L.findIndex(e => e[0] === 'ser'); if (i < 0) i = L.length - 2; else if (s[0] === 'eff') i--; else while (L[i + 1]?.[0] === 'ser') i++; L.splice(i + 1, 0, ['ser', s[1]]); } return L;
};
// ---------- 작전 사이 장면 ----------
// 화면은 js/brief.js가 그린다. 문장마다 그 말의 내용이 나온다
let jsB = null; const loadB = () => jsB ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'js/brief.js'; e.onload = ok; e.onerror = () => { jsB = null; no(Error('brief.js')); }; document.head.append(e); });
Y.two = x => { const Q = x.split(/(?<=[.!?])\s+/); if (x.length < 28 || Q.length < 2) return esc(x); let b = 1, d = 1e9; for (let i = 1; i < Q.length; i++) { const e = Math.abs(Q.slice(0, i).join(' ').length - Q.slice(i).join(' ').length); if (e < d) { d = e; b = i; } } return esc(Q.slice(0, b).join(' ')) + '<br>' + esc(Q.slice(b).join(' ')); };
const away = () => document.hidden || document.body.classList.contains('away'); let onX = null;
addEventListener('keydown', e => { if (!onX || e.key === 'Tab' || e.key === 'F11') return; e.stopImmediatePropagation(); if (e.key === 'Escape') { e.preventDefault(); onX('skip'); } else if (e.key === 'Enter' || e.code === 'Space') { e.preventDefault(); if (!e.repeat) onX(document.activeElement?.id === 'styx' ? 'skip' : 'next'); } }, true);
Y.keys = f => onX = f;
Y.scene = async id => {
  if (Y.on) return; Y.on = true; const L = Y.lines(id).flatMap(([w, x]) => x.map(s => ({ w, s }))), B = document.createElement('div'); B.id = 'sty'; B.setAttribute('role', 'dialog'); B.setAttribute('aria-label', X.day[id]);
  B.innerHTML = `<canvas aria-hidden="true"></canvas><div class="dy"><b>${X.day[id]}</b><span>${X.pre[id]}</span></div><p class="ln"></p><button id="styx">${X.skip}</button>`; document.body.append(B); const T = B.querySelector('.ln'), cv = B.querySelector('canvas'); let all = false, nx = false, now = [], R = null; const t0 = performance.now();
  const cut = () => { for (const s of now) try { s.stop(); } catch { } now = []; }; onX = k => { if (k === 'skip') all = true; nx = true; cut(); }; $('styx').onclick = e => { e.stopPropagation(); onX('skip'); }; B.onclick = () => onX('next'); $('styx').focus({ preventScroll: true });
  requestAnimationFrame(() => requestAnimationFrame(() => B.classList.add('on'))); const nap = ms => new Promise(r => setTimeout(r, ms)), quit = new Promise(r => { const n = setInterval(() => { if (all) { clearInterval(n); r(); } else if (!Y.on) clearInterval(n); }, 50); });
  try {
    // 소리와 화면을 함께 받는다. 화면이 늦으면 12초까지만 기다리고, 못 받은 화면은 비워 둔 채 이야기를 잇는다
    const A = [], KT = () => { let q = 0; const K = L.map((l, i) => { const f = i && L[i - 1].w === l.w ? .16 : .45, d = A[i]?.duration || 1 + l.s.length * .075, a = q, t = a + (i ? f : .7), z = t + d; q = z + (i === L.length - 1 ? 1.3 : L[i + 1].w === l.w ? .22 : .5); return { a, t, z, e: q }; }); return [K, q]; };
    // 화면을 받는 대로 열고 장면마다 한 번 그려 둔다. 처음 0.5초를 쉬는 동안 함께 한다
    let late = false; const open = () => { const b = G.Brief; b.open(id, X.path[X.path.indexOf(id) - 1], cv, L); R = b; }, prep = async () => { await loadB(); await G.Brief.load(id, L); if (all || late || !L.length) return; try { open(); if (R.prime) await Promise.race([nap(4000), R.prime(KT()[0])]); } catch (e) { console.warn('brief', e); } };
    await Promise.race([quit, nap(12000), Promise.all([Promise.race([nap(6000), Promise.all(L.map(async (q, i) => { A[i] = await Y.clip(X.pk[q.w], q.s); }))]), prep(), nap(500)])]); late = true;
    // 시간표: a 문장의 자리, t 말이 시작하는 때, z 끝나는 때, e 다음 문장으로 넘어가는 때
    const [K, q] = KT();
    if (!all && L.length) {
      if (!R) try { open(); } catch (e) { console.warn('brief', e); R = null; } nx = false;
      await new Promise(done => { let t = 0, p = performance.now(), i = -1, aw = false, sp = -1; const step = n => {
        if (all || t >= q) return done(); const w = away(); if (w !== aw) { aw = w; R?.hold(w); } if (!w) t += Math.min(n - p, 200) / 1000; p = n;
        if (nx) { nx = false; const k = K.findIndex(k => k.a > t); if (k < 0) return done(); t = K[k].a; if (R) R.jump = 1; T.classList.remove('on'); }
        let k = K.length - 1; while (k > 0 && t < K[k].a) k--; if (k !== i) i = k; if (t >= K[i].t && sp !== i) { sp = i; cut(); if (A[i]) now.push(Y.play(A[i], 0)); T.innerHTML = `<b>${X.who[L[i].w]}</b>${Y.two(L[i].s)}`; T.className = 'ln on ' + L[i].w; } else if (sp === i && t > K[i].e - .12 && L[i + 1]?.w !== L[i].w) T.classList.remove('on');
        if (R && !w) try { R.draw(t, K); R.jump = 0; } catch (e) { console.warn('brief', e); R = null; } requestAnimationFrame(step); }; requestAnimationFrame(step); });
    }
  } catch (e) { console.warn('story', e); }
  cut(); onX = null; st().seen[id] = 1; Co.save(); B.classList.remove('on'); await nap(420); B.remove(); G.Brief?.close(); Y.on = false;
};
// 작전 준비 창을 열기 전에 부른다. 한 번 본 장면과 이미 깬 작전에서는 나오지 않는다
Y.before = async id => { const p = OPS[base(id) - 1]?.id; if (!X.sc[id] || won(id) || !won(p) || st().seen[id]) return; await Y.scene(id); };
// 다음 장면이 남아 있으면 시작 화면에서 목소리를 미리 받아 둔다
setTimeout(() => { const id = Co.next(); if ($('menu') && X.sc[id] && won(OPS[base(id) - 1]?.id) && !st().seen[id]) { index(); for (const k of ['hq', 'ser', 'nar']) pack(k); loadB().then(() => G.Brief.warm(id)).catch(() => 0); } }, 2500);
// ---------- 첫 인원 보고와 엔딩 (3차원 장면은 필요할 때만 불러온다) ----------
let js3 = null; const load3 = () => js3 ??= new Promise((ok, no) => { const e = document.createElement('script'); e.src = 'js/story3.js'; e.onload = ok; e.onerror = no; document.body.append(e); });
Y.show = async k => { if (Y.on) return; Y.on = true; Y.due = ''; try { await load3(); await Y.run(k); } catch (e) { console.error(e); } st()[k] = 1; Co.save(); Y.on = false; onX = null; };
document.addEventListener('click', e => { const b = e.target.closest?.('#again,#tocom'); if (!b || !Y.due) return; e.stopImmediatePropagation(); e.preventDefault(); Y.show(Y.due).then(() => b.onclick()); }, true);
// 시작 화면의 엔딩 보기: 마지막 전장을 불러와 장면만 튼다. 기록과 저장은 건드리지 않는다
const btn = document.createElement('button'); btn.id = 'mend'; $('mco')?.after(btn); const upd = () => { btn.classList.toggle('hide', !won('city')); btn.textContent = Co.S && st().end ? X.again : X.see; }; upd(); { const o = $('ops'); if (o) new MutationObserver(upd).observe(o, { childList: true }); }
btn.onclick = async () => { btn.disabled = true; const b0 = Co.begin; Co.begin = () => { }; G.noEnd9 = 1; try { await G.begin9('city'); if (!G.sim || $('menu')) throw Error('load'); G.sim.step = () => { }; G.snd?.vo?.cut?.(); await Y.show('end'); location.reload(); } catch (e) { console.error(e); Co.begin = b0; btn.disabled = false; } };
})(window);
