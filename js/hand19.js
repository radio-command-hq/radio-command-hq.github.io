// 총을 쥐는 손: 권총 손잡이와 수직 손잡이는 손가락이 앞으로 돌아 감고, 총열덮개는 밑에서 받쳐 쥔다. men3.js의 arm이 부른다
(function (G) {
const V = (x, y, z) => new G.THREE.Vector3(x, y, z), KEY = [{ rifle: 'k2c1', k2: 'k2', k3: 'k3', gl: 'gl', mg: 'k15', sr: 'k14', am: 'am', mosin: 'mosin', ppsh: 'ppsh', dp28: 'dp28', t88: 't88', t73: 't73' }, { rifle: 'mosin', mg: 'dp28', sr: 'mosin' }, { rifle: 't88', mg: 't73', sr: 'svd' }], POST = { k2c1: .240 }, STOCK = { mosin: 1, svd: 0 };
let O; const old = () => O ||= [null, V(-.12, .22, 1), V(-1, .1, -.1), V(.55, -1, -.1), [1.1, 2.3, 1.18, 2.35], [.2, .4]];
const Q = {}, make = k => { const M = G.Gear?.m[k], p = M?.pt; if (!p?.grip || !p.fore) return 0; const g = p.grip, o = {};
  if (!STOCK[k] && g[1] < -.01) o.r = [0, V(.06, -.34, 1), V(1, .03, -.06), V(-1, -.75, -.5), [.22, .62, .72, 2.15], [.35, .55], V(-.034, g[1] + .031, Math.min(-.016, g[2]) - .052)];
  if (POST[k]) o.l = [0, V(-.05, -.06, 1), V(-1, 0, -.05), V(.55, -1, -.1), [.72, 2.15, .72, 2.15], [.35, .55], V(.035, -.040, POST[k] - .066)];
  else { const A = G.Gear.geo(k, 'main').attributes.position, z0 = Math.min(.29, p.fore[2]); let y = 9, w = 0; for (let i = 0; i < A.count; i++) if (Math.abs(A.getZ(i) - z0) < .035 && A.getY(i) < y) y = A.getY(i); for (let i = 0; i < A.count; i++) if (Math.abs(A.getZ(i) - z0) < .035 && A.getY(i) < y + .03) w = Math.max(w, Math.abs(A.getX(i))); if (y > .06) y = p.fore[1]; const x = Math.min(.012, Math.max(-.004, w - .018)); o.l = [0, V(-.72, .10, .70), V(.10, 1, 0), V(.55, -1, -.1), [.25, 1.45, .35, 1.6], [.3, .3], V(.050 - x, y - .024, z0 - .05)]; }
  return o; };
const T = [0, null, null, null, [0, 0, 0, 0], [0, 0], null];
G.grip19 = (m, h, rl) => { const k = KEY[m.kit]?.[m.w?.gm || m.w?.g], q = k && (Q[k] ??= make(k)), s = q && q[h]; if (!s) return null; if (h === 'r' || !rl) return s;
  const b = old(); T[1] ||= V(0, 0, 0); T[2] ||= V(0, 0, 0); T[1].lerpVectors(s[1], b[1], rl); T[2].lerpVectors(s[2], b[2], rl); T[3] = s[3]; T[6] = s[6]; for (let i = 0; i < 4; i++) T[4][i] = s[4][i] + (b[4][i] - s[4][i]) * rl; for (let i = 0; i < 2; i++) T[5][i] = s[5][i] + (b[5][i] - s[5][i]) * rl; return T; };
G.grip19.Q = Q; // 시험용
})(window);