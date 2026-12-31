// 발 디디기: 디딘 발은 땅에 붙여 두고, 몸이 실제로 움직인 거리만큼 다른 발을 들어 옮긴다. 그림에서만 쓰며 전투 계산은 그대로다 (soldiers.js 앞에서 불러온다)
(function (G) {
const M = G.M, TAU = 6.2832, cl = (v, a, b) => v < a ? a : v > b ? b : v, sm = u => u * u * u * (10 - 15 * u + 6 * u * u), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
// 빠르기(m/s)마다 두 걸음의 길이(m)와 발이 땅에 붙어 있는 몫
const VT = [0, 1.5, 2.6, 4, 6.2, 9], CY = [.62, 1.25, 1.78, 2.3, 3.1, 4], DU = [.68, .57, .4, .32, .25, .2], tab = (T, v) => { let i = 1; while (i < 5 && v > VT[i]) i++; const u = cl((v - VT[i - 1]) / (VT[i] - VT[i - 1]), 0, 1); return T[i - 1] + (T[i] - T[i - 1]) * u; };
const foot = () => ({ x: 0, z: 0, yw: 0, h: 0, sl: 0, ro: 0, sw: 0, u: 0, u0: 0, sx: 0, sz: 0, sy: 0, s0: 0, r0: 0, s1: 0, r1: 0, hu: 0, yw0: 0, T: .26, y: 0, lx: 0, ly: 0, lz: 0, g: 0, yr: 0, pt: 0, nd: 0, on: 1 });
// m 병사, p 자세, d 몸 방향, y0 몸이 선 땅 높이. 발마다 몸 기준 자리(lx, ly, lz), 땅 높이 차(g), 방향(yr)을 정한다
G.foot20 = (m, p, dt, t, d, y0, off) => {
  let o = m.f20; const fresh = !o; if (fresh) o = m.f20 = { F: [foot(), foot()], ph: m.i * .37 % 1, k: .96 + (m.i * .618 % 1) * .08, vx: 0, vz: 0, v: 0, x: m.x, z: m.z, w: 0, dr: 0, bob: 0, mo: 0, t, mt: -9 };
  const dx = m.x - o.x, dz = m.z - o.z, ds = Math.hypot(dx, dz), jump = fresh || ds > Math.max(.5, dt * 11) || t - o.t > .6 || t < o.t; o.x = m.x; o.z = m.z; o.t = t;
  if (off && o.w < .02) { o.w = 0; o.dr = o.bob = 0; o.mo = 0; o.rs = 1; return null; }
  if (jump) { if (!(m.spd > .3 && m.mv)) o.vx = o.vz = 0; } else if (dt > .002) { const k = 1 - Math.exp(-dt * 14); o.vx += (dx / dt - o.vx) * k; o.vz += (dz / dt - o.vz) * k; }
  const v = o.v = Math.hypot(o.vx, o.vz), was = o.mo, mo = o.mo = v > (was ? .25 : .45) ? 1 : 0, hx = v > .01 ? o.vx / v : 0, hz = v > .01 ? o.vz / v : 0; if (mo) o.mt = t;
  const S0 = m.sz[0], S1 = m.sz[1], c = Math.cos(d), s = Math.sin(d), wx = (a, b) => m.x + (a * c + b * s) * S0, wz = (a, b) => m.z + (b * c - a * s) * S0, up = m.up || 0, H = (x, z) => up ? y0 : M.h(x, z);
  const tilt = (f, x, z, yw) => { if (up) { f.s1 = f.r1 = f.hu = 0; return; } const a = Math.sin(yw), b = Math.cos(yw), h1 = M.h(x + a * .15, z + b * .15), h0 = M.h(x - a * .1, z - b * .1); f.hu = Math.max(0, h1 * .4 + h0 * .6 - M.h(x, z)); f.s1 = cl(Math.atan((h1 - h0) * 4), -.6, .6); f.r1 = cl(Math.atan((M.h(x + b * .1, z - a * .1) - M.h(x - b * .1, z + a * .1)) * 5), -.45, .45); };
  const low = p[0] < .78, pz = q => p[q + 2] - (p[0] < .62 && p[q + 2] < -.2 ? .14 : 0) /* 무릎 꿇은 뒷발은 발끝으로 짚는다 */, cy = tab(CY, v) * o.k * (low ? .92 : 1), du = tab(DU, v), St = cy * du, A = St * (v > 2 ? .36 : .42), F = o.F;
  const lift = (f, u0) => { f.sw = 1; f.u = 0; f.u0 = u0; f.sx = f.x; f.sz = f.z; f.sy = f.y; f.s0 = f.sl; f.r0 = f.ro; f.yw0 = f.yw; }, land = (f, x, z) => { f.sw = 0; f.x = x; f.z = z; f.y = 0; f.h = H(x, z) + f.hu; f.sl = f.s1; f.ro = f.r1; };
  if (jump || o.rs) { o.rs = 0; for (let i = 0; i < 2; i++) { const f = F[i], q = i ? 15 : 12, a = (o.ph + i * .5) % 1; f.yw = d; let x = wx(p[q], mo ? p[1] : pz(q)), z = wz(p[q], mo ? p[1] : pz(q)); if (mo) { const e = a < du ? A - a * cy : 0; x += hx * e; z += hz * e; } tilt(f, x, z, d); land(f, x, z); } }
  else if (mo) {
    if (!was) { /* 뒤에 있는 발부터 뗀다. 이미 든 발이 있으면 그 발부터 */ const b = F.map((f, i) => f.sw ? -9 : (f.x - wx(p[i ? 15 : 12], 0)) * hx + (f.z - wz(p[i ? 15 : 12], 0)) * hz), i = b[0] <= b[1] ? 0 : 1; o.ph = (du + .001 + i * .5) % 1; for (const f of F) if (f.sw) lift(f, du); }
    else o.ph = (o.ph + ds / cy) % 1;
    for (let i = 0; i < 2; i++) { const f = F[i], a = (o.ph + i * .5) % 1, nx = wx(p[i ? 15 : 12], p[1]), nz = wz(p[i ? 15 : 12], p[1]);
      if (a < du) { if (f.sw) land(f, f.x, f.z); const ex = f.x - nx, ez = f.z - nz, e = Math.hypot(ex, ez), R = low ? .68 : .6; if (e > R) { f.x = nx + ex / e * R; f.z = nz + ez / e * R; f.h = H(f.x, f.z); } continue; }
      if (!f.sw) lift(f, Math.max(du, Math.min(a, .9))); const r = (1 - a) * cy + A, X = nx + hx * r, Z = nz + hz * r, u = f.u = cl((a - f.u0) / (1 - f.u0), 0, 1), e = sm(u); if (!f.tl || u < f.tl) tilt(f, X, Z, d); f.tl = u || 1e-6;
      f.x = f.sx + (X - f.sx) * e; f.z = f.sz + (Z - f.sz) * e; f.h = H(f.x, f.z) + f.hu * e; f.yw = f.yw0 + wrap(d - f.yw0) * e; f.sl = f.s0 + (f.s1 - f.s0) * e; f.ro = f.r0 + (f.r1 - f.r0) * e; f.y = f.sy * (1 - e) + Math.min(.34, .07 + v * .048) * Math.sin(Math.PI * Math.pow(u, .72)); }
  } else {
    // 서 있을 때: 자세나 방향이 바뀌어 발이 제자리에서 벗어나면 한 발씩 옮겨 디딘다
    let b = -1, bw = 1; const hot = m.cl || m.cl2 || m.lock, E = [0, 0]; for (let i = 0; i < 2; i++) { const f = F[i], q = i ? 15 : 12, X = wx(p[q], pz(q)), Z = wz(p[q], pz(q));
      if (was && f.sw) { lift(f, 0); f.T = .2; }
      if (f.sw) { f.u = Math.min(1, f.u + dt / f.T); const u = f.u, e = sm(u); if (!f.tl || u < f.tl) tilt(f, X, Z, d); f.tl = u || 1e-6; f.x = f.sx + (X - f.sx) * e; f.z = f.sz + (Z - f.sz) * e; f.h = H(f.x, f.z) + f.hu * e; f.yw = f.yw0 + wrap(d - f.yw0) * e; f.sl = f.s0 + (f.s1 - f.s0) * e; f.ro = f.r0 + (f.r1 - f.r0) * e; f.y = f.sy * (1 - e) + (p[0] < .62 ? .035 : .065) * Math.sin(Math.PI * u); if (u >= 1) land(f, X, Z); }
      else { const er = Math.hypot(X - f.x, Z - f.z), k = Math.max(er / .10, Math.abs(wrap(d - f.yw)) / .42, t - o.mt < 1.5 ? er / .05 : 0); E[i] = er; if (k > bw) { bw = k; b = i; } } }
    if (b >= 0) { const g = F[1 - b]; if (!g.sw || g.u > .75 || hot) { lift(F[b], 0); F[b].T = hot || bw > 4 ? .17 : bw > 2 ? .22 : .28; } }
  }
  o.w = off ? o.w * Math.exp(-dt * 14) : Math.min(1, o.w + (fresh || jump ? 1 : dt * 8)); const w = o.w;
  // 디딘 다리가 모자라면 골반을 그만큼 낮춘다
  const nd = cl(Math.max(F[0].nd, F[1].nd, 0), 0, .24); o.dr = jump ? nd : o.dr + (nd - o.dr) * (1 - Math.exp(-dt * (nd > o.dr ? 26 : 12)));
  const h2 = o.ph * 2 % 1, fl = mo && du < .5 && h2 > du * 2 ? Math.sin(Math.PI * (h2 - du * 2) / (1 - du * 2)) * .035 : 0; o.bob = (fl - o.dr) * w;
  for (let i = 0; i < 2; i++) { const f = F[i], q = i ? 15 : 12, X = (f.x - m.x) / S0, Z = (f.z - m.z) / S0; f.lx = p[q] + (X * c - Z * s - p[q]) * w; f.lz = p[q + 2] + (X * s + Z * c - p[q + 2]) * w; f.ly = p[q + 1] + f.y * w; f.g = cl((f.h - m.vy) / S1, -.4, .4) * w; f.yr = cl(wrap(f.yw - d), -.9, .9) * w; f.w = w; f.on = !f.sw || f.u > .7; f.dt = dt; }
  if (mo) m.ph = o.ph * TAU + Math.PI / 2; return o;
};
})(window);
