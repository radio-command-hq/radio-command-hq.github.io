// 11.29 적 무기 노획: 할 일 없이 기다리는 병사가 가까이 쓰러진 적의 총을 가져다 쓴다. 소총은 자기 탄이 20% 아래일 때만, 기관총과 발사관은 탄이 넉넉해도 분대에 하나까지.
// 새 명령이 오거나 적이 가까우면 바로 그만둔다. 탄은 적이 쓰고 남긴 만큼만 있고, 떨어지거나 보급을 받으면 메고 있던 제 총을 다시 쓴다. "무기 노획해"로 시키면 탄이 절반 아래인 병사도 가져온다
(function (G) {
const M = G.M, S = G.Sim.prototype, X = G.TX.x29b, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), W0 = G.WEAPONS || G.ARMS18.W;
const N = G.LOOT29 = { low: .2, ord: .5, r: 38, gar: 14, far: 65, idle: 7, quiet: 9, take: { r: 5, h: 7 }, two: 2 }; // low 이보다 탄이 적으면, ord 명령했을 때, r 스스로 가는 거리, gar 건물이나 참호를 지킬 때, far 명령했을 때
const KEYS = Object.keys(W0).filter(k => ['mosin', 'ppsh', 'dp28', 't88', 't73'].includes(k)), key = w => KEYS.find(k => W0[k].n === w?.n), rnds = m => Math.max(0, m.mag) + m.mags * m.w.mag, frac = m => rnds(m) / ((G.MX(m) + 1) * m.w.mag), big9 = m => m.w.g === 'mg' || m.w.g === 'sr', pick = L => L[Math.random() * L.length | 0];
const inf = s => !s.side && !s.hv && s.id !== 'mt' && s.id !== 'kt' && !s.ride;
// 아군이 들 적의 총: 성능은 그대로, 그림은 그 총으로(js/gearfit.js의 KEY[0])
const gunOf = k => ({ ...W0[k], gm: k, foe29: 1 });
const heavyN = (sim, s) => s.men.filter(m => m.state === 'ok' && (m.w.foe29 && m.w.g === 'mg' || m.rp29 && m.pz > 0) || m.task?.e29 && m.task.L9 !== 'r').length;
// v에게서 m이 가져올 것: 'm' 기관총, 'p' 발사관, 'r' 소총
const kind = (sim, m, v, ord) => {
  if (!v.side || v.state !== 'dead' && v.state !== 'down' || v.nog29 && !(v.rpg > 0)) return null; const k = key(v.w), big = big9(m) || m.w.foe29 && m.w.g === 'mg';
  if (!big && !m.pz && !m.dop && !m.medic && !m.lead && !m.cmd && !/폭파|구급/.test(m.role || '') && m.s.id !== 'rc' && !heavyN(sim, m.s)) { if (v.rpg > 0) return 'p'; if (!v.nog29 && k && v.w.g === 'mg' && v.mag + v.mags * v.w.mag >= 60) return 'm'; }
  if (v.nog29 || !k || big || v.w.g !== 'rifle' && v.w.g !== 'smg' || m.w.g === 'gl' && m.gl > 0) return null; return frac(m) < (ord ? N.ord : N.low) && v.mag + v.mags * v.w.mag > Math.max(20, rnds(m) * (m.w.foe29 ? .2 : 1)) ? 'r' : null;
};
// 할 일 없이 기다리는가: 명령을 받고 나서 잠잠하고, 이동이나 공격 중이 아니며, 조용히 숨어 있는 중도 아니다
const idle = (sim, s) => { const t = sim.t, k = s.step; return !s.steps.length && (!k || ['defend', 'halt', 'cover', 'ambush'].includes(k.act) && (k.act !== 'defend' || k.done || hyp(k.x - s.ax, k.z - s.az) < 12 || s.hold)) && t - (s.od29 ?? -99) > N.idle && !(s.wait > t) && !s.supp && !s.dm16 && !s.dm && !s.rdy && !s.rout && s.roe !== 'stealth' && !(sim.by16?.st === 'go' && sim.by16.s === s) && !(s.tkW); };
const plan = (sim, s, ord) => {
  const t = sim.t, l = sim.ok(s); if (!l.length) return null; const R = ord ? N.far : s.gar != null || s.def9 ? N.gar : N.r, V = sim.men.filter(v => v.side && (v.state === 'dead' || v.state === 'down') && t > (v.ln29 || 0) && !sim.men.some(m => m.state === 'ok' && m.task?.v === v) && l.some(m => near(m, v) < R)); if (!V.length) return 0;
  let n = l.filter(m => m.task).length, got = 0, bad = 0; const lim = ord ? 3 : l.length > 3 ? N.two : 1; for (const want of ['m', 'p', 'r']) for (const v of V) { if (n >= lim) return got || 0; if (v.tk29) continue; let b = null, bd = R; for (const m of l) { if (m.task || m.panic || m.cb || m.sup > .2 || m.goal && s.step) continue; const d = near(m, v); if (d < bd && kind(sim, m, v, ord) === want) { bd = d; b = m; } } if (!b) continue; if (sim.danger(v.x, v.z, s) > .25) { bad = 1; continue; }
    b.task = { k: 'loot', e29: 1, v, L: [], L9: want, st: 0, x0: b.x, z0: b.z, t0: t }; b.hold = 0; v.tk29 = 1; n++; got++; if (!sim.over || got === 1) { const q = want === 'r' ? 't9low' : want === 'm' ? 't9mg' : 't9rpg'; sim.say(s, [q], 1, 't9' + want, want === 'r' ? 120 : 30); }
    sim.shout(b, pick(want === 'r' ? X.S.go : X.S.big), .7); sim.rec(s, ord ? '적용' : '자체 판단', `${G.josa(b.name, '이', '가')} 쓰러진 적의 ${G.josa(want === 'p' ? '발사관' : v.w.n, '을', '를')} 가지러 감${want === 'r' ? ` (탄약 ${Math.round(frac(b) * 100)}%)` : ''}`); if (want !== 'r') break; }
  return got || (bad ? -1 : 0);
};
const drop = m => { if (m.task?.e29) { m.task.v.tk29 = 0; m.task = m.anim = null; m.goal = m.path = null; } };
const own = (sim, m, why) => { const o = m.own29; if (!o) return; if (m.w.foe29) { m.w = o.w; m.mag = o.mag; m.mags = o.mags; } if (o.role) { m.role = o.role; m.team = o.team; } m.mg = o.mg; m.dry = m.mag <= 0 && m.mags <= 0 ? m.dry : 0; m.reload = 0; m.own29 = null; m.n29 = undefined; if (why) sim.rec(m.s, '자체 판단', `${G.josa(m.name, '이', '가')} 다시 제 총(${m.w.n})을 씀: ${why}`); };
// 가서 챙기는 동작. 전사자 장비를 챙기는 것(js/combat.js)과 같은 차례다
const lg0 = S.looting; S.looting = function (m) {
  const k = m.task; if (!k.e29) return lg0.call(this, m); const v = k.v, t = this.t, s = m.s; m.tgt = null; if (t - s.contactT < 3 || m.sup > .35 || t - k.t0 > 40) { v.ln29 = t + 40; return drop(m); }
  const nm = k.L9 === 'p' ? '발사관' : v.w.n; if (k.st === 0) { m.st = 0; m.act = `적 ${nm} 가지러 가는 중`; if (near(m, v) > 1.3) { if (!m.goal) { this.go(m, v.x + .75, v.z + .15, 2, m.act); if (!m.goal && near(m, v) > 1.6 && (k.tr = (k.tr || 0) + 1) > 8) { v.ln29 = t + 90; drop(m); } } } else { m.goal = m.path = null; k.st = 1; k.t = t; } return; }
  if (k.L9 === 'r' && frac(m) > N.ord) return drop(m); // 그사이 탄을 받았다
  m.st = 1; m.anim = 'loot'; m.animT = t; m.face = Math.atan2(v.x - m.x, v.z - m.z); m.act = `적 ${nm} 챙기는 중`; if (t - k.t < (k.L9 === 'r' ? N.take.r : N.take.h)) return;
  if (k.L9 === 'p') { m.pz = v.rpg; m.rp29 = 1; v.rpg = 0; this.say(s, ['t9okg'], 1, 't9okg', 20); }
  else { const w = key(v.w), same = m.w.foe29 && m.w.n === v.w.n; if (same) m.mags += v.mags + (v.mag > m.w.mag / 2 ? 1 : 0); else { m.own29 ||= { w: m.w, mag: m.mag, mags: m.mags, role: k.L9 === 'm' ? m.role : 0, team: m.team, mg: m.mg }; m.w = gunOf(w); m.mag = v.mag; m.mags = v.mags; if (m.mag <= 0 && m.mags > 0) { m.mags--; m.mag = m.w.mag; } if (k.L9 === 'm') { m.mg = true; m.role = '기관총수'; m.team = 1; } } m.burst = 0; m.dry = 0; m.reload = 0; m.n29 = m.mags; v.nog29 = 1; v.mag = v.mags = 0; if (k.L9 === 'm') this.say(s, ['t9okm'], 1, 't9okm', 20); else this.say(s, ['t9okr'], 0, 't9okr', 90); }
  this.note(m, `쓰러진 적의 ${G.josa(nm, '을', '를')} 노획했다`); this.rec(s, '결과', `${G.josa(m.name, '이', '가')} 적 ${G.josa(nm, '을', '를')} 노획${k.L9 === 'p' ? ` (${m.pz}발)` : ` (탄 ${rnds(m)}발)`}`); this.shout(m, pick(X.S.got), .5); this.stats.loot29 = (this.stats.loot29 || 0) + 1; v.tk29 = 0; const { x0, z0 } = k; m.task = m.anim = null; if (!m.goal) this.go(m, x0, z0, 1, '제자리로 돌아가는 중');
};
// 전사한 전우의 장비를 챙기는 셈이 이 일을 세지 않게 하고, 그 뒤에 노획을 살핀다
const cm0 = S.command; S.command = function () {
  cm0.call(this); if (this.learn || M.isC) return; const t = this.t; for (const s of this.squads) { if (!inf(s)) continue;
    for (const m of s.men) { if (m.task?.e29 && (m.state !== 'ok' || m.panic)) drop(m); if (m.rp29 && !(m.pz > 0) && t - (m.pzF ?? 0) > 3) m.rp29 = 0; const o = m.own29; if (!o || m.state !== 'ok') continue; const d = m.mags - m.n29; m.n29 = m.mags; if (d > 0) { /* 아군 탄을 받았다 */ o.mags = Math.min(G.MX({ ...m, w: o.w }), o.mags + d); o.mag = o.w.mag; if (m.w.g === 'mg') { m.mags -= d; m.n29 = m.mags; } else own(this, m, '아군 탄약을 받음'); } else if (m.mag <= 0 && m.mags <= 0) { if (!this.over) this.say(s, ['t9out'], 1, 't9out', 60); own(this, m, '노획한 총의 탄이 떨어짐'); } }
    if (t < (s.lk29 || 0)) continue; s.lk29 = t + 2; if (s.lo29 > t) { if (t - s.contactT > 3 && !s.men.some(m => m.task?.e29) && !s.step?.b) { const r = plan(this, s, 1); if (!r) s.lo29 = 0; } continue; } if (s.men.some(m => m.task?.e29) || t - s.contactT < N.quiet || this.avgSup(s) > .15 || !idle(this, s)) continue; plan(this, s, 0);
  }
};
// 명령: "무기 노획해", "적 총 챙겨", "적 기관총 가져와". 새 명령이 오면 하던 노획을 그만둔다
const as0 = S.assign; S.assign = function (s, st, app, force) {
  const q = st[0]; if (q?.act !== 'loot29') { if (!s.side && !app && !st.every(k => G.SOFT.has(k.act))) { s.od29 = this.t; s.lo29 = 0; for (const m of s.men) drop(m); } return as0.call(this, s, st, app, force); }
  if (this.over && !this.won17) return; if (!inf(s)) return this.fail(s, '이 부대는 적 무기를 가져올 수 없습니다'); const t = this.t; for (const m of this.men) if (m.side) m.ln29 = 0; if (t - s.contactT < 3) { this.say(s, ['t9hot'], 1); return this.rec(s, '실패', '교전 중이라 적 무기를 가져올 수 없음'); } const r = plan(this, s, 1);
  if (r > 0) { s.lo29 = t + 45; s.steps = []; if (s.step && !['defend', 'halt', 'cover', 'ambush'].includes(s.step.act)) { const c = this.mid(s); s.step = null; s.path = null; s.ax = c.x; s.az = c.z; s.hold = 1; } return; } if (r < 0) { this.say(s, ['t9hot'], 1); return this.rec(s, '실패', '적이 가까워 무기를 가져올 수 없음'); }
  const l = this.ok(s), any = this.men.some(v => v.side && (v.state === 'dead' || v.state === 'down') && (!v.nog29 || v.rpg > 0) && l.some(m => near(m, v) < N.far)); this.say(s, [any ? 't9full' : 't9none'], 1); this.rec(s, '실패', any ? '탄약이 충분하고 가져올 중화기가 없음' : `${N.far}m 안에 가져올 적 무기가 없음`);
};
const RX = /(?:적|북한군|쓰러진|죽은|떨어진)\S*\s*(?:들?의?\s*)?(?:무기|총기?|소총|기관총|화기|중화기|발사관|로켓|RPG|알피지|AK|에이케이)\S*\s*(?:좀\s*)?(?:노획|챙|주워|줍|가져|빼앗|뺏|써|쓰|회수|수거)|노획/i, OWN = /전사자|전우|아군|우리|무전기/, who = (t, W, last) => { const L = W.squads.filter(s => inf(s) && W.ok(s).length), I = L.filter(s => t.includes(s.kn) || t.includes(s.name)); if (I.length) return I; if (/전\s*(?:분대|부대|원|중대)|모두|다\s*같이/.test(t)) return L; const K = [].concat(last || W.last || []).map(i => W.byId[i]).filter(s => s && inf(s) && W.ok(s).length); return K; };
const ps0 = G.parseOrder; G.parseOrder = (text, W, last) => { const t = G.canon(text); if (RX.test(t) && !OWN.test(t) && !/(?:하|쓰|줍|챙기)지\s*(?:마|말)|금지|취소/.test(t)) { const L = who(t, W, last); if (L.length) return [{ ids: L.map(s => s.id), steps: [{ act: 'loot29', place: null }], spread: null, report: false }]; } return ps0(text, W, last); };
const sy0 = G.sayStep; G.sayStep = (s, W) => s.act === 'loot29' ? '적 무기 노획' : sy0(s, W);
{ const l0 = G.lexicon, WD = { cls: 'A', id: '적 무기 노획', say: ['무기노획', '무기노획해', '무기노획하라', '적무기노획', '적무기노획해', '노획해', '적무기챙겨', '적무기가져와', '적무기주워', '적총챙겨', '적총주워', '적총가져와', '적총빼앗아', '적소총챙겨', '적기관총챙겨', '적기관총가져와', '적무기빼앗아', '적무기사용해'] }; if (l0) G.lexicon = sim => { const Q = l0(sim); return sim && (sim.learn || M.isC) ? Q : { ...Q, words: [WD, ...Q.words] }; }; }
})(window);
