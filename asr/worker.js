// 음성 인식은 화면이 멈추지 않도록 따로 돌린다
import { Engine } from './asr.js';
const SIZE = 239233841, PARTS = 8, at = f => base + f; let base, ort, eng, lex, busy = Promise.resolve();
async function model() {
  const out = new Uint8Array(SIZE); let got = 0, last = 0; navigator.storage?.persist?.().catch(() => { }); const store = await caches.open('radio-asr-1').catch(() => null); let kept = 0;
  const one = async i => {
    const u = at(`model/m${i}.bin`); let r = await store?.match(u).catch(() => null); if (r) kept++; else { r = await fetch(u); if (!r.ok) throw Error('모델 파일 ' + i + ' 받기 실패 (' + r.status + ')'); if (store) store.put(u, r.clone()).catch(() => { }); }
    const rd = r.body.getReader(); let p = i * 31000000; for (; ;) { const { done, value } = await rd.read(); if (done) break; out.set(value, p); p += value.length; got += value.length; if (got - last > 1e6) { last = got; postMessage({ k: 'load', got, all: SIZE }); } }
  };
  const Q = [...Array(PARTS).keys()]; await Promise.all([0, 1, 2].map(async () => { while (Q.length) await one(Q.shift()); })); if (got !== SIZE) throw Error('모델 크기가 맞지 않습니다'); return [out, kept === PARTS];
}
// 엣지의 '강화된 보안'이 켜진 사이트에서는 코드가 번역되지 않고 한 줄씩 해석되어 음성 인식이 50배쯤 느려진다(1초짜리 말에 18초). 같은 컴퓨터에서 브라우저에 들어 있는 기능과 빠르기를 견주어 알아챈다
// 견준 값은 보통 2배쯤, 강화된 보안에서는 20배 넘게 (엣지 159, 크롬 159에서 잼). 바쁜 컴퓨터에서 잘못 알아채지 않게, 한 번이라도 빠르면 보통으로 본다
const LOOP = Uint8Array.of(0, 97, 115, 109, 1, 0, 0, 0, 1, 6, 1, 96, 1, 127, 1, 127, 3, 2, 1, 0, 7, 5, 1, 1, 102, 0, 0, 10, 30, 1, 28, 1, 1, 127, 3, 64, 32, 1, 65, 13, 108, 65, 7, 106, 33, 1, 32, 0, 65, 1, 107, 34, 0, 13, 0, 11, 32, 1, 11);
function crawl() {
  const run = new WebAssembly.Instance(new WebAssembly.Module(LOOP)).exports.f, A = new Int32Array(4e6).fill(0), T = f => { const t = performance.now(); f(); return performance.now() - t; }; let a = 1e9, b = 1e9;
  for (let k = 0; k < 12; k++) { a = Math.min(a, T(() => run(3e6))); b = Math.min(b, T(() => A.lastIndexOf(1))); if (a < 12 || k > 2 && a < b * 8) return false; } return true;
}
onmessage = async ({ data: d }) => {
  try {
    if (d.k === 'init') {
      if (crawl()) throw Error('crawl');
      base = d.base; lex = d.lex; const t0 = performance.now(); ort = await import(at('ort.wasm.bundle.min.mjs')); ort.env.logLevel = 'error'; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
      const [wasm, tok, cm, [m, kept]] = await Promise.all([fetch(at('ort-wasm-simd-threaded.wasm')).then(r => r.arrayBuffer()), fetch(at('tokens.txt')).then(r => r.text()), fetch(at('cmvn.json')).then(r => r.json()), model()]);
      const t1 = performance.now(); postMessage({ k: 'build' }); ort.env.wasm.wasmBinary = wasm; eng = (await Engine.create(ort, m, tok, cm)).setLexicon(lex); await eng.hear(new Float32Array(16000));
      postMessage({ k: 'ready', down: t1 - t0, build: performance.now() - t1, kept, threads: ort.env.wasm.numThreads });
    } else if (d.k === 'lex') { lex = d.lex; if (eng) busy = busy.then(() => { eng.setLexicon(lex); }).catch(e => console.warn('lex', e?.message)); } else if (d.k === 'hear') busy = busy.then(async () => { try { postMessage({ k: 'heard', id: d.id, r: await eng.hear(d.x) }); } catch (e) { postMessage({ k: 'heard', id: d.id, err: String(e?.message || e) }); } });
  } catch (e) { postMessage({ k: 'fail', msg: String(e?.message || e) }); }
};
