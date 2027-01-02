// 새 부대와 상황의 값과, 전장마다 무엇이 언제 어디서 나오는지 정하는 곳. 숫자는 모두 여기서만 고친다.
// company.js보다 먼저 불러온다
(function (G) {
const SP = G.Spec = {};
// 해금: 몇 단계를 이기면 열리는가(훈련이 0단계). 그 단계의 전장이 아직 없으면 준비 화면에 아예 나오지 않는다
SP.unlock = { sf: 'dike', kt: 'mine', dg: 'pass' }; // 작전 이름. 작전을 끼워 넣어도 밀리지 않는다
SP.cost = { sf: 200, kt: 230, dg: 90 }; // 전공
// 무전 이름과 갈래 이름. kn은 명령을 읽을 때 글 속에서 쓰는 이름이다
SP.UN = { sf: { name: '줄루', kn: '특전조', col: '#5b6b3a', nm: '줄' }, kt: { name: '오스카', kn: '전차조', col: '#8a6f3c', nm: '오' } };
// ---------- 부대와 장비의 값 ----------
SP.V = {
  // 특전사: 여섯 명. hurt: 총알에 맞아도 버티는 정도(낮을수록 단단하다), quiet: 적이 알아채는 정도(보통 병사 1)
  sf: { n: 6, aim: .93, nerve: .96, eye: .95, fit: .97, rank: 5, hurt: .6, quiet: .5, flash: 2, smoke: 2, c4: 6, /* 섬광탄과 연막탄은 한 사람 값, C4는 분대 합계(한 사람에 하나) */ ac: 1.25, sup: .75,
    roles: ['팀장', '부팀장', '저격 담당관', '폭파 담당관', '의무 담당관', '통신 담당관'] },
  flash: { r: 7.5, sec: 6, fuse: 1.1 }, // 섬광탄: 반경, 앞을 못 보는 시간
  smoke: { r: 7, sec: 40 },
  // 헬기: 속도(m/s), 비행 높이, 강하 높이, 한 명씩 내리는 간격, 적 화기별 초당 피해와 닿는 거리
  heli: { v: 27, alt: 44, hov: 13, rope: 1.15, slide: 2.3, mg: [85, .04], rifle: [60, .005], rpg: [85, .22], aa: [230, .55], ar: [90, .05], cap: .035, turn: .5, warn: 62, scout: [100, 85], keep: 100 },
  // K2 전차: hp 1을 다 잃으면 부서진다. rpg/atgm은 맞은 쪽(앞, 옆, 뒤, 위)별 피해
  kt: { n: 2, v: 8.5, esc: 2.6, foe: { rg: 190, aim: 3.5, cd: [11, 17], hit: .6 }, gun: 7.5, rg: 230, he: [7.5, 1.6], shells: 24, mg: 1, see: 175, hid: 38, rpg: { front: .12, side: .36, rear: .6, top: .5 }, atgm: { front: .45, side: .85, rear: 1, top: .75 }, aps: .3, near: 28, gun120: 1 },
  dg: { rg: 130, aim: 1.6, p: .95, cd: 3 } // 드론 방어총: 거리, 겨누는 시간, 격추 확률, 다음 드론까지
};
SP.F = {
  raid: { n: [4, 5, 6], sk: .72, quiet: .4, see: 26, hint: 22 },
  snipe: { n: 2, sk: .86, rg: 230, gap: [10, 17], p: [.42, .55, .66], move: 3, quiet: .1 },
  jam: { n: [3, 4, 4], sk: .6, r: [62, 78, 92], p: .55, wait: [5, 8], shrink: .78, gr: 72, min: 20 },
  swarm: { n: 4, sk: .55, ops: 2, count: [3, 5, 7], gap: [6, 10], rest: [45, 65] },
  elite: { n: [5, 6, 7], sk: .9, aim: .84, vest: .45, quiet: .7, near: 95 }
};
SP.E = {
  tunnel: { wave: 4, n: [3, 4, 5], gap: [42, 60], see: 15, gr: 46, seal: 6.5, hold: 3 },
  fake: { n: [3, 4, 5], sk: .74, real: .3, see: 105, hit: 13, chk: 4 },
  liar: { n: [1, 2], first: [130, 200], gap: [150, 210], own: 24, amb: 4 }
};
// ---------- 전장별 설정 ----------
// k: 무엇이, t: 언제(초, 두 수 사이에서 정해진다), at: 어디(['x','z'] 좌표, 없으면 지형을 보고 스스로 고른다), p: 나올 확률, min: 0 쉬움부터 1 보통부터 2 어려움에서만
// on: false로 두면 끈다. 작전 id를 열쇠로 쓴다
SP.map = {
  valley: [{ k: 'raid', t: [110, 170] }],
  pass: [{ k: 'snipe', t: [0, 0] }, { k: 'raid', t: [200, 280], p: .5, min: 1 }],
  mine: [{ k: 'jam', t: [0, 0] }, { k: 'tunnel', t: [90, 140] }],
  port: [{ k: 'raid', t: [250, 330], p: .4, min: 1 }],
  city: [{ k: 'elite', t: [0, 0] }, { k: 'swarm', t: [420, 520], min: 1 }, { k: 'liar', t: [0, 0] }, { k: 'snipe', t: [0, 0], min: 1 }, { k: 'fake', t: [260, 340], p: .6 }, { k: 'tunnel', t: [220, 300], p: .5, min: 1 }]
};
// 전장 크기. 새 전장은 크기가 다를 수 있다
Object.defineProperties(SP, { MW: { get: () => G.M?.MW || 400 }, MD: { get: () => G.M?.MD || 300 } });
// 전장 자료(maps/*.js)의 SP에 적힌 자리를 쓴다. 없으면 null이고, 그때는 지형을 보고 스스로 고른다
SP.map9 = () => G.M?.N9?.SP || null;
SP.SEAT = { raid: 'detour', snipe: 'sniper', jam: 'jam', swarm: 'drone', elite: 'sof', tunnel: 'hole', fake: 'guise' };
SP.seat = (S, k) => { const L = SP.map9()?.[SP.SEAT[k]]; if (!L?.length) return null; const M = G.M, H = M.OP.hq, O = S.T.objective, F = S.men.filter(m => !m.side && m.state === 'ok'), P = (k === 'fake' ? L.map(l => l[0]) : L).map(q => { if (Array.isArray(q)) return q; const b = q.b && M.buildings?.find(b => b.nm === q.b); return b ? [b.x, b.z] : q.x === undefined ? null : [q.x, q.z]; }).filter(Boolean), D = q => Math.min(999, ...F.map(m => Math.hypot(m.x - q[0], m.z - q[1])));
  const far = { raid: 70, fake: 60, snipe: 60, jam: 40, swarm: 50, elite: 40, tunnel: 18 }[k]; let A = P.filter(q => D(q) > far); if (k === 'snipe' && S.t < 60) { /* 11.30: 시작 자리가 보이는 곳에는 두지 않는다 */ const B = A.filter(q => !S.men.some(m => { if (m.side || m.state !== 'ok') return false; const l = M.los(q[0], M.h(q[0], q[1]) + 1.2, q[1], m.x, M.h(m.x, m.z) + 1.5, m.z); return l >= 0 && l < 1.6; })); if (B.length) A = B; } if (k === 'raid') { A = A.sort((a, b) => D(a) - D(b)).slice(0, 2); } if (k === 'tunnel') A = A.filter(q => { const d = Math.hypot(q[0] - O.x, q[1] - O.y) - 12; return F.filter(m => m.s.id !== 'mt' && Math.hypot(m.x - O.x, m.z - O.y) < d).length > 2; }); return A.length ? A[Math.random() * A.length | 0] : null; };
SP.opAt = n => typeof n === 'string' ? n : G.Co?.OPS?.[n]?.id || null;
SP.stage = op => G.Co?.OPS?.findIndex(o => o.id === op) ?? -1;
SP.list = op => (SP.map[op] || SP.map[SP.stage(op)] || []).filter(q => q.on !== false);
// ---------- 하나씩 불러 보기 ----------
// 주소 끝에 ?try=jam 또는 ?try=sf,kt,dg,raid 처럼 적으면 기존 전장에서도 나온다. 새 부대는 고른 것으로 치고, 상황은 곧바로 시작한다
SP.KEYS = ['sf', 'kt', 'dg', 'raid', 'snipe', 'jam', 'swarm', 'elite', 'tunnel', 'fake', 'liar'];
SP.tryL = (() => { try { const v = new URLSearchParams(G.location?.search || '').get('try'); return v ? v.split(',').filter(k => SP.KEYS.includes(k)) : []; } catch { return []; } })();
SP.tried = k => SP.tryL.includes(k);
// ---------- 중대 관리와 잇는 부분 ----------
SP.own = k => !!G.Co?.S?.xs?.includes(k); // 창설한 새 지원부대는 저장의 xs에 적힌다
SP.open = k => { const id = SP.opAt(SP.unlock[k]); return !!id && !!G.Co?.S?.won.includes(id); };
SP.shown = k => !!SP.opAt(SP.unlock[k]);
SP.supL = pick => (pick ? ['sf'] : ['sf', 'kt']).filter(SP.shown); /* pick: 지원부대 두 자리에 들어가는 부대만. K2는 자리를 쓰지 않고 K9 대신 고른다 */
SP.picked = () => ['sf', 'kt'].filter(k => SP.tried(k) || SP.own(k) && (k === 'kt' ? G.Co.S.fs === 'kt' : G.Co.S.sup.includes(k)));
// 드론 방어총은 다른 특수장비와 같은 표에 넣는다. 전장이 있을 때만 들어간다
SP.gear = OPS => { const id = SP.opAt(SP.unlock.dg); return id ? { dg: ['dgun', id, SP.cost.dg] } : {}; };
// 화면에서 숨길 병사: 아직 오지 않은 특전사와 전차 승무원, 후송 중인 부상자
SP.hide = m => m.state === 'off' || m.state === 'evac';
// 도중에 나타나는 병사의 모델 자리. 새 상황이 없는 작전에서는 그대로 둔다
SP.roomN = (kit, isR) => (kit ? isR ? 100 : 26 : 0) + (SP.tryL.length || SP.list(G.M?.op).length ? kit ? 34 : 6 : 0);
})(window);