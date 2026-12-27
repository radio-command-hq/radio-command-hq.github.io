// 마이크를 미리 열어 두고 V를 누르기 0.6초 전 소리부터 쓴다. 누르지 않은 동안의 소리는 0.6초가 지나면 덮어써서 사라진다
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
    this.rec.push(x); this.t += FR; const loud = r > Math.max(this.floor * 3, .006); if (loud) { this.run++; this.gap = 0; if (this.run >= 3) { this.spoke = true; this.cut = null; this.more = false; } } else { this.run = 0; this.gap += FR; }
    const lim = this.up ? .25 : this.held && this.rep ? 2 : this.more ? 1.6 : .8; // 부대만 부르고 숨을 고르는 중이면 조금 더 기다린다
    // 말이 잠깐 끊기면 미리 알아듣기 시작해, 정말 끝났을 때 바로 답이 나오게 한다
    if (this.spoke && this.gap > .3 && !this.cut) { this.cut = this.join(); this.h.early?.(this.cut); }
    if (this.spoke && this.gap > lim) this.end(this.up ? 'V를 뗌' : '말이 끝남'); else if (this.t > 10) this.end('10초 지남'); else if (!this.spoke && this.t > 5) this.end('말소리 없음');
  }
  join() { const o = new Float32Array(this.rec.length * 320); this.rec.forEach((x, i) => o.set(x, i * 320)); return o; }
  down(key) { if (this.st === 'on') { if (this.t > .3) this.end('V 다시 누름'); return; } if (this.st !== 'idle') return; this.st = 'on'; this.held = key; this.rep = this.up = false; this.rec = this.ring; this.ring = []; this.t = this.gap = this.run = 0; this.cut = null; this.spoke = this.more = false; this.lead = this.rec.length * FR; // 누르기 직전에 이미 말을 시작했는지
    this.h.start?.(); }
  again() { this.rep = true; }
  // 말하기 전에 뗐으면 한 번 누른 것으로 보고 계속 듣는다. 뗀 신호가 안 와도 말이 끝나면 끝난다
  release() { if (this.st === 'on' && this.held) { this.held = false; if (this.spoke) this.up = true; } }
  cancel() { if (this.st !== 'on') return; this.st = 'idle'; this.rec = null; this.h.done?.(null, '취소'); }
  end(why) { const x = this.spoke ? this.cut || this.join() : null, gap = this.gap; this.st = 'idle'; this.rec = null; this.h.done?.(x, why, { sec: this.t, gap, early: !!this.cut }); }
}
