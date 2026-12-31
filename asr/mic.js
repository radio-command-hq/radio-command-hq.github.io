// 마이크를 미리 열어 두고 말하기를 시작하기 0.6초 전 소리부터 쓴다. 누르지 않은 동안의 소리는 몇 초가 지나면 덮어써서 사라진다
// 11.14: 화면이 버벅여 소리와 누름이 늦게 전해져도, 소리가 난 때와 V를 누르고 뗀 때를 맞춰 그 사이의 소리를 모두 쓴다
// 11.14.1: 소리 시계가 밀려도 V를 떼면 정해진 시간 안에 반드시 끝난다. 뗀 신호를 놓치거나 소리가 끊겨도 스스로 끝난다
const PRE = .6, KEEP = 4, TAIL = .5, FR = .02, LATE = 450, MAX = 25, QUIET = 6, NONE = 12, DEAD = 2500, now = () => performance.now();
export class Mic {
  constructor(h) { this.h = h; this.ring = []; this.floor = .004; this.st = 'off'; this.lv = 0; this.of = null; this.keep = null; this.ds = []; this.last = 0; this.ivl = setInterval(() => this.watch(), 100); }
  async open() {
    // 옵션에서 고른 마이크를 쓴다. 뽑혀서 없으면 기본 마이크로 연다. gain은 옵션의 마이크 소리 크기
    const A = { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true }, get = d => navigator.mediaDevices.getUserMedia({ audio: d ? { ...A, deviceId: { exact: d } } : A }); this.miss = false;
    try { this.media = await get(this.dev); } catch (e) { if (!this.dev || !/^(?:OverconstrainedError|NotFoundError)$/.test(e.name)) throw e; this.miss = true; this.media = await get(''); }
    this.ac = new AudioContext({ sampleRate: 16000 }); await this.ac.audioWorklet.addModule(new URL('./worklet.js', import.meta.url).href); const n = this.node = new AudioWorkletNode(this.ac, 'tap'); const g = this.gn = this.ac.createGain(); g.gain.value = this.gain ?? 1; this.ac.createMediaStreamSource(this.media).connect(g); g.connect(n); n.connect(this.ac.destination); this.of = null; this.ds = []; this.ring = [];
    n.port.onmessage = e => this.take(e.data); this.media.getAudioTracks()[0].onended = () => { this.st = 'off'; this.h.lost?.(); }; await Promise.race([this.ac.resume(), new Promise(r => setTimeout(r, 3000))]); this.last = now(); this.st = 'idle';
  }
  // 말하는 도중에도 바로 바뀐다
  setGain(v) { this.gain = v; if (this.gn) this.gn.gain.value = v; }
  close() { this.media?.getTracks().forEach(t => { t.onended = null; t.stop(); }); if (this.node) this.node.port.onmessage = null; this.ac?.close().catch(() => { }); this.st = 'off'; this.ring = []; this.rec = null; }
  // 화면 시계(performance.now)의 때를 소리 시계의 때로 바꾼다. 최근 1초 안에서 가장 빨리 전해진 소리를 기준으로 삼아, 밀린 소리에 흔들리지 않고 시계가 어긋나도 곧 따라잡는다
  at(ms) { return this.of === null ? Infinity : (ms - this.of) / 1000; }
  take(p) {
    const d = now() - p.t * 1000, Q = this.ds; this.last = now(); this.n = (this.n || 0) + 1; while (Q.length && Q[Q.length - 1][1] >= d) Q.pop(); Q.push([this.n, d]); while (Q[0][0] <= this.n - 50) Q.shift(); this.of = Q[0][1];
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
    if (this.t > (this.tap ? 20 : MAX)) this.end((this.tap ? 20 : MAX) + '초 지남');
    // 뗀 신호를 놓쳤을 때: 말을 마치고 한참 조용하거나 아예 말이 없으면 끝낸다
    else if (!this.tap && this.tail === null && (this.spoke ? this.gap > QUIET : this.t > NONE)) this.end('조용해서 끝냄');
  }
  join() { const o = new Float32Array(this.rec.length * 320); this.rec.forEach((x, i) => o.set(x, i * 320)); return o; }
  // tap: 마우스로 켠 것. 다시 누를 때까지 듣는다. 아니면 V를 누르고 있는 동안 듣는다. ms는 누른 때, up은 이미 뗐다면 뗀 때
  down(tap, ms = performance.now(), up = null) {
    if (this.st !== 'idle') return; const a = this.at(ms), L = this.ring; this.ring = []; this.keep = null; this.st = 'on'; this.tap = !!tap; this.tail = up === null ? null : this.at(up) + TAIL; this.lim = up === null ? null : now() + TAIL * 1000 + LATE; this.rec = []; this.t = this.gap = this.run = this.soft = 0; this.cut = null; this.spoke = this.more = false; this.h.start?.();
    // 누르기 전 소리는 앞에 붙이기만 하고, 누른 뒤에 이미 들어와 있던 소리는 지금 들은 것처럼 차례로 넘긴다
    for (const p of L) { if (this.st !== 'on') this.idle(p); else if (p.t > a) this.step(p); else if (p.t > a - PRE) this.rec.push(p.x); }
  }
  // 앞말을 알아듣는 동안 V를 다시 누르면 그때부터의 소리를 버리지 않고 모아 둔다
  hoard(ms) { this.keep = ms === null ? null : this.at(ms) - PRE - .2; }
  // 끝낸 뒤에도 말끝이 잘리지 않게 조금 더 듣는다
  release(ms = performance.now()) { if (this.st === 'on' && this.tail === null) { this.tail = this.at(ms) + TAIL; this.lim = now() + TAIL * 1000 + LATE; } }
  // 소리 시계를 믿지 않고 화면 시계로 한 번 더 지킨다. 화면이 멈췄다 풀린 때는 밀린 소리를 먼저 받고 나서 판단한다
  watch() {
    if (this.st !== 'on' || this.wt) return; const over = () => this.lim != null && now() > this.lim, dead = () => now() - this.last > DEAD; if (!over() && !dead()) return;
    this.wt = setTimeout(() => { this.wt = 0; if (this.st !== 'on') return; if (dead()) { this.st = 'off'; this.rec = null; this.h.lost?.(); } else if (over()) this.end(this.tap ? '마우스로 끔' : 'V를 뗌'); }, 60);
  }
  // 키를 누르고 있는데 한글 입력기나 창이 뗀 것으로 알릴 때가 있다. 곧바로 다시 눌림이 오면 이어서 듣는다
  hold() { if (this.st === 'on' && !this.tap && this.tail !== null) this.tail = this.lim = null; }
  cancel() { if (this.st !== 'on') return; this.st = 'idle'; this.rec = null; this.h.done?.(null, '취소'); }
  end(why) { const x = this.spoke ? this.cut || this.join() : null, gap = this.gap; this.st = 'idle'; this.rec = null; this.h.done?.(x, why, { sec: this.t, gap, early: !!this.cut }); }
}
