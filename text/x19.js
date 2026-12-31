// 11.19 새 대사. 화면 글과 녹음이 같은 문장을 쓴다 (text/x18.js 다음에 불러온다). 문장은 사용자가 확인한 뒤 녹음한다
(function (G) {
const F = {
  bk19re: '벙커가 아직 쏘고 있습니다. 다시 치겠습니다.', bk19no: '벙커를 부술 장비가 없습니다. 지원 부탁드립니다.',
  sn19mv: '여기서는 표적이 안 보입니다. 자리 옮겨서 쏘겠습니다.', sn19no: '쏠 자리가 안 나옵니다. 보이면 바로 쏘겠습니다.', sn19wt: '아직 보이는 적이 없습니다. 보이면 바로 쏘겠습니다.'
};
G.TX.x19 = { F };
const l0 = G.line, h0 = G.hasLine; G.hasLine = k => !!F[k] || h0(k); G.line = (key, k, a) => F[key] || l0(key, k, a);
G.lines1119 = () => ({ sq: Object.values(F), hq: G.TX.so?.hq19?.() || [] }); // 녹음할 문장
})(window);
