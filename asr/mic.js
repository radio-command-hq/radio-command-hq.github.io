// 마이크를 미리 열어 두고 말하기를 시작하기 0.6초 전 소리부터 쓴다. 누르지 않은 동안의 소리는 0.6초가 지나면 덮어써서 사라진다
const PRE = 30, FR = .02; // 0.02초짜리 30개
export class Mic {
  constructor(h) { this.h = h; this.ring = []; this.floor = .004; this.st = 'off'; this.lv = 0; }
  async open() {
    this.media = await navigator.mediaDevices.getUserMedia({ audio: { channelCount: 1, echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    this.ac = new AudioContext({ sampleRate: 16000 }); await this.ac.audioWorklet.addModule(new URL('./worklet.js', import.meta.url).href); const n = this.node = new AudioWorkletNode(this.ac, 'tap'); this.ac.createMediaStreamSource(this.media).connect(n); n.connect(this.ac.destination);
    n.port.onmessage = e => this.take(e.data); this.media.getAudioTracks()[0].onended = () => { this.st = 'off'; this.h.lost?.(); }; await this.ac.resume(); this.st = 'idle';
  }
  close() { this.media?.getTracks().forEach(t => t.stop()); this.ac?.close(); this.st = 'off'; this.ring = []; this.rec = null; }
  take(x) {
    let s = 0; for (const v of x) s += v * v; const r = this.lv = Math.sqrt(s / x.length); this.h.level?.(r, this.st === 'on');
    if (this.st !== 'on') { this.floor += (Math.min(r, .03) - this.floor) * (r < this.floor ? .1 : .01); this.ring.push(x); if (this.ring.length > PRE) this.ring.shift(); return; }
    this.rec.push(x); this.t += FR; const loud = r > Math.max(this.floor * 3, .006); if (loud) { this.run++; this.gap = 0; if (this.cut) this.cut = null; if (this.run >= 3) { this.spoke = true; this.more = false; } } else { this.run = 0; this.gap += FR; }
    // 숨을 고른 뒤 작게 이어 말한 소리도 버리지 않는다
    if (this.cut && r > Math.max(this.floor * 1.7, .0032)) { if (++this.soft >= 4) { this.cut = null; this.gap = 0; } } else if (!this.cut) this.soft = 0;
    // 말이 잠깐 끊기면 미리 알아듣기 시작해, 끝냈을 때 바로 답이 나오게 한다
    if (this.spoke && this.gap > .4 && !this.cut) { this.cut = this.join(); this.h.early?.(this.cut); }
    if (this.tail !== null && (this.tail -= FR) <= 0) this.end(this.tap ? '마우스로 끔' : 'V를 뗌'); else if (this.t > (this.tap ? 20 : 45)) this.end(this.tap ? '20초 지남' : '45초 지남');
  }
  join() { const o = new Float32Array(this.rec.length * 320); this.rec.forEach((x, i) => o.set(x, i * 320)); return o; }
  // tap: 마우스로 켠 것. 다시 누를 때까지 듣는다. 아니면 V를 누르고 있는 동안 듣는다
  down(tap) { if (this.st !== 'idle') return; this.st = 'on'; this.tap = !!tap; this.tail = null; this.rec = this.ring; this.ring = []; this.t = this.gap = this.run = this.soft = 0; this.cut = null; this.spoke = this.more = false; this.h.start?.(); }
  // 끝낸 뒤에도 말끝이 잘리지 않게 조금 더 듣는다
  release() { if (this.st === 'on' && this.tail === null) this.tail = .5; }
  // 키를 누르고 있는데 한글 입력기나 창이 뗀 것으로 알릴 때가 있다. 곧바로 다시 눌림이 오면 이어서 듣는다
  hold() { if (this.st === 'on' && !this.tap && this.tail !== null) this.tail = null; }
  cancel() { if (this.st !== 'on') return; this.st = 'idle'; this.rec = null; this.h.done?.(null, '취소'); }
  end(why) { const x = this.spoke ? this.cut || this.join() : null, gap = this.gap; this.st = 'idle'; this.rec = null; this.h.done?.(x, why, { sec: this.t, gap, early: !!this.cut }); }
}
