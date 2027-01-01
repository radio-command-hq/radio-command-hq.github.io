// 11.29 중대 관리 단추의 표시: 채울 자리와 특기를 고를 병사의 수. 시작 화면과 전투 결과가 함께 쓴다 (unlock28.js 뒤)
(function (G) {
const Co = G.Co, TX = G.TX; if (!Co) return;
// 중대 관리 안의 병사 탭이 세는 것과 같다. 실제로 채우거나 고르면 줄고, 없으면 나오지 않는다
Co.todo29d = () => { if (!Co.S?.given) return { gap: 0, pick: 0 }; return { gap: Co.gaps(), pick: Co.units().flatMap(u => Co.S.men[u] || []).filter(m => m && Co.pk(m)).length }; };
Co.mark29d = () => { const q = Co.todo29d(); return `${q.gap ? `<i>${TX.co.vac} ${q.gap}</i>` : ''}${q.pick ? `<i class="pk29">${TX.co.pick29} ${q.pick}</i>` : ''}`; };
TX.co.pick29 = '특기 선택';
})(window);
