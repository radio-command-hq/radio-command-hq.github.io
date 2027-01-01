// 훈련: 무전기 작동 테스트로 시작해 점령까지 한 번에 이어진다(11.22에서 기본과 심화를 다시 하나로 합쳤다). train141.js 뒤에 덧붙는다
(function (G) {
const M = G.M, $ = i => document.getElementById(i), T0 = G.Tutor, X = G.TX.rt20, D = G.TX.dr20, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, ''), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
const STG = { '-1': '무전기', 0: '점검', 1: '이동', 2: '지도', 3: '사격', 4: '정찰', 5: '집결', 6: '보급', 7: '포격', 8: '점령' };
// 지도와 배속처럼 꼭 필요하지 않은 것(DROP)은 조작법 페이지에 적는다. 마이크 연습은 무전기 작동 테스트가 대신한다
const DROP = ['s2v', 's1', 's2b', 's2d', 's2c', 's3', 's3c', 's3d', 's3b', 's3e', 's4g'];
{ const e = document.createElement('style'); e.textContent = `
#tut .rt{display:grid;gap:6px;margin-top:6px}
#tut .rt b.q{font-size:calc(22px*var(--fs));line-height:1.25;color:#ffe3a0;letter-spacing:.02em}
#tut .rt .sg{display:flex;align-items:center;gap:3px;font-size:calc(12.5px*var(--fs));color:#d8d0ba}
#tut .rt .sg i{width:calc(16px*var(--fs));height:10px;border:1px solid var(--ln)}
#tut .rt .sg i.a{background:#8fbf73;border-color:#8fbf73}#tut .rt .sg i.b{background:var(--gold);border-color:var(--gold)}
#tut .rt .sg span:first-child{margin-right:6px}#tut .rt .sg span:last-child{margin-left:6px;font-variant-numeric:tabular-nums}
#tut .rt p{margin:0;min-height:1.4em}#tut .rt p.ok{color:#a9d694}#tut .rt p.no{color:#ffb49c}`; document.head.append(e); }
G.Tutor = class extends T0 {
  constructor(u) {
    super(u); const s = u.sim, tu = this, F = k => this.L.find(q => q.say === k); this.R20 = { i: 0, tr: 0, r: [], msg: '', c: '', t: 0 };
    {
      this.L = this.L.filter(q => !DROP.includes(q.say) && !q.mic9 && q.k !== 'units'); { const s2 = F('s2'), sp = F('s2p'), sw = F('s2w'), N = X.L.length, S = [s2, sp, sw].filter(Boolean); this.L = [this.test20(0, 3), ...S, this.test20(3, N), ...this.L.filter(q => !S.includes(q))]; } // 첫 명령으로 부대를 먼저 움직여 보고, 걸어가는 동안 나머지 말을 부른다

      const c = F('s2'); if (c) { c.t = D.firstT; delete c.skip; }
      // 앞 단계를 건너뛰었어도, 연막을 치기 전에는 세 분대가 참호 가까이에 있게 한다
      const sm = F('s8s'), i0 = sm?.in, den = M.places.find(p => p.name === '아군 참호'); if (sm && den) sm.in = () => { ['p1', 'p2', 'p3'].forEach((id, n) => { const q = s.byId[id], c = s.mid(q); if (Math.hypot(c.x - den.x, c.z - den.y) < 30) return; q.steps = []; q.step = q.path = q.supp = null; q.roe = 'free'; s.ok(q).forEach((m, i) => { const w = M.nearWalk(den.x + (n - 1) * 9 + i % 3 * 2.2, den.y + (i / 3 | 0) * 2.2); m.x = w[0]; m.z = w[1]; m.goal = m.path = m.task = null; }); const k = s.mid(q); q.ax = k.x; q.az = k.z; }); i0(); };
      const sd = s.send; s.send = function (t, via, h) { if (tu.end) return sd.call(this, t, via, h); if (tu.on?.k === 'rt20') { this.log('CO', '중대장', t); return tu.in20(t, h?.raw || ''); } if (tu.dup22(t)) return tu.say22(D.dup); const n = this.hist.length, r = sd.call(this, t, via, h); tu.got22(t, this.hist.length > n ? this.hist[this.hist.length - 1] : null); return r; };
      // 받은 명령은 부대가 움직이기 시작할 때까지 "명령을 받았습니다"로 알린다
      for (const q of this.L) if (q.ok && q.k !== 'rt20') { const b0 = q.busy; q.busy = () => b0?.call(q) || (this.on22() ? D.got : ''); }
      // 표적 1은 첫 발에 부서진다
      const tb = s.tube; s.tube = function (m) { const n = this.rockets.length, k = m.task, r = tb.call(this, m); if (!tu.end && tu.on?.say === 's4p' && !m.side && k && this.rockets.length > n) { const a = this.armorAt(k.x, k.z, 14), z = this.rockets[this.rockets.length - 1]; if (a) { Object.assign(z, { tx: a.x, tz: a.z, ty: M.h(a.x, a.z) + 1.2 }); tu.pz22 = { a, z }; } } return r; };
      const p = F('s4p'); if (p) p.run = () => { const k = this.pz22; if (!k || s.rockets.includes(k.z)) return; this.pz22 = null; if (k.a.state === 'ok') s.armorDead(k.a, k.z.by, '판처파우스트'); };
    }
    s.skM = this.L.length * .6 | 0; this.N20 = this.L.filter(q => q.say !== 's8c').length;
  }
  // ---------- 보낸 명령 ----------
  // 지금 단계가 시킨 명령인가
  fit22(g) { const q = this.on; return !!q && !!g?.some(g => !g.need && !g.why && (!q.who || g.ids?.includes(q.who)) && (!q.acts || g.steps?.some(k => q.acts.includes(k.act)))); }
  on22() { const a = this.a22, s = this.u.sim; return !!a && a.q === this.on && s.t - a.t < 6 && !s.prop && !s.squads.some(z => !z.side && z.ck && !z.ck.old && z.ck.t >= a.t) && !s.view.log.some(l => l.from === 'FAIL' && l.t >= a.t); }
  got22(t, o) { this.a22 = null; if (!o || this.done || !this.on?.ok || !this.fit22(o.g)) return; this.a22 = { q: this.on, t: this.u.sim.t, x: nm(t) }; if (this.on22()) this.say22(D.got); }
  // 같은 명령을 수행하는 동안 또 보낸 것은 한 번으로 친다
  dup22(t) { const a = this.a22; if (!a || a.q !== this.on || !(this.done || this.on.busy?.())) return false; if (nm(t) === a.x) return true; let P = null; try { P = this.u.sim.read9(t); } catch { } return this.fit22(P) && P.length === 1; }
  say22(x) { const T = $('tut'), e = $('tst'); if (this.done || !e) return; T.classList.add('busy'); e.className = 'go'; e.textContent = x; }
  // ---------- 무전기 작동 테스트: 명령 열 개를 한 번씩 부르면 부대가 대답한다. 명령으로 실행하지는 않는다 ----------
  test20(a, b) { const tu = this, R = () => tu.R20; return { S: a ? 1 : -1, k: 'rt20', say: a ? undefined : 'rt0', h: X.h, mic9: 1, chip: [], t: () => tu.html20(), in: () => { Object.assign(R(), { i: a, end: b, tr: 0, r: R().r.slice(0, a), msg: '', c: '', t: 0, fin: 0, go: 0, lk: 0 }); while (R().r.length < a) R().r.push(0); tu.look20(); }, skp: () => { tu.R20.i = 99; tu.u.sim.skp.delete(tu.i); if (!a) { tu.L = tu.L.filter((q, i) => q.k !== 'rt20' || i === tu.i); tu.N20 = tu.L.filter(q => q.say !== 's8c').length; } tu.ser20('rtX'); }, run: () => tu.run20(), ok: () => R().fin && this.u.sim.vc - R().fin > 1.5 && !this.talk() }; }
  ser20(k) { const s = this.u.sim; s.hq(G.SER[k], { name: '행정보급관', vo: 'ser' }); this.tell?.(); }
  html20() { const R = this.R20, L = X.L, q = R.i < R.end ? L[R.i] : null, n = R.r.filter(x => x).length; return `${q ? R.end < L.length || R.i > 3 ? X.d : X.d2 : ''}<div class="rt">${q ? `<b class="q">${q[0]}</b>` : `<b class="q">${R.end < L.length ? X.got : X.end(n)}</b>`}<div class="sg"><span>${X.sig}</span>${L.map((_, i) => `<i class="${i < R.r.length ? R.r[i] ? 'a' : 'b' : ''}"></i>`).join('')}<span>${R.r.length}/${L.length}</span></div><p class="${R.c}" role="status">${esc(R.msg)}</p></div>`; }
  draw20() { const e = document.querySelector('#tut .tx'); if (e && this.on?.k === 'rt20') { e.innerHTML = this.html20(); this.xy = null; this.place(true); } }
  look20() { const s = this.u.sim, q = X.L[this.R20.i]; if (!q) return; const id = q[1], L = s.ok(s.byId[id]), c = s.mid(s.byId[id]); if (!L.length) return; let a = 0, b = 0; for (const m of L) { a += Math.sin(m.dir); b += Math.cos(m.dir); } const all = /^전/.test(q[0]); this.u.rig.fly(c.x, c.z, all ? 60 : id === 'mt' || id === 'rc' ? 18 : 25, .32, Math.atan2(a, b)); }
  // 마이크 준비 상태를 알리고, 대답이 끝나면 다음 말로 넘어간다
  run20() {
    const R = this.R20, V = G.Asr, st = V?.st; if (R.i >= R.end) return; if (!R.lk) { R.lk = 1; setTimeout(() => { if (this.on?.k === 'rt20' && !R.r.length) this.look20(); }, 700); }
    if (!R.r.length && !R.tr) { const m = st === 'load' ? X.wait(V.text) : st === 'fail' ? X.fail : ''; if (m !== R.msg && (m || R.w)) { R.w = m; R.msg = m; R.c = st === 'fail' ? 'no' : ''; this.draw20(); } }
    if (R.go && performance.now() > R.go) { R.go = 0; R.i++; R.tr = 0; R.msg = R.c = ''; if (R.i >= R.end) { const n = R.r.filter(x => x).length; R.fin = this.u.sim.vc; if (R.end === X.L.length) this.ser20(n > 5 ? 'rtA' : 'rtB'); } else { if (R.i === 5) this.ser20('rt5'); this.look20(); } this.draw20(); }
  }
  // 들린 말이 지금 부를 말과 맞는지 본다. 두 번 어긋나면 그 발음을 배우고 넘어간다
  in20(t, raw) {
    const R = this.R20, q = R.i < R.end ? X.L[R.i] : null, s = this.u.sim; if (!q || R.go) return; const [say, id, re, ans] = q, un = say.split(' ')[0], h = raw || t, hit = x => x && x.includes(un) && re.test(x), d = h ? G.soundLike(nm(h), nm(say)) : 1, ok = hit(t) || hit(raw) || d < .3; R.tr++;
    if (!ok && R.tr < 3) { R.msg = X.again(t, h); R.c = 'no'; if (R.tr === 1) s.say(s.byId[id], ['nohear'], 1); return this.draw20(); }
    // 엉뚱한 소리는 배우지 않는다. 이미 다른 명령으로 알아듣는 말도 배우지 않는다
    let learn = false; if (!hit(t) && raw && d < .6) { let P = null; try { P = s.read9(raw); } catch { } if (!P?.some(g => g.ids?.length && !g.need && g.steps?.length)) { G.Code?.learn(raw, say, s); learn = true; } }
    R.r.push(ok && R.tr === 1 ? 1 : 0); R.msg = ok ? learn ? X.got + '. ' + X.learn : X.got : learn ? X.learn : X.pass; R.c = 'ok'; R.go = performance.now() + 1500; const L = /^전/.test(say) ? s.squads.filter(q => !q.side) : [s.byId[id]]; if (ok || learn) { s.say(s.byId[id], [ans], 1); for (const q of L) for (const m of s.ok(q)) if (!m.anim) { m.anim = 'sig'; m.animT = s.t; setTimeout(() => { if (m.anim === 'sig') m.anim = null; }, 1300); } } this.draw20();
  }
  jump(k) { super.jump(k); }
  tick(now) {
    super.tick(now); document.body.classList.toggle('rt26', !this.end && this.on?.k === 'rt20'); if (this.end) return; const T = $('tut'), q = this.on, nav = T.querySelector('nav'), h = T.querySelector('h3'); if (!q || !nav || !h) return;
    if (!nav.dataset.d20) { nav.dataset.d20 = 1; const S = [...new Set(this.L.map(q => q.S))]; nav.innerHTML = S.map(k => `<button data-st="${k}" class="${k === q.S ? 'on' : k < q.S ? 'ov' : ''}" aria-label="${STG[k]}부터 하기">${STG[k]}</button>`).join(''); }
    const L = this.L.filter(o => o.say !== 's8c' || o === q), n = `${Math.min(this.N20, L.indexOf(q) + 1)}/${this.N20}`; if (h.dataset.n !== n) h.dataset.n = n;
  }
};
// ---------- 마이크로 잘 못 들었어도 테스트에서는 들린 말을 그대로 보여 준다 ----------
const got0 = G.Mic.prototype.got; G.Mic.prototype.got = function (q, m) {
  const tu = G.tutor; if (this.st !== 'fin' || !tu || tu.end || tu.on?.k !== 'rt20') return got0.call(this, q, m);
  const o = { why: m.why, raw: m.heard, sec: m.sec, ms: m.ms, net: m.msNet, off: q.off, w0: 0, w: '', text: q.text, st: 'ans' }; this.D = null; this.heard = m.heard || ''; this.end(this.T.sent, false, o); if (m.heard) this.u.world()?.log('CO', '중대장', m.heard); tu.in20(q.none ? '' : q.text || '', m.heard || '');
};
})(window);
