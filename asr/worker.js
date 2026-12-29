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
onmessage = async ({ data: d }) => {
  try {
    if (d.k === 'init') {
      base = d.base; lex = d.lex; const t0 = performance.now(); ort = await import(at('ort.wasm.bundle.min.mjs')); ort.env.logLevel = 'error'; ort.env.wasm.numThreads = self.crossOriginIsolated ? Math.min(4, navigator.hardwareConcurrency || 1) : 1;
      const [wasm, tok, cm, [m, kept]] = await Promise.all([fetch(at('ort-wasm-simd-threaded.wasm')).then(r => r.arrayBuffer()), fetch(at('tokens.txt')).then(r => r.text()), fetch(at('cmvn.json')).then(r => r.json()), model()]);
      const t1 = performance.now(); postMessage({ k: 'build' }); ort.env.wasm.wasmBinary = wasm; eng = (await Engine.create(ort, m, tok, cm)).setLexicon(lex); await eng.hear(new Float32Array(16000));
      postMessage({ k: 'ready', down: t1 - t0, build: performance.now() - t1, kept, threads: ort.env.wasm.numThreads });
    } else if (d.k === 'lex') { lex = d.lex; if (eng) busy = busy.then(() => { eng.setLexicon(lex); }).catch(e => console.warn('lex', e?.message)); } else if (d.k === 'hear') busy = busy.then(async () => { try { postMessage({ k: 'heard', id: d.id, r: await eng.hear(d.x) }); } catch (e) { postMessage({ k: 'heard', id: d.id, err: String(e?.message || e) }); } });
  } catch (e) { postMessage({ k: 'fail', msg: String(e?.message || e) }); }
};
