// 11.14 훈련: 대원 얼굴이 보이게, 시킨 말은 되묻지 않게, 엄호와 진입은 건의하고 승인받게, 훈련 창은 아래 한 줄로. train13.js 뒤에 덧붙는다
(function (G) {
const M = G.M, $ = i => document.getElementById(i), T0 = G.Tutor, hyp = Math.hypot, REP = /(?:한\s*(?:번|대|발)\s*더|다시|또)(?:\s|$|[.!])/, SUP = /(?:포격|포병|화력)\s*지원/, ANS = /^\s*(?:모두\s*)?(?:승인|대기|발사|취소|보류|진행|맞다|예|네|그래)/;
const INT = '알파가 마을을 확보했습니다. 저희도 진입하겠습니다. 승인 바랍니다.', STG = ['점검', '이동', '지도', '사격', '정찰', '집결', '보급', '포격', '점령'];
// 훈련이 알려 준 짧은 말은 부대 이름이 없어도 된다
{ const l0 = G.lint12; G.lint12 = (t, raw) => { const k = l0(t, raw), x = String(t || '') + ' ' + String(raw || ''); return k === 'who' && (REP.test(x) || SUP.test(x) || ANS.test(x)) ? '' : k; }; }
// 새 대사: voice/index14.json과 voice/n14.webm. 없으면 원래 소리로, 그것도 없으면 글만 나온다
{ const h0 = G.hasLine, l0 = G.line; G.hasLine = k => k === 'in14' || h0(k); G.line = (k, s, a) => k === 'in14' ? INT : l0(k, s, a); }
if (G.Voice) { const c0 = G.Voice.prototype.clip; let X, B; G.Voice.prototype.clip = async function (k, t) {
  X ??= fetch('voice/index14.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const q = (await X)[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '~' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await (B ??= fetch('voice/n14.webm').then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t, k.length > 2); this.B.set(id, a); return a;
}; }
{ const e = document.createElement('style'); e.textContent = `
body.tm14 #tut{width:auto;min-width:0;max-width:none;display:flex;align-items:center;gap:calc(10px*var(--fs));padding:0 6px 0 12px;height:calc(38px*var(--fs));box-sizing:border-box;overflow:hidden;white-space:nowrap;border-top-width:2px;box-shadow:none;cursor:default;transition:none}
body.tm14 #tut.hide{display:none}
body.tm14 #tut>:not(h3,footer,#tm14b){display:none!important}
body.tm14 #tut h3{margin:0;flex:none;font-size:calc(15px*var(--fs))}
body.tm14 #tut footer{margin:0;min-height:0;flex:1;min-width:0;gap:8px}
body.tm14 #tut footer #tskip{display:none}
body.tm14 #tut #tst,body.tm14 #tut #tst.go,body.tm14 #tut #tst.no{font-size:calc(14px*var(--fs));padding:0;overflow:hidden;text-overflow:ellipsis;flex:1;min-width:0}
body.tm14 #tut #tst:empty::before{content:attr(data-h);color:#ded8c6;font-weight:500}
body.tm14 #tut #tcut,body.tm14 #tut #tnext{padding:3px 10px;font-size:calc(13px*var(--fs))}
#tut h3::before{content:attr(data-n);margin-right:8px;color:var(--gold);font-size:.85em}
#tm14b{flex:none;padding:3px 10px;font-size:calc(13px*var(--fs));background:rgba(230,185,76,.18);border:1px solid rgba(230,185,76,.5);color:#ffe3a0}
body:not(.tm14) #tm14b{float:right;margin:0 0 6px 10px}`; document.head.append(e); }
G.Tutor = class extends T0 {
  constructor(u) {
    super(u); const s = u.sim, L = this.L, O = s.T.objective, F = k => L.find(q => q.say === k), R = u.rig, tu = this, LN = M.lane;
    this.min = true; document.body.classList.add('tm14'); $('tut').addEventListener('click', this.mx = e => { if (e.target.id === 'tm14b') this.fold(!this.min); });
    u.cmap.pad = () => 0;
    // "포격 지원" 한마디면 마을에 떨어진다. 훈련이 시킨 포격은 다시 묻지 않는다
    const k8 = F('s8'); if (k8) k8.go14 = 1; const ar0 = s.arty; s.arty = function (g) { if (!tu.end && tu.on?.go14 && g.steps[0]) { const q = g.steps[0]; q.place ||= { x: O.x, y: O.y, r: O.r, name: O.name }; if (!this.inDanger(q.place.x, q.place.y, 50).length) g.ok1 = 1; } return ar0.call(this, g); };
    // 훈련이 시킨 대로 쏜 것에는 아군 머리 위라는 꾸중이 나오지 않는다
    const se0 = s.ser; s.ser = function (k, ...a) { if (k === 'tsafe' && !tu.end && tu.told14()) return; return se0.call(this, k, ...a); };
    // 마을 점령 때는 정해진 건의만 나온다. 찰리가 우회하겠다며 먼저 들어가지 않는다
    const of0 = s.offer; s.offer = function (...a) { if (!tu.end && tu.g13) return; return of0.apply(this, a); };

  }
  told14() { const s = this.u.sim, q = this.on, o = this.u.last(); if (!o || !q) return false; const P = q.cmd && s.read9(q.cmd)?.[0]?.steps?.[0]?.place, S = (o.g || []).flatMap(g => g.steps || []).filter(k => /^(?:dstrike|c4|pzf|fire|arty|smoke)$/.test(k.act)); return S.length > 0 && S.every(k => !k.place || !P || hyp(k.place.x - P.x, k.place.y - P.y) < 25); }
  // 알파가 출발하면 연막이 걷히지 않게 하고, 적은 알파가 다가갈 때 나타난다. 엄호는 중대장이 브라보에게 맡긴다
  start() { const s = this.u.sim; if (!this.g13) { this.g13 = { t: s.t }; this.cv = s.t; } return this.g13; }
  // 브라보가 엄호를 맡은 뒤, 할 일이 없는 찰리가 엄호를 건의한다
  ask27() {
    const s = this.u.sim, a = s.byId.p1, q = s.byId.p3, O = s.T.objective, g = this.start(); if (g.as || s.sup9) return; g.as = 1; s.learn = false; if (s.ok(q).length < 3 || [q.step, ...q.steps].some(k => k && ['cover', 'follow', 'attack'].includes(k.act))) return;
    const o = { s: q, k: 'co', text: G.TX.sup.co(a.name), st: [{ act: 'cover', unit: 'p1', sup: 1, place: null }], v: [['pcov', a.name]], n9: q.sqN || 0 }; s.sup9 = { a, T: { x: O.x, z: O.y }, L: [o], left: 10, max: 10, t: s.t, keep: 1, n: (s.supN = (s.supN || 0) + 1) }; s.rec(q, '건의', o.text); s.say(q, o.v, 2);
  }
  war13() {
    const g = this.g13, s = this.u.sim; if (!g || s.over) return; const c = g.c; g.c = g.c || 1; super.war13(); g.c = c; if (s.sup9 || this.g8) this.z14 = s.t;
    // 알파가 마을을 확보하면 밖에 남은 브라보와 찰리가 진입을 건의하고, 승인해야만 들어간다. 답이 없으면 자리를 지키다 다시 묻는다
    const O = s.T.objective, W = ['p2', 'p3'].map(i => s.byId[i]).filter(q => { const c = s.mid(q); return s.ok(q).length && hyp(c.x - O.x, c.z - O.y) > 30 && ![q.step, ...q.steps].some(k => k && k.x !== undefined && ['move', 'attack', 'clear', 'defend'].includes(k.act) && hyp(k.x - O.x, k.z - O.y) < 30); });
    if (!g.up || !W.length || s.holdT <= 2.5 || s.sup9 || this.g8 || s.t - (g.a14 ?? -99) < 25) return; g.a14 = s.t;
    s.sup9 = { a: s.byId.p1, T: { x: O.x, z: O.y }, L: W.map((q, i) => ({ s: q, k: 'in', text: INT, st: [{ act: 'move', place: { x: O.x - 6 + i * 12, y: O.y - 4, name: O.name } }, { act: 'defend', place: { x: O.x, y: O.y, r: 14, name: O.name } }], v: ['in14'], n9: q.sqN || 0 })), left: 20, max: 20, t: s.t, keep: 1, n: (s.supN = (s.supN || 0) + 1) }; W.forEach((q, i) => { s.rec(q, '건의', INT); if (i) s.log(q.id, q.name, INT); else s.say(q, ['in14'], 2); });
  }
  // 첫 건의: 멈추고 뜻을 알려 준 뒤, 설명이 끝나면 다시 시간이 흐르며 막대가 줄어든다
  sup8() {
    const s = this.u.sim, Z = s.sup9, B = document.body, q = this.g8, ask = k => s.hq(G.SER[k], { name: '행정보급관', vo: 'ser' }), run = () => { if (this.u.paused()) $('pause').click(); };
    if (!q) { if (!Z || this.g8d || !this.g13) return; this.g8 = { n: Z.n, h: s.hist.length, r: performance.now() }; if (!this.u.paused()) $('pause').click(); B.classList.add('sup8'); const e = document.createElement('div'); e.id = 'supg'; e.setAttribute('role', 'status'); e.innerHTML = '<h3>지원 건의</h3><p><b>승인</b> 건의한 부대가 바로 움직입니다.</p><p><b>대기</b> 건의한 부대가 지금 자리에 남습니다.</p><p><b>막대</b> 10초 동안 답이 없으면 스스로 엄호합니다.</p><p>버튼을 누르거나 “승인”이라고 말하십시오.</p>'; $('sup').after(e); this.at8(); ask('s9s'); ask('s9t'); return; }
    if (Z && Z.n === q.n && s.hist.length === q.h) { this.at8(); const w = performance.now() - q.r; if (!q.go && w > 3000 && (!this.talk() || w > 30000)) { q.go = 1; B.classList.remove('sup8'); run(); } return; }
    const o = s.hist.slice(q.h).filter(h => h.kind === 'ans').pop(), y = !!o && !/대기|취소|안|보류/.test(o.text); if (!q.go) this.hush(); this.g8 = null; this.g8d = 1; B.classList.remove('sup8'); $('supg')?.remove(); if (!q.go) run(); if (o) ask(y ? 's9y' : 's9n'); this.r8 = [s.t + 7, !o ? '답이 없어 찰리가 스스로 엄호합니다.' : y ? '승인했습니다. 찰리가 알파를 엄호합니다.' : '대기시켰습니다. 건의한 부대는 지금 자리를 지킵니다.'];
  }
  fold(v) { this.min = v; document.body.classList.toggle('tm14', v && !this.end); const b = $('tm14b'); if (b) b.textContent = v ? '펼치기' : '접기'; this.xy = null; this.place(true); }
  tick(now) {
    super.tick(now); if (this.end) { document.body.classList.remove('tm14'); return; } document.body.classList.toggle('tm14', this.min); if (this.g13) this.sup8(); const q = this.on, T = $('tut'), h = T.querySelector('h3'), e = $('tst'); if (!q || !h) return;
    if (!$('tm14b')) { const b = document.createElement('button'); b.id = 'tm14b'; b.type = 'button'; b.textContent = this.min ? '펼치기' : '접기'; T.append(b); if (!this.min) h.before(b); this.place(true); } const n = `${q.S + 1}/9 ${STG[q.S]}`; if (h.dataset.n !== n) h.dataset.n = n;
    if (e) { const x = q.k === 'units' ? `왼쪽 분대를 하나씩 누르십시오. ${this.seen.size}/5` : q.cmd ? `“${q.cmd}”` : String(typeof q.t === 'function' ? q.t() : q.t || '').split('<span class="ks')[0].replace(/<[^>]+>/g, ''); if (e.dataset.h !== x) e.dataset.h = x; }
  }
  // 접은 창은 추천 명령과 송신 칸의 오른쪽 빈자리에 한 줄로 둔다. 펼치면 그 자리에서 위로 열린다
  place(first) {
    const T = $('tut'), Z = G.UZ || 1, r = $('radio')?.getBoundingClientRect(); if (!r?.width || this.pos && !this.min) return super.place(first); let x = r.right + 10, w = innerWidth - 12 - x; const H0 = T.offsetHeight * Z; let y = r.bottom - H0;
    if (w < 300) { x = r.left; w = r.width; y = r.top - H0 - 8; const s = $('sup')?.getBoundingClientRect(); if (s?.height && this.min) y = Math.min(y, s.top - H0 - 8); }
    if (this.min) { const v = Math.min(620, w) / Z + 'px'; if (T.style.width !== v) T.style.width = v; } else { if (T.style.width) T.style.width = ''; x = Math.min(x, innerWidth - T.offsetWidth * Z - 12); y = innerHeight - T.offsetHeight * Z - 12; }
    if (!first && this.xy && Math.abs(this.xy[0] - x) + Math.abs(this.xy[1] - y) < 2) return; this.put([x, y]);
  }
  off() { super.off(); }
  finish() { if (this.end) return; super.finish(); document.body.classList.remove('tm14'); $('tut').removeEventListener('click', this.mx); $('tut').style.width = ''; }
};
})(window);
