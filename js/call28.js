// 전투에서 분대의 새 이름: 들린 말과 글 명령을 원래 이름으로 바꾸고, 이름이 바뀐 분대는 제 이름을 빼고 말한다 (names28.js와 짝)
(function (G) {
const N = G.N28, S = G.Sim.prototype; if (!N) return; const any = () => N.ids().length > 0, hg = s => s.replace(/[^가-힣]/g, ''), uid = n => Object.keys(N.U0).find(u => N.U0[u] === n);
const sd0 = S.send; S.send = function (t, ...a) { return sd0.call(this, any() ? N.norm(t) : t, ...a); };
const lx0 = G.lexicon; G.lexicon = sim => { const X = lx0(sim); if (!any()) return X; return { ...X, words: X.words.map(w => w.cls === 'U' && N.has(w.id) && !w.n28 ? { ...w, n28: 1, say: [...new Set([...w.say, N.all()[w.id].n, ...(N.all()[w.id].v || [])])] } : w) }; };
// 들린 글의 앞머리가 새 이름과 비슷하면 그 부대로 본다. 아는 말이 먼저다
const near = (f, sim) => {
  const t = f.trim(), w1 = hg(t.split(/[\s,.]+/)[0]), c = hg(t); if (c.length < 4 || /^(?:알파|브라보|찰리|델타|시에라|빅터)/.test(t) || G.man28?.(t, sim) || w1.length > 1 && G.say28?.known(w1, sim).length === 0) return f; const B = [];
  for (const u of N.ids()) { let b = [9]; for (const n of [N.all()[u].n, ...(N.all()[u].v || [])]) for (const k of [n.length, n.length - 1, n.length + 1]) { if (k < 2 || c.length < k + 2) continue; const d = G.soundLike(c.slice(0, k), n) + (k === n.length ? 0 : .06); if (d < b[0]) b = [d, u, k]; } B.push(b); }
  B.sort((a, b) => a[0] - b[0]); const b = B[0]; if (!b || b[0] > .27 || B[1] && B[1][0] - b[0] < .05) return f; let i = 0, n = 0; while (i < t.length && n < b[2]) if (/[가-힣]/.test(t[i++])) n++; return `${N.U0[b[1]]} ${t.slice(i).replace(/^(?:은|는|이|가|아|야)?[\s,.]*/, '')}`;
};
const wo0 = G.words; G.words = (r, sim) => { if (!any() || !r?.free) return wo0(r, sim); let f = N.norm(r.free); try { if (f === r.free) f = near(f, sim); } catch (e) { G.err28 = e; } return wo0(f === r.free ? r : { ...r, free: f }, sim); };
// ---------- 말하기 ----------
const mute = () => any() && !G.M?.isC, l0 = G.line; G.line = (k, s, a) => { if (!mute()) return l0(k, s, a); if ((k === 'call' || k === 'name') && N.has(uid(a))) return ''; const x = l0(k, s, a); return typeof x === 'string' ? N.said(x) : x; };
const lg0 = S.log; S.log = function (f, n, t, ...a) { return lg0.call(this, f, n, typeof t === 'string' ? t.trim() : t, ...a); };
const sp0 = S.speak; S.speak = function () { for (const v of this.voice) if (v.parts?.includes('')) v.parts = v.parts.filter(Boolean); return sp0.call(this); };
})(window);
