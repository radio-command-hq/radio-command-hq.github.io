// 11.27 훈련: 상황에 맞는 말, 이어지는 흐름, 확대하지 않는 화면, 순간이동 없는 부대. train20.js와 up22.js, flow25.js 뒤, main.js 앞에 온다
(function (G) {
const M = G.M, $ = i => document.getElementById(i), T0 = G.Tutor, hyp = Math.hypot, K = k => `<kbd>${k}</kbd>`, B = k => `<mark>${k}</mark>`, wrap = v => Math.atan2(Math.sin(v), Math.cos(v));
// ---------- 대사 ----------
Object.assign(G.SER, {
  s2: '이제 알파부터 움직여 보시죠. 사격장으로 이동시켜 주십시오.', s2w: '알파가 가는 동안, 화면을 움직여 보시죠. 키보드와 마우스를 쓰시면 됩니다.',
  s4d2: '명중입니다. 장갑차라 한 대로는 부족합니다. 한 대 더 보내 주십시오.',
  s6: '사격 훈련은 끝났습니다. 이제 실전처럼 해 보시죠. 먼저 분대원들을 안전한 참호로 모아 주십시오. 모두 움직일 때는, 전 부대라고 부르시면 됩니다.',
  s7: '사격하느라 탄약을 많이 썼습니다. 들어가기 전에 채워 주십시오. 분대가 전진기지로 가도 되고, 트럭을 불러도 됩니다.',
  s5: '이제 마을을 점령해 보시죠. 단, 무작정 들어가면 위험합니다. 시에라를 먼저 보내서, 적이 어디에 몇 명 있는지 확인하시죠.',
  s5b: '숨은 적이 더 있을 수 있습니다. 참호나 수풀에 숨은 적은, 열상으로 찾으시면 됩니다.',
  s8: '진입하기 전에 적을 처리하기 위해, 자주포 포격 지원을 부르시죠.', s8k: 'K9은 화력이 아주 강력합니다. 단, 한 전투에 한 번만 쓸 수 있습니다.',
  s8s: '숲을 벗어나면, 마을까지 숨을 곳이 없습니다. 연막으로 적의 시야를 가린 뒤에 들어가시죠.',
  s9: '이제 마을로 들어가시죠. 한 분대가 마을에 진입하고, 다른 한 분대가 그 부대를 엄호하도록 명령하시면 됩니다. 먼저 알파를 보내 주십시오.',
  s8c: '이번에는 브라보에게 알파 엄호를 맡겨 주십시오. 알파를 노리는 적을, 브라보가 먼저 사격합니다.'
});
// 무전기 테스트의 대답. 대답만 하고 움직이지 않는다
const F = { radio27: '감도 양호합니다.', head27: '전원 이상 없습니다. 대기하겠습니다.' }, l0 = G.line, h0 = G.hasLine; G.hasLine = k => !!F[k] || h0(k); G.line = (k, s, a) => F[k] || l0(k, s, a);
// ---------- 카메라: 확대값과 높이는 그대로 두고 방향만 돌린다 ----------
// P는 함께 볼 곳. 마지막이 표적이다. 지금 다 보이면 움직이지 않고, 방향만으로 안 될 때만 보는 자리를 가장 짧게 옮긴다
G.look27 = P => {
  const R = G.rig, cam = G.cam, W = innerWidth, H = innerHeight, box = i => { const b = $(i)?.getBoundingClientRect(); return b && b.width && b.height ? b : null; }, d = R.td, pt = R.pitch; if (!P?.length || !cam) return;
  const l = Math.max(12, ...['squads', 'tkb'].map(i => box(i)?.right || 0)) + 24, r = Math.min(W - 12, ...['mapw', 'logw'].map(i => box(i)?.left || W)) - 24, bt = Math.min(H - 60, ...['chips', 'radio'].map(i => box(i)?.top || H)) - 24, tp = Math.max((box('top')?.bottom || 48) + 46, H * .3) /* 위쪽은 안내판 자리 */, far = P.length > 1 && hyp(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) > 60, a0 = far ? Math.atan2(P[0][0] - P[P.length - 1][0], P[0][1] - P[P.length - 1][1]) : null; if (far) P = [P[P.length - 1]]; /* 멀면 부대 쪽에서 표적을 바라보는 방향만 맞춘다 */
  const tn = Math.tan((R.f0 || cam.fov) * Math.PI / 360), as = W / H, cp = Math.cos(pt), sp = Math.sin(pt), T = P[P.length - 1];
  // 표적 앞을 가리는 연기: 부서진 차량과 연막
  const S = [...(G.sim27?.armor || []).filter(a => a.state !== 'ok').map(a => [a.x, a.z, 12, 30]), ...(M.smokes || []).map(a => [a.x, a.z, 11, 12])].filter(a => hyp(a[0] - T[0], a[1] - T[1]) > 9);
  const see = (x, z, y) => {
    const sy = Math.sin(y), cy = Math.cos(y), ty = M.h(x, z) + 1, C = [x + sy * cp * d, ty + sp * d, z + cy * cp * d]; let n = 0, c = 0; if (C[0] > 0 && C[2] > 0 && C[0] < M.MW && C[2] < M.MD && C[1] < M.h(C[0], C[2]) + 3) return [0, 9];
    P.forEach((p, i) => {
      const w = i === P.length - 1 ? 2 : 1, h = M.h(p[0], p[1]) + 1.2, a = p[0] - C[0], b = h - C[1], e = p[1] - C[2], f = -a * sy * cp - b * sp - e * cy * cp, X = W / 2 + (a * cy - e * sy) / (f * tn * as) * W / 2, Y = H / 2 - (-a * sy * sp + b * cp - e * cy * sp) / (f * tn) * H / 2; const pd = w > 1 ? Math.min(W * .06, 5 / (f * tn * as) * W / 2) : 0; /* 표적은 반 폭만큼 더 안쪽에 */ if (f < 2 || X < l + pd || X > r - pd || Y < tp || Y > bt) return; n += w;
      if (M.los(C[0], C[1], C[2], p[0], h, p[1]) < 0) c += w; const L2 = a * a + e * e; for (const q of S) { const k = ((q[0] - C[0]) * a + (q[1] - C[2]) * e) / L2; if (k > .05 && k < 1 && hyp(C[0] + a * k - q[0], C[2] + e * k - q[1]) < q[2] && C[1] + b * k < M.h(q[0], q[1]) + q[3]) c += w; }
      for (const u of [-8, 0, 8]) { const tx = p[0] + cy * u, tz = p[1] - sy * u, a = tx - C[0], e = tz - C[2], L2 = a * a + e * e; for (const t of M.trees || []) { const k = ((t.x - C[0]) * a + (t.z - C[2]) * e) / L2; if (k > .05 && k < .98 && hyp(C[0] + a * k - t.x, C[2] + e * k - t.z) < 2.5 && C[1] + b * k < M.h(t.x, t.z) + 7 * (t.s || 1)) c += .15 * w; } }
    }); return [n, c];
  };
  const all = P.length + 1, x0 = R.go ? R.go.b[0] : R.x, z0 = R.go ? R.go.b[1] : R.z, y0 = R.go ? R.go.b[4] : R.yaw, now = see(x0, z0, y0); if (now[0] === all && now[1] < .5) return;
  const mx = P.reduce((a, p) => a + p[0], 0) / P.length, mz = P.reduce((a, p) => a + p[1], 0) / P.length; let b = null, bc = 1e9;
  for (const [X, Z] of [[mx, mz], [T[0], T[1]], [P[0][0], P[0][1]]]) for (const k of [0, .2, .4, .6, .8, 1]) for (let i = -8; i <= 8; i++) { const x = x0 + (X - x0) * k, z = z0 + (Z - z0) * k, y = y0 + i * Math.PI / 8, [n, c] = see(x, z, y), v = (all - n) * 100 + c * 30 + hyp(x - x0, z - z0) * .5 + Math.abs(i) * 1.6 + (a0 === null ? 0 : Math.abs(wrap(y - a0)) * 5); if (v < bc) { bc = v; b = [x, z, y]; } }
  if (b) R.fly(b[0], b[1], d, pt, b[2]);
};
// ---------- 화면 움직이기: 키보드와 마우스 그림 ----------
const key = (k, x, y) => `<g data-k="${k}" transform="translate(${x},${y})"><rect class="kb" y="2.5" width="24" height="24" rx="3"/><rect class="kc" width="24" height="23" rx="3"/><text x="12" y="16.5">${k}</text></g>`, mouse = (c, a) => `<g class="ms ${c}"><path class="mb" d="M17 1c9 0 15 6.500 15 16v16c0 10-6 16-15 16S2 43 2 33V17C2 7.500 8 1 17 1Z"/><path class="mr" d="M18 2c8 .5 13 6.500 13 15v4H18Z"/><path class="ml" d="M2.500 21h29M17 2v19"/><rect class="mw" x="14" y="8" width="6" height="11" rx="3"/></g>${a}`, up = (x, y, r) => `<path class="ar" transform="translate(${x},${y}) rotate(${r})" d="M0-7 6 1H2V7H-2V1H-6Z"/>`;
const PAD = () => `<div class="km27"><div data-d="0"><svg viewBox="0 0 84 56">${key('W', 30, 1)}${key('A', 3, 29)}${key('S', 30, 29)}${key('D', 57, 29)}</svg><b>이동</b><span>W A S D</span></div><div data-d="3"><svg viewBox="0 0 84 56">${key('Q', 8, 15)}${key('E', 52, 15)}${up(20, 50, -90)}${up(64, 50, 90)}</svg><b>회전</b><span>Q, E</span></div><div data-d="1"><svg viewBox="0 0 84 56"><g transform="translate(25,3)">${mouse('w', up(46, 13, 0))}</g></svg><b>확대</b><span>휠 위로</span></div><div data-d="2"><svg viewBox="0 0 84 56"><g transform="translate(25,3)">${mouse('w', up(46, 36, 180))}</g></svg><b>축소</b><span>휠 아래로</span></div></div>`;
{ const e = document.createElement('style'); e.textContent = `
.km27{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px}
.km27>div{display:grid;justify-items:center;gap:1px;padding:7px 2px 6px;border:1px solid var(--ln);background:rgba(0,0,0,.28);position:relative}
.km27 svg{width:100%;height:calc(54px*var(--fs));overflow:visible}
.km27 b{font-size:calc(14px*var(--fs));color:#ffe3a0}.km27 span{font-size:calc(12px*var(--fs));color:#d8d0ba;white-space:nowrap}
.km27 .kb{fill:#15160f}.km27 .kc{fill:#4a4b3e;stroke:#8d8a74;stroke-width:1}.km27 text{fill:#f4eedb;font:700 13px "IBM Plex Sans KR",sans-serif;text-anchor:middle}
.km27 .mb{fill:#4a4b3e;stroke:#8d8a74;stroke-width:1.2}.km27 .mr{fill:none}.km27 .ml{fill:none;stroke:#8d8a74;stroke-width:1}.km27 .mw{fill:#d8d0ba}
.km27 .ar{fill:var(--gold)}
.km27 .go .kc,.km27 .go .mw{fill:var(--gold);animation:km27 1.1s ease-in-out infinite alternate}.km27 .go text{fill:#1c1a10}
.km27 .go{border-color:var(--gold)}.km27 .go .ar{animation:km27 1.1s ease-in-out infinite alternate}
.km27 .hit .kc{fill:#fff2c4;transform:translateY(2px)}
.km27 .ok{border-color:#8fbf73;background:rgba(95,140,70,.24)}.km27 .ok .kc,.km27 .ok .mw,.km27 .ok .ar{fill:#8fbf73}.km27 .ok text{fill:#12180d}.km27 .ok b{color:#bfe3a8}
.km27 .ok::after{content:'완료';position:absolute;right:4px;top:3px;font-size:calc(11px*var(--fs));color:#bfe3a8}
@keyframes km27{from{opacity:.55}to{opacity:1}}
@media (prefers-reduced-motion:reduce){.km27 *{animation:none!important}}
body.tm15 #tut.w27{width:calc(430px*var(--fs))}
#cut27{position:fixed;inset:0;z-index:60;background:#0c0d0a;opacity:0;pointer-events:none;transition:opacity .25s}#cut27.on{opacity:1}`; document.head.append(e); }
// 추천 명령: 점령 단계에서도 훈련이 시킨 말을 먼저 보인다
{ const P = G.Advisor.prototype, b0 = P.build; P.build = function () { const tu = G.tutor, q = tu?.on; if (tu && !tu.end && q?.keep27 && !tu.done && !tu.on22?.()) return this.list = [{ p: 99, text: q.cmd, why: '' }]; return b0.call(this); }; }
G.Tutor = class extends T0 {
  constructor(u) {
    super(u); const s = u.sim, tu = this, R = u.rig, F = k => this.L.find(q => q.say === k), O = s.T.objective, den = this.den27 = M.places.find(p => p.name === '아군 참호'), LN = M.lane, G9 = s.armor; G.sim27 = s;
    // 열상 보고와 겹치는 "정찰 마쳤습니다"는 훈련에서 내지 않는다
    // 훈련 명령을 마이크로 말했는데 조금 다르게 들렸으면, 그 발음을 여기서 배운다(따로 하던 일곱 마디를 대신한다)
    const sd0 = s.send; s.send = function (t, via, h) { const c = !tu.end && via === '음성' && tu.on?.cmd, raw = h?.raw || '', k = x => String(x).replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(), r = sd0.call(this, t, via, h); try { if (c && raw && k(t) === k(c) && k(raw) !== k(c) && G.soundLike(k(raw), k(c)) < .56) { const v = x => JSON.stringify(this.read9(x)?.map(g => [g.ids, g.steps?.map(q => [q.act, q.place?.name || q.place, q.unit])])); if (v(raw) !== v(c)) G.Code?.learn(raw, c, this); } } catch { } return r; };
    const sy0 = s.say; s.say = function (q, L, ...a) { if (!tu.end && this.learn && q?.id === 'rc' && Array.isArray(L) && L.some(k => (Array.isArray(k) ? k[0] : k) === 'scan')) return; return sy0.call(this, q, L, ...a); };
    // 쓰는 자리에 가깝게 세워 두고, 그 뒤로는 모두 걸어서만 움직인다
    for (const [id, x, z] of SEAT[0]) this.seat27(id, x, z); this.gun27(); Object.assign(R, { d: 70, td: 70, pitch: .6 }); { const c = s.mid(s.byId.p1); R.x = R.tx = c.x + 12; R.z = R.tz = c.z; }
    // 차례: 집결 → 보급 → 정찰 → 포격 → 점령
    const N = { s6: 4, s7: 5, s7b: 5, s5: 6, s5b: 6, s8: 7, s8s: 8, s9: 8, s8c: 8 }, E = this.L.filter(q => N[q.say] === undefined && q.k !== 'cap'), cap = this.L.find(q => q.k === 'cap'); this.L = [...E, ...['s6', 's7', 's7b', 's5', 's5b', 's8', 's8s', 's9', 's8c'].map(k => Object.assign(F(k), { S: N[k] })), cap].filter(Boolean); this.N20 = this.L.length; for (const q of this.L) delete q.bad12;
    const set = (k, o) => Object.assign(F(k), o), add = (k, f) => { const q = F(k), i0 = q.in; q.in = () => { i0?.call(q); f(q); }; };
    // 미리 걷기: 다음에 쓸 자리로 앞 단계 동안 조용히 옮겨 둔다
    const go = (id, x, z) => { const q = s.byId[id]; if (!s.ok(q).length) return; const c = s.mid(q); if (hyp(c.x - x, c.z - z) < 10) return; q.steps = [{ act: 'move', x, z, sub: 1 }]; q.step = q.path = null; q.supp = null; q.roe = 'free'; }; this.go27 = go;
    add('s2w', () => { this.d4 = [0, 0, 0, 0]; this.kd27 = undefined; });
    set('s2w', { cls: 'w27', t: '아래 네 가지를 한 번씩 해 보십시오.' + PAD(), ok: () => this.view27() });
    add('s4', () => go('p2', 137, 157)); add('s4p', () => go('p2', 137, 157)); add('s4d', () => go('p2', 137, 157)); add('s4c', () => go('p1', 158, 128)); add('s4w', () => go('p3', 168, 112));
    // 단계가 시작되면 쏠 부대와 표적이 함께 보이게 방향을 돌리고, 안내판은 표적을 비켜 선다
    for (const [k, id, n] of [['s4p', 'p1', '표적 1'], ['s4d', 'p3', '표적 2'], ['s4c', 'p2', '표적 3'], ['s4m', 'mt', '포격장']]) { const T = M.places.find(p => p.name === n); if (!T) continue; F(k).tg27 = T; add(k, () => { const c = s.mid(s.byId[id]); G.look27([[c.x, c.z], [T.x, T.y]]); }); }
    add('s4d', () => { this.two27 = 0; });
    { const q = F('s4d'), r0 = q.run; q.run = () => { r0?.call(q); if (!this.two27 && G9[1].dr && G9[1].state === 'ok' && !s.drones.some(d => !d.foe)) { this.two27 = 1; this.more27('명중. 한 대 더 필요합니다', `장갑차가 아직 움직입니다. 부서질 때까지 ${B('같은 명령')}을 다시 말하십시오.`); this.ser20('s4d2'); } }; q.more = () => G9[1].state === 'ok' && G9[1].dr ? { go: '한 대 명중, 한 대 더 필요합니다.' } : ''; }
    { const q = F('s4p'), b0 = q.busy; q.busy = () => { const x = b0.call(q); if (!x && G9[0].state === 'ok' && u.last() !== this.o0 && s.hist.length && this.shot27) this.more27('한 발 더 필요합니다', `장갑차가 부서질 때까지 ${B('같은 명령')}을 다시 말하십시오.`); if (s.rockets.length) this.shot27 = 1; return x; }; add('s4p', () => { this.shot27 = 0; }); }
    set('s6', { t: `모두 안전한 ${B('아군 참호')}로 모으십시오.` }); set('s7', { t: '총알과 특수 장비를 채웁니다. 받는 동안은 쏠 수 없습니다.' });
    set('s5', { t: '들키지 않게 다가가 적의 위치와 수를 확인합니다.' });
    // 열상을 마치면 시에라는 포격이 떨어질 마을에서 조금 더 떨어져 감시한다. 참호까지 되돌아가지는 않는다
    const back = () => { const q = s.byId.rc, c = s.mid(q), d = hyp(c.x - O.x, c.z - O.y); if (d < 72 && d > 1) go('rc', ...M.nearWalk(O.x + (c.x - O.x) / d * 82, O.y + (c.z - O.y) / d * 82)); };
    set('s5b', { end: back, t: '풀숲과 참호에 숨은 적을 체온으로 찾습니다.' });
    set('s8', { t: `적이 모인 마을에 자주포를 쏩니다. ${B('한 전투에 한 번')}만 쓸 수 있습니다.` }); add('s8', () => { this.k27 = 0; back(); }); { const q = F('s8'), r0 = q.run; q.run = () => { r0?.call(q); if (!this.k27) { this.k27 = 1; this.ser20('s8k'); } }; }
    set('s8s', { t: '마을까지 가는 동안 적이 보지 못하게 가립니다.' }); set('s9', { h: '알파 진입', t: '연막이 남아 있는 동안 알파를 마을로 보내십시오. 다음에는 브라보가 엄호합니다.' });
    // 엄호: 알파가 걸어가는 동안 브라보에게 맡긴다
    set('s8c', { h: '브라보 엄호', t: '브라보가 알파를 노리는 적을 쏩니다. 지킬 부대를 말하십시오.', keep27: 1, w: null, wt: null, skip: () => [s.byId.p2.step, ...s.byId.p2.steps].some(k => k && (k.act === 'cover' || k.act === 'follow')), in: () => { const a = s.mid(s.byId.p1), b = s.mid(s.byId.p2); G.look27([[b.x, b.z], [a.x, a.z]]); } });
    { const r0 = cap.run, i0 = cap.in; cap.in = () => { i0?.(); this.c27 = s.t; }; cap.run = () => { r0?.call(cap); if (s.t - this.c27 > 5 && !this.talk()) this.ask27(); }; }
  }
  // 할 일이 더 남았을 때: 카드를 펴서 지금 결과와 다시 할 말을 크게 보인다
  more27(h, t) { const T = $('tut'), e = T.querySelector('h3'), x = T.querySelector('.tx'); if (!e || e.textContent === h) return; this.h27 = [this.on, e.textContent, this.u.last()]; e.textContent = h; if (x) x.innerHTML = t; this.fold(false, 1); }
  // 다시 명령할 때까지는 접지 않고, 접을 때는 짧은 제목으로 되돌린다
  fold(v, auto) { const m = this.h27; if (m && m[0] === this.on && v) { if (auto && this.u.last() === m[2]) return; const e = $('tut').querySelector('h3'); if (e) e.textContent = m[1]; this.h27 = null; } super.fold(v, auto); }
  // 네 가지 조작을 모두 했는가. 한 것은 초록으로 바뀐다
  view27() {
    const R = this.u.rig, d = this.d4; if (!R.go) { const g = this.b4 ||= { x: R.tx, z: R.tz, lo: R.td, hi: R.td }; if (this.kd27 === undefined) { this.kd27 = 1; this.y4 = R.yaw; } g.lo = Math.min(g.lo, R.td); g.hi = Math.max(g.hi, R.td); if (['W', 'A', 'S', 'D'].some(k => this.kp.has(k)) || hyp(R.tx - g.x, R.tz - g.z) > 6) d[0] = 1; if (R.td < g.hi * .85) d[1] = 1; if (R.td > g.lo * 1.18) d[2] = 1; if (this.kp.has('Q') || this.kp.has('E') || Math.abs(wrap(R.yaw - this.y4)) > .3) d[3] = 1; }
    const O = [0, 3, 1, 2], n = O.find(i => !d[i]); document.querySelectorAll('#tut .km27>div').forEach(e => { const i = +e.dataset.d; e.classList.toggle('ok', !!d[i]); e.classList.toggle('go', i === n); }); return d.every(Boolean);
  }
  key9(k, on) { super.key9(k, on); if (/^[A-Z]$/.test(k)) document.querySelector(`#tut .km27 [data-k="${k}"]`)?.classList.toggle('hit', !!on); }
  // 분대를 한 자리에 세운다. 훈련을 시작할 때와, 단계를 골라 건너뛸 때 화면을 가린 동안에만 쓴다
  seat27(id, x, z) { const s = this.u.sim, q = s.byId[id]; q.steps = []; q.step = q.path = q.supp = null; s.ok(q).forEach((m, i) => { const w = M.nearWalk(x + (i % 4) * 2.4 - 3.6, z + (i / 4 | 0) * 2.6); m.x = w[0]; m.z = w[1]; m.goal = m.path = m.task = null; }); const c = s.mid(q); q.ax = c.x; q.az = c.z; }
  gun27() { const s = this.u.sim, O = s.T.objective, q = s.byId.mt; if (!s.ok(q).length || !s.gun) return; const [x, z] = M.nearWalk(...G.TR13.gun2); q.step = q.path = null; q.steps = []; q.mq = []; Object.assign(s.gun, { x, z, dir: Math.atan2(O.x - x, O.y - z), st: 'set' }); q.men.forEach((m, i) => { if (m.state !== 'ok') return; [m.x, m.z] = s.crew(i); m.dir = s.gun.dir; m.goal = m.path = m.task = null; }); const c = s.mid(q); q.ax = c.x; q.az = c.z; }
  jump(k) { const e = document.createElement('div'); e.id = 'cut27'; document.body.append(e); e.style.transition = 'none'; e.classList.add('on'); for (const [id, x, z] of SEAT[k] || (k > 3 ? SEAT[5] : SEAT[0])) this.seat27(id, x, z); super.jump(k); requestAnimationFrame(() => requestAnimationFrame(() => { e.style.transition = ''; e.classList.remove('on'); setTimeout(() => e.remove(), 400); })); }
  // 고칠 말은 한 줄로만 알린다
  card12(k, text) { super.card12(k, text); $('fix12')?.querySelector('s')?.remove(); }
  next(now) { $('tut').classList.remove('w27'); super.next(now); }
};
// 단계마다 부대가 서 있을 자리: 0 처음, 4 집결 앞, 5 참호
const SEAT = G.SEAT27 = { 0: [['p1', 92, 92], ['p2', 142, 118], ['p3', 115, 86]], 3: [['p1', 78, 112], ['p2', 142, 128], ['p3', 115, 92]], 4: [['p1', 158, 128], ['p2', 150, 146], ['p3', 168, 112]], 5: [['p1', 184, 126], ['p2', 194, 126], ['p3', 204, 126]] };
})(window);
