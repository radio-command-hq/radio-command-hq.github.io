// 게임 안 음성 인식: 소리(16kHz) → 특징 → SenseVoice(한 번에 전체 문장) → 게임 낱말만 허용하는 탐색
// 브라우저의 Worker와 Node 시험에서 같은 파일을 쓴다. 소리는 이 안에서만 다루고 밖으로 보내지 않는다.
import { Grammar } from './grammar.js';

// ---------- 특징: kaldi 방식 80채널 로그 멜, 해밍 창, 7프레임씩 묶어 6프레임 간격 ----------
const WIN = 400, HOP = 160, N = 512, MEL = 80, win = Float64Array.from({ length: WIN }, (_, i) => 0.54 - 0.46 * Math.cos(2 * Math.PI * i / (WIN - 1)));
const mel = f => 1127 * Math.log(1 + f / 700), banks = Array.from({ length: MEL }, (_, m) => {
  const lo = mel(20), d = (mel(8000) - lo) / (MEL + 1), l = lo + m * d, w = []; let first = -1;
  for (let k = 0; k < N / 2; k++) { const x = mel(k * 16000 / N); if (x > l && x < l + 2 * d) { if (first < 0) first = k; w.push(x <= l + d ? (x - l) / d : (l + 2 * d - x) / d); } }
  return [first, w];
});
const C = Float64Array.from({ length: N / 2 }, (_, i) => Math.cos(2 * Math.PI * i / N)), S = Float64Array.from({ length: N / 2 }, (_, i) => -Math.sin(2 * Math.PI * i / N));
function fft(re, im) {
  for (let i = 1, j = 0; i < N; i++) { let b = N >> 1; for (; j & b; b >>= 1) j ^= b; j ^= b; if (i < j) { const a = re[i]; re[i] = re[j]; re[j] = a; } }
  for (let len = 2; len <= N; len <<= 1) { const h = len >> 1, st = N / len; for (let i = 0; i < N; i += len) for (let k = 0; k < h; k++) { const c = C[k * st], s = S[k * st], a = i + k, b = a + h, x = re[b] * c - im[b] * s, y = re[b] * s + im[b] * c; re[b] = re[a] - x; im[b] = im[a] - y; re[a] += x; im[a] += y; } }
}
export function fbank(x) {
  const T = Math.max(0, 1 + Math.floor((x.length - WIN) / HOP)), out = new Float32Array(T * MEL), re = new Float64Array(N), im = new Float64Array(N);
  for (let t = 0; t < T; t++) {
    re.fill(0); im.fill(0); let m = 0; for (let i = 0; i < WIN; i++) m += re[i] = x[t * HOP + i] * 32768; m /= WIN;
    for (let i = 0; i < WIN; i++) re[i] -= m; for (let i = WIN - 1; i > 0; i--) re[i] -= 0.97 * re[i - 1]; re[0] *= 0.03; for (let i = 0; i < WIN; i++) re[i] *= win[i];
    fft(re, im); for (let k = 0; k < MEL; k++) { const [f, w] = banks[k]; let e = 0; for (let j = 0; j < w.length; j++) e += w[j] * (re[f + j] ** 2 + im[f + j] ** 2); out[t * MEL + k] = Math.log(Math.max(e, 1.1920929e-7)); }
  }
  return [out, T];
}
function stack(f, T, cm) {
  const L = Math.ceil(T / 6), o = new Float32Array(L * 560);
  for (let i = 0; i < L; i++) for (let k = 0; k < 7; k++) { const t = Math.min(T - 1, Math.max(0, i * 6 + k - 3)); for (let m = 0; m < MEL; m++) { const j = k * MEL + m; o[i * 560 + j] = (f[t * MEL + m] + cm.mean[j]) * cm.std[j]; } }
  return [o, L];
}

export const LANG = { ko: 12, en: 4, zh: 3, ja: 11 };
export class Engine {
  // ort: onnxruntime-web, model: ArrayBuffer, tokens: tokens.txt 내용, cmvn: { mean, std }
  static async create(ort, model, tokens, cmvn) {
    const e = new Engine(); e.ort = ort; e.cm = cmvn; e.s = await ort.InferenceSession.create(model, { executionProviders: ['wasm'], graphOptimizationLevel: 'all' });
    e.text = []; for (const l of tokens.split('\n')) { const i = l.lastIndexOf(' '); if (i > 0) e.text[+l.slice(i + 1)] = l.slice(0, i); } return e;
  }
  setLexicon(lex) { this.G = new Grammar(lex, this.text); return this; }
  async hear(x, lang = 'ko') {
    const t0 = performance.now(), pad = new Float32Array(x.length + 6400); pad.set(x, 1600); // 앞뒤로 조용한 틈을 붙인다
    const [f, T] = fbank(pad), [y, L] = stack(f, T, this.cm), i = v => new this.ort.Tensor('int32', Int32Array.of(v), [1]);
    const r = await this.s.run({ x: new this.ort.Tensor('float32', y, [1, L, 560]), x_length: i(L), language: i(LANG[lang]), text_norm: i(15) }), o = r.logits, V = o.dims[2], F = o.dims[1], P = [];
    // 앞의 네 칸은 언어와 감정 표시라 건너뛴다
    for (let t = 4; t < F; t++) { const q = o.data.subarray(t * V, t * V + V); let m = -1e9; for (let k = 0; k < V; k++) if (q[k] > m) m = q[k]; let s = 0; for (let k = 0; k < V; k++) { const d = q[k] - m; if (d > -20) s += Math.exp(d); } const z = m + Math.log(s); for (let k = 0; k < V; k++) q[k] -= z; P.push(q); }
    const t1 = performance.now(), out = this.G.search(P); out.msNet = t1 - t0; out.msFind = performance.now() - t1; out.sec = x.length / 16000; return out;
  }
}
