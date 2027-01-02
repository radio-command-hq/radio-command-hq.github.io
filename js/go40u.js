// 12.1 화면이 넘어갈 때 시작 화면이 비치지 않게 한다. index.html의 머리에서 가장 먼저 읽는다
// html.go40u가 붙어 있는 동안 시작 화면은 보이지 않고 어두운 바탕만 남는다. 시작 화면으로 나온 때(go40u(0))에만 지운다
(function (G) {
const D = document, R = D.documentElement, MK = ['nx40u', 'prep15', 'go25', 'go19', 'fix16', 'openCo', 'openSo'];
let w = 0; const watch = () => { clearInterval(w); let n = 0; w = setInterval(() => { // 어느 창도 뜨지 않은 채 남으면 시작 화면을 돌려준다
  if (!R.classList.contains('go40u') || !D.getElementById('menu')) return clearInterval(w); const e = D.elementFromPoint(innerWidth / 2, innerHeight / 2); n = D.readyState === 'loading' || R.classList.contains('veil25') || e && e !== R && e !== D.body ? 0 : n + 1; if (n > 5) G.go40u(0); }, 300); };
G.go40u = on => { R.classList.toggle('go40u', !!on); if (on) watch(); };
try { if (MK.some(k => sessionStorage.getItem(k))) G.go40u(1); } catch { }
const s = D.createElement('style'); s.textContent = 'html.go40u{background:#0f100c}html.go40u body{background:#0f100c!important}html.go40u #menu{visibility:hidden!important}html.veil25::after{color:transparent;animation:vt40u .3s .5s forwards}@keyframes vt40u{to{color:#c9b27a}}'; D.head.append(s);
})(window);
