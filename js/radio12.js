// 훈련의 무전 원칙: 짧게, 부대부터, 한 번에 하나. tutor.js를 고치지 않고 단계에 덧붙인다. 글은 text/lines.js의 G.RT12
(function (G) {
const T12 = G.RT12, T0 = G.Tutor, $ = i => document.getElementById(i), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const UNIT = /알파|브라보|찰리|델타|에코|폭스트롯|골프|호텔|시에라|빅터|킬로|마이크|로미오|[1-9]\s*(?:분대|소대)|수색|박격|포반|자주포|포병|포대|케이\s*나인|K-?9|155|트럭|보급차|대대|전\s*(?:부대|분대|원|병력|중대)|모두|모든|전부|전체|다\s*같이|총\s*공격/i;
const VAGUE = /저기|거기|여기로|저쪽|그쪽|이쪽|저리로?|그리로|저\s*(?:앞|뒤|위)/, JOIN = /그리고|그\s*다음|한\s*(?:다음|뒤|후)|하고\s*나서|고\s*나면|(?:이동|공격|사격|엄호|대기|점령|정찰|보급|치료)\s*하(?:고|면서|다가)|[가쏘]면서/;
// 부대 이름을 두 번 부르는 것은 실제 무전 습관이다. 길이를 셀 때 한 번으로 본다
const once = t => t.replace(/([가-힣A-Za-z0-9]+)([\s,.]+\1)+(?![가-힣A-Za-z0-9])/g, '$1');
// 고칠 점 하나만 고른다: 부대 없음, 막연한 장소, 긴 명령
G.lint12 = (text, raw) => { const t = once(String(text || '')), r = once(String(raw || '')); if (!UNIT.test(t) && !UNIT.test(r)) return 'who'; if (VAGUE.test(t)) return 'where'; const n = t.replace(/[\s,.!?]/g, '').length; return n > 20 || JOIN.test(t) ? 'long' : ''; };
G.Tutor = class extends T0 {
  constructor(u) {
    super(u); this.p12 = {}; this.r12 = u.last(); const F = f => this.L.find(f), set = (q, o) => { if (q) Object.assign(q, o); else console.warn('radio12: 단계 없음', o); };
    const v = F(q => q.mic9), k = F(q => q.say === 's2');
    set(v, { say: 's2n', cmd: T12.first, t: v?.t.replace(/ 짧고 또렷하게 말하면 됩니다\.$/, '') + T12.rule, bad12: T12.bad.who }); set(k, { cmd: T12.first, t: k?.t + T12.rule, bad12: T12.bad.who });
    set(F(q => q.say === 's4'), { bad12: T12.bad.where }); set(F(q => q.say === 's8c'), { bad12: T12.bad.long, last12: 1 });
  }
  say12(k) { if (this.p12[k]) return; this.p12[k] = 1; this.u.sim.hq(G.SER['r_' + k], { name: '행정보급관', vo: 'ser' }); this.tell(); }
  // 카드의 명령 칸 위에는 나쁜 예, 아래에는 고쳐 부를 말
  card12(k, text) { const c = document.querySelector('#tut code'); let e = $('fix12'); if (!k) return e?.remove(); if (!c) return; if (!e) { e = document.createElement('p'); e.id = 'fix12'; c.after(e); } e.innerHTML = `<s>${esc(text)}</s>${T12.fix[k]}`; this.place(true); }
  tick(now) {
    super.tick(now); if (this.end) return; const q = this.on, o = this.u.last();
    if (q !== this.q12) { this.q12 = q; if (q?.bad12) { const c = document.querySelector('#tut code'); if (c) { c.insertAdjacentHTML('beforebegin', `<p class="bad12"><s>${esc(q.bad12[0])}</s>${esc(q.bad12[1])}</p>`); this.place(true); } } }
    if (o && o !== this.r12) {
      this.r12 = o; if (q?.cmd && !this.done | (this.done && o.t >= this.t0) && o.kind !== 'ans' && /^(?:입력|음성)$/.test(o.via9 || o.via || '')) {
        const k = G.lint12(o.text, o.raw); this.g12 = k ? null : o; this.card12(k, o.raw || o.text); if (k) { this.b12 = k; this.say12(k); }
      } else this.g12 = null;
    }
    // 고쳐 부를 말이 이미 보이면 같은 뜻의 실패 글은 되풀이하지 않는다
    if (!this.done && $('fix12') && /^못 했습니다/.test($('tst')?.textContent)) $('tst').textContent = '';
    // 짧고 정확하게 불러 단계가 끝났을 때만 칭찬한다
    if (this.done && q && this.g12 && this.g12 === o) { this.g12 = null; if (this.b12) { this.b12 = ''; this.p12.ok = 1; this.say12('fix'); } else if (!this.p12.ok) this.say12('ok'); else if (q.last12) this.say12('ok2'); }
  }
};
// 새 대사 녹음: voice/index12t.json과 voice/t-rser.webm. 없으면 글만 나온다
if (G.Voice) { const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  if (k !== 'rser' || !G.RT12.on.has(t)) return c0.call(this, k, t); this.X12t ??= fetch('voice/index12t.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const q = (await this.X12t)[k]?.[t]; if (!q) return null; const id = '&' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await (this.P12t ??= fetch('voice/t-rser.webm').then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t, true); this.B.set(id, a); return a;
}; }
})(window);
