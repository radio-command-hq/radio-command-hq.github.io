// 게임에서 쓰는 입구. 마이크, 음성 인식, 명령 해석을 한데 묶는다
import { Mic } from './mic.js';
import { meaning } from './meaning.js';
import { makeLex } from './lexicon.js';
export class Voice {
  // base: engine 폴더 주소, lex: makeLex(...), on: { load, ready, fail, mic, start, level, think, result, none, cancel }
  constructor({ base = new URL('./engine/', import.meta.url).href, lex = makeLex(), on = {} } = {}) {
    this.on = on; this.base = base; this.lex = lex; this.ready = this.micOn = this.busy = false; this.wait = new Map(); this.id = 0; this.pre = null;
    const tell = (k, ...a) => on[k]?.(...a), read = r => (this.read || meaning)(r);
    this.mic = new Mic({
      level: (r, act) => tell('level', r, act), start: () => { this.pre = null; tell('start'); },
      early: x => { if (!this.ready) return; const p = this.hear(x); this.pre = { x, p }; p.then(r => { if (this.pre?.x === x && this.mic.cut === x) this.mic.more = !read(r).ok; }, () => { }); },
      lost: () => { this.micOn = false; tell('mic', false, 'lost'); },
      done: async (x, why, m) => {
        if (why === '취소') return tell('cancel'); if (!x) return tell('none', why);
        this.busy = true; tell('think'); const t0 = performance.now();
        try { const r = await (this.pre?.x === x ? this.pre.p : this.hear(x)); this.busy = false; tell('result', read(r), { heard: r.free, words: r.words, why, sec: x.length / 16000, ms: Math.round(performance.now() - t0 + m.gap * 1000), msNet: Math.round(r.msNet) }); }
        catch (e) { this.busy = false; tell('fail', String(e?.message || e)); }
      },
    });
  }
  // 음성 인식 파일을 받는다. 여러 번 불러도 한 번만 받는다
  load() {
    if (this.wk) return; const wk = this.wk = new Worker(new URL('./worker.js', import.meta.url), { type: 'module' });
    wk.onmessage = ({ data: d }) => {
      if (d.k === 'load') this.on.load?.(d.got, d.all); else if (d.k === 'build') this.on.load?.(1, 1);
      else if (d.k === 'ready') { this.ready = true; this.on.ready?.(d); } else if (d.k === 'fail') this.on.fail?.(d.msg);
      else if (d.k === 'heard') { const w = this.wait.get(d.id); this.wait.delete(d.id); d.err ? w[1](Error(d.err)) : w[0](d.r); }
    };
    wk.onerror = e => { e.preventDefault(); this.on.fail?.(e.message || '작업 파일을 열지 못했습니다'); };
    wk.postMessage({ k: 'init', base: this.base, lex: this.lex });
  }
  hear(x) { return new Promise((ok, no) => { const id = ++this.id; this.wait.set(id, [ok, no]); this.wk.postMessage({ k: 'hear', id, x }); }); }
  setLex(lex) { this.lex = lex; this.wk?.postMessage({ k: 'lex', lex }); }
  // 사용자가 단추를 눌렀을 때 부른다. 실패하면 이유(NotAllowedError, NotFoundError 등)를 돌려준다
  async openMic() { if (this.micOn) return ''; try { await this.mic.open(); this.micOn = true; this.on.mic?.(true); return ''; } catch (e) { this.on.mic?.(false, e.name); return e.name; } }
  closeMic() { this.mic.close(); this.micOn = false; this.on.mic?.(false, 'closed'); }
  down(tap, ms, up) { if (!this.ready || !this.micOn || this.busy) return false; this.mic.down(tap, ms, up); return true; }
  up(ms) { this.mic.release(ms); }
  hoard(ms) { this.mic.hoard(ms); }
  hold() { this.mic.hold(); }
  cancel() { this.mic.cancel(); }
}
