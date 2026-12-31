// 11.18 콘크리트 벙커와 수류탄: 분대가 사격 범위를 비켜 옆으로 돌아가고, 한 명이 벽에 붙어 총안에 수류탄을 넣는다. 벙커는 남고 안의 기관총이 멈춘다
(function (G) {
const M = G.M, S = G.Sim.prototype, X = G.TX.x18, hyp = Math.hypot, near = (a, b) => hyp(a.x - b.x, a.z - b.z), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const B = G.SLIT18 = { max: 150, back: 5, side: 18, wall: 3.2, hit: [.55, .4], fuse: 2.7 }; // max 붙는 데 쓰는 가장 긴 시간(초), back과 side 분대가 모이는 자리(뒤로, 옆으로 m), wall 던지는 병사가 붙는 거리, hit 명중(기본, 사격 능력 몫), fuse 터질 때까지
const at = (a, u, v) => { const s = Math.sin(a.dir), c = Math.cos(a.dir); return [a.x + u * s + v * c, a.z + u * c - v * s]; }, off = (a, x, z) => Math.abs(wrap(Math.atan2(x - a.x, z - a.z) - a.dir)); // off 총구 방향에서 벗어난 각도. 벙커는 .95까지 쏜다
// ---------- 명령 ----------
const BW = /(?:콘크리트\s*|적\s*)*(?:벙커|토치카)|총안/, NO = /아껴|아끼|금지|지\s*(?:마|말)|필요|자유|알아서|마음껏|허가|보급|채워|채우|받아|챙겨|몇|남았|있나|있어|되나|될까|가능|\?|판처|드론|C4|유탄(?!\S*수류)/;
const po = G.parseOrder; G.parseOrder = (text, W, last) => {
  let t = G.nick(String(text)); if (G.fix17 && W?.byId) t = G.fix17(t, W); const no = /수류탄\S*\s*\S+지\s*(?:마|말)/.test(t); if (no) { const r = po(t.replace(/\S*(?:벙커|토치카|총안)\S*\s*/g, ''), W, last); for (const g of Array.isArray(r) ? r : []) if (g.steps?.some(q => q.act === 'pol1')) g.steps = g.steps.filter(q => q.act !== 'attack' || q.place); return r; } // 던지지 말라는 말을 공격으로 듣지 않게 한다
  if (W?.armor && BW.test(t) && /수류탄/.test(t) && /수\s*있(?:나|어|냐|습|을까|는)|되나|될까|가능(?:한가|하나|해\?|\?)/.test(t)) return null; // 물어본 말에 던지지 않는다
  if (!W?.armor || !BW.test(t) || !(/수류탄/.test(t) || /총안/.test(t) && /넣|던|까/.test(t)) || NO.test(t.replace(/수류탄/g, ''))) return po(text, W, last);
  const U = [...new Set(t.split('수류탄')[0].match(/알파|브라보|찰리|델타|시에라|전\s*부대/g) || [])], id = /표적\s*(\d+)/.exec(t), u = W.squads.find(s => !s.side && U.length && s.men.length && G.nick(s.name) === U[0]) || W.byId[(last || W.last || [])[0]] || W.byId.p1, c = u && W.mid(u), E = W.view.enemies.filter(e => e.ar?.bk && e.ar.known), r = e => (e.ar.state === 'ok' ? 0 : 1e4) + (c ? hyp(e.x - c.x, e.y - c.z) : 0), e = id ? E.find(e => e.n === +id[1]) : E.sort((a, b) => r(a) - r(b))[0];
  if (!e) return po(text, W, last); const m = /(?:넣|던지|던진|투척하|투척한|까)\S*?\s?(?:고|서|뒤|다음|후)(?:에)?\s+(\S.*)$/.exec(t); const go = `${U.join(' ')} 표적 ${e.n}에 수류탄 투척`.trim(), w = m && !/수류탄|던|넣|까/.test(m[1]) ? m[1] : ''; if (/^(?:알파|브라보|찰리|델타|시에라|킬로|빅터)/.test(w)) { const x = po(go, W, last), y = po(w, W, last); return Array.isArray(x) && Array.isArray(y) ? [...x, ...y] : x; } return po(go + (w ? '하고 ' + w : ''), W, last); // 뒤에 다른 부대를 부르면 따로 명령한다
};
const na0 = S.nadeAt; S.nadeAt = function (s, q, c) {
  const n = /^표적 (\d+)$/.exec(q.place?.name || ''), a = n && this.view.enemies.find(e => e.n === +n[1])?.ar; if (!a?.bk || a.state === 'dead') return na0.call(this, s, q, c);
  if (a.state === 'out') { this.fail(s, X.done); return null; } if (s.hv || s.id === 'mt' || !this.ok(s).some(m => m.nade > 0)) return na0.call(this, s, q, c); return { act: 'nade', x: a.x, z: a.z, name: q.place.name, bk: a };
};
// ---------- 다가가서 넣기 ----------
const far = (s, x, z, c) => { s.step = { act: 'move', x, z, fast: 1, sub: 1 }; s.path = null; };
// 붙을 쪽을 고른다: 벽에 붙을 자리와 모일 자리가 모두 걸어갈 수 있고 사격 범위 밖인 쪽 가운데 가까운 쪽
const pick = (o, a, c) => {
  let b = null, bs = 1e9; for (const g of [1, -1]) for (const u of [1.4, .4, -.6]) { const k = at(a, u, g * B.wall), K = M.nearWalk(...k); if (hyp(K[0] - k[0], K[1] - k[1]) > 1 || off(a, ...K) < 1) continue;
    for (const r of [1, .7, 1.3]) { const f = at(a, -B.back, g * B.side * r), F = M.nearWalk(...f); if (hyp(F[0] - f[0], F[1] - f[1]) > 6 || off(a, ...F) < 1.05) continue; const v = hyp(F[0] - c.x, F[1] - c.z) + (1.4 - u) * 4 + Math.abs(r - 1) * 10 + o.men.filter(e => e.side && e.state === 'ok' && e.known && hyp(e.x - F[0], e.z - F[1]) < 14).length * 12; if (v < bs) { bs = v; b = { g, K, F }; } } }
  return b;
};
const ns0 = S.nadeStep; S.nadeStep = function (s, q, l, c) {
  const a = q.bk; if (!a) return ns0.call(this, s, q, l, c); const t = this.t; q.t0 ??= t;
  const end = (line, why) => { const g = q.g; if (g?.task === null && g.why === '벙커 옆으로') g.goal = g.path = null; s.step = null; s.path = null; if (!s.steps.length || line !== 'x8ok') { s.steps = line === 'x8ok' ? s.steps : []; this.post(s, c.x, c.z, 10); s.hold = 1; } if (line) this.say(s, [line], 2); if (why) line ? this.rec(s, '실패', why) : this.fail(s, why); };
  if (q.ph === 'fly') return; if (q.ph === 'ok') return end('x8ok'); if (a.state !== 'ok') return end(); // 다른 부대가 먼저 끝냈다
  if (!q.p) { q.p = pick(this, a, c); if (!q.p) return end(null, X.way); this.say(s, ['x8go'], 1); this.rec(s, '자체 판단', `벙커 사격 범위를 비켜 옆으로 돌아감. 벙커까지 ${Math.round(near(c, a))}m`);
    // 정면에 있으면 먼저 옆으로 벗어난다
    if (off(a, c.x, c.z) < 1.05 && near(c, a) > 26) { const R = Math.min(75, near(c, a) * .75), v = Math.sin(1.2) * R * q.p.g, W = M.nearWalk(...at(a, Math.cos(1.2) * R, v)); if (W[0] > 6 && W[1] > 6 && W[0] < M.MW - 6 && W[1] < M.MD - 6 && off(a, ...W) > .95) { s.steps.unshift(q); return far(s, W[0], W[1]); } } }
  if (t - q.t0 > B.max) return end('x8far', '벙커 옆까지 가지 못함'); const { K, F } = q.p;
  if (hyp(c.x - F[0], c.z - F[1]) > 13 && !q.g) { if ((q.tr = (q.tr || 0) + 1) > 5) return end('x8far', '벙커 옆까지 가지 못함'); s.steps.unshift(q); return far(s, F[0], F[1]); }
  let g = q.g; if (!g || g.state !== 'ok' || g.panic || !(g.nade > 0)) { if (!l.some(m => m.nade > 0)) return end('x8none', '수류탄을 다 써서 벙커를 멈추지 못함'); const L = l.filter(m => m.nade > 0 && !m.task && !m.panic && m.sup < .7).sort((x, y) => (x.lead || x.mg || x.w.g === 'sr' ? 9 : 0) - (y.lead || y.mg || y.w.g === 'sr' ? 9 : 0) + near(x, a) - near(y, a)); if (!L.length) { q.w0 ??= t; return t - q.w0 > 15 ? end(null, X.man) : undefined; } g = q.g = L[0]; q.w0 = undefined; g.hold = 0; }
  if (hyp(g.x - K[0], g.z - K[1]) > 1.3) { if (!g.goal || g.why !== '벙커 옆으로') { g.hold = 0; g.st = 1; this.go(g, K[0], K[1], 2, '벙커 옆으로'); } return; }
  // 던진다
  g.goal = g.path = null; g.nade--; g.hold = t + 5; g.st = 1; g.anim = 'throw'; g.animT = t; g.cd = 1.6; const p = at(a, 2.3, 0), i = at(a, 1.2, 0); g.face = g.dir = Math.atan2(p[0] - g.x, p[1] - g.z); this.shout(g, '까 넣는다, 숙여!', 1); this.note(g, '벙커 총안에 수류탄을 던졌다'); q.ph = 'fly';
  const hit = Math.random() < Math.min(.95, B.hit[0] + g.aim * B.hit[1]), o = hit ? i : at(a, 4.2, -q.p.g * 1.5), n = { x: g.x, z: g.z, tx: o[0], tz: o[1], t0: t + .5, land: t + 1.2, boom: 1e9, side: 0, by: g, warn: true, lo: .5, hy: hit ? 1.3 : .12 }; this.nades.push(n);
  this.later(B.fuse, () => { const j = this.nades.indexOf(n); if (j >= 0) this.nades.splice(j, 1); this.fx.push({ k: 'boom', x: hit ? p[0] : o[0], z: hit ? p[1] : o[1], s: .8, by: g, w: '수류탄' }); if (a.state !== 'ok') { q.ph = 0; return; } a.spotT = this.t;
    if (hit) { this.slitOut(a, g); q.ph = 'ok'; } else { a.stun = Math.max(a.stun, this.t + 3); this.rec(s, '결과', '수류탄이 총안에 들어가지 않음'); if (this.ok(s).some(m => m.nade > 0)) this.say(s, ['x8miss'], 2); q.ph = 0; } });
};
// 추천 명령: 사격 범위 옆에 있거나 판처가 없는 분대에게 벙커 수류탄을 권한다
G.adv18 = (s, U, foes, add) => {
  if (s.squads.some(q => !q.side && [q.step, ...q.steps].some(p => p?.act === 'nade'))) return; let b = null, bs = 1e9; for (const e of foes) { const a = e.ar; if (!a?.bk || a.state !== 'ok' || !a.known) continue;
    for (const id of G.P3) { const q = s.byId[id], u = U.find(u => u.q === q), l = q ? s.ok(q) : []; if (!u || u.wait || l.length < 5 || !l.some(m => m.nade > 0) || q.step && (q.step.act === 'clear' || q.step.act === 'resup')) continue; const d = near(u.c, a), f = off(a, u.c.x, u.c.z) > 1; if (d > (f ? 75 : 48) || !f && l.some(m => m.pz > 0)) continue; const v = d + (f ? 0 : 40); if (v < bs) { bs = v; b = [q, e, f]; } } }
  if (b) add(b[2] ? 78 : 69, `${b[0].name} 표적 ${b[1].n}에 수류탄`, '');
};// 벙커 안의 기관총이 멈춘다. 벙커 모습은 그대로 남는다
S.slitOut = function (a, by) {
  if (a.state !== 'ok') return; a.state = 'out'; a.act = '제압'; a.tgt = a.lastT = null; a.burst = 0; a.dT = this.t; const v = this.view.enemies.find(e => e.ar === a); if (v) { v.gone = true; v.goneT = this.t; } for (const m of this.men) if (!m.side) m.arE = 0;
  this.stats.bunk = (this.stats.bunk || 0) + 1; by.xp += 6; by.bunk = (by.bunk || 0) + 1; this.note(by, '수류탄으로 적 벙커를 제압했다'); this.promo(by); for (const m of this.men) if (m.side && m.state === 'ok' && near(m, a) < 30) m.sup = Math.min(1, m.sup + .3); this.rec(by.s, '결과', '적 벙커 제압 (수류탄). 안의 기관총이 멈춤');
};
})(window);