// 메뉴 움직임: 작전 결과의 전공 집계, 구매 때 줄어드는 보유 전공, 무기고 화면 전환. 화면만 다루고 저장값은 건드리지 않는다. shop19.js 다음에 불러온다
(function (G) {
const Co = G.Co, D = document, HAVE = G.TX.co.pt, CALM = matchMedia('(prefers-reduced-motion:reduce)');
const UP = 1000, DOWN = 650, SWAP = 190; // 집계, 차감, 화면 전환에 걸리는 시간(ms)
const EZ = 'cubic-bezier(.16,.84,.3,1)', BOX = { kit: '.pp>:is(.shop19,.hqr)', up: '.pp>.hqr', sup: '.pp>.hqr' }; // 전환할 칸. 적지 않은 탭은 본문 전체가 움직인다
D.head.insertAdjacentHTML('beforeend', `<style>
.mv21{font-variant-numeric:tabular-nums}.mer .add21{display:inline-block;margin-left:10px;font-size:17px;font-weight:700;color:var(--gold)}.add21 small{margin-left:8px;font-size:14px;font-weight:500;color:#cfc7b0}
#cobox header .pt{position:relative}.cut21{position:absolute;right:0;bottom:100%;font-size:18px;line-height:1.2;font-weight:700;color:#ff7a62;white-space:nowrap;pointer-events:none}
.hqg .pay21{position:absolute;z-index:2;left:auto;bottom:auto;right:max(40px,calc(4*var(--vw)));top:calc(5*var(--vh));max-width:none;min-width:150px;box-sizing:border-box;padding:12px 24px 14px;background:rgba(12,13,9,.86);border-left:4px solid var(--gold);font-size:15px;color:#cfc7b0;animation:none}
.pay21>b{display:block;font-size:34px;line-height:1.15;color:var(--gold);font-variant-numeric:tabular-nums}.pay21 .cut21{right:24px;bottom:auto;top:11px;font-size:19px}
</style>`);
// 숫자를 a에서 b로 옮긴다. 끝에서 천천히 멎고, 화면에서 사라지면 그만둔다
const run = (e, a, b, ms, done) => { let t0 = 0; const f = t => { if (!e.isConnected) return; t0 ||= t; const k = Math.min(1, (t - t0) / ms), v = k < 1 ? Math.round(a + (b - a) * (1 - (1 - k) ** 3)) : b; e.textContent = v; if (ms === UP && k < 1) G.snd?.count26?.(k); k < 1 ? requestAnimationFrame(f) : done?.(); }; e.textContent = a; requestAnimationFrame(f); };
// 멎는 순간 한 번 눌러 찍는다
const stamp = e => { G.snd?.stamp26?.(); e.animate([{ transform: 'scale(1.16)', filter: 'brightness(1.5)' }, { transform: 'none', filter: 'none' }], { duration: 200, easing: 'cubic-bezier(.2,.8,.2,1)' }); };
// ---------- 작전 결과: 받은 전공은 0부터, 보유 전공은 작전 전의 값부터 올라간다 ----------
let was = null; const s0 = Co.settle; Co.settle = (sim, ...a) => { if (!sim.co9) was = Co.S.pt; return s0(sim, ...a); };
const tally = () => {
  const B = D.querySelectorAll('#endk .mer>span>b'), E = D.getElementById('end'), fin = D.getElementById('fin'); if (B.length < 2 || was === null || CALM.matches) return;
  const [g, h] = B, got = +g.textContent, now = +h.textContent, a = was; was = null; if (!(got > 0) || !(now > a)) return;
  const go = () => { for (const e of B) { e.classList.add('mv21'); e.style.transformOrigin = '0 60%'; } run(g, 0, got, UP, () => stamp(g)); run(h, a, now, UP, () => { stamp(h); h.insertAdjacentHTML('beforeend', `<i class="add21" style="font-style:normal">+${now - a}${now - a > got && window.sim?.co9?.mr?.length ? `<small>공적 ${now - a - got} 포함</small>` : ''}</i>`); }); };
  // 자릿수가 늘어도 옆 칸이 밀리지 않게 너비를 먼저 잡는다
  g.textContent = 0; h.textContent = a; h.parentNode.style.minWidth = '130px'; g.parentNode.style.minWidth = '70px';
  // 집계 화면이 걷히고 전공 칸이 눈에 들어온 때에 시작한다
  const io = new IntersectionObserver(L => { if (!L.some(q => q.isIntersecting)) return; io.disconnect(); const w = () => { if (!g.isConnected) return; if (fin && fin.className !== 'hide') return setTimeout(w, 60); setTimeout(go, 250); }; w(); }, { root: E, threshold: .9, rootMargin: '0px 0px -70px 0px' }); io.observe(g.closest('.mer'));
};
const t0 = Co.tips; Co.tips = el => { t0(el); if (el?.id === 'end') tally(); };
// 누른 자리를 기억해 다시 그린 뒤 같은 자리를 움직인다
let tap = null; D.addEventListener('click', e => { tap = null; const b = e.target.closest?.('#cobox .sar,#cobox [data-sup]'); if (!b || b.disabled) return; if (b.dataset.sup) { tap = { c: b.dataset.sup }; return; } const x = b.closest('.hqx'); if (x) tap = { i: [...D.querySelectorAll('#cobox .hqx')].indexOf(x), w: b === x.querySelector('.sar') ? -1 : 1 }; }, true);
// ---------- 구매: 보유 전공이 산 값만큼 줄어든다 ----------
const v0 = Co.view; Co.view = (el, st) => {
  const from = st.pt21, k0 = st.key21; v0(el, st);
  const pt = Co.S.pt, b = el.querySelector('header .pt b'), k1 = [st.tab, st.tab === 'kit' ? st.kg || 0 : st.tab === 'up' ? st.hg || 0 : 0].join(); st.key21 = k1; st.pt21 = pt;
  if (CALM.matches) return;
  if (b && from > pt) {
    const pop = el.querySelector('.hqg'), cut = `<i class="cut21" style="font-style:normal">−${from - pt}</i>`, fade = p => p.querySelector('.cut21')?.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none', offset: .12 }, { opacity: 1, offset: .75 }, { opacity: 0 }], { duration: 1700, fill: 'forwards' });
    let e = b, host = b.parentNode; if (pop) { pop.insertAdjacentHTML('beforeend', `<div class="pay21">${HAVE}<b>${from}</b></div>`); host = pop.lastChild; e = host.querySelector('b'); }
    host.insertAdjacentHTML('beforeend', cut); fade(host); e.style.transformOrigin = '0 60%'; e.textContent = from;
    setTimeout(() => run(e, from, pt, DOWN, () => stamp(e)), pop ? 350 : 60);
  }
  // ---------- 화면 전환: 아래에서 짧게 올라와 멎는다. 처음 안내 중에는 움직이지 않는다 ----------
  const hit = tap; tap = null; const m0 = st.sel21; st.sel21 = st.sel; if (k0 === undefined || el.classList.contains('tu')) return;
  if (k0 !== k1) return void el.querySelector(BOX[st.tab] || '.pp')?.animate([{ opacity: 0, transform: 'translateY(22px)' }, { opacity: 1, transform: 'none' }], { duration: SWAP, easing: EZ });
  // 병사를 고르면 오른쪽 정보만 바뀐다
  if (st.tab === 'men' && m0 !== st.sel) return void el.querySelector('.mm>aside')?.animate([{ opacity: 0, transform: 'translateX(18px)' }, { opacity: 1, transform: 'none' }], { duration: SWAP, easing: EZ });
  if (!hit) return;
  // 화살표로 장비를 넘기면 넘긴 쪽에서 들어온다. 부대를 고르면 그 카드가 한 번 눌린다
  if (hit.w) el.querySelectorAll('.hqx')[hit.i]?.querySelector('.sli')?.animate([{ opacity: 0, transform: `translateX(${hit.w * 26}px)` }, { opacity: 1, transform: 'none' }], { duration: SWAP, easing: EZ });
  else el.querySelector(`.hqc[data-c="${hit.c}"]`)?.animate([{ transform: 'scale(.97)', filter: 'brightness(1.3)' }, { transform: 'none', filter: 'none' }], { duration: SWAP, easing: EZ });
};
})(window);
