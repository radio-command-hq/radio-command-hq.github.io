// 병사 목소리: 미리 녹음해 둔 AI 음성(Supertonic 3) 문장을 들려준다. 문장은 lines.js 와 똑같다
(function (G) {
const N = 7;
G.Voice = class {
  constructor(c, out) { this.c = c; this.out = out; this.P = {}; this.B = new Map(); this.sh = 0; this.on = true; this.id = 0; }
  static cast(sim) { // 목소리는 사람에게 붙는다. 부대가 늘어도 바뀌지 않고, 분대장이 전사해 다른 사람이 이어받을 때만 달라진다. 세이브에 남는다
    const U = { p1: 0, p2: 1, p3: 2, rc: 3, mt: 4, k6: 5, p4: 6, k4: 0, ap: 1, sf: 2, kt: 3 }; let sv = 0;
    sim.squads.forEach((s, k) => { const b = s.side ? k : U[s.id] ?? k, has = new Set(); for (const m of s.men) if (m.co && Number.isInteger(m.co.vo) && m.co.vo >= 0 && m.co.vo < N) has.add(m.vo = m.co.vo); s.men.forEach((m, i) => { if (m.co && has.has(m.co.vo)) return; let v = (b + i) % N; for (let j = 0; j < N && has.has(v); j++) v = (v + 1) % N; m.vo = v; if (has.size < N - 1) has.add(v); if (m.co) { m.co.vo = v; sv = 1; } }); });
    if (sv) G.Co?.save?.();
  }
  // voice/index.json: 문장마다 [시작, 길이]. voice/r0.webm 같은 파일 하나에 그 목소리의 모든 문장이 이어져 있다
  pack(k) { return this.P[k] ??= Promise.all([this.X ??= fetch('voice/index.json').then(r => r.json()), fetch(`voice/${k}.webm`).then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); })]).then(([X, b]) => ({ X: X[k], b })).catch(e => { console.warn('voice', k, e.message); return { X: {} }; }); }
  async clip(k, t) { const id = k + t; if (this.B.has(id)) return this.B.get(id); const j = await this.pack(k), q = j.X[t]; if (!q) { console.warn('voice missing', k, t); return null; } const b = this.space(await this.c.decodeAudioData(j.b.slice(q[0], q[0] + q[1])).catch(() => null), t, k.length > 2); if (this.B.size > 400) this.B.delete(this.B.keys().next().value); this.B.set(id, b); return b; }
  // 말과 말 사이가 너무 붙지 않게, 마침표와 쉼표 자리의 조용한 틈을 찾아 넓힌다
  space(b, t, hq) {
    if (!b) return b; const M = [...t.slice(0, -1).matchAll(/[.,!?](?=\s)/g)].map(m => m[0]); if (!M.length) return b; const d = b.getChannelData(0), sr = b.sampleRate, w = sr / 100 | 0, n = d.length / w | 0, E = []; let mx = 0; for (let i = 0; i < n; i++) { let e = 0; for (let k = 0; k < w; k++) e += d[i * w + k] ** 2; E.push(e = Math.sqrt(e / w)); mx = Math.max(mx, e); }
    let a = E.findIndex(e => e > mx * .1), z = n - 1; while (z > a && E[z] < mx * .1) z--; const S = []; for (let i = a, s = -1; i <= z; i++) { if (E[i] < mx * .05) { if (s < 0) s = i; } else if (s >= 0) { if (i - s >= 4) S.push([s, i]); s = -1; } } const P = S.sort((p, q) => q[1] - q[0] - p[1] + p[0]).slice(0, M.length).sort((p, q) => p[0] - q[0]); if (!P.length) return b;
    const X = P.map((p, i) => Math.max(0, ((P.length === M.length && M[i] === ',' ? hq ? 16 : 30 : hq ? 34 : 48) - (p[1] - p[0])) * w)), o = this.c.createBuffer(b.numberOfChannels, d.length + X.reduce((p, q) => p + q, 0), sr); for (let c = 0; c < b.numberOfChannels; c++) { const f = b.getChannelData(c), g = o.getChannelData(c); let r = 0, q = 0; P.forEach((p, i) => { const m = (p[0] + p[1]) / 2 * w | 0; g.set(f.subarray(r, m), q); q += m - r + X[i]; r = m; }); g.set(f.subarray(r), q); } return o;
  }
  // 무전 하나를 끝까지 말한다. 말하는 동안 busy 라서 다음 무전은 기다린다
  async radio(parts, m, tight) { if (!m || !this.on) return; const id = ++this.id; this.busy = true; try { const k = 'r' + (m.vo ?? 0), L = await Promise.all(parts.map(p => this.clip(k, p))); if (!this.on || id !== this.id) return; let t = this.c.currentTime + .15; const loud = /판처|드론|C4|폭파|고폭|연막|K9|킬로|포대|열상|저격/.test(parts.join(' ')); this.duck?.(L.reduce((a, b) => a + (b?.duration || 0) + .2, .3), loud); this.live = []; for (const b of L) { if (!b) continue; const s = this.c.createBufferSource(), g = this.c.createGain(); g.gain.value = loud ? 1.95 : 1.5; s.buffer = b; s.connect(g); g.connect(this.out); s.start(t); s.t9 = t; this.live.push(s); t += b.duration + (tight ? .08 : k.length > 2 ? .2 : .3); } while (id === this.id && this.c.currentTime < t + .1) await new Promise(r => setTimeout(r, 60)); } finally { if (id === this.id) { this.busy = false; this.live = null; } } }
  async shout(text, m, vol, pan) { if (this.sh > 2 || vol < .06 || !this.on) return; this.sh++; try { const b = await this.clip('s' + (m.vo ?? 0), text); if (!b || !this.on) return; const s = this.c.createBufferSource(), g = this.c.createGain(), p = this.c.createStereoPanner(), f = this.c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1500 + 9000 * vol; g.gain.value = vol * 1.6; p.pan.value = pan; s.buffer = b; s.connect(f); f.connect(g); g.connect(p); p.connect(this.out); s.start(); await new Promise(r => setTimeout(r, b.duration * 1000)); } finally { this.sh--; } }
  cut() { this.id++; this.busy = false; for (const s of this.live || []) try { s.stop(); } catch { } this.live = null; }
  set(on) { this.on = on; if (!on) { this.id++; this.busy = false; for (const s of this.live || []) try { s.stop(); } catch { } this.live = null; } }
};
})(window);