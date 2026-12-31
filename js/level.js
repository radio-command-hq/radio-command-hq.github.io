// 난이도 노멀과 하드. 전투 값은 예전의 보통과 어려움을 그대로 쓴다. 하드는 그 작전을 이긴 뒤에 열린다 (company.js 다음에 불러온다)
(function (G) {
const Co = G.Co, K = ['normal', 'hard'], LK = '<svg class="lk" viewBox="0 0 16 16" aria-hidden="true"><path d="M5 7V5a3 3 0 0 1 6 0v2h1v7H4V7zm1.5 0h3V5a1.5 1.5 0 0 0-3 0z"/></svg>';
// 예전 저장의 다섯 단계는 가까운 쪽으로 옮긴다. at은 side.js의 다섯 칸 표에서 읽을 자리다
const L = G.LV9 = { K, cur: 'normal', ok: d => /hard$/.test(d || '') ? 'hard' : 'normal', base: d => L.ok(d), name: d => Co.DN[d || L.cur] || '', at: () => L.cur === 'hard' ? 3 : 2, arm: () => { },
  // 이 작전의 하드가 열렸는가. 지원 작전은 임무 종류마다 따로 본다
  open: op => { const S = Co.S; return !!S && (/^so_/.test(op) ? !!S.so?.by?.[op.slice(3)] || !!S.so?.hw?.[op.slice(3)] : S.won.includes(op)); },
  fit: (op, d) => L.ok(d) === 'hard' && L.open(op) ? 'hard' : 'normal',
  row: (d, open, why) => K.map(k => { const no = k === 'hard' && !open; return `<button data-d="${k}" class="${k === d ? 'on' : ''}" aria-pressed="${k === d}" ${no ? 'disabled' : ''}>${no ? LK : ''}${Co.DN[k]}<small>${no ? why || G.TX.hard22 : `전공 ×${Co.MUL[k]}`}</small></button>`; }).join('') };
})(window);
