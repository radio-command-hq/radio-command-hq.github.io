// 게임에서 쓰는 입구. 마이크, 음성 인식, 명령 해석을 한데 묶는다
import { Mic } from './mic.js';
import { meaning } from './meaning.js';
import { makeLex } from './lexicon.js';
// WAIT: 한 말의 답을 기다리는 시간, HANG: 인식기가 멈췄다고 보고 다시 띄우는 시간 (밀리초)
const WAIT = 12000, HANG = 20000;
export class Voice {
  // base: engine 폴더 주소, lex: makeLex(...), on: { load, ready, fail(쓸 수 없음), miss(이번 말만 실패), mic, start, level, think, result, none, cancel, down(다시 띄우는 중), dead(거듭 실패) }
  constructor({ base = new URL('./engine/', import.meta.url).href, lex = makeLex(), on = {} } = {}) {
    this.on = on; this.base = base; this.lex = lex; this.ready = this.micOn = this.busy = false; this.wait = new Map(); this.id = this.gen = this.again = 0; this.pre = null;
    const tell = (k, ...a) => on[k]?.(...a), read = r => (this.read || meaning)(r);
    this.mic = new Mic({
      level: (r, act) => tell('level', r, act), start: () => { this.pre = null; tell('start'); },
      early: x => { if (!this.ready || this.wait.size) return; const p = this.hear(x); this.pre = { x, p }; p.then(r => { if (this.pre?.x === x && this.mic.cut === x) this.mic.more = !read(r).ok; }, () => { }); },
      lost: () => { this.closeMic(); tell('mic', false, 'lost'); },
      done: async (x, why, m) => {
        if (why === '취소') return tell('cancel'); if (!x) return tell('none', why);
        const g = ++this.gen, mine = () => g === this.gen; this.busy = true; tell('think'); const t0 = performance.now(); let r;
        // 정해진 시간 안에 답이 없으면 기다리지 않고 풀어 준다. 늦게 온 답은 버린다
        const lim = setTimeout(() => { if (!mine()) return; this.drop(); tell('miss', 'slow'); const q = this.wait.values().next().value; if (this.ready && q?.t && performance.now() - q.t > WAIT - 2000) this.revive('답이 없음'); }, WAIT);
        try { r = await (this.pre?.x === x ? this.keep(this.pre.p, x) : this.hear(x, true)); } catch (e) { if (mine()) { this.drop(); tell('miss', String(e?.message || e)); } return; } finally { clearTimeout(lim); }
        if (!mine()) return; this.busy = false; try { tell('result', read(r), { heard: r.free, words: r.words, why, sec: x.length / 16000, ms: Math.round(performance.now() - t0 + m.gap * 1000), msNet: Math.round(r.msNet) }); } catch (e) { console.error(e); tell('miss', String(e?.message || e)); }
      },
    });
    // 인식기가 오래 답하지 않으면 새로 띄운다
    this.iv = setInterval(() => { const n = performance.now(), q = this.wait.values().next().value; if (this.ready && q?.t && n - q.t > HANG) this.revive('멈춤'); else if (this.wk && !this.ready && this.again && n - this.again > 90000) this.revive('준비가 끝나지 않음'); }, 1000);
  }
  // 음성 인식 파일을 받는다. 여러 번 불러도 한 번만 받는다
  load() {
    if (this.wk) return; const wk = this.wk = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    wk.onmessage = ({ data: d }) => {
      if (wk !== this.wk) return; if (d.k === 'load') this.on.load?.(d.got, d.all); else if (d.k === 'build') this.on.load?.(1, 1);
      else if (d.k === 'ready') { this.ready = true; this.again = 0; this.on.ready?.(d); for (const [id, w] of this.wait) if (!w.t) this.post(id, w); } else if (d.k === 'fail') this.broke(d.msg);
      else if (d.k === 'heard') { const w = this.wait.get(d.id); if (!w) return; if (d.err) return this.revive(d.err); this.wait.delete(d.id); this.bad = 0; const n = this.wait.values().next().value; if (n?.t) n.t = performance.now(); w.ok(d.r); }
    };
    wk.onerror = e => { e.preventDefault(); if (wk === this.wk) this.broke(e.message || '작업 파일을 열지 못했습니다'); };
    wk.postMessage({ k: 'init', base: this.base, lex: this.lex });
  }
  // 한 번이라도 준비됐던 인식기는 되살리고, 처음부터 안 되는 것은 쓸 수 없다고 알린다
  broke(m) { if (this.ready) this.revive(m); else { this.stop(); this.on.fail?.(m); } }
  stop() { const wk = this.wk; this.wk = null; this.ready = false; this.again = 0; if (wk) { wk.onmessage = wk.onerror = null; wk.terminate(); } for (const [id, w] of [...this.wait]) if (!w.fin || w.try) { this.wait.delete(id); w.no(Error('인식기가 꺼짐')); } else { w.try = 1; w.t = 0; } }
  // 멈추거나 죽은 인식기를 끄고 새로 띄운다. 방금 한 말은 새 인식기가 한 번 더 듣는다. 거듭 실패하면 멈추고, 다음에 V를 누를 때 다시 해 본다
  revive(why) { console.warn('음성 인식기를 다시 띄움:', why); this.bad = (this.bad || 0) + 1; if (this.bad > 3) { for (const w of this.wait.values()) w.try = 1; this.stop(); this.bad = 0; this.on.dead?.(why); return; } this.stop(); this.again = performance.now(); this.on.down?.(why); this.load(); }
  post(id, w) { w.t = performance.now(); this.wk.postMessage({ k: 'hear', id, x: w.x }); }
  hear(x, fin) { return new Promise((ok, no) => { const id = ++this.id, w = { ok, no, x, fin, t: 0 }; this.wait.set(id, w); if (this.ready) this.post(id, w); }); }
  // 미리 듣던 것이 마지막 말이 되었다
  keep(p, x) { for (const w of this.wait.values()) if (w.x === x) w.fin = true; return p; }
  // 기다리던 답을 버린다. 다음 말은 바로 할 수 있다
  drop() { this.gen++; this.busy = false; for (const [id, w] of [...this.wait]) if (!w.t) { this.wait.delete(id); w.no(Error('취소')); } else w.fin = false; }
  setLex(lex) { this.lex = lex; this.wk?.postMessage({ k: 'lex', lex }); }
  // 사용자가 단추를 눌렀을 때 부른다. 실패하면 이유(NotAllowedError, NotFoundError 등)를 돌려준다
  openMic() { if (this.micOn) return Promise.resolve(''); return this.op ??= (async () => { try { await this.mic.open(); this.micOn = true; this.on.mic?.(true); return ''; } catch (e) { this.on.mic?.(false, e.name); return e.name; } finally { this.op = null; } })(); }
  closeMic() { this.mic.close(); this.micOn = false; this.on.mic?.(false, 'closed'); }
  // 마이크를 열어 두었는데 소리가 한참 들어오지 않으면 다시 열어야 한다
  get mute() { return this.micOn && this.mic.st === 'idle' && performance.now() - this.mic.last > 4000; }
  down(tap, ms, up) { if (!this.ready || !this.micOn || this.busy) return false; this.mic.down(tap, ms, up); return true; }
  up(ms) { this.mic.release(ms); }
  hoard(ms) { this.mic.hoard(ms); }
  hold() { this.mic.hold(); }
  cancel() { if (this.mic.st === 'on') this.mic.cancel(); else this.drop(); }
}
