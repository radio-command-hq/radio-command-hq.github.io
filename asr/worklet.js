// 마이크 소리를 0.02초(320개)씩 잘라 화면 쪽으로 넘긴다
registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(320); this.n = 0; }
  process(inp) { const x = inp[0]?.[0]; if (x) for (const v of x) { this.b[this.n++] = v; if (this.n === 320) { this.port.postMessage(this.b.slice()); this.n = 0; } } return true; }
});
