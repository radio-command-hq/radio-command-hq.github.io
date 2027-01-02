// 11.30 마이크: "포용"은 포격, "뮤직"은 묘지, 잘린 "고지 점"과 "바이도"는 묻지 않고 바로 (gun30e.js 다음에 불러온다)
(function (G) {
const M = G.M, w0 = G.words; if (!w0) return;
const U = '알파|브라보|찰리|델타|시에라|빅터|마이크|골프|로미오', nm = t => String(t || '').replace(/\s/g, ''), has = (W, re) => (W?.T?.places || []).some(p => re.test(nm(p.name)));
const fix = G.ear30e = (t, W) => {
  t = String(t).replace(/[.,!?…·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim();
  // 포격: 실제로 들린 말은 "포용"(2027-01-01 사용자 확인)
  t = t.replace(/(^|[\s가-힣\d])포\s*(?:용|욕|영|옹|융)(?=\s*(?:해|하라|해라|해줘|하고|개시|요|$))/g, (_, a) => (a && a !== ' ' ? a + ' ' : a) + '포격');
  // 적 박격포 진지
  if (has(W, /박격포진지/)) t = t.replace(/(?:적|저)\s*(?:박|밖|벽|밥)\s*(?:격|겹|껴|역)?\s*(?:포|퍼|어|없)\s*(?:진|는)\s*(?:지|인지)(?=\s|$|를|에|로|까지)/g, '적 박격포 진지');
  // 산막, 공격 드론 자유 사용
  if (has(W, /산막/)) t = t.replace(/\s*(?:3|삼)\s*막(?=\s|$|까지|으로|로|에)/g, ' 산막');
  t = t.replace(/공격\s*(?:드론|들은론|들은\s*론|드런)\s*(?:을|를)?\s*(?=자유)/g, '드론 ');
  // 묘지
  if (has(W, /묘지/)) t = t.replace(/(^|\s)(?:뮤직|묘직|무직|묘즉|뮤지)(?=\s|$|까지|으로|로|에)/g, '$1묘지').replace(/묘지으로/g, '묘지로');
  // 바위로: "장군 바이도"
  t = t.replace(/(\S)\s*바\s*(?:이|위)\s*(?:도|두|더|노)$/, '$1바위로 이동');
  // 잘린 점령: 고지와 이번 작전 목표는 하나뿐이라 바로 한다. 다른 곳은 전과 같이 묻는다
  const m = /^(.*\S)\s*점(?:요|용|녕)?$/.exec(t); if (m && W?.T?.objective) { const p = nm(m[1]), O = nm(W.T.objective.name); if (new RegExp(`^(?:(?:${U}|전부대|모두)(?:와|과|하고|랑)?)+(?:\\d+고지|고지${O ? '|' + O.replace(/[^가-힣\w]/g, '.') : ''})$`).test(p)) t = m[1] + ' 점령'; }
  return t;
};
G.words = (r, sim) => { if (!r?.free || M.isC || sim?.learn) return w0(r, sim); const f = fix(r.free, sim); return w0(f === String(r.free).trim() ? r : { ...r, free: f }, sim); };
})(window);
