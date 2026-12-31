// 시에라의 보조 장비, 빅터의 정찰 드론, 분대 특기의 전투 효과
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, Y = m => M.h(m.x, m.z) + (m.up || 0), near = (a, b) => hyp(a.x - b.x, a.z - b.z);
const add0 = S.add; S.add = function (...a) {
  const s = add0.apply(this, a); if (a[1] || !a[6]) return s; const camp = !!M.isC;
  s.sps = camp || !/^p/.test(s.id) ? [] : G.Co.spec(s.id); if (s.sps.includes('at')) s.u9.ac = (s.u9.ac || 0) + 1; s.sc = { cq: 0, as: 0, fs: 0, at: 0, df: 0 }; if (s.id === 'rc') s.aux = camp ? null : G.Co.S.aux || null; return s;
};
// 정찰 드론은 트럭으로 다시 채우지 않는다
const gear0 = S.gearUp; S.gearUp = function () { const r = gear0.call(this), s = this.byId.mt; if (s && !M.isC && !this.learn && G.Co.rdOn?.()) { s.dr = 2; s.rd0 = 2; } return r; };
// ---------- 분대 특기 ----------
S.spHit = function (m, T) {
  let k = 1; const A = m.s.sps, D = T.s.sps; if (A?.includes('cq') && near(m, T) < 30 && (this.inb(m) >= 0 || this.inb(T) >= 0)) k *= 1.2;
  if (D?.length) { if (D.includes('as') && T.mv) k *= .85; if (D.includes('df') && !T.mv && (!T.s.step || T.s.step.act === 'defend')) k *= .85; } return k;
};
S.spSup = function (m, e) { let k = this.tcSup(m); if (m.s.sps?.includes('fs')) k *= 1.2; if (e.s.sps?.includes('as') && e.mv) k *= .8; return k; };
// 무엇을 하다 적을 쓰러뜨렸는지 센다. 다음 특기 후보가 여기서 나온다
const cr0 = S.credit; S.credit = function (by, e, bay) {
  const s = by?.s; if (by && !by.side && e.side && s?.sc) { const a = s.step?.act, k = this.inb(e) >= 0 || this.inb(by) >= 0 ? 'cq' : s.supp || s.cvP || a === 'cover' || a === 'follow' || ['sup', 'hold'].includes(s.tc?.k) ? 'fs' : !s.step || a === 'defend' ? near(by, e) > 90 ? 'fs' : 'df' : 'as'; s.sc[k]++; } return cr0.call(this, by, e, bay);
};
// ---------- 레이저 표적지시기: 시에라가 멈춰서 볼 수 있는 곳만 비춘다 ----------
S.canLase = function (x, z) {
  const s = this.byId.rc; if (!s?.rg?.las || this.over) return null; const y = M.h(x, z) + 1.5, L = this.ok(s).filter(m => !m.goal && !m.mv && !m.panic && !m.task && m.sup < .7 && hyp(m.x - x, m.z - z) < (this.lasR19 || 260) && M.los(m.x, Y(m) + 1.4, m.z, x, y, z) >= 0); return L.find(m => m.w.g !== 'sr') || L[0] || null;
};
const foeAt = (o, x, z, r) => o.men.filter(e => e.side && e.state === 'ok' && e.seen && hyp(e.x - x, e.z - z) < r).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0] || o.armor.filter(a => a.state === 'ok' && a.known && hyp(a.x - x, a.z - z) < r)[0] || null;
S.laseOn = function (x, z, sec, say) {
  const m = this.canLase(x, z); if (!m) return false; const s = m.s, was = this.lase?.on && hyp(this.lase.x - x, this.lase.z - z) < 22; this.lase = { x, z, on: 1, m, e: foeAt(this, x, z, 14), end: Math.max(was ? this.lase.end : 0, this.t + sec), ck: 0 };
  if (!was) { this.rec(s, '시작', `${m.name}, 레이저로 표적을 비춤 (${x | 0},${z | 0})`); this.info(s, say ? '레이저로 비추고 있습니다. 빅터와 킬로를 바로 유도하겠습니다.' : '레이저로 포탄을 유도합니다.'); } return true;
};
const obs0 = S.obsAt; S.obsAt = function (x, z, dry) { if (!this.learn && !M.isC && this.byId.rc?.rg?.las) { if (dry) { if (this.canLase(x, z)) return 2; } else { const ok = this.laseOn(x, z, 26); this.cR?.log.push({ t: this.t, u: '시에라', kind: '유도', text: ok ? '레이저 유도 사격' : `레이저 유도 없음. ${this.noLase(x, z)}` }); if (ok) return 2; if (this.ok(this.byId.rc).length && !(this.t - (this.nlT ?? -99) < 40)) { this.nlT = this.t; this.info(this.byId.rc, `레이저로 유도할 수 없습니다. ${this.noLase(x, z)}.`); } } } return obs0.call(this, x, z); };
S.laseCmd = function (s, q) {
  if (!s.rg?.las) return this.fail(s, '이번 작전에는 레이저 표적지시기를 가져오지 않았습니다'); let p = q.place; if (p && /^표적/.test(p.name || '')) p = this.fixOn(p.name) || p; if (!p) { const e = this.view.enemies.filter(e => !e.gone).sort((a, b) => b.lt - a.lt)[0]; if (!e) return this.fail(s, '비출 표적이 없습니다. 장소나 표적을 불러 주십시오'); p = { x: e.x, y: e.y }; }
  if (!this.laseOn(p.x, p.y, 90, 1)) this.fail(s, `레이저로 비출 수 없습니다. ${this.noLase(p.x, p.y)}`);
};
const heat0 = S.heat; S.heat = function (dt) {
  heat0.call(this, dt); const L = this.lase; if (!L?.on || (L.ck -= dt) > 0) return; L.ck = .4; const t = this.t, off = w => { L.on = 0; this.rec(L.m.s, w ? '중단' : '완료', w || '레이저 지시 끝'); }; if (t > L.end) return off(); if (this.canLase(L.x, L.z) === null) return off(L.m.state !== 'ok' ? '레이저를 비추던 병사가 쓰러짐' : '표적이 가려지거나 자리를 옮겨 레이저 지시를 멈춤');
  const m = L.m; if (m.state === 'ok') m.act = '레이저 지시 중'; else L.m = this.canLase(L.x, L.z); if (!L.e || L.e.state !== 'ok') { L.e = foeAt(this, L.x, L.z, 14); return; }
  // 비추는 적이 움직이면 아직 떨어지지 않은 포탄도 따라간다
  const dx = L.e.x - L.x, dz = L.e.z - L.z, d = hyp(dx, dz); if (d < .4 || d > 25) return; L.x = L.e.x; L.z = L.e.z; for (const h of this.shells) if ((h.sv || h.big) && h.t > t + 1 && hyp(h.x - L.x, h.z - L.z) < 55 && !this.inDanger(h.x + dx, h.z + dz, 18).length) { h.x += dx; h.z += dz; }
};
// ---------- 말로 부르기 ----------
const base = G.parseOrder, g1 = (ids, st) => [{ ids, steps: [st], spread: null, report: false }];
G.parseOrder = (text, W, last) => {
  const t = G.canon(text), P = () => G.placesOf(t, W).filter(p => !p.rel)[0], mt = /박격포반?|중화기조/.test(t);
  if (/레이저|표적\s*지시/.test(t) && W.byId.rc && !/포격|발사|고폭/.test(t)) return g1(['rc'], { act: 'lase', place: P() });
  if (/드론/.test(t) && W.byId.mt?.rd0 && (mt || /정찰\s*드론/.test(t) && !/[1-4]\s*분대/.test(t))) return g1(['mt'], /복귀|돌아와|돌려|회수|철수/.test(t) ? { act: 'dback', place: null } : { act: 'drecon', place: P(), around: /주변|근처|주위|인근/.test(t) && !P() ? 1 : 0 });
  return base(text, W, last);
};
const say0 = G.sayStep; G.sayStep = (s, W) => s.act === 'lase' ? `${s.place?.name || '표적'} 레이저 지시` : say0(s, W);
})(window);
