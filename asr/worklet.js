// 마이크 소리를 0.02초(320개)씩 잘라, 그 소리가 난 때(t, 초)와 함께 화면 쪽으로 넘긴다
registerProcessor('tap', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(320); this.n = 0; }
  process(inp) { const x = inp[0]?.[0]; if (x) for (let i = 0; i < x.length; i++) { this.b[this.n++] = x[i]; if (this.n === 320) { this.port.postMessage({ x: this.b.slice(), t: currentTime + (i + 1) / sampleRate }); this.n = 0; } } return true; }
});
