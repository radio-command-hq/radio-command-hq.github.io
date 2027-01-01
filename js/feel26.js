// 11.26 누르는 소리: 실제 스위치 녹음(sfx/clk4, clk5, CC0)에 짧은 무전 잡음과 낮은 울림을 겹친다. sound.js 다음에 불러온다
(function (G) {
const P = G.Sound.prototype, D = document, rnd = (a, b) => a + Math.random() * (b - a), ui0 = P.ui;
const on = s => s.c && s.c.state === 'running' && s.b;
// 같은 소리가 되풀이되어도 똑같이 들리지 않게 빠르기를 4%쯤 바꾼다. v 크기, r 빠르기, lo 낮은 울림, sq 무전 잡음 길이
// 모든 소리는 끝이 저절로 잦아들고, 짧은 실내 울림(bus26)이 뒤를 잇는다. 누를 때마다 새로 만들어 앞 소리를 끊지 않는다
const bus26 = s => { const c = s.c; if (s.bs26?.context === c) return s.bs26; const g = s.bs26 = c.createGain(), v = c.createConvolver(), w = c.createGain(), f = c.createBiquadFilter(), n = c.sampleRate * .42 | 0, ir = c.createBuffer(2, n, c.sampleRate); for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let a = 0; for (let i = 0; i < n; i++) { a += (Math.random() * 2 - 1 - a) * .42; d[i] = a * Math.exp(-i / c.sampleRate / .075) * Math.min(1, i / 90) * (1 - i / n); } } v.buffer = ir; w.gain.value = .5; f.type = 'lowpass'; f.frequency.value = 3200; g.connect(s.out); g.connect(v); v.connect(f); f.connect(w); w.connect(s.out); return g; };
// 녹음 한 번: 뒷부분을 천천히 줄여 0에서 끝낸다
const hit26 = (s, i, at, r, v) => { const b = s.K9?.[i]; if (!b) return; const c = s.c, t = c.currentTime + at, L = b.duration / r, n = c.createBufferSource(), g = c.createGain(); n.buffer = b; n.playbackRate.value = r; g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + L * .3); g.gain.linearRampToValueAtTime(0, t + L * .98); n.connect(g); g.connect(bus26(s)); n.start(t); };
// 낮은 울림: tau초마다 3분의 1로 줄어든다
const low26 = (s, at, f, v, tau) => { const c = s.c, t = c.currentTime + at, o = c.createOscillator(), g = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * .62, t + tau * 3); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .004); g.gain.setTargetAtTime(0, t + .008, tau); o.connect(g); g.connect(bus26(s)); o.start(t); o.stop(t + tau * 9); };
// 무전 잡음: 부드럽게 열리고 서서히 닫힌다
const air26 = (s, at, f0, f1, d, v) => { const c = s.c, t = c.currentTime + at, n = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); n.buffer = s.b; f.type = 'bandpass'; f.Q.value = .8; f.frequency.setValueAtTime(f0, t); f.frequency.linearRampToValueAtTime(f1, t + d + .12); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .012); g.gain.setTargetAtTime(0, t + d * .6, .035); n.connect(f); f.connect(g); g.connect(bus26(s)); n.start(t, Math.random() * 1.2, d + .4); };
P.key26 = function (v = 1, r = 1, lo = 120, sq = 0) {
  if (!on(this)) return; v *= .55; const q = r * rnd(.96, 1.04); hit26(this, 4, 0, q, .9 * v); hit26(this, 5, .004, q * 1.2, .4 * v); low26(this, 0, lo * q, .34 * v, .038 + .012 * v);
  if (sq) air26(this, .03, 1900 * q, 1350, sq, .15 * v);
};
const go26 = s => s.key26(1.1, .82, 92, .11), back26 = s => s.key26(.85, .86, 105), pick26 = s => s.key26(.7, 1.16, 150), push26 = s => s.key26(1, 1, 120, .03);
// 송신: 단추를 떼면 잡음이 짧게 끊긴다
P.send26 = function () { this.key26(.8, .95, 115, .075); };
// 전공 집계: 오르는 동안 짧게 세고, 멎을 때 한 번 찍는다
P.count26 = function (k) { if (!on(this)) return; const t = this.c.currentTime; if (t - (this.ct26 || 0) < .062) return; this.ct26 = t; hit26(this, 4, 0, 1.25 + k * .3, .26); };
P.stamp26 = function () { if (!on(this)) return; const t = this.c.currentTime; if (t - (this.st26 || 0) < .15) return; this.st26 = t; hit26(this, 3, 0, .9, .6); low26(this, 0, 104, .34, .06); };
const GO = '#go,#startb,#rdy,#goon,#again,.go,.pri,[data-go2]', BACK = '#mbk,#bx,#back,#byex,#mex,#quit,#gpux,[data-x],[data-bk],[data-ax],[data-cg=""]', PICK = 'nav button,#ops button,#dif button,.sps button,.hqs button,.slv button,[data-h],#squads button,#bside button,.mr button,#rgp button', OWN = 'w,up,gup,amb,found,fill,k,gain'.split(',');
P.ui = function (b) {
  if (!on(this)) return; const d = b.dataset; if (b.disabled || OWN.some(k => d[k] !== undefined)) return ui0.call(this, b); // 못 누르는 것과 장비 소리는 그대로 둔다
  if (b.matches(BACK)) back26(this); else if (b.matches(GO)) go26(this); else if (b.matches(PICK)) pick26(this); else push26(this);
};
// ---------- 누른 모양: 아주 짧게 눌러도 보이게 한다 ----------
const press = (b, ms = 90) => { if (!b || b.disabled) return; b.classList.add('pr26'); setTimeout(() => b.classList.remove('pr26'), ms); }, $ = i => D.getElementById(i), ui = b => b && G.snd?.ui(b);
addEventListener('pointerdown', e => { if (!e.button) press(e.target.closest?.('button')); }, true);
// ---------- 소리가 없던 행동: 글쇠로 누른 단추, 멈춤, 지도, 글 송신, 막대와 고르기 ----------
addEventListener('click', e => { const b = e.target.closest?.('button'); if (b && e.isTrusted && !e.detail && !e.pointerType && !b.form) { press(b, 110); ui(b); } }, true);
addEventListener('submit', e => { if (e.target.id === 'radio' && $('cmd')?.value.trim()) G.snd?.send26(); }, true);
const st = () => [D.body.classList.contains('paused'), D.body.classList.contains('map')];
addEventListener('keydown', e => { if (e.repeat || e.code !== 'Space' && e.code !== 'KeyM' || !$('hud') || /INPUT|TEXTAREA|BUTTON/.test(D.activeElement?.tagName)) return; const a = st(); setTimeout(() => { const z = st(); if (e.code === 'Space' && a[0] !== z[0]) { press($('pause'), 110); push26(G.snd); } else if (e.code === 'KeyM' && a[1] !== z[1]) { z[1] ? push26(G.snd) : back26(G.snd); } }, 40); }, true);
const wn = () => ['esc', 'comp', 'bigm', 'ctx'].map(i => +!!$(i) && !$(i).classList.contains('hide')).join() + D.querySelectorAll('.hqg:not(.off),.cask,.hqo').length;
addEventListener('keydown', e => { if (e.key !== 'Escape' || e.repeat) return; const a = wn(); setTimeout(() => { if (wn() !== a) back26(G.snd); }, 60); }, true);
let ti = 0; addEventListener('input', e => { if (e.target.type !== 'range') return; const t = performance.now(); if (t - ti < 70) return; ti = t; G.snd?.key26(.38, 1.3, 170); }, true);
addEventListener('change', e => { if (e.target.tagName === 'SELECT') pick26(G.snd); }, true);
addEventListener('click', e => { if (e.target.closest?.('summary')) pick26(G.snd); }, true);
})(window);
