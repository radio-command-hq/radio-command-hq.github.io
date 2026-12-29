// 마이크를 미리 열어 두고 말하기를 시작하기 0.6초 전 소리부터 쓴다. 누르지 않은 동안의 소리는 몇 초가 지나면 덮어써서 사라진다
// 11.14: 화면이 버벅여 소리와 누름이 늦게 전해져도, 소리가 난 때와 V를 누르고 뗀 때를 맞춰 그 사이의 소리를 모두 쓴다
const PRE = .6, KEEP = 4, TAIL = .5, FR = .02;
export class Mic {
  constructor(h) { this.h = h; this.ring = []; this.floor = .004; this.st = 'off'; this.lv = 0; this.of = null; this.keep = null; }
  async open() {
    this.media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    this.ac = new AudioContext({ sampleRate: 16000 }); await this.ac.audioWorklet.addModule(new URL('./worklet.js', import.meta.url).href); const n = this.node = new AudioWorkletNode(this.ac, 'tap'); this.ac.createMediaStreamSource(this.media).connect(n); n.connect(this.ac.destination); this.of = null; this.ring = [];
    n.port.onmessage = e => this.take(e.data); this.media.getAudioTracks()[0].onended = () => { this.st = 'off'; this.h.lost?.(); }; await this.ac.resume(); this.st = 'idle';
  }
  close() { this.media?.getTracks().forEach(t => t.stop()); this.ac?.close(); this.st = 'off'; this.ring = []; this.rec = null; }
  // 화면 시계(performance.now)의 때를 소리 시계의 때로 바꾼다. 가장 빨리 전해진 소리를 기준으로 삼아 밀린 소리에 흔들리지 않는다
  at(ms) { return this.of === null ? Infinity : (ms - this.of) / 1000; }
  take(p) {
    const d = performance.now() - p.t * 1000; this.of = this.of === null ? d : Math.min(this.of + .01, d);
    let s = 0; for (const v of p.x) s += v * v; p.r = this.lv = Math.sqrt(s / p.x.length); this.h.level?.(p.r, this.st === 'on');
    if (this.st === 'on') this.step(p); else this.idle(p);
  }
  idle(p) { this.floor += (Math.min(p.r, .03) - this.floor) * (p.r < this.floor ? .1 : .01); this.ring.push(p); const t = this.keep ?? p.t - KEEP; while (this.ring.length && (this.ring[0].t < t || this.ring.length > 2300)) this.ring.shift(); }
  step(p) {
    if (this.tail !== null && p.t > this.tail) { this.end(this.tap ? '마우스로 끔' : 'V를 뗌'); this.idle(p); return; }
    this.rec.push(p.x); this.t += FR; const r = p.r, loud = r > Math.max(this.floor * 3, .006); if (loud) { this.run++; this.gap = 0; if (this.cut) this.cut = null; if (this.run >= 3) { this.spoke = true; this.more = false; } } else { this.run = 0; this.gap += FR; }
    // 숨을 고른 뒤 작게 이어 말한 소리도 버리지 않는다
    if (this.cut && r > Math.max(this.floor * 1.7, .0032)) { if (++this.soft >= 4) { this.cut = null; this.gap = 0; } } else if (!this.cut) this.soft = 0;
    // 말이 잠깐 끊기면 미리 알아듣기 시작해, 끝냈을 때 바로 답이 나오게 한다
    if (this.spoke && this.gap > .4 && !this.cut) { this.cut = this.join(); this.h.early?.(this.cut); }
    if (this.t > (this.tap ? 20 : 45)) this.end(this.tap ? '20초 지남' : '45초 지남');
  }
  join() { const o = new Float32Array(this.rec.length * 320); this.rec.forEach((x, i) => o.set(x, i * 320)); return o; }
  // tap: 마우스로 켠 것. 다시 누를 때까지 듣는다. 아니면 V를 누르고 있는 동안 듣는다. ms는 누른 때, up은 이미 뗐다면 뗀 때
  down(tap, ms = performance.now(), up = null) {
    if (this.st !== 'idle') return; const a = this.at(ms), L = this.ring; this.ring = []; this.keep = null; this.st = 'on'; this.tap = !!tap; this.tail = up === null ? null : this.at(up) + TAIL; this.rec = []; this.t = this.gap = this.run = this.soft = 0; this.cut = null; this.spoke = this.more = false; this.h.start?.();
    // 누르기 전 소리는 앞에 붙이기만 하고, 누른 뒤에 이미 들어와 있던 소리는 지금 들은 것처럼 차례로 넘긴다
    for (const p of L) { if (this.st !== 'on') this.idle(p); else if (p.t > a) this.step(p); else if (p.t > a - PRE) this.rec.push(p.x); }
  }
  // 앞말을 알아듣는 동안 V를 다시 누르면 그때부터의 소리를 버리지 않고 모아 둔다
  hoard(ms) { this.keep = ms === null ? null : this.at(ms) - PRE - .2; }
  // 끝낸 뒤에도 말끝이 잘리지 않게 조금 더 듣는다
  release(ms = performance.now()) { if (this.st === 'on' && this.tail === null) this.tail = this.at(ms) + TAIL; }
  // 키를 누르고 있는데 한글 입력기나 창이 뗀 것으로 알릴 때가 있다. 곧바로 다시 눌림이 오면 이어서 듣는다
  hold() { if (this.st === 'on' && !this.tap && this.tail !== null) this.tail = null; }
  cancel() { if (this.st !== 'on') return; this.st = 'idle'; this.rec = null; this.h.done?.(null, '취소'); }
  end(why) { const x = this.spoke ? this.cut || this.join() : null, gap = this.gap; this.st = 'idle'; this.rec = null; this.h.done?.(x, why, { sec: this.t, gap, early: !!this.cut }); }
}
