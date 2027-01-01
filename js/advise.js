// 추천 명령: 지휘관이 알 수 있는 것(아군 상태, 보고된 적, 보낸 명령)만 보고 지금 보낼 만한 무전을 고른다
(function (G) {
const M = G.M, hyp = Math.hypot, WAIT = 14; // 명령을 보낸 부대는 잠시 다시 추천하지 않는다
// 작전 단계: 앞 단계를 확보하면 다음 단계를 권한다
const PLAN = { town: { go: ['주유소', '읍내'], scout: ['앞산', '주유소', '교회', '급수탑', '시장'] }, mount: { go: ['장군바위', '적 참호', '221고지'], scout: ['장군바위', '헬기장', '약수터', '적 참호', '감시초소'] }, field: { go: ['양곡 창고', '다리', '샛말'], scout: ['철길', '양곡 창고', '과수원', '다리', '뒷산'] }, junc: { go: ['나들목', '주유소', '물류단지'], scout: ['솔재 언덕', '나들목', '주유소', '요금소', '정비고'] }, dike: { go: ['제방 마을', '다리'], scout: ['느티나무', '북쪽 제방', '배수장', '다리', '서쪽 제방'] }, camp: { go: ['다리', '적 참호', '모의 마을'], scout: ['관측탑', '다리', '적 참호', '솔숲', '뒷산'] } }[M.op] || M.N9?.plan;
const place = n => M.places.find(p => p.name === n), ACT = { attack: '공격', move: '이동', recon: '정찰', retreat: '후퇴' };
G.Advisor = class {
  constructor(sim) { this.sim = sim; this.stage = 0; this.scouted = new Set(); this.sent = new Map(); this.list = []; }
  // 보낸 무전 기억: 같은 추천이 바로 다시 나오지 않게 한다
  note(text) { const s = this.sim; this.sent.set(text, s.t); const P = G.parseOrder(text, s, s.last); for (const g of P || []) if (!g.report) for (const id of g.ids) { const q = s.byId[id]; if (!q) continue; q.ordT = s.t; q.ordStep = q.step; const la = g.steps[g.steps.length - 1]; q.ordAct = la?.act; q.ordP = la?.place; if (la?.act === 'thermal') q.thT = s.t; for (const st of g.steps) if ((st.act === 'recon' || st.act === 'drecon') && st.place) this.scouted.add(st.place.name); } }
  build() {
    const s = this.sim, t = s.t, out = [], add = (p, text, why) => { const k = this.sent.get(text); if (k !== undefined && t - k < (/보고$/.test(text) ? 18 : 40)) return; if (!out.some(o => o.text === text)) out.push({ p, text, why }); };
    if (s.over) return this.list = []; { const tu = G.tutor, q = tu?.on; if (tu && !tu.end && s.learn) return this.list = tu.done || tu.on?.mic9 || tu.wait9?.() || tu.on22?.() ? [] : (q?.chip || (q?.cmd ? [q.cmd] : [])).map((text, i) => ({ p: 99 - i, text, why: '' })); }
    if (s.df?.ph === 'dep') { s.dfTips(add); return this.list = out.sort((a, b) => b.p - a.p); }
    const inf = G.P3.map(id => s.byId[id]), AR = s.view.enemies.find(e => !e.gone && e.ar), foes = s.view.enemies.filter(e => !e.gone && !e.ar && t - e.t < 100), O = s.T.objective, mt = s.byId.mt, rc = s.byId.rc;
    const S = [...inf, rc].map(q => { const l = s.ok(q), c = s.mid(q); return { q, n: l.length, c, avg: s.avgSup(q), hot: t - q.contactT < 9, wait: q.ordT !== undefined && t - q.ordT < WAIT && (!q.step || q.step === q.ordStep), foe: foes.map(e => ({ e, d: hyp(e.x - c.x, e.y - c.z) })).sort((a, b) => a.d - b.d)[0], low: l.length <= q.n0 * .4, wk: l.length <= q.n0 * .5, dry: l.length && l.reduce((a, m) => a + m.mags, 0) / l.length < 2 }; }).filter(u => u.n);
    // 피해가 큰 분대는 멀쩡한 분대가 남아 있는 동안 공격에 내보내지 않는다
    const weak = u => u.wk && S.some(v => v.q !== rc && !v.wk), pzOk = q => t - (q.pzF ?? -99) > 45 && s.ok(q).some(m => m.pz > 0 && !m.panic);
    // 쏴도 효과가 없던 자리는 적이 새로 확인되기 전에는 다시 권하지 않는다
    const dud = (x, z, lt, r = 16) => { const D = (s.duds || []).filter(d => t - d.t < 240 && hyp(d.x - x, d.z - z) < r), b = D[D.length - 1]; return !!b && (D.length > 1 && t - b.t < 90 || !(lt > b.t + 4)); };
    const go = PLAN.go.map(place), blind = !s.view.enemies.length, near = (p, r) => S.filter(u => u.q !== rc && hyp(u.c.x - p.x, u.c.z - p.y) < r), clear = p => !foes.some(e => hyp(e.x - p.x, e.y - p.y) < p.r);
    while (this.stage < go.length - 1 && (near(go[this.stage], 20).some(u => !u.hot || clear(go[this.stage])) || near(go[go.length - 1], 38).length)) this.stage++;
    const P = go[this.stage], last = this.stage === go.length - 1, holding = near(O, 32), safe = (x, z) => !s.men.some(m => !m.side && m.state !== 'dead' && hyp(m.x - x, m.z - z) < 30), free = u => !u.wait && (!u.q.step || u.q.step.act === 'defend');
    // 이미 다른 분대가 맡은 곳은 다시 권하지 않는다. 분대마다 다른 역할을 준다
    const on = (x, z) => inf.filter(q => s.ok(q).length && ([q.step, ...q.steps].some(k => k && ['attack', 'clear'].includes(k.act) && hyp(k.x - x, k.z - z) < 36) || (t - (q.ordT ?? -99) < WAIT && ['attack', 'clear'].includes(q.ordAct) && q.ordP && hyp(q.ordP.x - x, q.ordP.y - z) < 36))).length;
    // 다른 부대가 가 있거나 가고 있는 곳
    const taken = (x, z, me) => S.some(v => v.q !== me && (hyp(v.c.x - x, v.c.z - z) < 24 || [v.q.step, ...v.q.steps].some(k => k?.x !== undefined && hyp(k.x - x, k.z - z) < 24) || t - (v.q.ordT ?? -99) < WAIT && v.q.ordP?.x !== undefined && hyp(v.q.ordP.x - x, v.q.ordP.y - z) < 24));
    if (s.prop && t - s.prop.t < 60) s.prop.alts.slice(0, 2).forEach((a, i) => add(150 - i, a.n)); for (const q of [...inf, rc]) if (q.ck && t - q.ck.t < 55) add(140, `${q.name} 진행해`, ''), add(135, `${q.name} 취소`, '');
    if (s.asked && t - s.asked.t < 45) add(130, s.asked.text);
    const pinned = S.filter(u => u.hot && (u.q.pinT || u.avg > .45));
    // 위급한 분대부터
    for (const u of S) {
      if (u.wait) continue; const N = u.q.name;
      if (u.low && u.hot && u.avg > .3 && u.q.step?.act !== 'retreat' && S.some(v => v !== u && v.q !== rc && !v.low)) add(u.q === rc ? 62 : 84, `${N} 후퇴`, `${u.q.n0}명 중 ${u.n}명만 싸울 수 있다`);
      else if (u.dry && !u.hot) 0; if (s.ammo(u.q) < .22 && u.q !== mt && u.q.step?.act !== 'resup' && !(u.hot && u.avg > .3)) add(82, s.trucks.some(k => k.st !== 'dead' && k.st !== 'burn' && s.tkUse(k, u.q)) ? `${N} 보급 트럭 불러` : `${N} 전진기지에서 보급`, '');
    }
    for (const u of S) if (!u.wait && !u.hot && u.q !== mt && u.q.step?.act !== 'refit' && !u.low && u.n <= u.q.n0 * .67 && !(t - (u.q.refT ?? -99) < 90) && (s.canBack(u.q).length || u.q.men.filter(m => m.state === 'ok' && m.hurt).length > 1) && !holding.includes(u)) add(68, `${u.q.name} 물러나서 재정비해`, '');
    for (const u of S) if (!u.wait && u.q !== rc && u.foe && u.foe.d < 60 && u.foe.e.cnt <= 2 && !u.foe.e.mg && u.avg < .25 && !u.q.yl && foes.reduce((a, e) => a + (hyp(e.x - u.foe.e.x, e.y - u.foe.e.y) < 45 ? e.cnt : 0), 0) <= 3 && u.n >= 6) add(57, `${u.q.name} 투항 권고`, '');
    // 엄호는 목표로 가는 아군을 지정한다. 앞장선 분대가 없으면 직접 공격한다
    const cv9 = (q, P) => { const L = S.filter(v => v.q !== q && /^p\d/.test(v.q.id) && v.n > 2), w = L.find(v => ['attack', 'clear'].includes(v.q.step?.act)) || L.find(v => v.q.step?.act === 'move'); return w ? `${q.name} ${w.q.name} 엄호` : `${q.name} ${P.name} ${q.id === 'rc' ? '정찰' : q.hv ? '방어' : '공격'}`; };
    for (const u of pinned) {
      const e = u.foe?.e; if (!e) continue; if (mt.sm > 0 && s.gun.st === 'set' && hyp(e.x - s.gun.x, e.y - s.gun.z) < G.MTR && s.ok(mt).length && !(t - mt.ordT < 22) && u.foe.d > 25) add(88, `빅터 표적 ${e.n}에 연막`, `${u.q.name}가 사격에 묶였다`);
      const h = S.find(v => v !== u && v.q !== rc && free(v) && !pinned.includes(v) && hyp(v.c.x - e.x, v.c.z - e.y) < 150); if (h) add(u.q === rc ? 66 : 86, `${h.q.name} ${u.q.name} 엄호`, `묶인 ${u.q.name}를 돕는다`);
    }
    // 연막: 묶인 분대뿐 아니라 다친 병사를 옮기거나 물러나는 분대도 가려 준다
    const smk = (x, z) => mt.sm > 0 && s.ok(mt).length && s.gun.st === 'set' && hyp(x - s.gun.x, z - s.gun.z) < G.MTR && !(t - mt.ordT < 22) && !M.smokes.some(m => hyp(m.x - x, m.z - z) < 24); for (const u of S) if (u.hot && u.foe && u.foe.d > 25 && smk(u.foe.e.x, u.foe.e.y) && (u.q.step?.act === 'retreat' || u.q.men.some(m => m.state === 'down' && !m.stable))) add(87, `빅터 표적 ${u.foe.e.n}에 연막`, '');
    for (const u of S) if (!u.hot && !u.wait && u.q.men.some(m => m.state === 'down' && !m.stable && !m.help)) add(83, `${u.q.name} 부상자 조치`, '교전이 멎었다');
    const far1 = (x, z, r) => !s.men.some(m => !m.side && m.state !== 'dead' && hyp(m.x - x, m.z - z) < r), p3 = s.byId[G.drU(s)], dron = s.ok(p3).length && p3.dr > 0 && !s.drones.some(d => !d.foe) && !(t - (p3.drT ?? -99) < 20);
    if (!dron && mt?.dr > 0 && s.ok(mt).length && t > 25 && !s.drones.some(d => !d.foe) && foes.length < 3) { const n = PLAN.scout.concat(P.name).find(n => !this.scouted.has(n)); if (n) add(60, `${mt.name} 정찰 드론으로 ${n} 정찰`, ''); }
    if (dron) { const b = foes.filter(e => far1(e.x, e.y, 14) && hyp(e.x - s.mid(p3).x, e.y - s.mid(p3).z) < 230).sort((a, b) => b.cnt + (b.mg ? 4 : 0) - a.cnt - (a.mg ? 4 : 0))[0], n = PLAN.scout.concat(P.name).find(n => !this.scouted.has(n)); const thick = b && foes.reduce((a, e) => a + (hyp(e.x - b.x, e.y - b.y) < 40 ? e.cnt : 0), 0) >= 6 && !S.some(u => u.hot && u.foe && hyp(u.foe.e.x - b.x, u.foe.e.y - b.y) < 45); if (b && !thick && (b.cnt >= 3 || b.mg)) add(77, `${p3.name} 공격 드론으로 표적 ${b.n} 공격`, ''); else if (n) add(foes.length ? 56 : 75, `${p3.name} 정찰 드론으로 ${n} 정찰`, ''); }
    if (AR && t - (AR.ar.fireT ?? -99) < 7 && smk(AR.x, AR.y)) add(93, `빅터 표적 ${AR.n}에 연막`, ''); if (AR) { const u = S.filter(u => !u.wait && (pzOk(u.q) && hyp(u.c.x - AR.x, u.c.z - AR.y) < 170 || u.q.c4 > 0 && hyp(u.c.x - AR.x, u.c.z - AR.y) < 75)).sort((a, b) => hyp(a.c.x - AR.x, a.c.z - AR.y) - hyp(b.c.x - AR.x, b.c.z - AR.y))[0]; if (u) add(88, `${u.q.name} 표적 ${AR.n}에 ${pzOk(u.q) ? '판처파우스트' : 'C4 투척'}`, ''); else if (dron && p3.dr >= s.drNeed(AR.ar) && hyp(AR.x - s.mid(p3).x, AR.y - s.mid(p3).z) < 230 && far1(AR.x, AR.y, 14)) add(88, `${p3.name} 공격 드론으로 표적 ${AR.n} 공격`, ''); else { const q = S.find(u => !u.wait && u.q !== rc && /pz|c4/.test(u.q.kit) && s.lackT(u.q).length); if (q) add(86, `${q.q.name} 보급 트럭 불러`, ''); } }
    G.adv18?.(s, S, foes, add);
    for (const id of G.P3) { const q = s.byId[id], u = S.find(u => u.q === q); if (!u || u.wait || !pzOk(q) || q.step && (q.step.act === 'clear' || q.step.act === 'resup' || q.step.x !== undefined && hyp(q.step.x - u.c.x, q.step.z - u.c.z) < 32)) continue; const e = foes.filter(e => s.men.some(m => m.side && m.state === 'ok' && m.seen && hyp(m.x - e.x, m.z - e.y) < 14) && (e.mg || e.cnt >= 3 && M.buildings.some(b => hyp(b.x - e.x, b.z - e.y) < 9)) && !s.drones.some(d => !d.foe && d.kind === 'strike' && hyp(d.tx - e.x, d.tz - e.y) < 20) && !out.some(o => /드론으로 표적/.test(o.text) && o.text.includes('표적 ' + e.n + ' ')) && far1(e.x, e.y, 16) && hyp(e.x - u.c.x, e.y - u.c.z) < 170 && hyp(e.x - u.c.x, e.y - u.c.z) > 35)[0]; if (e) { add(u.hot ? 76 : 67, `${q.name} 표적 ${e.n}에 판처파우스트`, ''); break; } }
    if (s.arty1 && t > s.k9T) { const near1 = foes.filter(e => hyp(e.x - O.x, e.y - O.y) < 46), n = near1.reduce((a, e) => a + e.cnt, 0); if ((n >= 4 || near1.length >= 2) && far1(O.x, O.y, 60) && S.some(u => hyp(u.c.x - O.x, u.c.z - O.y) < 190)) add(85, `킬로 ${O.name}에 포격`, ''); }
    const busy0 = inf.some(q => q.step?.act === 'attack' && s.ok(q).length);
    // 박격포: 보고된 적 가운데 아군과 떨어진 가장 큰 표적
    const gun = s.gun, reach = (x, z) => hyp(x - gun.x, z - gun.z) < G.MTR; if (s.ok(mt).length && gun.st === 'set' && !holding.length) { const w = mt.want && t - mt.want.t < 60 && mt.want.n, sp = !w && !(t - mt.ordT < 22) && !reach(O.x, O.y) && S.some(u => u.q !== rc && hyp(u.c.x - gun.x, u.c.z - gun.z) > 95) && (p => p && (s.trod.has(p.name) || S.some(u => u.q !== rc && hyp(u.c.x - p.x, u.c.z - p.y) < 45)) && p.name)(s.mtSpot(O.x, O.y)); if (w || sp) add(w ? 120 : 81, `빅터 ${G.ro(w || sp)} 이동`, ''); }
    if (s.ok(mt).length && gun.st === 'set' && mt.he > 0 && !(t - mt.ordT < 22)) {
      const b = foes.filter(e => reach(e.x, e.y) && safe(e.x, e.y) && (e.cnt > 1 || e.mg) && t - e.lt < 40 && !dud(e.x, e.y, e.lt)).map(e => ({ e, v: e.cnt + (e.mg ? 5 : 0) - hyp(e.x - P.x, e.y - P.y) * .03 })).sort((a, b) => b.v - a.v)[0];
      const hard = b && s.toughAt(b.e.x, b.e.y); if (hard && busy0 && smk(b.e.x, b.e.y)) add(81, `빅터 표적 ${b.e.n}에 연막`, ''); else if (b && !hard) add(80, `빅터 표적 ${b.e.n} 사격`, `적 ${b.e.cnt}명${b.e.mg ? ', 기관총' : ''} 보고됨`); else if (!b && !blind && reach(P.x, P.y) && safe(P.x, P.y) && !holding.length && !dud(P.x, P.y, -99, 30)) add(72, `빅터 ${P.name} 사격`, '공격 전에 먼저 두들긴다');
    }
    // 확보한 뒤에는 지킨다
    if (holding.length) for (const u of holding) if (!u.wait && u.q.step?.act !== 'defend' && (!u.q.step || s.holdT > 0)) add(78, `${u.q.name} ${O.name} 방어`, '적의 역습에 대비한다');
    // 정찰
    if (S.some(u => u.q === rc)) { const u = S.find(u => u.q === rc), n = PLAN.scout.find(n => !this.scouted.has(n)); if (free(u) && !u.hot && n && !holding.length) add(foes.length ? 58 : 76, `시에라 ${n} 은밀히 정찰`, '적의 위치를 먼저 알아낸다'); }
    { const u = S.find(u => u.q === rc), d = u && hyp(u.c.x - P.x, u.c.z - P.y); if (u && rc.th > 0 && !(rc.thz) && !(t - (rc.thT ?? -99) < 45) && !u.wait && (!rc.step || rc.step.act === 'defend') && t > 25 && d < 200 && hyp(u.c.x - M.OP.hq[0], u.c.z - M.OP.hq[1]) > 40 && M.los(u.c.x, M.h(u.c.x, u.c.z) + 1.7, u.c.z, P.x, M.h(P.x, P.y) + 2, P.y) >= 0 && (blind || foes.filter(e => t - e.lt < 12).length < 2 || M.smokes.length)) add(79, `시에라 열상 장비로 탐지`, ''); }
    { const e = foes.filter(e => t - e.lt > 12).sort((a, b) => hyp(a.x - P.x, a.y - P.y) - hyp(b.x - P.x, b.y - P.y))[0], u = S.find(u => u.q === rc && free(u) && !u.hot); if (e && u) add(63, `시에라 표적 ${e.n} 은밀히 정찰`, ''); }
    // 할 일이 없는 분대: 숙련된 분대는 공격, 서툰 분대는 엄호
    const idle = S.filter(u => u.q !== rc && free(u) && !(u.low && S.some(v => v.q !== rc && !v.low)) && !(holding.includes(u) && clear(O))).sort((a, b) => b.q.skill - a.q.skill), busy = inf.filter(q => q.step?.act === 'attack' && s.ok(q).length).length;
    // 처음에는 시에라와 드론의 정찰만 권한다. 적을 찾거나 살필 만큼 살핀 뒤에 분대를 움직인다
    if (blind && t < 110 && s.ok(rc).length) idle.length = 0;
    if (blind && idle.length) { // 아직 적을 못 찾았다: 능선까지 붙어서 살핀다
      const A = place(M.front); idle.forEach((u, i) => { if ((A.x - u.c.x) * Math.sin(M.hdg) + (A.y - u.c.z) * Math.cos(M.hdg) > 14) { const f = Math.sin(M.hdg), g = Math.cos(M.hdg), nm = (r) => G.DIRS[Math.round((Math.atan2(-g * r, -(f * r)) + 6.2832) / .7854) % 8][0], L = [['', 0], [nm(1), 1], [nm(-1), -1]].map(([d]) => { const o = G.DIRS.find(q => q[0] === d), l = o ? hyp(o[1], o[2]) : 1; return [d ? `${M.front} ${d}쪽` : M.front, A.x + (o ? o[1] / l * 30 : 0), A.y + (o ? o[2] / l * 30 : 0)]; }).filter(p => !taken(p[1], p[2], u.q) && !out.some(o => o.text.includes(p[0] + '으로') || o.text.includes(G.ro(p[0]) + ' 은밀히')) && M.walk[M.ci(p[1], p[2])]); if (L[0]) add(66 - i, `${u.q.name} ${G.ro(L[0][0])} 은밀히 이동`, ''); } else add(60 - i, `${u.q.name} ${P.name} 은밀히 정찰`, ''); }); if (idle.length > 1 && !idle.some(weak)) add(42, `전 분대 ${P.name} 공격`, ''); idle.length = 0;
    }
    if (idle.length > 1 && idle.length + busy >= S.filter(u => u.q !== rc).length - 1 && !holding.length) 0; if (idle.length > 1 && !idle.some(weak) && last && !clear(O) && !on(O.x, O.y)) add(52, `전 분대 ${O.name} 공격`, '남은 적을 몰아낸다');
    let given = 0; const alts = new Set(); idle.forEach((u, i) => {
      const N = u.q.name, far = u.foe && u.foe.d < 95 ? u.foe.e : null; if (weak(u)) { add(64, cv9(u.q, P), ''); return; }
      const n = on(P.x, P.y) + given, alt = PLAN.scout.map(place).find(p => p && p !== P && hyp(p.x - P.x, p.y - P.y) < 110 && clear(p) && !on(p.x, p.y) && !alts.has(p.name) && !S.some(v => v !== u && hyp(v.c.x - p.x, v.c.z - p.y) < 25));
      if (n === 0) add(74, `${N} ${P.name} 공격`, ''); else if (n === 1) add(71, cv9(u.q, P), ''); else if (alt) { alts.add(alt.name); add(65, `${N} ${alt.name} 방어`, ''); } else add(60, `${N} ${(u.c.z - P.y) * Math.sin(M.hdg) - (u.c.x - P.x) * Math.cos(M.hdg) > 0 ? '오른쪽' : '왼쪽'}으로 우회해서 ${P.name} 공격`, ''); given++;
      if (far && far.cnt <= 4 && !on(far.x, far.y)) add(55 - i, `${N} 표적 ${far.n} 공격`, '');
    });
    // 진행 중인 분대에게 내릴 수 있는 다음 명령
    for (const u of S) if (!u.wait && u.q.step && u.q.step.act !== 'defend') { const N = u.q.name; if (u.q !== rc && !weak(u) && u.hot && u.foe && u.foe.d < 45 && u.avg < .35 && u.q.step.act === 'attack' && u.q.skill > .5) add(50, `${N} 표적 ${u.foe.e.n} 돌격`, '적의 사격이 약하다'); else if (u.hot && u.avg > .3) add(48, `${N} 방어`, `${ACT[u.q.step.act] || '이동'}을 멈추고 버틴다`); }
    if (busy && !holding.length && !blind && smk(P.x, P.y)) add(safe(P.x, P.y) ? 58 : 79, `빅터 ${P.name}에 연막`, '다가가는 분대를 가려 준다');
    for (const u of S) if (u.q !== rc && free(u) && !u.hot && t - (u.q.ordT ?? -99) > 30 && u.q.gar == null && !holding.length && !on(P.x, P.y) && s.freeB(u.q, u.c.x, u.c.z, 32) >= 0) add(34, `${u.q.name} 건물 점령`, '');
    if (S.some(u => u.q === rc && free(u))) add(40, cv9(rc, P), '떨어져서 사격으로 돕는다'); for (const u of holding) if (!u.wait && u.q.step?.act === 'defend' && foes.length) add(36, `${u.q.name} 표적 ${foes[foes.length - 1].n} 제압 사격`, '다가오는 적에게 사격을 모은다');
    { const h = s.squads.find(q => q.hv), l = h ? s.ok(h) : []; if (l.length && h.hw.st !== 'dead' && !h.step && t - (h.ordT ?? -99) > 40 && t - h.hw.fireT > 25 && h.hw.am > 0) { const c = s.mid(h), e = foes.map(e => [e, hyp(e.x - c.x, e.y - c.z)]).sort((a, b) => a[1] - b[1])[0]; if (h.hv === 'ap' ? e : e || P) add(77, h.hv === 'ap' ? cv9(h, P) : e ? `${h.name} 표적 ${e[0].n} 제압 사격` : cv9(h, P), h.hv === 'k4' ? '유탄으로 진지를 두드린다' : '멀리서 기관총으로 제압한다'); } }
    const w = S.filter(u => !u.wait && u.q !== rc).sort((a, b) => a.q.skill - b.q.skill)[0]; if (w && t > 20) add(30, `${w.q.name} 상황 보고`, w.q.skill < .4 ? '서툰 분대라 확인이 필요하다' : '위치와 피해를 묻는다'); for (const u of S) if (!u.wait && t > 20) add(12, `${u.q.name} 상황 보고`, '위치와 피해를 묻는다'); add(20, '전 분대 상황 보고', '전체 상태를 묻는다');
    // 한 부대가 추천을 독차지하지 않게 두 개까지만
    // 지금 하고 있는 일은 다시 권하지 않는다
    const same = o => { if (o.p >= 99 || /보고$|재정비|부상자|보급|트럭|불러|빅터|K9|킬로|열상/.test(o.text)) return false; const P = s.read9(o.text); return !!P?.length && P.every(g => { const a = g.steps[g.steps.length - 1]; return a && g.ids.length && g.ids.every(i => { const q = s.byId[i]; if (!q || q.ordAct !== a.act || t - (q.ordT ?? -999) > 240 || !(q.step ? q.step.act === a.act : q.supp || ['cover', 'defend', 'ambush', 'clear'].includes(a.act))) return false; const A = q.ordP, B = a.place; return !A && !B || !!A && !!B && (A.name === B.name || hyp(A.x - B.x, A.y - B.y) < 20); }); }); };
    const cnt = {}; let left = 3; return this.list = out.sort((a, b) => b.p - a.p).filter(o => { if (left < 1 || same(o)) return false; const k = /빅터/.test(o.text) ? 'mt' : o.text.split(' ')[0]; cnt[k] = (cnt[k] || 0) + 1; const y = cnt[k] <= 1 || o.p >= 130; if (y) left--; return y; }).slice(0, 3);
  }
};
// 보급 트럭이 그 부대로 가고 있으면 같은 추천을 다시 내지 않는다
{ const b0 = G.Advisor.prototype.build; G.Advisor.prototype.build = function () { const L = b0.call(this) || this.list, s = this.sim; return this.list = L.filter(o => !/보급 트럭 불러/.test(o.text) || !(s.tq?.length || s.trucks.some(k => k.who && o.text.startsWith(k.who.name)))); }; }
if (M.isR) { const b0 = G.Advisor.prototype.build; G.Advisor.prototype.build = function () { const L = b0.call(this); return !this.sim.df || this.sim.df.ph === 'dep' ? L : this.list = G.dfFilter(this.sim, L || this.list); }; }
})(window);
