// 11.15 미리 담아 둔 전장: 지형 높이, 땅 무늬, 지도 바탕을 매번 셈하지 않고 bake 폴더의 파일에서 읽는다. 파일이 없거나 지형 코드와 맞지 않으면 예전처럼 셈한다
// 지형이나 땅 무늬, 지도 그림을 고치면 도구의 bake.py로 파일을 다시 만들어야 한다
(function (G) {
const Q = {}, B = G.Bake = { d: null, rec: G.BAKE ? {} : null };
const gun = async r => new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
// 전장 밖 땅의 높이(1/200미터)와 색, 먼 나무를 심을지: 전장마다 늘 같은 셈이라 담아 둔다. 시험\tape.py로 만들고, 없으면 셈한다
const sk = (x, z) => Math.round(x * 100) * 1e6 + Math.round(z * 100); B.shape = (M, x, z) => { const v = M.BK5?.tp?.s.get(sk(x, z)); if (v !== undefined) return v; const h = M.shape(x, z); B.rec?.sh.push(x, z, h); return h; }; if (B.rec) { B.rec.sh = []; B.rec.con = []; }
const tape = op => fetch(`bake/${op}.t.bin`).then(async r => { if (!r.ok) throw 0; const b = await gun(r), [n, m, sn, cn] = new Uint32Array(b, 0, 4), F = new Float32Array(b, 16, sn * 3), s = new Map(); for (let i = 0; i < sn * 3; i += 3) s.set(sk(F[i], F[i + 1]), F[i + 2]); let p = 16 + sn * 12; const h = new Int16Array(b, p, n).slice(); for (let i = 1; i < n; i++) h[i] += h[i - 1]; p += n * 2; return { h, s, c: new Uint8Array(b, p, n * 3), f: new Uint8Array(b, p + n * 3, m), con: new Uint8Array(b, p + n * 3 + m, cn) }; }).catch(() => null);
const read = async op => {
  const tq = G.noTp ? null : tape(op);
  const r = await fetch(`bake/${op}.bin`); if (!r.ok) throw new Error('bake ' + op); const b = await gun(r), n = new DataView(b).getUint32(0, true), J = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))), at = 4 + n, { HW, HD } = J, N = HW * HD, H = new Float32Array(N), P = new Uint8Array(b, at, N * 3), S = new Uint8Array(b, at + N * 3, N * 7), a = new Int32Array(N);
  for (let j = 0, k = 0; j < HD; j++) for (let i = 0; i < HW; i++, k++) { const z = P[k] | P[k + N] << 8 | P[k + N * 2] << 16, v = (z >>> 1 ^ -(z & 1)) + (i ? a[k - 1] : 0) + (j ? a[k - HW] : 0) - (i && j ? a[k - HW - 1] : 0); a[k] = v; H[k] = v / 2000; }
  const U = new Float32Array(N * 7); for (let c = 0; c < 7; c++) { const o = c * N; let v = 0; for (let k = 0, q = c; k < N; k++, q += 7) { v = v + S[o + k] & 255; U[q] = v / 255; } }
  const pic = async ([o, l], w, h) => { const m = await createImageBitmap(new Blob([new Uint8Array(b, at + N * 10 + o, l)], { type: 'image/webp' })), c = document.createElement('canvas'); c.width = w || m.width; c.height = h || m.height; c.getContext('2d').drawImage(m, 0, 0); m.close(); return c; };
  const [mini, o1] = await Promise.all([pic(J.mini), pic(J.o1)]); return { ...J, tp: await tq, H, SP: U, mini, o1: { c: o1, ...J.oB } };
};
// 전장을 고르면 바로 받기 시작하고, 지형을 만들기 전에 다 풀어 둔다. 지원 작전은 본부 자리가 달라 지형이 바뀌므로 쓰지 않는다
B.get = op => Q[op] ||= read(op).catch(e => { console.warn(e.message); return null; });
B.use = async op => { B.d = null; if (B.rec || G.SO9 || G.noBake) return; const d = await B.get(op); delete Q[op]; if (!G.SO9) B.d = d; };
})(window);