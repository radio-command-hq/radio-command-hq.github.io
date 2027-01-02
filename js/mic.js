// 음성 명령: V는 누르고 있는 동안만 듣고, 마우스 단추는 한 번 눌러 켜고 다시 눌러 끈다. 끝내면 명령으로 보낸다
// 소리는 이 컴퓨터 안에서만 글로 바뀐다. 인식 파일은 시작 화면에서부터 받고, 한 번 받으면 브라우저에 남는다
(function (G) {
const now = () => performance.now(), ENG = () => new URL('/radio-voice-test/engine/', location).href;
// ---------- 음성 인식기: 시작 화면과 전투가 하나를 함께 쓴다 ----------
const V = G.Asr = {
  st: 'off', got: 0, all: 239233841, v: null, h: {}, why: '', ui: null,
  async start() {
    if (V.v || V.st === 'load' || /^\?(?:n|s|bench=)/.test(location.search) && !window.ASR) return; if (!window.Worker || !navigator.mediaDevices?.getUserMedia || !window.AudioWorkletNode) { V.st = 'fail'; V.why = '이 브라우저는 마이크 명령을 쓸 수 없음'; return V.draw(); } V.st = 'load'; V.t0 = now(); V.draw();
    try {
      const { Voice } = await import(new URL('./asr/voice.js', document.baseURI).href), on = {}; for (const k of ['mic', 'start', 'level', 'think', 'none', 'result', 'cancel']) on[k] = (...a) => V.h[k]?.(...a);
      on.load = (g, a) => { V.got = g; V.build = g === 1 && a === 1; V.draw(); }; on.ready = d => { V.st = 'ready'; V.d = d; V.draw(); V.h.ready?.(d); }; on.fail = m => { if (V.st === 'ready') return V.h.fail?.(m); V.slow = m === 'crawl'; if (V.slow) m = '브라우저의 강화된 보안 때문에 음성 인식이 너무 느림'; V.st = 'fail'; V.why = m; V.draw(); V.h.fail?.(m); };
      // 인식기가 멈추거나 죽어 다시 띄우는 동안. 게임과 글 명령은 그대로 된다
      on.down = () => { V.st = 'load'; V.build = V.re = true; V.draw(); }; on.miss = m => V.h.fail?.(m); on.dead = m => { V.st = 'fail'; V.why = m; V.draw(); };
      V.v = new Voice({ base: ENG(), lex: G.lexicon(null), on }); V.v.read = r => V.h.read?.(r) || { none: true }; G.MicOpt?.apply(V.v); V.v.load();
    } catch (e) { V.st = 'fail'; V.why = String(e?.message || e); V.draw(); }
  },
  // 받는 만큼 보여 준다
  get text() { const T = G.TX.mic, mb = x => Math.round(x / 1048576); return V.st === 'load' ? V.re ? T.re : V.build ? T.build : T.load(mb(V.got), mb(V.all)) : V.st === 'ready' ? T.rdy : V.st === 'fail' ? V.slow ? /Edg\//.test(navigator.userAgent) ? T.edge : T.crawl : T.nope : ''; },
  // 거듭 실패해 꺼졌던 인식기를 V를 다시 누를 때 되살린다
  retry() { if (V.st !== 'fail' || !V.d || V.v?.wk) return false; V.st = 'load'; V.build = V.re = true; V.draw(); V.v.load(); return true; },
  draw() { V.ui?.(V); V.h.state?.(); },
};
// 듣고 있다는 표시: 붉은 점과, 목소리 크기만큼 움직이는 막대
G.LVL = '<i class="rec"></i><i class="lvl" aria-hidden="true"><s></s><s></s><s></s><s></s><s></s></i>';
G.Mic = class {
  constructor(u) { this.u = u; this.T = G.TX.mic; this.st = 'idle'; this.log = []; this.key = null; }
  init() {
    document.body.classList.add('mic'); const v = V.h; v.state = () => this.badge(); v.ready = () => this.lex(1); v.read = r => { const q = G.words(r, this.u.world?.()); if (q.ok && !this.u.full?.(q.text)) q.ok = false; return q; };
    v.start = () => { this.st = 'on'; this.rel = false; this.pk = 0; this.qt = 0; this.t1 = now(); this.u.ready?.(); this.draw(); }; v.level = (r, act) => { if (!act) return; this.u.box.style.setProperty('--lv', Math.min(1, r * 14).toFixed(2)); this.pk = Math.max(this.pk || 0, r); const q = this.pk < .006 && now() - this.t1 > 2500; if (this.st === 'on' && !this.rel && q !== !!this.qt) { this.qt = q; this.draw(); } }; v.think = () => { this.st = 'fin'; this.t2 = now(); this.draw(); };
    v.none = why => { this.heard = ''; this.end(this.T.empty, true, { why }); }; v.cancel = () => { }; v.mic = (on, why) => { if (!on && why === 'lost') { this.end(this.T.err.lost, true, { why: '마이크 연결이 끊김' }); } }; v.fail = m => { if (this.busy) this.end(m === 'slow' ? this.T.err.slow : this.T.err.other, true, { why: m === 'slow' ? '12초 넘게 답이 없음' : '오류: ' + m }); else this.badge(); };
    v.result = (q, m) => this.got(q, m); V.start(); this.badge(); this.iv = setInterval(() => { this.lex(); this.learn(); if (this.st === 'fin' && now() - this.t2 > 15000) { V.v?.drop(); this.end(this.T.err.slow, true, { why: '15초 넘게 답이 없음' }); } }, 400);
    // 전에 마이크를 허락했으면 묻지 않고 켜 둔다
    navigator.permissions?.query({ name: 'microphone' }).then(p => { if (p.state === 'granted') V.v?.openMic(); }).catch(() => { });
  }
  lex(f) { const k = G.lexKey(this.u.world?.()); if (V.st !== 'ready' || !f && k === this.key || this.busy) return; this.key = k; V.v.setLex(G.lexicon(this.u.world?.())); }
  get busy() { return this.st === 'open' || this.st === 'on' || this.st === 'fin'; }
  badge() { const b = this.u.btn, on = this.st === 'on' && !this.rel, k = on ? this.src === 'M' ? this.T.bm : this.T.bv : V.st === 'load' ? V.build ? '준비 중' : `받는 중 ${Math.floor(V.got / V.all * 100)}%` : V.st === 'fail' ? '사용 불가' : '말하기'; if (this.bk === k) return; this.bk = k; b.innerHTML = (on && this.src === 'M' ? '<i class="rec"></i>' : '<kbd>V</kbd>') + k; b.setAttribute('aria-pressed', on); b.classList.toggle('wait', V.st !== 'ready'); }
  // 들린 말에서 명령으로 옮기지 못한 낱말
  row(h, W) { const n = s => s.replace(/[^가-힣a-z0-9]/gi, '').toLowerCase(), L = W.map(w => n(w.txt)).filter(Boolean); return h.split(/\s+/).filter(Boolean).map(w => { const k = n(w), ok = !k || L.some(t => k.includes(t) || t.includes(k) && k.length > 1 || G.soundLike?.(k, t) < .34); const e = document.createElement(ok ? 'span' : 'mark'); e.textContent = w; return e; }); }
  show() { const q = this.u.box, D = this.D; q.replaceChildren(); const R = (h, L) => { const p = document.createElement('p'), i = document.createElement('i'); i.textContent = h; p.append(i, ...L.flatMap((e, k) => k ? [' ', e] : [e])); q.append(p); }; R('들린 말', D.raw ? this.row(D.raw, D.w) : [document.createTextNode('없음')]); if (D.text) { const e = document.createElement('strong'); e.textContent = D.text; R('명령', [e]); } if (D.why) { const e = document.createElement('em'); e.textContent = D.why; R('결과', [e]); } }
  draw(msg, bad) { if (this.D && !this.busy) { const q = this.u.box; clearTimeout(this.ht); q.className = 'res' + (bad ? ' bad' : ''); this.D.why = bad ? msg : ''; this.show(); this.D = null; this.u.btn.classList.remove('on'); this.badge(); document.body.classList.add('mon'); this.ht = setTimeout(() => { if (!bad) q.className = 'hide'; document.body.classList.remove('mon'); }, 4000); return; } if (!this.u.box.querySelector(':scope>b')) this.u.box.innerHTML = '<b></b><span></span>'; const q = this.u.box, on = this.busy, st = this.st === 'on' && this.rel ? 'fin' : this.st; clearTimeout(this.ht); q.className = on ? 'on ' + st : bad ? 'bad' : ''; q.firstElementChild.textContent = msg || st === 'on' && this.qt && this.T.quiet || this.T[st === 'on' && this.src === 'M' ? 'onm' : st] || ''; this.badge(); if (st === 'on') { if (!q.querySelector('.lvl')) q.lastElementChild.innerHTML = G.LVL; } else q.lastElementChild.textContent = on ? '' : this.heard || ''; this.u.btn.classList.toggle('on', on); document.body.classList.add('mon'); if (!on) this.ht = setTimeout(() => { q.className = 'hide'; document.body.classList.remove('mon'); }, bad ? V.slow ? 12000 : 4500 : 2500); }
  // 누른 순간 바로 불러야 브라우저가 마이크를 허락한다
  async down(src = 'V', at = now(), up = null) {
    // 앞말을 알아듣는 중에 다시 눌렀다: 소리를 모아 두었다가 답이 나오면 바로 이어서 알아듣는다
    if (this.st === 'fin' && src === 'V' && this.u.can()) { if (this.nx) this.nx.up = null; else { this.nx = { at, up: null }; V.v.hoard(at); this.u.ready?.(); const b = this.u.box.firstElementChild; if (b) b.textContent = this.T.on; } return; }
    if (this.busy || !this.u.can()) return; this.heard = ''; if (V.st === 'fail') V.retry(); if (V.st !== 'ready') return this.draw(V.st === 'fail' ? V.text : V.text + '. ' + this.T.kb, V.st === 'fail');
    this.src = src; const tap = src === 'M'; this.u.shut?.(); this.L = { t: this.u.clock?.() ?? 0, src }; this.lex(); this.t1 = 0; this.held = up === null; this.u.hush(true);
    if (V.v.mute) V.v.closeMic(); if (!V.v.micOn) { this.st = 'open'; this.draw(); const t = now(), e = await V.v.openMic(); this.L && (this.L.open = now() - t); if (this.st !== 'open') return; if (e) return this.end(this.T.err[e] || this.T.err.other, true, { why: '마이크를 열지 못함: ' + e }); V.v.busy = false; if (!this.held) { this.end(this.T.opened, false, { why: '취소' }); return; } }
    if (!V.v.down(tap, at, up)) this.end(this.T.err.other, true, { why: '듣기를 시작하지 못함' }); else if (up !== null) this.off9();
  }
  up(src = 'V', at = now()) { if (this.nx && src === 'V') { this.nx.up ??= at; return; } if (this.src !== src) return; this.held = false; if (this.st === 'on' && !this.rel) { V.v.up(at); this.u.shutk?.(); this.off9(); } }
  // 떼는 순간 바로 알아듣는 중으로 바꾼다. 말끝은 뒤에서 0.5초 더 듣는다
  off9() { if (this.st !== 'on' || this.rel) return; this.rel = true; this.draw(); }
  // V를 누르고 있다는 신호가 또 왔다: 떼었다고 잘못 알았으면 이어서 듣는다
  held9() { if (this.nx && this.st === 'fin') { this.nx.up = null; return true; } if (this.st !== 'on' || this.src !== 'V') return false; this.held = true; V.v.hold?.(); if (this.rel) { this.rel = false; this.draw(); } return true; }
  // 마우스 단추: 한 번 눌러 켜고, 다시 눌러 끈다
  tap() { if (this.st === 'on') this.up(this.src); else if (this.st === 'open') this.cancel(); else this.down('M'); }
  cancel(why = '취소') { if (!this.busy) return false; if (this.nx) { this.nx = null; V.v.hoard(null); } V.v?.cancel(); this.end(this.T.cancel, false, { why }); return true; }
  got(q, m) {
    if (this.st !== 'fin') return; const o = { why: m.why, raw: m.heard, sec: m.sec, ms: m.ms, net: m.msNet, off: q.off, w0: 0, w: m.words.filter(w => w.cls || w.suf).map(w => `${w.txt}(${w.p.toFixed(1)})`).join(' '), text: q.text };
    this.D = { raw: m.heard || '', text: q.none ? '' : q.text, w: m.words.filter(w => w.cls && w.cls !== 'J' || w.suf) };
    if (q.none || !q.text) { this.heard = ''; this.end(this.T.again, true, o); return this.wr22(m.heard, '', 'x'); } if (!q.ok && !this.u.full?.(q.text) && !q.K.some(k => k.c === 'U' || k.c === 'A')) { this.heard = q.text; this.end(this.T.half, true, o); return this.wr22(m.heard, q.text, 'x'); }
    this.heard = q.text; this.end(this.T.sent, false, o); this.u.send(q.text, { raw: m.heard, fz: q.fz, lost: q.lost }); this.mark(o);
  }
  // 되묻거나 못 알아들은 말을 바로 말투 학습에 적고, 들린 말 아래에 알린다
  wr22(raw, t, w) { try { if (!G.Code?.miss(raw, t, w)) return; const q = this.u.box; if (!/\bres\b/.test(q.className)) return; const p = document.createElement('p'), i = document.createElement('i'); i.textContent = G.TX.code.h; p.append(i, G.TX.code.note); q.append(p); } catch { } }
  // 플레이하면서 배우기: 되물음에 "맞다"고 했거나, 못 알아들어 곧바로 다시 말해 성공한 것만 센다
  learn() {
    const W = this.u.world?.(), H = W?.hist, L = G.Learn; if (!H || !L || this.busy) return; this.log.forEach((l, i) => {
      if (l.ln || !l.raw || l.st === 'run' || l.st === 'ans' || l.st === 'sus') return; try {
        if (l.R && /^ask/.test(l.st || '')) { const n = H[H.indexOf(l.R) + 1]; if (!n) return; l.ln = 1; if (n.kind !== 'ans') { l.ln = 0; l.st9 = 1; } else { const t = n.text || ''; if (/취소|아니|하지|됐어|그만/.test(t)) { G.Code?.drop(l.raw); return void L.teach(l.raw, l.text, W, -1); } const u = Object.values(G.UNIT).find(u => t.includes(u)) || (/전 부대/.test(t) ? '전 부대' : ''); return void G.Code.learn(l.raw, u && !l.text.includes(u) ? u + ' ' + l.text : l.text, W); } }
        const m = this.log[i + 1]; if (!m) return; if (m.t - l.t > 20 || m.st !== 'run') { l.ln = 1; return; } if (W.t - m.t < 13 && !W.over) return; l.ln = 1; this.judge(); if (m.st === 'run' && this.same9(l, m)) G.Code.learn(l.raw, m.text, W);
      } catch { l.ln = 1; }
    });
  }
  // 못 받은 말과 바로 다음 명령이 같은 명령을 고쳐 말한 것인지: 부대가 같고 소리가 닮아야 한다
  same9(l, m) { const U = Object.values(G.UNIT), u = t => U.find(u => String(t || '').includes(u)) || '', a = u(l.raw) || u(l.text), b = u(m.text), k = t => String(t || '').replace(/[^가-힣0-9]/g, ''); return (!a || a === b) && G.soundLike(k(l.raw), k(m.raw || m.text)) < .55; }
  // 보낸 말이 바로 실행됐는지, 되물었는지, 못 받았는지
  // 명령대로 되지 않은 말을 가른다. 못 받음: 아무 부대도 움직이지 않음. 의심: 곧바로 취소하거나 같은 부대에 고쳐 말함
  judge() { const W = this.u.world?.(), H = W?.hist || [], sg = R => R.g.map(g => g.ids.join('+') + ':' + g.steps.map(q => q.act + (q.place?.name || '')).join('>')).join('/'); for (const l of this.log) { if (l.st !== 'run' || !l.R) continue; const R = l.R; if (R.g.length && R.g.every(g => ['q41', 'ans28', 'do28', 'truck'].includes(g.why))) { l.st = 'ans'; continue; } const bad = R.log.some(e => e.kind === '실패'), done = R.log.some(e => /^(?:시작|적용|예약|결과|완료|자체 판단)$/.test(e.kind)); if (bad && !done) { l.st = 'no'; continue; } const I = new Set(R.g.flatMap(g => g.ids)), n = H[H.indexOf(R) + 1]; if (n && n.t - R.t < 13 && (n.kind === 'ans' ? /취소|아니|하지\s*마|그만/.test(n.text) : /^(?:음성|입력|예약 취소)$/.test(n.via) && n.g.some(g => g.ids.some(i => I.has(i))) && sg(n) !== sg(R) && (/아니|말고|취소|라고|라니까/.test(n.text) || G.soundLike((n.text || '').replace(/\s/g, ''), (R.text || '').replace(/\s/g, '')) < .45))) { l.st = 'sus'; G.Code?.drop(l.raw); } } }
  mark(o) { const W = this.u.world?.(), l = this.log[this.log.length - 1], R = W?.hist?.[W.hist.length - 1]; if (!l || !R) return; l.R = R; l.T = W.t; if (R.kind === 'ans') { l.st = 'ans'; if (!/취소|아니|하지|됐어|그만/.test(o.text)) for (let i = this.log.length - 1; i--;) if (this.log[i].st) { if (this.log[i].st === 'ask') this.log[i].st = 'ask1'; break; } return; } l.st = W.prop?.s?.id === 'ro' && W.prop.t >= W.t - .01 || R.g.some(g => g.need) ? 'ask' : R.g.some(g => g.ids?.length && !g.why) ? 'run' : 'no'; if (l.st === 'ask') this.wr22(l.raw, l.text, 'ask'); else if (l.st === 'no' && !R.g.some(g => g.why)) this.wr22(l.raw, '', 'x'); }
  // 어떻게 끝나든 이곳을 지난다: 소리와 화면을 되돌리고 기록을 남긴다
  end(msg, bad, o = {}) { if (this.L) { this.log.push({ ...this.L, ...o }); this.L = null; } this.st = 'idle'; this.held = this.rel = false; this.u.hush(false); this.draw(msg, bad); this.u.back?.(); if (this.nx) setTimeout(() => { const n = this.nx; this.nx = null; if (!n) return; this.down('V', n.at, n.up); if (this.st !== 'on') V.v.hoard(null); }, 0); }
  // 짧은 기록에 붙는 글: 잘못되거나 되물은 것만
  brief() { this.judge(); const f = t => `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60 | 0).padStart(2, '0')}`, C = this.log.filter(l => l.st !== 'ans' && !/취소/.test(l.why || '') && l.why !== '무음'), B = C.filter(l => l.st !== 'run'), KO = { ask: '되물음', ask1: '되묻고 실행', sus: '잘못 실행 의심', no: '실행 안 됨' }; return '\n\n[마이크 오류] ' + (C.length ? `${C.length}번 가운데 바로 실행 ${C.length - B.length}번` : '쓰지 않음') + B.map(l => `\n${f(l.t)} (${l.src === 'M' ? '마우스' : 'V'}) ${KO[l.st] || '못 받음'}: 들린 말 "${l.raw || ''}", 보낸 글 "${l.text || ''}"`).join(''); }
  // 전투 기록에 붙는 글. 성공하지 못한 것도 모두 남는다
  report() {
    const f = t => `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60 | 0).padStart(2, '0')}`, d = V.d, st = V.st === 'ready' ? `음성 인식 준비됨 (받기 ${(d.down / 1000).toFixed(1)}초${d.kept ? ', 전에 받아 둔 것 사용' : ''}, 준비 ${(d.build / 1000).toFixed(1)}초)` : V.st === 'fail' ? '음성 인식을 쓸 수 없음: ' + V.why : V.st === 'load' ? V.text : '음성 인식 꺼짐';
    this.judge(); const C = this.log.filter(l => l.st !== 'ans' && !/취소/.test(l.why || '') && l.why !== '무음'), c = k => C.filter(l => k.includes(l.st)).length, r = c(['run']), a = c(['ask', 'ask1']), z = c(['sus']), KO = { run: '바로 실행', ask: '되물음', ask1: '되묻고 실행', sus: '잘못 실행 의심', no: '실행 안 됨', ans: '물음에 답' }, sum = C.length ? `\n바로 실행 ${r}, 확인 뒤 실행 ${a}, 잘못 실행 의심 ${z}, 못 받음 ${C.length - r - a - z} (바로 실행 ${Math.round(r / C.length * 100)}%)` : '';
    return '\n\n[마이크 기록] ' + st + '\n' + (this.log.length ? `${this.log.length}번\n` + this.log.map((l, i) => `${i + 1}. ${f(l.t)} ${l.src === 'M' ? '마우스' : 'V'}, ${l.sec ? `말 ${l.sec.toFixed(1)}초, 알아듣기 ${(l.ms / 1000).toFixed(1)}초, ` : ''}끝난 이유: ${l.why || '알 수 없음'}${l.raw !== undefined ? ` / 들린 말: ${l.raw || '(없음)'} / 고른 낱말: ${l.w || '(없음)'} / 차이 ${l.off?.toFixed(1)}` : ''} / 보낸 글: ${l.text || '(없음)'} / 처리: ${KO[l.st] || '못 받음'}`).join('\n') + sum : '쓰지 않음');
  }
};
})(window);
