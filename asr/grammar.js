// 게임 낱말로 만든 길과, 그 길만 따라가는 CTC 빔 탐색
// lex: { words: [{ cls, id, say: [읽는 법...], cost }], suf: { 종류: [뒤에 붙는 말...] } }
const lae = (a, b) => a === -Infinity ? b : b === -Infinity ? a : a > b ? a + Math.log1p(Math.exp(b - a)) : b + Math.log1p(Math.exp(a - b));
const clean = s => s.replace(/▁/g, '').toLowerCase();
export class Grammar {
  constructor(lex, text) {
    this.text = text; this.n = 0; this.all = []; this.root = this.node(); this.suf = {};
    for (const w of lex.words) for (const s of w.say) this.add(this.root, s, { cls: w.cls, id: w.id, cost: w.cost || 0 });
    for (const [c, L] of Object.entries(lex.suf)) { this.suf[c] = this.node(); for (const s of L) if (typeof s === 'string') this.add(this.suf[c], s, { suf: 1, cost: 0 }); else for (const x of s.say) this.add(this.suf[c], x, { cls: s.cls, id: s.id, cost: 0 }); }
    // 모델의 글자 조각 하나로 어디까지 갈 수 있는지 미리 적어 둔다
    const by = {}; text.forEach((t, i) => { const c = clean(t); if (i > 2 && c && !t.startsWith('<')) (by[c[0]] ||= []).push([i, c]); }); this.space = text.indexOf('▁');
    for (const n of this.all) { n.go = []; for (const c of n.kids.keys()) for (const [i, s] of by[c] || []) { let k = n; for (const x of s) if (!(k = k.kids.get(x))) break; if (k) n.go.push([i, k]); } }
  }
  node() { const n = { i: this.n++, kids: new Map(), w: null }; this.all.push(n); return n; }
  add(n, s, w) { for (const c of s.replace(/\s/g, '').toLowerCase()) { if (!n.kids.has(c)) n.kids.set(c, this.node()); n = n.kids.get(c); } if (!n.w || n.w.suf) n.w = w; }
  nexts(n, cls) {
    const k = n.i + (cls || ''), M = this.memo ||= new Map(); if (M.has(k)) return M.get(k); const o = []; for (const [t, m] of n.go) o.push([t, m, null, cls]);
    if (n.w) { const c = n.w.suf ? null : n.w.cls; if (c && this.suf[c]) for (const [t, m] of this.suf[c].go) o.push([t, m, n.w, c]); for (const [t, m] of this.root.go) o.push([t, m, n.w, null]); } M.set(k, o); return o;
  }
  greedy(P) { let last = 0, lp = 0; const out = []; for (const p of P) { let b = 0; for (let k = 1; k < p.length; k++) if (p[k] > p[b]) b = k; lp += p[b]; if (b && b !== last) out.push(this.text[b]); last = b; } return [out.join('').replace(/<[^>]*>/g, '').replace(/▁/g, ' ').trim(), lp]; }
  search(P, beam = 48) {
    let A = [{ n: this.root, cls: null, last: 0, pb: 0, pn: -Infinity, key: '', ws: null, cur: [] }];
    P.forEach((p, fr) => {
      const M = new Map(), at = (k, mk) => { let h = M.get(k); if (!h) M.set(k, h = { ...mk(), pb: -Infinity, pn: -Infinity }); return h; }; const top = Math.max(...A.map(h => h.tot ?? 0));
      for (const h of A) {
        const tot = lae(h.pb, h.pn), s = at(h.key, () => h); s.pb = lae(s.pb, tot + Math.max(p[0], this.space > 0 ? p[this.space] : -99)); if (h.last) s.pn = lae(s.pn, h.pn + p[h.last]);
        if (h.last && s.pn > -Infinity && h.cur.length) { const c = h.cur[h.cur.length - 1]; if (p[h.last] > c.p) { s.cur = [...h.cur.slice(0, -1), { ...c, p: p[h.last] }]; } }
        for (const [t, n, end, cls] of this.nexts(h.n, h.cls)) {
          if (p[t] < -13) continue; const from = t === h.last ? h.pb : tot, lp = from + p[t] - (end && !end.suf ? end.cost : 0); if (lp < top - 30) continue;
          const q = at(h.key + ',' + t + (end ? '|' : '') + n.i, () => ({ n, cls, last: t, key: h.key + ',' + t + (end ? '|' : '') + n.i, ws: end ? { up: h.ws, w: end, tk: h.cur } : h.ws, cur: [...(end ? [] : h.cur), { t, p: p[t], fr }] })); q.pn = lae(q.pn, lp);
        }
      }
      A = [...M.values()]; for (const h of A) h.tot = lae(h.pb, h.pn); A.sort((a, b) => b.tot - a.tot); A.length = Math.min(A.length, beam);
    });
    const [free, freeLp] = this.greedy(P), fin = A.filter(h => h.n.w || h.n === this.root).map(h => ({ words: this.read(h), lp: h.tot - (h.n.w && !h.n.w.suf ? h.n.w.cost : 0) })).sort((a, b) => b.lp - a.lp);
    const b = fin[0] || { words: [], lp: -999 }; return { words: b.words, lp: b.lp, alt: fin.slice(1, 6), free, freeLp, frames: P.length };
  }
  read(h) { const L = []; let ws = h.n.w ? { up: h.ws, w: h.n.w, tk: h.cur } : h.ws; for (; ws; ws = ws.up) { const { w, tk } = ws; L.unshift({ cls: w.cls, id: w.id, suf: w.suf, txt: tk.map(t => this.text[t.t].replace(/▁/g, '')).join(''), p: tk.reduce((s, t) => s + t.p, 0) / tk.length, fr: tk[0].fr }); } return L; }
}
