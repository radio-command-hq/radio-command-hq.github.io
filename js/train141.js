// 11.14.1 훈련 안내판: 펼치면 할 일, 말할 명령, 진행만 작게 보이고, 접힌 줄의 글은 잘리지 않으며, 때맞춰 저절로 펴지고 접힌다. train14.js 뒤에 덧붙는다
(function (G) {
const M = G.M, $ = i => document.getElementById(i), T0 = G.Tutor, K = k => `<kbd>${k}</kbd>`, B = k => `<mark>${k}</mark>`, IDLE = 15000;
// 접힌 줄에 쓰는 짧은 글. 말할 명령이 있는 단계는 그 명령을 쓴다
const SHORT = { s2w: 'WASD 이동, 휠 확대, Q와 E 회전', s2p: '스페이스바를 눌러 시간을 흐르게 하십시오.', s2b: '추천 명령 하나를 누르십시오.', s2d: '2배를 누르십시오.', s2c: '1배를 누르십시오.', s3: 'M 키로 지도를 여십시오.', s3d: '휠을 굴려 지도를 확대하십시오.', s3b: '지도 설정에서 저격총 200m를 켜십시오.', s3e: 'M 키로 지도를 닫으십시오.', s5c: '맨눈 2명, 열상 6명' };
// 펼친 안내판에 쓰는 글. 길던 것만 줄였다
const TEXT = {
  s2w: `${K('W')}${K('A')}${K('S')}${K('D')}로 움직이고, 마우스 ${B('휠')}로 확대하고 축소하십시오. ${K('Q')}${K('E')}로는 돌립니다.<span class="ks wk">${[...'QWEASD'].map(k => `<i data-k="${k}">${k}</i>`).join('')}</span><span class="ks kw"><i>이동</i><i>확대</i><i>축소</i></span>`,
  s2v: `${K('V')}를 누른 채 아래 문장을 말하고 손을 떼십시오.`, s2: `${K('Enter')}를 누르고 아래 문장을 입력한 뒤, 다시 ${K('Enter')}로 송신하십시오.`, s2p: `${K('Space')}를 누르면 시간이 흐르고, 다시 누르면 멈춥니다.`,
  s4w: `한 명이 다리를 크게 베였습니다. ${B('부상자 치료')}를 명령하십시오.`, s8: '한 번뿐인 포격입니다. 부르면 마을에 떨어집니다.', s8s: '공격하기 전에 연막으로 적의 눈을 가립니다.', s8c: '브라보가 알파를 노리는 적을 쏩니다. 지킬 부대를 말하십시오.', s6: `모두 안전한 ${B('아군 참호')}로 옮기십시오.`, s7: '총알과 특수 장비를 채웁니다. 받는 동안은 쏠 수 없습니다.',
};
{ const e = document.createElement('style'); e.textContent = `
body.tm14 #tut{height:auto;min-height:calc(38px*var(--fs));padding-top:4px;padding-bottom:4px;overflow:visible}
body.tm14 #tut #tst,body.tm14 #tut #tst.go,body.tm14 #tut #tst.no{white-space:normal;overflow:visible;text-overflow:clip;line-height:1.35;word-break:keep-all}
#tm15s{display:none}
body.tm15 #tut{width:calc(372px*var(--fs));display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:0 6px;align-items:center;padding:6px 10px 8px 12px;border-top-width:2px;box-shadow:0 4px 16px rgba(0,0,0,.45);max-height:calc(60*var(--vh))}
body.tm15 #tut.hide{display:none}
body.tm15 #tut>*{grid-column:1/-1}
body.tm15 #tut h3{grid-row:1;grid-column:1;margin:0;font-size:calc(16px*var(--fs));line-height:1.3}
body.tm15 #tut>:is(#tm15s,#tm14b){display:block;float:none;margin:0;grid-row:1;padding:2px 9px;font-size:calc(12.5px*var(--fs))}
body.tm15 #tut>#tm15s{grid-column:2;background:none;border:1px solid var(--ln);color:#d8d0ba}
body.tm15 #tut>#tm14b{grid-column:3}
body.tm15 #tut:not(.all15) :is(nav,.tal){display:none}
body.tm15 #tut nav{grid-row:2;margin:6px 0 0}
body.tm15 #tut :is(.hdl,blockquote){display:none}
body.tm15 #tut .tx{margin-top:4px;font-size:calc(14.5px*var(--fs));line-height:1.45}
body.tm15 #tut code{margin:6px 0 0;padding:5px 10px;font-size:calc(17px*var(--fs))}
body.tm15 #tut footer{margin-top:5px;min-height:0;gap:8px}
body.tm15 #tut #tst{padding:0}body.tm15 #tut #tst.go{font-size:calc(15.5px*var(--fs))}
body.tm15 #tut #tskip{padding:0;font-size:calc(12.5px*var(--fs));white-space:nowrap}
body.tm15 #tut :is(#tcut,#tnext){padding:3px 10px;font-size:calc(13px*var(--fs));white-space:nowrap}
body.tm15 #tut .ks{margin-top:6px;gap:4px}body.tm15 #tut .ks.wk{display:inline-flex;margin-right:12px}body.tm15 #tut .ks.kw{display:inline-flex}
body.tm15 #tut .ks i{width:24px;height:24px;font-size:13px}body.tm15 #tut .ks.kw i{width:auto;padding:0 9px}
body.tm15 #tut .vs{font-size:18px}`; document.head.append(e); }
G.Tutor = class extends T0 {
  constructor(u) {
    super(u); for (const q of this.L) if (q.say && TEXT[q.say] && !q.t15) { q.t15 = 1; q.t = TEXT[q.say]; } this.min = false; this.i15 = 0; $('tut').addEventListener('click', this.sx = e => { if (e.target.id !== 'tm15s') return; const on = $('tut').classList.toggle('all15'); e.target.setAttribute('aria-expanded', on); this.xy = null; this.place(true); });
  }
  // 손으로 접으면 이 단계에서는 시간이 지났다고 다시 펴지 않는다
  fold(v, auto) { if (!auto) this.hand = v; super.fold(v); document.body.classList.toggle('tm15', !v && !this.end); this.i15 = performance.now(); this.xy = null; this.place(true); }
  auto15() {
    const q = this.on, now = performance.now(), T = $('tut'), e = $('tst'), s = this.u.sim, mb = $('micx')?.classList.contains('bad') || false, no = e?.classList.contains('no') ? e.textContent : '', o = this.u.last(), n = s.hist.length;
    // 새 단계를 설명할 때 편다
    if (q !== this.q15) { this.q15 = q; this.hand = undefined; this.no15 = no; this.mb15 = mb; this.o15 = o; this.i15 = now; if (this.min) this.fold(false, 1); return; }
    // 말을 못 알아들었거나 명령이 잘못됐을 때 편다
    const bad = mb && !this.mb15 || no && no !== this.no15; this.mb15 = mb; this.no15 = no; if (bad) { this.i15 = now; if (this.min) this.fold(false, 1); return; }
    const go = T.classList.contains('busy') || e?.classList.contains('go'); if (this.done || go || G.mic?.busy || n !== this.n15) this.i15 = now; this.n15 = n; if (this.done) return;
    // 명령이 제대로 들어가 부대가 움직이면 접는다
    const ok = o && o !== this.o0 && o.kind !== 'ans' && o.g?.some(g => g.ids?.length && !g.need && !g.why) && !no; if (!this.min && this.hand !== false && (go && ok || ok && o !== this.o15)) { this.o15 = o; this.fold(true, 1); return; }
    // 15초 동안 아무 명령이 없으면 다시 편다
    if (this.min && this.hand !== true && now - this.i15 > IDLE) this.fold(false, 1);
  }
  tick(now) {
    super.tick(now); if (this.end) { document.body.classList.remove('tm15'); return; } const q = this.on, T = $('tut'), h = T.querySelector('h3'), e = $('tst'); if (!q || !h) return; this.auto15(); document.body.classList.toggle('tm15', !this.min);
    if (!$('tm15s')) { const b = document.createElement('button'); b.id = 'tm15s'; b.type = 'button'; b.textContent = '단계'; b.setAttribute('aria-expanded', 'false'); T.append(b); this.place(true); }
    if (e && !q.cmd && SHORT[q.say] && q.k !== 'units' && e.dataset.h !== SHORT[q.say]) e.dataset.h = SHORT[q.say];
  }
  // 펼친 안내판: 송신 칸 오른쪽 아래가 제자리다. 가리키는 표적이나 부대를 가리면 덜 가리는 자리로 비킨다
  place(first) {
    const T = $('tut'), r = $('radio')?.getBoundingClientRect(); if (this.min || this.pos || !r?.width) return super.place(first); if (T.style.width) T.style.width = '';
    const Z = G.UZ || 1, W = T.offsetWidth * Z, H = T.offsetHeight * Z, IW = innerWidth, IH = innerHeight, t = performance.now(), box = i => { const b = $(i)?.getBoundingClientRect(); return b && b.width && b.height ? b : null; }, hit = (x, y, b, g = 6) => b && x < b.right + g && x + W > b.left - g && y < b.bottom + g && y + H > b.top - g;
    const x0 = Math.min(r.right + 10, IW - W - 12), y0 = IH - H - 12, sq = box('squads'), top = (box('top')?.bottom || 48) + 10, mr = Math.min(...['mapw', 'logw'].map(i => box(i)?.left || IW)) - W - 12, big = this.on?.map && this.u.big(), S = big ? [[x0, y0]] : [[x0, y0], [mr, y0], [(sq?.right || 0) + 14, y0], [mr, top], [(sq?.right || 0) + 14, top]];
    if (!first && this.xy && t - (this.p15 || 0) < 1500) { if (this.h15 === H) return; } this.p15 = t; this.h15 = H;
    const UI = ['squads', 'mapw', 'logw', 'chips', 'talkb', 'micb', 'micx', 'radio', 'cap', 'top', 'sup', 'supg'].map(box), at = big ? null : this.on?.at?.(), P = big ? [] : this.u.sim.men.filter(m => m.state !== 'off' && (!m.side || m.seen)).map(m => this.u.proj(m.x, M.h(m.x, m.z) + (m.up || 0) + 1, m.z)).filter(Boolean);
    const t27 = !big && this.on?.tg27, TG = t27 && this.u.proj(t27.x, M.h(t27.x, t27.y) + 1, t27.y); // 11.27: 지금 표적은 가리지 않는다
    const cost = ([x, y]) => { let c = 0; for (const b of UI) if (hit(x, y, b, 2)) c += 200; if (at && hit(x, y, { left: at.left, right: at.left + at.width, top: at.top, bottom: at.top + at.height }, 14)) c += 100; for (const p of P) if (p[0] > x - 12 && p[0] < x + W + 12 && p[1] > y - 8 && p[1] < y + H + 26) c += 4; if (TG && TG[0] > x - 60 && TG[0] < x + W + 60 && TG[1] > y - 40 && TG[1] < y + H + 50) c += 90; return c; };
    let b = S[0], bc = 1e9; S.forEach((p, i) => { const c = cost(p) + i * 3; if (c < bc) { bc = c; b = p; } }); const L = this.l15, k = L !== undefined && S[L] ? cost(S[L]) + L * 3 : 1e9; if (k < bc + 9) b = S[L]; else this.l15 = S.indexOf(b); if (!first && this.xy && Math.abs(this.xy[0] - b[0]) + Math.abs(this.xy[1] - b[1]) < 2) return; this.put(b);
  }
  finish() { if (this.end) return; super.finish(); document.body.classList.remove('tm15'); $('tut').removeEventListener('click', this.sx); }
};
})(window);
