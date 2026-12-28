// 전투에서 자주 어긋난 말을 다듬고, 읽은 결과에서 빠진 뜻을 채운다. 자세한 읽기는 orders.js와 parse.js가 한다
(function (G) {
const base = G.parseOrder, S = G.Sim.prototype, M = G.M, hyp = Math.hypot, KN = { p1: '1분대', p2: '2분대', p3: '3분대', p4: '4분대', rc: '수색조', mt: '박격포반', ...G.SUPT };
const UR = '(?:[1-4]\\s*분대|수색조|박격포반?|중화기조|척탄조|기갑조)', UX = new RegExp(UR, 'g'), idOf = w => { const x = w.replace(/\s/g, ''); return Object.keys(KN).find(k => KN[k] === x) || (/박격/.test(x) ? 'mt' : null); };
const named = t => [...new Set([...t.matchAll(UX)].map(m => idOf(m[0])).filter(Boolean))], alive = (W, i) => W.byId[i]?.men.some(m => m.state === 'ok'), grp = (ids, steps, o = {}) => ({ ids, steps, spread: null, report: false, ...o });
const CUSS = /(^|\s)(?:아\s*)?(?:씨발|시발|씨바|씨팔|시바|ㅅㅂ|ㅆㅂ|젠장|제기랄|개새끼들?|이\s*새끼들?|새끼들?|병신들?|존나|졸라|빌어먹을)(?:아|야)?(?=$|[\s,.!?])/g;
const TYPE = c => /보병/.test(c) ? 'inf' : /기관총/.test(c) ? 'mg' : /장갑차|전차|탱크/.test(c) ? 'ar' : null;
// 최근 25초 안에 명령을 받은 부대
const lately = (W, last) => { const o = new Set([].concat(last || W.last || [])); for (const R of (W.hist || []).slice(-6)) if (W.t - R.t < 25 && R !== W.cR) for (const g of R.g || []) if (g.steps?.length) for (const i of g.ids) o.add(i); return [...o]; };
function pre(t, W, last) {
  t = t.replace(CUSS, '$1').replace(/^\s*[,.!]+/, '').replace(/\s{2,}/g, ' ').trim();
  // "분대원들", "부대원들"은 모든 소총 분대. 부대를 이미 불렀으면 그 부대 사람들이다
  t = t.replace(/(^|\s)(?:우리\s*)?(?:분대원|부대원|군대원|대원)(?:들)?(은|는|이|도|아)?(?=$|[\s,])/g, (m, a) => named(t).length ? a : a + '전 분대');
  // "나머지 부대": 방금 명령받지 않은 부대
  if (/(?:나머지|남은|다른)\s*부대/.test(t)) { const ex = named(t).length ? named(t) : lately(W, last), L = [...G.P3, 'rc'].filter(i => !ex.includes(i) && alive(W, i)); if (L.length) t = t.replace(/(?:나머지|남은|다른)\s*부대(?:들)?(?:은|는|도|이|가)?\s*/, L.map(i => KN[i]).join(', ') + '는 '); }
  t = t.replace(/안\s*들키(?=게|고|도록|면서)/g, '들키지 않').replace(/들키지\s*않(?:게|고|도록|면서)\s*(?:조심(?:해서|히|해라?|하라?|하고)?)/g, '들키지 않게').replace(/(^|\s)기사\s*식(?=$|[\s을를에로])(?!당)/g, '$1기사 식당');
  // "~에서 준비해"는 가서 기다리라는 말이다
  t = t.replace(/(에서|에|로|으로)\s*(?:가서\s*)?(?:(?:공격|돌격|진입|사격|전투)\s*)?(?:대기하며\s*)?준비(?:하고\s*(?:있어|기다려|대기해?)\S*|해라?|하라|하고|해\s*줘|해)?(?=\s*[.!]*$)/, '$1 대기').replace(/(^|\s)대기하며\s*준비/g, '$1대기');
  // "점령하는 것을 엄호": 할 일은 엄호 하나다
  t = t.replace(/(점령|확보|탈환|소탕|장악|공격|진입)(?:하는|할)?\s*(?:것|거|걸|동안|수\s*있게)?(?:을|를)?\s*(?=엄호)/g, (m, a, i) => /하는|할|을|를/.test(m) ? '' : m);
  // 부른 부대에게 "적 모두"를 치라고 하면 "모두"는 적을 가리킨다
  if (named(t).length) t = t.replace(/((?:적|표적|놈)(?:들|군|병)?(?:을|를)?|보이는\s*(?:거|것|걸)|확인(?:되는|된)\s*(?:거|것|걸))\s*(?:모두|전부|모조리|싹\s*다|싹|다)\s*(?=공격|포격|사격|쏴|쏘|처치|처리|제거|잡|죽|섬멸|소탕|때려|갈겨|날려)/g, (m, a) => named(t).every(i => i === 'mt') ? '적 전부 포격 ' : a + ' ');
  return t.replace(/\s{2,}/g, ' ').trim();
}
G.parseOrder = (text, W, last) => {
  let t = pre(G.canon(text), W, last), m; if (!t) return [{ ...grp([], []), why: 'ok' }]; const U = named(t), who = U.length ? U : /전\s*(?:분대|부대)|모두|전원/.test(t) ? [...G.P3, 'rc', 'mt', ...G.SUPON].filter(i => alive(W, i)) : [].concat(last || W.last || []), P = () => G.placesOf(t, W).filter(p => !p.rel);
  // "적 보병 확인되면 공격해": 보이는 대로 쏘아도 좋다는 허락. 무기를 따로 부른 말은 그대로 읽는다
  if (who.length && !/판처|드론|수류탄|C4|씨포|폭약|로켓|연막|K-?9|155|자주포/i.test(t) && (m = /(?:적|보병|기관총|장갑차|표적|놈)[^,.]{0,10}?(?:확인|발견|식별|포착|보이|나타나|나오|눈에\s*띄)(?:되|하)?(?:면|는\s*대로|는\s*즉시|거든)\s*,?\s*(?:즉시|바로|자유롭게|알아서|무조건|모두|전부|다)?\s*(?:공격|포격|사격|쏴|쏘|갈겨|때려|저격)/.exec(t)) && !P().length) { const tp = TYPE(m[0]), mt = who.includes('mt'), R = who.filter(i => i !== 'mt'), L = []; if (R.length) L.push(grp(R, [{ act: 'firefree', place: null }])); if (mt) L.push(grp(['mt'], [{ act: 'auto', place: null, fol: 0, fs: 1, tp }])); return L; }
  // "엄호 명령 계속 유지해": 새 명령이 아니라 하던 엄호를 이어 가라는 말
  if (who.length && !P().length && /엄호[^,.]{0,8}(?:유지|이어\s*가)|(?:계속|하던)\s*(?:해서\s*)?엄호(?!\s*하면서)|엄호[^,.]{0,4}계속/.test(t) && !new RegExp(UR + '\\s*(?:을|를)?\\s*(?:계속\\s*)?엄호').test(t.replace(new RegExp('^\\s*' + UR), ''))) return [{ ...grp(who, []), why: 'keepcover' }];
  // "A에서 B까지 퍼져": 그 구간을 부대 수만큼 나눈다
  if (/퍼져|퍼지|산개|벌려|벌리|펼쳐|늘어서|흩어|나눠\s*서/.test(t) && (m = /에서(?:부터)?\s*[^,.]{1,24}?까지/.exec(t))) { const Q = P(), a = Q[0], b = Q[1], L = (U.length ? U : G.P3).filter(i => i !== 'mt' && alive(W, i)); if (a && b && L.length) { const dx = b.x - a.x, dz = b.y - a.y, l = hyp(dx, dz) || 1, c = L.map(i => [i, (q => ((q.x - a.x) * dx + (q.z - a.y) * dz) / l)(W.mid(W.byId[i]))]).sort((p, q) => p[1] - q[1]); return c.map(([i], k) => { const f = c.length < 2 ? .5 : (k + .5) / c.length, w = M.nearWalk(a.x + dx * f, a.y + dz * f); return grp([i], [{ act: 'defend', r: Math.max(10, Math.min(26, l / c.length / 2)), place: { x: w[0], y: w[1], name: `${G.josa(a.name, '과', '와')} ${b.name} 사이` } }]); }); } }
  const L = base(t, W, last); if (!L) return L;
  for (const g of L) {
    if (g.need || g.why || !g.steps) continue; const cl = /점령|진입|들어가|확보|탈환|돌격|소탕|장악/.test(t), one = g.ids.length === 1 && g.ids[0];
    for (const q of g.steps) {
      const b = q.place?.b;
      // 시에라에게 "첫째 창고에 있는 적 공격"은 저격이다
      if (one === 'rc' && ['clear', 'attack'].includes(q.act) && !cl && /적|공격|사격|쏴|쏘/.test(t)) { q.act = 'snipe'; q.far = 1; delete q.stay; }
      if (/정찰|살펴|감시|확인해|둘러/.test(t) && !cl && b !== undefined && (q.act === 'clear' || q.act === 'climb')) { if (/올라/.test(t) && M.upsOf(b) > 1) { q.act = 'climb'; q.look = 1; q.place = { ...q.place, up: q.place.up || 9 }; } else if (!/안(?:을|에|으로|쪽)/.test(t) && q.act === 'clear') { q.act = 'recon'; q.quiet = 1; delete q.stay; } }
    }
  }
  for (const g of L) if (g.steps) g.steps = g.steps.filter((q, i, a) => !i || q.act !== a[i - 1].act || !q.place || q.place.name !== a[i - 1].place?.name);
  return L;
};
const say0 = G.sayStep; G.sayStep = (s, W) => s.look ? `${s.place.name} 위에서 정찰` : s.fs ? `${{ inf: '적 보병', mg: '적 기관총', ar: '적 장갑차' }[s.tp] || '적'} 확인되면 사격` : say0(s, W);
// ---------- 빅터: 확인되는 적마다 바로 쏜다. 아군이 가까우면 묻는다 ----------
const auto0 = S.autoFire; S.autoFire = function (s) {
  if (!s.autoF || s.he < 1) return auto0.call(this, s); const t = this.t, g = this.gun; if (t < (s.autoT || 0) || t < (s.fireT || 0) || g.st !== 'set') return; s.autoT = t + 3; const tp = s.autoF.tp;
  const L = this.view.enemies.filter(e => !e.gone && t - e.lt < 14 && (tp === 'ar' ? e.ar : tp === 'mg' ? e.mg && !e.ar : !e.ar) && !(s.no9?.[e.n] > t) && hyp(e.x - g.x, e.y - g.z) < G.MTR - 2 && hyp(e.x - g.x, e.y - g.z) > 32 && (e.ar || !this.toughAt(e.x, e.y))).sort((a, b) => b.cnt + (b.mg ? 3 : 0) - a.cnt - (a.mg ? 3 : 0)); if (!L.length) return;
  const e = L.find(e => !this.inDanger(e.x, e.y, 21).length), nm = q => ({ act: 'fire', ok2: 1, place: { x: q.x, y: q.y, name: '표적 ' + q.n } }); if (e) { s.autoT = t + 14; return this.mortar(s, nm(e)); } if (this.prop || this.sup9) return; s.autoT = t + 16; const f = L[0];
  this.propose(s, `${G.tgn(f, t)} 가까이에 아군이 있습니다. 그래도 쏩니까?`, [{ n: '발사', re: /^(?:발사|쏴|쏘|사격|때려)/, v: 0, f: () => this.mortar(s, { ...nm(f), force: 1 }) }, { n: '보류', nx: 1, re: /^(?:보류|대기|안\s*돼|쏘지)/, v: 'ckno', f: () => { (s.no9 ||= {})[f.n] = this.t + 60; } }], 'mask', () => s.he > 0 && g.st === 'set' && !f.gone, { nc: 1 });
};
// ---------- 옮기겠느냐는 물음: 취소하면 무엇이 취소되는지 적고, 답이 없으면 처음 명령대로 옮긴다 ----------
const shift0 = S.shift; S.shift = function (s, q) {
  const P = this.prop; this.cxN = '이동 명령 취소'; try { shift0.call(this, s, q); } finally { this.cxN = ''; } const N = this.prop; if (!N || N === P || N.s !== s || N.alts[0]?.n !== '이동') return; const c = N.alts.find(a => a.no); if (c) c.d9 = '이동 명령을 취소하고 지금 자리에 남음';
  this.later(22, () => { if (this.prop !== N || this.over) return; this.prop = null; this.rec(s, '자체 판단', '답이 없어 처음 명령대로 옮김'); N.alts[0].f(); });
};
// ---------- "왜 아직도 거기 있어": 지금 하는 일과 움직이지 못하는 까닭 ----------
const DO = { move: '이동', attack: '공격', defend: '방어', recon: '정찰', retreat: '후퇴', cover: '엄호', clear: '건물 진입', snipe: '저격', aid: '부상자 조치', resup: '탄약 보급', climb: '올라가는', ambush: '매복', follow: '따라가며 엄호' };
S.stuckWhy = function (s) {
  const t = this.t, l = this.ok(s), q = s.step, P = this.prop, to = q?.name ? `${q.name}까지 ${Math.round(hyp(q.x - this.mid(s).x, q.z - this.mid(s).z))}m 남았습니다` : ''; if (P?.s === s) return `물어본 것에 답을 기다리고 있습니다. "${P.text}"`;
  if (s.id === 'mt') { const g = this.gun, st = { pack: '포를 걷고 있습니다', move: `포를 옮기는 중입니다. ${to}`, up: '포를 놓는 중입니다', dep: '포를 놓는 중입니다' }[g.st]; return st || (t < (s.fireT || 0) ? '사격 중입니다' : s.mq?.length ? '다음 사격을 준비하고 있습니다' : '받은 이동 명령이 없어 이 자리에서 대기하고 있습니다'); }
  if (s.hw && s.hv !== 'ap' && s.hw.st !== 'set') return { pack: '총을 분해하고 있습니다', carry: `총을 나누어 메고 옮기는 중입니다. ${to}`, dep: '총을 거치하고 있습니다' }[s.hw.st]; if (l.some(m => m.task?.k === 'aid' || m.anim === 'aid')) return '부상자를 치료하고 있습니다'; const a = this.avgSup(s); if (a > .5) return '적 사격에 눌려 움직이지 못하고 있습니다'; if (this.fights(s)) return `적과 교전 중입니다${q ? `. ${DO[q.act] || ''} 임무를 이어 가겠습니다` : ''}`; return q ? `${DO[q.act] || '임무 수행'} 중입니다. ${to}` : '받은 명령을 마치고 다음 명령을 기다리고 있습니다';
};
const why0 = S.whyNot; S.whyNot = function (g, text) {
  const tell = (s, x) => { this.view.log.push({ t: this.t, from: 'ASK', name: s?.name || '통신병', text: x, k: ++this.k }); (g.R || this.cR).log.push({ t: this.t, u: s?.name || '통신병', kind: '대답', text: x }); this.fx.push({ k: 'fail', info: 1, s: s || null, name: s?.name || '통신병', text: x }); }, L = (g.ids || []).map(i => this.byId[i]).filter(s => s && this.leader(s));
  if (g.why === 'keepcover') { const Y = [], N = []; for (const s of L) { const on = s.cvP || s.step?.act === 'cover' || s.step?.act === 'follow' || s.steps.some(q => q.act === 'cover'); if (on) { if (s.cvP) s.cvP.end = Math.max(s.cvP.end, this.t + 180); Y.push(s); } else N.push(s); } if (Y.length) { this.say(Y[0], ['yes'], 1); this.rec(Y[0], '적용', '하던 엄호를 계속함', g.R); } if (N.length) tell(N[0], `${N.map(s => G.nick(s.name)).join(', ')}: 지금은 엄호 중이 아닙니다. 어디를 엄호할지 불러 주십시오.`); return; }
  if (L[0] && L.length < 3 && /왜|아직|뭐\s*해|뭐하|안\s*(?:가|움직|쏘|쏴)/.test(text) && !/게이지|점령/.test(text)) { for (const s of L) tell(s, `${G.nick(s.name)}: ${this.stuckWhy(s)}.`.replace(/\.\.$/, '.')); return; }
  return why0.call(this, g, text);
};
})(window);
