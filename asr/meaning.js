// 알아들은 낱말들을 명령 하나로 묶는다. 두 번 말한 것은 강조로 보고 한 번으로 합친다
import { UNITS, ACTS } from './lexicon.js';
const SURE = -1.1; // 낱말의 평균 확신이 이보다 낮으면 자신 없는 낱말
export function meaning(r) {
  const L = r.words.filter(w => w.cls && w.cls !== 'J' && !w.suf), of = (...c) => L.filter(w => c.includes(w.cls));
  // 자유롭게 들은 것과 게임 낱말로 들은 것의 차이. 크면 게임에 없는 말이다
  const gap = r.freeLp - r.lp, len = Math.max(3, r.words.reduce((a, w) => a + w.txt.length, 0)), off = gap / len;
  // 같은 것은 하나로. 바로 이어서 비슷하지만 다르게 들렸으면 더 또렷한 쪽
  const uniq = A => { const o = []; for (const w of A) { const s = o.find(x => x.cls === w.cls && x.id === w.id); if (s) { s.p = Math.max(s.p, w.p); s.n++; } else o.push({ ...w, n: 1 }); } return o; };
  let U = uniq(of('U')), P = uniq(of('P', 'T', 'C')), A = uniq(of('A')); const S = of('S').pop(), rep = [...U, ...P, ...A].some(w => w.n > 1);
  const pick = X => X.length > 1 ? [X.slice().sort((a, b) => b.n - a.n || b.p - a.p)[0]] : X;
  let obj = null; const cov = A.some(a => a.id === 'cover'); if (cov && U.length === 2 && U[0].fr < U[1].fr) { obj = U[1]; U = [U[0]]; }
  // 두 번씩 말했는데 서로 다르게 들렸다: 두 번 다 들린 쪽, 아니면 또렷한 쪽
  if (rep && U.length > 1 && U.some(u => u.p < SURE)) U = pick(U); if (rep || P.length > 1) P = pick(P); if (A.length > 1) { const w = A.find(a => ['he', 'smoke', 'drone', 'pzf', 'c4', 'thermal', 'ceasefire'].includes(a.id)); A = w ? [w] : rep ? pick(A) : [A[0]]; }
  const place = P[0] ? (P[0].cls === 'T' ? '표적 ' + P[0].id : P[0].id) + (S && P[0].cls === 'C' ? '-' + S.id : '') : obj ? UNITS[obj.id][0] : '';
  // 임무를 못 들었으면 짐작하지 않는다. "감나무집으로"처럼 방향이 분명할 때만 이동으로 본다
  const to = r.words.some((w, i) => w.suf && /^(으로|로|까지|쪽으로|방향으로)$/.test(w.txt) && ['P', 'C', 'S', 'T'].includes(r.words[i - 1]?.cls)), act = A[0]?.id || (to && !['mt', 'k9'].includes(U[0]?.id) ? 'move' : ''), low = [...U, ...P, ...A].filter(w => w.p < SURE);
  const none = !U.length && !P.length && !A.length || off > OFF;
  const ask = none ? '다시 말씀해 주십시오' : !U.length ? '어느 부대입니까?' : P[0]?.cls === 'C' && P[0].p < -.45 ? P[0].id + '이 맞습니까?' : !act ? '임무를 말씀해 주십시오' : '';
  return { units: U.map(u => u.id), place, act, off, low: low.map(w => w.txt), rep, none, ask, ok: !none && !ask, text: none ? '' : [U.map(u => UNITS[u.id][0]).join(', ') || '(부대 모름)', place, act ? ACTS[act] : '(임무 모름)'].filter(Boolean).join(' · ') };
}
export const OFF = 2;
