// 부대 마크: 소총 분대는 부대 이름의 첫 글자, 지원부대는 맡은 장비로 구별한다. 이름표, 지도, 중대 관리, 결과 화면이 모두 이 그림을 쓴다
(function (G) {
const P = (d, f, x = '') => `<path d="${d}" fill="${f}" ${x}/>`, C = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`, E = (x, y, a, b, f) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`, two = s => s + `<g transform="matrix(-1 0 0 1 48 0)">${s}</g>`;
const HEX = 'M24 1.500 44.500 12v24L24 46.500 3.500 36V12z', PEN = 'M5 5h38v23c0 9-9 14.500-19 18.500C14 42.500 5 37 5 28z', DIA = 'M24 1 47 24 24 47 1 24z', OCT = 'M15 2h18l13 13v18L33 46H15L2 33V15z', BOX = 'M7 6h34q5 0 5 5v26q0 5-5 5H7q-5 0-5-5V11q0-5 5-5z', RND = 'M24 1.500a22.500 22.500 0 1 0 .01 0z';
// [바탕 모양, 바탕색, 그림]
const D = {
  // 시에라: 조준경
  rc: [RND, '#20262b', C(24, 24, 15.500, '#2f5a4c', 'stroke="#eef2e6" stroke-width="2.600"') + P('M10.500 29.500 17 22l4 4 5.500-8 11 11.500a15 15 0 0 1-27 0z', '#1c3a31') + P('M23.200 6.500h1.600v13h-1.600zM23.200 28.500h1.600v13h-1.600zM6.500 23.200h13v1.600h-13zM28.500 23.200h13v1.600h-13z', '#eef2e6') + C(24, 24, 2.400, '#ff4a36')],
  // 빅터: 박격포와 포탄의 길
  mt: [DIA, '#6e4524', P('M20 33 27.500 17.500 32 19.700 24.500 35.200z', '#f3e4c6') + P('M29 23.500 36 35M27.500 27 30 35.500', 'none', 'stroke="#f3e4c6" stroke-width="2.200" stroke-linecap="round"') + P('M13 34.500h15l2 3.300H14z', '#cfa873') + P('M26 13C22 8 15 11 12.500 20', 'none', 'stroke="#ffcf5a" stroke-width="1.800" stroke-dasharray="2.600 2.200"') + P('M9.800 21.500c0-2.300 1.300-3.500 2.700-3.500s2.700 1.200 2.700 3.500c0 2-1 3.400-1.700 4.300l1.300 2.700h-4.600l1.300-2.700c-.7-.9-1.700-2.300-1.700-4.300z', '#ffcf5a')],
  // 마이크: 긴 총열과 탄띠
  k6: [HEX, '#8d2a24', P('M5.500 17.800h20v3.400h-20zM5 16.500h4.500v6H5z', '#f7e7d2') + P('M24 15h13.500v9H24z', '#f7e7d2') + P('M37.500 17h3.500v1.800h-3.500zM37.500 21h3.500v1.800h-3.500zM41 15.500h1.800v8.500H41z', '#f7e7d2') + P('M29.500 24 21 37M31 24v12.500M32.500 24 40 34.500', 'none', 'stroke="#e2c3a6" stroke-width="2.300" stroke-linecap="round"') + [0, 1, 2, 3, 4].map(i => `<g transform="translate(${24.500 - i * 3.300} ${25 + i * i * .55}) rotate(${8 + i * 7})">${P('M-1.100 0h2.200v6.500h-2.200zM-1.100 0 0-3.200 1.100 0z', '#ffc93f')}</g>`).join('')],
  // 골프: 굵은 40mm 유탄과 폭발
  k4: [OCT, '#13605f', P('M24 4.500 27.500 13 35 7.500 34.500 16.500 43.500 16 37.500 22.500 44.500 28 35.500 29 37 38 24 34 11 38 12.500 29 3.500 28 10.500 22.500 4.500 16 13.500 16.500 13 7.500 20.500 13z', '#f08a2c') + P('M17 26h14v14.500H17z', '#e9d08a') + P('M17 26c0-9 3.500-13.500 7-13.500S31 17 31 26z', '#fff4d6') + P('M16 24.800h16v2.600H16zM16 38.500h16v3H16z', '#8f6a2a') + P('M19.300 29h2v8h-2z', '#fff', 'opacity=".55"')],
  // 로미오: 여덟 바퀴 장갑차
  ap: [BOX, '#4b551c', P('M3.500 25 10.500 17h28l5 4.500V29H6z', '#e8e6c4') + P('M10.500 17 7.500 20.500h7l1.500-3.500z', '#8d9356') + P('M20 12h10l2 5H18z', '#e8e6c4') + P('M6 13h14.500v2H6z', '#e8e6c4') + P('M23 9h3v3h-3z', '#e8e6c4') + [11, 19.300, 28.700, 37].map(x => C(x, 31, 4.700, '#1d210c', 'stroke="#e8e6c4" stroke-width="1.500"') + C(x, 31, 1.500, '#e8e6c4')).join('')],
};
// 소총 분대: 같은 방패 틀과 엇갈린 소총에, 분대마다 색과 글자, 줄 수가 다르다. 분대가 늘면 여기에 한 줄만 더한다
const RF = 'M23-6.500h2v7h1.600v14h1v16l2 3v16h-6.600V36l-2-3V14.500l.6-1V.5H23z', LT = {
  A: 'M16.500 31.500 21.300 12.500h5.400l4.800 19h-4.300l-.8-3.700h-4.800l-.8 3.700zM24 17l-1.600 7.300h3.200z', B: 'M17.500 12.500h8q5.300 0 5.300 5 0 3-2.300 4.200 3 1.100 3 4.700 0 5.100-5.600 5.100h-8.400zM21.600 15.900v4.300h3.200q1.900 0 1.900-2.200t-1.900-2.100zM21.600 23.400v4.700h3.600q2.100 0 2.100-2.400t-2.100-2.300z',
  C: 'M31 19q-.5-6.900-6.800-6.900-7.300 0-7.300 9.900t7.300 9.900q6.300 0 6.800-6.900h-4.200q-.3 3.300-2.500 3.300-3 0-3-6.300t3-6.300q2.200 0 2.500 3.300z', D: 'M17.300 12.500h6.200q7.500 0 7.500 9.500t-7.500 9.500h-6.200zM21.500 16.100v11.800h1.800q3.300 0 3.300-5.900t-3.300-5.900z',
  E: 'M18 12.500h12.500v3.800h-8.300v3.800h7.300v3.700h-7.300v3.900h8.300v3.800H18z', F: 'M18 12.500h12.500v3.800h-8.300v4h7.300V24h-7.300v7.500H18z' };
[['p1', 'A', '#2563ad'], ['p2', 'B', '#23834f'], ['p3', 'C', '#7446bd'], ['p4', 'D', '#b5641a'], ['p5', 'E', '#a3932a'], ['p6', 'F', '#9c2f50']].forEach(([u, l, c], i) => D[u] = [PEN, '#454b2b', `<path d="M9 9h30v19c0 6.800-7 10.800-15 14C16 38.800 9 34.800 9 28z" fill="${c}" stroke="#1b1e10" stroke-width="1"/>` + `<path d="${LT[l]}" fill="#f6f0dc" fill-rule="evenodd"/>` + P('M23.500 11h1v22h-1z', c) + Array.from({ length: i + 1 }, (_, k) => P(`M${(24 - (i * 3 + 1.8) / 2 + k * 3).toFixed(2)} 34h1.800v3.800h-1.800z`, '#f6f0dc')).join(''), 1]);
// 숙련도 장식: 신병은 방패만, 보통은 은색 테두리와 리본, 숙련은 은색 월계수, 정예는 금색 월계수와 별과 날개
const LEAF = (n, f, k, r = 22) => two(Array.from({ length: n }, (_, i) => { const a = (14 + i * 20) * Math.PI / 180, x = 24 - Math.sin(a) * r, y = 24 + Math.cos(a) * r; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${Math.round(14 + i * 20 - 22)})"><ellipse rx="4.300" ry="2" fill="${f}" stroke="${k}" stroke-width=".7"/></g>`; }).join(''));
const RIB = (f, d) => two(P('M15 40.500 6.500 39l2.300 3.700L5.500 46.500l10.500.5z', d, 'stroke="#23260f" stroke-width=".7"')) + P('M12.500 38.500q11.500 5 23 0v6q-11.500 5-23 0z', f, 'stroke="#23260f" stroke-width=".8"');
const WING = two(P('M14 21C10 12 5 7.500-1 6.500 0 10 1.500 12 3.500 13.500 1.500 13.500.300 13.300-.8 13 .5 16 2.800 17.800 5.300 18.800 3.800 19 2.600 19 1.500 18.800 4 22.500 9 24 14 23.500z', '#f0cf62', 'stroke="#4a3408" stroke-width=".8" stroke-linejoin="round"') + P('M12.500 20C9 14.500 5.500 11.500 2 9.800M12.500 21.500C9 18.500 5.500 16.500 3 15.500', 'none', 'stroke="#a8781f" stroke-width=".8"'));
const STAR = P('M24-3.500l2.500 5.300 5.800.7-4.300 4 1.100 5.700L24 9.400l-5.100 2.800 1.100-5.700-4.300-4 5.800-.7z', '#ffe07a', 'stroke="#4a3408" stroke-width=".9" stroke-linejoin="round"');
const inner = (u, n = 0) => {
  const q = D[u]; if (!q) return ''; const s = (q[3] ? .78 : .94) * [1, .92, .86, .8][n], ed = ['#cfc9ae', '#eef3f6', '#eef3f6', '#f3cf5c'][n], g = P(q[0], q[1], `stroke="#23260f" stroke-width="${n ? 5.800 : 4.200}" stroke-linejoin="round"`) + P(q[0], q[1], `stroke="${ed}" stroke-width="${n ? 3.200 : 2}" stroke-linejoin="round"`) + q[2], rf = q[3] ? [45, -45].map(a => `<path d="${RF}" transform="rotate(${a} 24 24)" fill="#d6cfb0" stroke="#1b1e10" stroke-width=".8"/>`).join('') : '';
  return (n > 2 ? WING : '') + `<g transform="translate(24 ${n ? 23 : 24}) scale(${n > 1 ? .88 : 1}) translate(-24 -24)">${rf}</g><g transform="translate(24 ${n ? 23 : 24}) scale(${s}) translate(-24 -24)">${g}</g>` + (n > 1 ? LEAF(n > 2 ? 5 : 6, n > 2 ? '#f0c64a' : '#dfe6ea', n > 2 ? '#4a3408' : '#3d464c') : '') + (n === 1 ? RIB('#dfe6ea', '#a9b3b9') : '') + (n > 2 ? STAR : '');
};
G.mark = (u, c = '', n) => { if (!D[u]) return ''; const Co = G.Co; n ??= G.M?.isC || !Co?.S?.men?.[u] ? 0 : Co.skt(Co.skill(u)); return `<svg class="emb ${c}" viewBox="${n > 2 ? '-2 -4 52 53' : '0 0 48 48'}" aria-hidden="true">${inner(u, n)}</svg>`; };
// 지도에 그릴 그림
const IM = {}; G.markImg = u => { if (!D[u]) return null; if (!IM[u]) { const i = IM[u] = new Image(); i.src = 'data:image/svg+xml;utf8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 48 48">${inner(u, 0)}</svg>`); } return IM[u].complete && IM[u].naturalWidth ? IM[u] : null; };
G.MARKS = Object.keys(D);
})(window);
