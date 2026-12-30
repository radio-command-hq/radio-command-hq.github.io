// 11.17 후퇴하는 적: 무리마다 "후퇴 중" 표시 하나, 시작할 때 말풍선 한 번(음성 없음), 화살표와 외곽선은 흐리게, 전술지도에도 표시
// 전투 규칙은 건드리지 않는다. 아군에게 보이는 적만 다룬다 (hud.js 다음, main.js보다 먼저)
(function (G) {
const hyp = Math.hypot, SAY = ['도망치라우!', '날래 빠지라우!', '뒤로 물러나라우!', '여기 있다간 다 죽갔어!'];
const R = G.Ret = {
  SAY, L: new Set(), T0: new Map(), at: -9, n: Math.random() * 4 | 0,
  // 후퇴 중인가: 승리한 뒤 물러나는 적, 다리에서 물러나는 분대, 달아나는 지휘관 일행
  is: m => !!m.side && m.state === 'ok' && !!(m.off9 || m.s?.flee || m.s?.step?.act === 'retreat' || m.goal && m.why === '이탈'),
  // 0.4초마다 보이는 적을 무리로 묶어 맨 앞 한 명을 정한다
  tick(sim, vis) {
    const t = sim.t; if (t - R.at < .4 && t >= R.at) return; if (t < R.at) R.T0.clear(); R.at = t; const A = sim.men.filter(m => R.is(m) && vis(m)), old = R.L; R.L = new Set();
    for (const m of A.sort((a, b) => old.has(b) - old.has(a) || a.i - b.i)) { let near = false; for (const o of R.L) if (hyp(o.x - m.x, o.z - m.z) < 18) { near = true; break; } if (near) continue; R.L.add(m); }
    // 무리에서 한 명이라도 말했으면 다시 말하지 않는다
    for (const m of R.L) if (!R.T0.has(m)) { const g = A.filter(o => hyp(o.x - m.x, o.z - m.z) < 18); if (!g.some(o => R.T0.has(o)) && !(m.say && t - m.sayT < 2.2)) { m.say = SAY[R.n++ % SAY.length]; m.sayT = t + .5; } for (const o of g) R.T0.set(o, t); }
  },
  // 전술지도의 적 묶음이 후퇴 중인가
  map: (sim, q) => q.E.some(e => { const L = sim.men.filter(m => m.side && m.state === 'ok' && m.seen && hyp(m.x - e.x, m.z - e.y) < 16); return L.length > 0 && L.filter(R.is).length * 2 >= L.length; })
};
})(window);
