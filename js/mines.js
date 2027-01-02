// 분대 특수장비의 전투 동작: 조명지뢰(fl), 대전차지뢰(at), 의무 배낭(md). 크레모아는 defense.js가 맡는다
// 무엇을 몇 개 가져가는지는 company.js의 Co.slot, Co.slotN이 정한다. 여기서는 읽기만 한다
(function (G) {
const S = G.Sim.prototype, M = G.M, hyp = Math.hypot, wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), near = (a, b) => hyp(a.x - b.x, a.z - b.z), P4 = s => !!s && !s.side && /^p[1-4]$/.test(s.id);
const B = G.MINE = {
  fl: { nm: '조명지뢰', key: 'fl', w: 5, lit: 32, sec: 45, eye: 175, rep: 1.5 }, // w 인계철선이 양옆으로 뻗은 길이, lit 밝히는 반경, sec 타는 시간, eye 밤에 불빛 속 적이 보이는 거리
  at: { nm: '대전차지뢰', key: 'tm', r: .5, tank: .6 }, // r 차체와의 거리, tank 전차가 받는 피해. 장갑차는 한 번에 부서진다
  md: { half: .5 }, far: 46,
};
const left = (s, k) => s[B[k].key] || 0, laid = (sim, s, k) => (sim.mines || []).filter(q => q.s === s && q.k === k).length;
const settled = (sim, s) => { const l = sim.ok(s); return l.length > 1 && (!s.step || s.step.act === 'defend') && !s.steps.length && l.filter(m => m.goal).length <= 1 && sim.t - s.contactT > 6; };

// ---------- 준비와 보급 ----------
const gear0 = S.gearUp; S.gearUp = function (...a) {
  const r = gear0.apply(this, a), Co = G.Co, camp = !!M.isC; this.mines = []; this.lit9 = [];
  for (const s of this.squads) if (P4(s)) { const n = k => Co.slotN ? Co.slotN(s.id, k, camp) : 0; s.fl = s.fl0 = n('fl'); s.tm = s.tm0 = n('at'); s.md = s.md0 = n('md'); }
  return r;
};
const want = (sim, s) => [['fl', 'fl0', laid(sim, s, 'fl')], ['tm', 'tm0', laid(sim, s, 'at')], ['md', 'md0', 0]];
const fill0 = S.filledUp; S.filledUp = function (s, ...a) { for (const [k, k0, n] of want(this, s)) if (s[k0]) s[k] = Math.max(0, s[k0] - n); return fill0.call(this, s, ...a); };
const lack0 = S.lack; S.lack = function (s) { return lack0.call(this, s) || want(this, s).some(([k, k0, n]) => s[k0] && (s[k] || 0) + n < s[k0]); };

// ---------- 묻을 자리 ----------
const bad = (x, z) => { const i = M.ci(x, z); return x < 6 || z < 6 || x > M.MW - 6 || z > M.MD - 6 || !M.walk[i] || M.wet[i] || M.bld[i] >= 0 || M.trenchG[i] || !!M.deckAt?.(x, z); };
// 조명지뢰: 분대 앞 20~32m에 옆으로 벌려 놓는다. 철선이 적이 오는 방향을 가로지른다
S.flareSpots = function (s, n) {
  const c = this.mid(s), a = this.clayDir(s), L = []; for (const k of [0, -13, 13, -7, 7, -20, 20]) { if (L.length >= n) break; for (const r of [26, 31, 21, 16]) { const x = c.x + Math.sin(a) * r + Math.cos(a) * k, z = c.z + Math.cos(a) * r - Math.sin(a) * k; if (bad(x, z) || this.mines.concat(L).some(q => hyp(q.x - x, q.z - z) < 9)) continue; L.push({ x, z, dir: a }); break; } } return L;
};
// 대전차지뢰: 분대 앞 길 위의 한 곳에 두 개를 나란히 묻어 길을 막는다
S.atSpots = function (s, n) {
  const c = this.mid(s), a = this.clayDir(s); let b = null, bs = -1e9;
  for (const l of M.roads || []) for (let i = 1; i < l.length; i++) { const p = l[i - 1], q = l[i], D = hyp(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / D, uz = (q[1] - p[1]) / D;
    for (let t = 0; t < D; t += 3) { const x = p[0] + ux * t, z = p[1] + uz * t, d = hyp(x - c.x, z - c.z); if (d < 9 || d > B.far || bad(x, z) || this.mines.some(o => o.k === 'at' && hyp(o.x - x, o.z - z) < 5)) continue; const v = Math.cos(wrap(Math.atan2(x - c.x, z - c.z) - a)) * 14 - Math.abs(d - 24) * .5; if (v > bs) { bs = v; b = { x, z, ux, uz }; } } }
  if (!b) return []; const dir = Math.atan2(b.ux, b.uz); return (n > 1 ? [[-1.5, 0], [1.5, 0], [-1.5, 6], [1.5, 6]].slice(0, n) : [[0, 0]]).map(([k, u]) => ({ x: b.x - b.uz * k + b.ux * u, z: b.z + b.ux * k + b.uz * u, dir })).filter(q => !bad(q.x, q.z));
};
S.mineLay = function (s, k) {
  const l = this.ok(s).filter(m => !m.task && !m.panic && !m.lead && !m.mg), n = left(s, k), Q = n ? k === 'fl' ? this.flareSpots(s, n) : this.atSpots(s, Math.min(n, 4)) : []; let j = 0;
  for (const q of Q) { const m = l.filter(m => !m.task).sort((a, b) => near(a, q) - near(b, q))[0]; if (!m) break; m.task = { k: 'clay', mk: k, v: m, q, st: 0, t: this.t }; m.hold = 0; j++; } return j;
};
// 병사가 걸어가 설치하고 돌아온다. 크레모아와 같은 일감(clay)을 써서 새 명령을 받으면 똑같이 멈춘다
const put0 = S.clayPut; S.clayPut = function (m) {
  const k = m.task, mk = k.mk; if (!mk) return put0.call(this, m);
  const q = k.q, t = this.t, s = m.s, nm = B[mk].nm, key = B[mk].key, stop = () => { m.task = m.anim = null; }; m.tgt = null; if (t - s.contactT < 2.5 || t - k.t > (q.far40t ? 130 : 55) || !(s[key] > 0)) { stop(); return; }
  if (!k.st) { m.st = 0; m.act = nm + ' 설치하러 가는 중'; if (near(m, q) > 1.4) { if (!m.goal) { if ((k.tr = (k.tr || 0) + 1) > 10) { stop(); return; } this.go(m, q.x - Math.sin(q.dir) * .7, q.z - Math.cos(q.dir) * .7, 2, m.act); } return; } m.goal = m.path = null; k.st = 1; k.t1 = t; return; }
  m.st = 1; m.anim = 'loot'; m.animT = t; m.face = q.dir; m.act = nm + (mk === 'at' ? ' 묻는 중' : ' 설치 중'); if (t - k.t1 < (mk === 'at' ? B.at.put || 6 : 4)) return;
  s[key]--; this.mines.push({ ...q, k: mk, s, by: m, t }); stop(); this.note(m, `${G.josa(nm, '을', '를')} 설치했다`); if (s.ax !== undefined) this.go(m, s.ax, s.az, 2, '제자리로');
  if (!s[key] || !s.men.some(o => o.task?.mk === mk)) { s.mnW = 0; this.rec(s, '완료', `${nm} ${laid(this, s, mk)}개 설치`); this.say(s, [mk === 'fl' ? 'flset' : 'atset'], 1, 'mineset', 25); }
};

// ---------- 터질 때 ----------
S.flareUp = function (q, e) {
  this.mines = this.mines.filter(o => o !== q); const t = this.t; this.lit9.push({ x: q.x, z: q.z, t, end: t + B.fl.sec, s: q.s, n: 0 }); this.fx.push({ k: 'smoke', x: q.x, z: q.z, r: 1.6, sec: 38 }); if (this.stats) this.stats.flare = (this.stats.flare || 0) + 1;
  e.shock = t + 1.5; e.sup = Math.min(1, e.sup + .3); this.rec(q.s, '결과', '조명지뢰가 터져 주변이 밝아짐'); if (this.ok(q.s).length) this.say(q.s, ['flup'], 2, 'flup', 12);
};
const lit = (sim, e) => (sim.lit9 || []).some(f => f.end > sim.t && hyp(f.x - e.x, f.z - e.z) < B.fl.lit);
S.litAt = function (x, z) { return lit(this, { x, z }); };
// 불빛 속의 적은 드러난다. 벽 뒤와 건물 안은 비추지 못한다
const reveal = (sim, f) => {
  const t = sim.t, y = M.h(f.x, f.z) + 2, s = sim.ok(f.s).length ? f.s : sim.squads.find(s => !s.side && sim.ok(s).length), L = []; if (!s) return;
  for (const e of sim.men) { if (!e.side || e.state !== 'ok' || hyp(e.x - f.x, e.z - f.z) > B.fl.lit || sim.inb(e) >= 0) continue; const v = M.los(f.x, y, f.z, e.x, M.h(e.x, e.z) + (e.up || 0) + 1, e.z); if (v < 0 || v > 2.2) continue; e.seen = e.known = true; e.ex = Math.max(e.ex || 0, 1.3); e.spotT = e.hotT = t; L.push(e); }
  for (const a of sim.armor) if (a.state === 'ok' && !a.known && !a.dummy && hyp(a.x - f.x, a.z - f.z) < B.fl.lit) { a.spotT = t; sim.armorSpot(a, s); }
  if (L.length) { sim.contacts(s, L, sim.mid(s), 0, .97); f.n = Math.max(f.n, L.length); }
};
// 밤에는 불빛 속에 있는 사람이 멀리서도 보인다. 아군도 마찬가지다
const nv0 = S.nv9; S.nv9 = function (m, e) { if (M.N9?.night && this.lit9?.length && lit(this, e)) { const N = M.N9.night; return this.LT9 ||= { ...N, rc: Math.max(N.rc, 220), eye: B.fl.eye, ef: B.fl.eye, flash: B.fl.eye }; } return nv0 ? nv0.call(this, m, e) : null; };

// 차량만 대전차지뢰를 밟는다. 적 차량 목록(armor)만 보므로 아군 전차, 장갑차, 호송 차량, 보급 트럭에는 터지지 않는다
S.atBoom = function (q, a) {
  this.mines = this.mines.filter(o => o !== q); this.fx.push({ k: 'boom', x: q.x, z: q.z, s: 2.4, by: q.by }); if (this.stats) this.stats.atm = (this.stats.atm || 0) + 1; const s = q.s, was = this.bw; this.bw = B.at.nm;
  if (!a.tank) this.armorDead(a, q.by, B.at.nm);
  else { this.arDam(a, B.at.tank, q.by, B.at.nm); if (a.state === 'ok') { a.mob9 = 1; a.stun = Math.max(a.stun, this.t + 8); a.path = null; a.v = 0; a.turn = 0; this.armorPut?.(a, true); a.spotT = this.t; this.armorSpot(a, this.ok(s).length ? s : null); if (this.ok(s).length) this.say(s, ['attrk'], 2); this.rec(s, '결과', '적 전차가 대전차지뢰를 밟아 궤도가 끊어짐. 움직이지 못하지만 포는 쏠 수 있음'); } }
  for (const e of this.men) if (e.side && e.state === 'ok' && near(e, q) < 9) { e.sup = Math.min(1, e.sup + .6); e.shock = this.t + 2; if (near(e, q) < 3.2 && Math.random() < .6) this.hurt(e, q.by, true); }
  this.bw = was || '';
};
// 궤도가 끊어진 전차는 제자리에 선다
const car0 = S.carTick; S.carTick = function (a, dt) { if (a.mob9) return; return car0.call(this, a, dt); };

S.mineTick = function () {
  const t = this.t; if (this.over || !this.mines) return;
  for (const q of this.mines.slice()) {
    if (q.k === 'fl') { const c = Math.cos(q.dir), n = Math.sin(q.dir), e = this.men.find(e => e.side && e.state === 'ok' && !(e.up > 1) && Math.abs((e.x - q.x) * c - (e.z - q.z) * n) < B.fl.w && Math.abs((e.x - q.x) * n + (e.z - q.z) * c) < 1.2); if (e) this.flareUp(q, e); }
    else { const a = this.armor.find(a => a.state === 'ok' && !a.bk && !a.dummy && (a.v || 0) > .3 && this.armorEdge(a, q.x, q.z) < B.at.r); if (a) this.atBoom(q, a); }
  }
  for (const f of this.lit9) if (f.end > t && t >= (f.nx || 0)) { f.nx = t + B.fl.rep; reveal(this, f); } if (this.lit9.some(f => f.end < t)) this.lit9 = this.lit9.filter(f => f.end >= t);
  for (const s of this.squads) {
    if (!P4(s) || !(s.fl0 || s.tm0)) continue; const k = s.fl0 ? 'fl' : 'at', d = this.df, dep = d && (d.ph === 'dep' || d.ph === 'rest');
    // 다리 방어의 배치와 재정비 때는 크레모아처럼 스스로 설치한다
    if (0) { /* 12.1 스스로 설치하는 것은 mine40t.js */ const c = this.mid(s); if (hyp(c.x - this.T.objective.x, c.z - this.T.objective.y) < 105) s.mnW ||= t; }
    if (s.mnW && left(s, k) > 0 && !s.men.some(m => m.task?.k === 'clay') && settled(this, s)) { s.mnS = (s.mnS || 0) + 1; if (s.mnS > 6) { s.mnS = 0; if (!this.mineLay(s, k) && (s.mnN = (s.mnN || 0) + 1) > 3) { s.mnN = 0; s.mnW = 0; if (!dep) this.fail(s, k === 'at' ? '가까이에 차량이 지날 길이 없습니다. 길목을 정해 주십시오' : '설치할 자리까지 갈 수 없습니다'); } } } else s.mnS = 0;
  }
};
const arm0 = S.armorTick; S.armorTick = function (dt) { arm0.call(this, dt); if (this.t >= (this.mn9 || 0)) { this.mn9 = this.t + .15; this.mineTick(); } };

// ---------- 의무 배낭: 응급 처치 시간이 절반이 되고, 한 명을 살릴 때마다 한 명분을 쓴다 ----------
const do0 = S.doTask; S.doTask = function (m) {
  const k = m.task, s = m.s, v = k?.v; if (!k || m.side || !(s.md > 0) || k.k) return do0.call(this, m);
  if (k.st === 1 && !k.md && s.men.filter(o => o !== m && o.task?.md).length < s.md) { k.md = 1; k.t -= (m.medic ? 5 : 8) * (1 - .15 * Math.min(3, m.mdk || 0)) * B.md.half; }
  const was = v?.stable; const r = do0.call(this, m); if (k.md && !was && v.stable) { s.md--; if (this.stats) this.stats.medk = (this.stats.medk || 0) + 1; this.rec(s, '결과', s.md ? `의무 배낭으로 ${v.name} 응급 처치. ${s.md}명분 남음` : `의무 배낭으로 ${v.name} 응급 처치. 의무 배낭을 다 씀`); } return r;
};

// ---------- 말로 하는 명령 ----------
const FL = /조명\s*지뢰|트립\s*플레어/, AT = /(?:대\s*)?전차\s*지뢰/, ANY = /지뢰/, PUT = /설치|깔|묻|매설|놓|심어|막아|준비/, OUT = /회수|철거|제거|치워|치우|해체|거둬/;
const base = G.parseOrder; G.parseOrder = (text, W, last) => {
  let t = G.canon(text); if (G.Code) t = G.canon(G.Code.sub(t, W)); if (!ANY.test(t) || /크레모아|클레이모어/.test(t)) return base(text, W, last);
  const rest = t.replace(FL, ' ').replace(AT, ' ').replace(ANY, ' '); if (OUT.test(rest)) return [{ ids: [], steps: [], need: { w: '', why: '한번 설치한 지뢰는 거두지 않습니다. 아군은 밟아도 터지지 않습니다' } }]; if (!PUT.test(rest) && !/지뢰\s*(?:를|을)?\s*[.!]*\s*$/.test(t)) return base(text, W, last);
  const all = W.squads.filter(s => P4(s) && W.ok(s).length), I = all.filter(s => t.includes(s.kn) || t.includes(s.name)), k = FL.test(t) ? 'fl' : AT.test(t) ? 'at' : null, has = s => k ? s[B[k].key + '0'] > 0 : s.fl0 || s.tm0 || s.cl0, l9 = [].concat(last || W.last || []), H = all.filter(has), L = I.length ? I : /전\s*(?:분대|부대|원)/.test(t) ? H : H.filter(s => l9.includes(s.id)).length ? H.filter(s => l9.includes(s.id)) : H;
  const P = G.placesOf(rest.replace(/[1-4]\s*분대/g, ' '), W)[0] || null, g = (ids, mk) => ({ ids, steps: [mk === 'cl' ? { act: 'clay', place: P } : { act: 'mine', mk, place: P }], spread: null, report: false });
  if (!k && I.length && !I.some(has)) return [{ ids: [], steps: [], need: { w: '', why: `${I.map(s => s.name).join(', ')} 분대는 이번 작전에 지뢰를 가져오지 않았습니다` } }];
  if (!L.length) return [{ ids: [], steps: [], need: { w: '', why: `${k ? B[k].nm : '지뢰'}를 가져온 분대가 없습니다` } }];
  if (k) return [g(L.map(s => s.id), k)]; const of = s => s.fl0 ? 'fl' : s.tm0 ? 'at' : 'cl'; return [...new Set(L.map(of))].map(mk => g(L.filter(s => of(s) === mk).map(s => s.id), mk));
};
const say0 = G.sayStep; G.sayStep = (s, W) => s.act === 'mine' ? (s.place ? s.place.name + '에 ' : '') + B[s.mk].nm + ' 설치' : say0(s, W);
const asg0 = S.assign; S.assign = function (s, st, app, force) {
  const q = st[0]; if (q?.act !== 'mine') return asg0.call(this, s, st, app, force); const { mk, place: p } = q; if (!P4(s) || !(s[B[mk].key + '0'] > 0)) return this.fail(s, `이번 작전에 ${G.josa(B[mk].nm, '을', '를')} 가져오지 않았습니다`); if (!left(s, mk)) return this.fail(s, `남은 ${G.josa(B[mk].nm, '이', '가')} 없습니다`);
  s.mnW = this.t; s.mnN = 0; if (p) asg0.call(this, s, [{ act: 'defend', place: p }], app, force);
};

// ---------- 그림 ----------
let set = null, L9 = null; const dr0 = G.clayDraw; G.clayDraw = (sim, scene) => {
  dr0(sim, scene); const T = G.THREE || THREE, any = sim.squads.some(s => s.fl0 || s.tm0); if (!set && !any) return;
  if (!set) {
    set = { fl: [], at: [] }; const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(255,255,250,1)'); r.addColorStop(.1, 'rgba(255,250,225,.95)'); r.addColorStop(.28, 'rgba(255,232,180,.32)'); r.addColorStop(1, 'rgba(255,220,150,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const tx = new T.CanvasTexture(c);
    // 빛은 처음부터 두 개를 만들어 둔다. 도중에 더하면 화면이 한 번 멈춘다
    L9 = sim.squads.some(s => s.fl0) ? [0, 1].map(() => { const l = new T.PointLight(0xfff0cf, 0, 62, 1.15), p = new T.Sprite(new T.SpriteMaterial({ map: tx, blending: T.AdditiveBlending, depthWrite: false, transparent: true, fog: false })); p.visible = false; scene.add(l, p); return { l, p }; }) : [];
  }
  const mk = k => { const g = G.Eq12?.[k]?.() || new T.Mesh(k === 'at' ? new T.CylinderGeometry(.16, .16, .09, 24) : new T.CylinderGeometry(.03, .03, .3, 10), new T.MeshStandardMaterial({ color: 0x4b5236, roughness: .7 })); const o = new T.Group(); o.add(g); if (k === 'fl' && G.Eq12?.wire) for (const s of [-1, 1]) { const y = .3; o.add(G.Eq12.wire([.034, .316, -.01], [s * B.fl.w * .92, y, 0])); const p = new T.Mesh(new T.CylinderGeometry(.012, .012, .42, 6), new T.MeshStandardMaterial({ color: 0x43351f, roughness: .95 })); p.position.set(s * B.fl.w * .92, .16, 0); o.add(p); } scene.add(o); return o; };
  for (const k of ['fl', 'at']) { const L = (sim.mines || []).filter(q => q.k === k); L.forEach((q, i) => { const g = set[k][i] ||= mk(k); g.visible = true; g.position.set(q.x, M.h(q.x, q.z) - (k === 'at' ? .045 : 0), q.z); g.rotation.y = q.dir; }); for (let i = L.length; i < set[k].length; i++) set[k][i].visible = false; }
  const F = (sim.lit9 || []).filter(f => f.end > sim.t).slice(-L9.length), nt = !!M.N9?.night; L9.forEach(({ l, p }, i) => { const f = F[i]; if (!f) { l.intensity = 0; p.visible = false; return; } const a = Math.min(1, (sim.t - f.t) * 3, (f.end - sim.t) / 4), w = .86 + .14 * Math.sin(sim.t * 31 + i) * Math.sin(sim.t * 17.3), y = M.h(f.x, f.z); l.position.set(f.x, y + 3.2, f.z); l.intensity = a * w * (nt ? 70 : 24); p.position.set(f.x, y + .55, f.z); p.scale.setScalar((nt ? 5.5 : 3) * w); p.material.opacity = a; p.visible = true; });
};
})(window);
