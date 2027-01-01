// 11.29 중대 관리 안내의 빠진 더빙. 결과 화면에서 바로 넘어오면 소리 장치가 준비되기 전에 첫 안내가 떠서 말이 나오지 않았고, 통솔 안내(sqTut)에는 말을 거는 코드가 없었다
(function (G) {
const Co = G.Co; if (!Co?.view) return; let said = '', n = 0;
const vo = () => G.snd?.vo, show = el => el.isConnected && !el.closest('.hide') && el.querySelector('.ctu p')?.textContent || '';
const R0 = G.Voice.prototype.radio; G.Voice.prototype.radio = function (p, m, ...a) { if (m?.vo === 'ser' && p?.[0]) said = p[0]; return R0.call(this, p, m, ...a); };
const v0 = Co.view; Co.view = (el, st) => {
  const r = v0(el, st), t = show(el), id = ++n; if (!t) { said = ''; return r; } if (t === said) return r;
  const go = k => { if (id !== n || show(el) !== t || t === said) return; if (!vo()) { if (k < 100) setTimeout(go, 100, k + 1); return; } vo().cut(); vo().radio([t], { vo: 'ser' }); }; setTimeout(go, 60, 0); return r;
};
})(window);
