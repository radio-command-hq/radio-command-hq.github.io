// 11.29 명령과 마이크: 비슷한 부대 이름, 잘린 "점령", "다 후퇴", 엄폐, 보이지 않는 표적, 빠진 부대의 까닭 (ear28.js 다음에서 불러온다)
(function (G) {
const M = G.M, S = G.Sim.prototype, nm = s => String(s || '').replace(/[^가-힣a-z0-9]/gi, ''), J = G.josa;
const ID = { 알파: 'p1', 브라보: 'p2', 찰리: 'p3', 델타: 'p4', 시에라: 'rc', 빅터: 'mt', 마이크: 'k6', 골프: 'k4', 로미오: 'ap' }, NAME = Object.fromEntries(Object.entries(ID).map(([a, b]) => [b, a])), UN = Object.keys(ID), U1 = '(?:' + UN.join('|') + ')', N1 = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 };
const alive = (W, i) => !!W.byId[i] && W.ok(W.byId[i]).length > 0, unitsOf = t => UN.filter(u => t.includes(u)).map(u => ID[u]);
const V = '공격|점령|이동|후퇴|엄호|방어|엄폐|정찰|저격|사격|포격|폭격|돌격|대기|정지|드론|판처|수류탄|보급|치료|감시|전진|연막|폭파';
const places = W => [...new Set([...W.T.places.flatMap(p => [p.name, ...(p.alias || [])]), W.T.objective?.name, ...M.buildings.flatMap(b => [b.nm, b.pl])].filter(n => n && nm(n).length > 1))];
// ---------- 1. 마이크가 잘못 적은 낱말. 음성에만 쓴다 ----------
const FIX = [
  [/(^|\s)(?:별다|별타|델다|달타|텔타|댈타|벨타|델파)(?=\s|[은는이가도]\s)/g, '$1델타'], [/찰를리/g, '찰리'], [/(?:쁘라보|프라라보|프라보|부라보|브보)/g, ' 브라보'],
  [/(^|\s)(?:천|정|전구|전9|잔)\s*(?:부대|대)(?=\s)/g, '$1전 부대'],
  [/(?:드롯|드롣|드롭|드롬)(?=\s|$)/g, '드론'], [/(^|\s)(?:판|판척|판쳐|판저|판초|펀처|펀쳐|반처)(?=\s|$)/g, '$1판처'], [/판처\s*(?:파우스|하우스트|파우스타|바우스트)(?=\s|$)/g, '판처파우스트'],
  [/(?:호텔퇴|호퇴|우퇴|후태|후테)(?=\s|$|해|하)/g, '후퇴'], [/지으로(?=\s)/g, '집으로'],
  [/\s*(?:의언폐|의엄폐|언폐|언팩|언팻|원팩|원폐|엄패|엄페|언페|엄팩)(?=\s|$|해|하|시)/g, ' 엄폐'],
  [/(?:자격격|저격격|저걱|자걱)(?=\s|$|해)/g, '저격'], [/(^|\s)표저(?=\s)/g, '$1표적'], [/(^|\s)표적\s*([일이삼사오육칠팔구])(?=\s|$)/g, (_, a, n) => `${a}표적 ${N1[n]}`],
  [/(^|\s)([일이삼사오육])본(?=\s*(?:초소|참호|벙커))/g, (_, a, n) => `${a}${N1[n]}번`], [/(\d\s*번)\s*(?:첨[모오호]|차[호오]|찬호|참오)(?=\s|$|점|로|에)/g, '$1 참호 '],
  [/(\d\s*번)\s*(?:차|참|찬|창)\s*(?:원|언|어|오|호|엄|온)\s*(?:패|폐|페|팩|펙)(?=\s|$|해|하)/g, '$1 참호 엄폐'], [/(있는|보이는)\s*(?:척|쩍|젓|저)(?=\s*(?:을|를)?\s*(?:공격|사격|저격|포격|폭격|제압|처리|쏴))/g, '$1 적'],
  [/우해로/g, '우회로'], [/박격\s*(?:퍼|포|표)\s*진지/g, '박격포 진지'], [/(?:어머|어모|어무|엄오|오머|오모)(?:에|에해)?(?=\s*$)/, '엄호'],
  [/(?<=[가-힣\d])\s*(?:점력|잡녀|점녀|점려|잠령|점냥|전령)(?=\s*$)/, ' 점령']
];
const fixed = raw => { let t = ' ' + String(raw || '').replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim() + ' '; for (const [a, b] of FIX) t = t.replace(a, b); return t.replace(/\s+/g, ' ').trim(); };
// 가까운 부대 이름. 하나만 비슷할 때만 그 이름을 돌려준다
const like = (w, W, max = .42, gap = .2) => { const L = UN.filter(u => W.byId[ID[u]]).map(u => [G.soundLike(w, u), u]).sort((a, b) => a[0] - b[0]); return L.length && L[0][0] <= max && (!L[1] || L[1][0] - L[0][0] >= gap) ? L[0][1] : null; };
const nearPlace = (w, P) => P.some(n => { const k = nm(n); return k.length > 1 && (w.startsWith(k) || k.startsWith(w) || G.soundLike(w, k.slice(0, w.length)) < .3); });
const NOT = /^(?:전|다|따|모두|전부|전원|나머지|총|K|케이|킬로|자주포|포병|대대|트럭|보급|박격|연막|고폭|포격|특수|무기|표적|적|취소|아니|그래|맞|네|예|응|승인|진행|저격|정찰|분대|소대|중대|수색|알겠|좋|빨리|신속|즉시|다시|계속|지금|거기|저기|여기|그쪽|저쪽|본부|부상|철수|하지|그만)/;
// 부대 이름 자리: 맨 앞(부대를 이미 불렀으면 그 바로 뒤)의 모르는 낱말
const units = (t, W) => {
  const P = places(W); let w = t.split(' '), lost = 0;
  // 붙여 적은 부대와 곳: "델타읍내"
  w = w.flatMap(x => { const u = UN.find(u => x.length > u.length + 1 && x.startsWith(u)), b = u && x.slice(u.length); return b && (UN.includes(b) || P.some(n => b.startsWith(nm(n)))) ? [u, b] : [x]; });
  // 붙여 적은 두 부대: "알파후라보"
  if (w[0].length > 3 && w[0].length < 8 && !nearPlace(w[0], P)) for (let i = 2; i <= 3 && i < w[0].length - 1; i++) { const a = w[0].slice(0, i), b = w[0].slice(i); if (UN.includes(a) && !UN.includes(b) && !new RegExp('^(?:' + V + '|는|은|이|가|도|야)').test(b) && !nearPlace(b, P)) { const u = b.length < 5 && like(b, W); if (u && u !== a) { w.splice(0, 1, a, u); break; } } }
  for (let i = 0; i < Math.min(3, w.length - 1); i++) {
    const x = w[i], k = x.replace(/(?:는|은|도|야|아)$/, ''); if (UN.includes(x) || UN.includes(k)) continue;
    if (!/^[가-힣]{2,4}$/.test(x) || NOT.test(x) || new RegExp('^(?:' + V + ')').test(x) || !G.say28.known(x, W).length || nearPlace(x, P)) break;
    const u = like(x, W, i ? .34 : UN.includes(w[1]) ? .62 : .42) || (k !== x && k.length > 1 ? like(k, W, i ? .34 : .42) : null);
    if (u) { if (w.slice(0, i).includes(u)) w.splice(i--, 1); else w[i] = u; continue; }
    // 이름을 모르겠으면 앞서 부른 부대에 넘기지 않고 묻는다
    if (!i && !w.some(q => UN.some(u => q.startsWith(u)))) { const r = w.slice(1).join(' '); if (nm(r).length > 3 && new RegExp(V).test(r) && P.some(n => nm(r).includes(nm(n))) || /표적\s*\d/.test(r)) { w = w.slice(1); lost = 1; } } break;
  }
  return [w.join(' '), lost];
};
// 잘못 적힌 건물 이름: 소리가 비슷한 것이 하나뿐이면 바꾼다
const build = (t, W) => { const A = places(W), w = t.split(' '), P = A.filter(n => nm(n).length > 3 && !/\d/.test(n)), K = P.map(nm); if (A.some(n => nm(t).includes(nm(n)))) return t; let b = null, bs = .34, nx = 9;
  for (let i = 0; i < w.length; i++) for (let n = 1; n < 4 && i + n <= w.length; n++) { const p = w.slice(i, i + n), x = nm(p.join('')).replace(/(?:으로|에서|에|로)$/, ''); if (x.length < 4 || p.some(q => UN.includes(q) || new RegExp('^(?:' + V + ')').test(q))) continue; P.forEach((name, j) => { if (Math.abs(K[j].length - x.length) > 1) return; const d = G.soundLike(x, K[j]); if (d < bs) { if (b && b[2] !== K[j]) nx = bs; bs = d; b = [i, n, K[j], name, /(?:으로|에서|에|로)$/.exec(p[n - 1])?.[0] || '']; } else if (b && b[2] !== K[j]) nx = Math.min(nx, d); }); }
  if (!b || nx - bs < .06) return t; w.splice(b[0], b[1], b[3] + b[4]); return w.join(' '); };
// 끝이 잘린 "점령": 늘 되묻는다. 이름이 "점"으로 끝나는 곳(양복점)은 그 이름을 먼저 본다
const cutOff = (t, W) => { const m = /^(.*?)\s*점\s*$/.exec(t); if (!m || !m[1]) return null; if (places(W).some(n => /점$/.test(nm(n)) && nm(t).endsWith(nm(n)))) return null; return m[1] + ' 점령'; };
const ALL = /^(?:다|따|타)\s+(?!같이|함께)(.+)$/;
const w0 = G.words; G.words = (r, sim) => {
  if (!r?.free || !sim?.read9 || sim.learn) return w0(r, sim); let q = null, t = '', lost = 0, tr = 0; sim.amb29a = null;
  try {
    t = fixed(r.free); [t, lost] = units(t, sim); const c = cutOff(t, sim); if (c) { t = c; tr = 1; } t = t.replace(/(?<=[가-힣])\s*공$/, m => places(sim).some(n => nm(n).endsWith('공')) ? m : ' 공격'); t = build(t, sim);
    // "다 후퇴해": 델타가 있으면 "델타"로 말했을 수 있다
    const a = ALL.exec(t); if (a && alive(sim, 'p4') && !/보급|채워|채우/.test(a[1]) && !unitsOf(a[1]).length) { const d = '델타 ' + a[1], e = '전 부대 ' + a[1]; if ([d, e].every(x => sim.read9(x)?.some(g => !g.need && !g.why && g.steps?.length))) { sim.amb29a = { t, d, e }; return { text: t, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: 'p4' }] }; } }
    q = w0(t === r.free.trim() ? r : { ...r, free: t, words: lost || tr ? [] : r.words }, sim);
    if (q.none && !lost) { const P = sim.read9(t); if (P?.length && P.every(g => !g.need && !g.why && g.ids?.length && g.steps?.length) && (unitsOf(t).length || /^전 부대 /.test(t) || P.every(g => g.steps.every(k => k.place && !k.place.rel)) && !G.say28.known(t, sim).length)) q = { text: t, fz: 0, ok: true, none: false, off: 0, K: [{ c: 'U', id: '' }] }; }
    if (lost && (q.none || !unitsOf(q.text || '').length)) q = { ...q, text: q.none ? t : q.text, none: false, ok: true, lost: 1, fz: 0 };
    if (tr && !q.none) q = { ...q, fz: 1, tr29a: 1 };
    return q;
  } catch (e) { G.err29a = e; return w0(r, sim); }
};
// ---------- 2. 읽기: 글과 음성 모두 ----------
const HID = /엄폐|은폐|숨(?:어|을|고|겨|으)/, ATK = /공격|점령|확보|장악|소탕|돌격|제압|사격|탈환|진압|처리|저격/, WP = [['dr', /드론|무인기/, '드론'], ['pz', /판처/, '판처파우스트'], ['c4', /C\s*-?4|씨포|폭약/i, 'C4']];
const has = (s, k) => k === 'dr' ? s.dr > 0 : k === 'pz' ? s.men.some(m => m.pz > 0 && m.state === 'ok') : s.c4 > 0 || s.kit === 'c4' && s.c4 !== 0;
const esc = n => [...nm(n)].join('\\s*');
const p0 = G.parseOrder; G.parseOrder = (text, W, last) => {
  const P = p0(text, W, last); if (!W?.byId || !W.T || !W.ok || W.learn) return P; const t = String(text || '');
  // 보이는 적에게 쏘라는 말인데 보이는 적이 없다
  if (/보이는\s*(?:적|놈)/.test(t) && /고폭|포격|폭격|박격|사격/.test(t) && P?.length && P.every(g => g.need || g.ids?.[0] === 'mt')) { const i = unitsOf(G.nick(t)).filter(i => W.byId[i])[0] || 'mt'; if (i === 'mt') { const s = W.byId.mt, c = s && W.ok(s).length ? { x: W.gun.x, z: W.gun.z } : null, E = W.view.enemies.filter(e => !e.gone && W.t - e.lt < 60).sort((a, b) => b.lt - a.lt || (c ? Math.hypot(a.x - c.x, a.y - c.z) - Math.hypot(b.x - c.x, b.y - c.z) : 0)), e = E[0]; if (c) return e ? [{ ids: ['mt'], steps: [{ act: 'fire', place: { name: '표적 ' + e.n, x: e.x, y: e.y }, he: 1 }], spread: null, report: false }] : [{ ids: ['mt'], steps: [], spread: null, report: false, why: 'ans28', a: '보이는 적이 없습니다. 표적이나 장소를 불러 주십시오.' }]; } }
  // 아직 찾지 못한 적 박격포 진지를 쏘라고 하면 아무 데나 쏘지 않고 까닭을 말한다
  if (M.op === 'mount' && W.op16?.st === 'hid' && /박격포\s*진지|포\s*진지|적\s*박격포/.test(t) && P?.some(g => g.ids?.includes('mt') && g.steps?.some(q => q.act === 'fire' && !q.place))) return [{ ids: ['mt'], steps: [], spread: null, report: false, why: 'ans28', a: '적 박격포 진지를 아직 찾지 못했습니다. 표적이나 장소를 불러 주십시오.' }];
  if (!P) return P;
  // "약국 엄폐": 공격이 아니라 그곳에 들어가 몸을 숨기고 지킨다
  if (HID.test(t)) for (const g of P) for (const q of g.steps || []) { const n = q.place?.name; if (!n || q.place.rel || !['clear', 'attack', 'move', 'defend'].includes(q.act) || g.ids?.[0] === 'mt') continue; if (!ATK.test(t) || new RegExp(esc(n) + '\\s*(?:안|속|내부|쪽|근처)?(?:으로|에|에서|로)?\\s*(?:들어가\\S*\\s*|가서\\s*)?(?:엄폐|은폐|숨)').test(G.nick(t))) { q.act = 'defend'; q.hide29a = 1; } }
  return P;
};
const say0 = G.sayStep; G.sayStep = (q, W) => q.hide29a && q.place ? q.place.name + '에 엄폐' : say0(q, W);
// ---------- 3. 실행 ----------
const tk0 = S.take; S.take = function (text, v, fz, lost) {
  const a = v && this.amb29a; this.amb29a = null;
  if (a && nm(G.canon(text)) === nm(G.canon(a.t))) return this.ask1(G.TX.mic.who, [['델타', a.d], [G.TX.mic.all, a.e]].map(([n, x]) => ({ n, v: 0, f: () => this.take(x, 0, 0) })));
  // 함께 부른 부대 가운데 그 무기가 없어 빠진 부대는 까닭을 말한다
  const t = G.nick(G.canon(text)), U = unitsOf(t).filter(i => alive(this, i)), w = U.length > 1 && !this.learn && WP.find(k => k[1].test(t)); const P = w ? this.read9(text) : null, r = tk0.call(this, text, v, fz, lost);
  if (P && !(v && fz === 1)) { const on = P.filter(g => !g.need && !g.why && g.steps?.length), I = new Set(on.flatMap(g => g.steps.some(q => q.unit) ? [...g.ids, ...g.steps.map(q => q.unit)] : g.ids)); if (on.length) for (const i of U) { const s = this.byId[i], n = has(s, w[0]); if (!n && (!I.has(i) || !on.some(g => g.ids.includes(i) && g.steps.some(q => !/^(?:dstrike|drecon|pol1|pzf|pzfree|c4|pz)/.test(q.act)))) && !(s.fl29a > this.t - 1)) this.fail(s, `${J(w[2], '이', '가')} 없습니다`); } }
  return r;
};
const fl0 = S.fail; S.fail = function (s, ...a) { if (s?.men) s.fl29a = this.t; return fl0.call(this, s, ...a); };
// ---------- 4. 받은 명령은 새 명령이 있을 때까지 그대로 한다 ----------
const hyp = Math.hypot, SOFT = q => G.SOFT?.has(q.act), live = s => [s.step, ...s.steps].filter(k => k && !k.sub), SNP = s => live(s).find(q => q.act === 'snipe'), INF = /^p[1-4]$/, sr = (W, s) => W.ok(s).find(m => m.w.g === 'sr'), known = (W, s, r, x) => { const c = W.mid(s); return W.view.enemies.filter(e => !e.gone && !e.ar && W.t - e.lt < (x || 45) && hyp(e.x - c.x, e.y - c.z) < r).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z)); };
const N = G.UN29a = {
  back: 12,        // 스스로 멈춘 뒤 적어도 이만큼 지나야 하던 명령을 이어 간다(초)
  quiet: 8,        // 마지막 교전 뒤 이만큼 조용하면 이어 간다
  long: 45,        // 교전이 이어져도 이만큼 지나면 이어 간다
  near: 34,        // 엄호: 대상과 이보다 멀어지면 다음 엄폐 자리로 옮긴다(m)
  far: 50,         // 이보다 멀면 먼저 따라붙는다(m)
  turn: 40         // 적이 안 보일 때 자리를 다시 고르기까지(초)
};
const LN = { go29a: '하던 임무 이어서 하겠습니다.', nx29a: '표적 제압했습니다. 다음 표적 계속 저격하겠습니다.' }, l0 = G.line, h0 = G.hasLine;
G.hasLine = k => !!LN[k] || h0(k); G.line = (key, k, a) => LN[key] || l0(key, k, a); G.LN29a = LN;
// 녹음: voice/index1129a.json과 t29a-*.webm
if (G.Voice) { const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  if (!Object.values(LN).includes(t)) return c0.call(this, k, t); this.X29a ??= fetch('voice/index1129a.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const X = (await this.X29a)[k]?.[t]; if (!X) return c0.call(this, k, t); const id = '~29a' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P29a ||= {})[k] ??= fetch(`voice/t29a-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = await this.c.decodeAudioData(b.slice(X[0], X[0] + X[1])).catch(() => null); this.B.set(id, a); return a;
}; }
// 스스로 물러나거나 멈추면서 지운 명령을 적어 둔다
const keep = (W, s, L) => { const A = L.filter(k => !['retreat', 'resup', 'halt', 'do'].includes(k.act)); if (A.length) s.kp29a = { t: W.t, L: A.map(k => ({ ...k, ph: undefined, set: 0, done: 0, tr: 0, T9: undefined, cl: 0 })) }; };
const ls0 = S.losses; S.losses = function (s, ...a) { const L = s.side || this.learn ? [] : live(s), r = ls0.call(this, s, ...a); if (L.length && !live(s).some(k => L.includes(k)) && (!s.step || s.step.act === 'retreat')) keep(this, s, L); return r; };
const as0 = S.assign; S.assign = function (s, st, app, ...a) {
  if (!s.side && Array.isArray(st) && !this.learn && st.some(q => !SOFT(q)) && !app) {
    const K = s.kp29a, z = st[st.length - 1]?.act; s.kp29a = null;
    if (st.some(q => q.act === 'refit')) { if (K) { if (s.step?.act === 'retreat') { s.step = s.path = null; s.steps = []; } s.old9 = K.L; } if (s.rt29a) s.old9 = null; } // 재정비가 끝나면 하던 일로, 물러난 부대는 그 자리에
    else { s.rt29a = z === 'retreat' ? { t: this.t } : null; s.sy29a = ['defend', 'halt', 'ambush'].includes(z) ? 1 : 0; if (z === 'retreat') s.old9 = s.rw = s.rest = null; }
  }
  return as0.call(this, s, st, app, ...a);
};
// 답이 없는 지원 건의: 물러나거나 자리를 지키라는 명령을 받은 부대는 나서지 않는다
const su0 = S.supAuto; S.supAuto = function () { const Z = this.sup9; if (Z && !this.learn) { const L = Z.L.filter(o => o.s.rt29a || o.s.sy29a); for (const o of L) if (o.k === 'co') this.rec(o.s, '취소', `답이 없어 ${o.s.rt29a ? '물러난' : '지키던'} 자리에 머묾`); Z.L = Z.L.filter(o => !L.includes(o)); } return su0.call(this); };
const pn0 = S.pin22; if (pn0) S.pin22 = function (s) { return pn0.call(this, s) || !!s.rt29a && !s.side && !M.isC; };
// 저격: 새 명령을 받을 때까지 이어 간다. 표적이 끝나면 다음 표적으로, 보이는 적이 없으면 그 자리에서 기다리다 보이는 대로 쏜다
const on = (W, s) => s.id === 'rc' && !s.side && !W.over && !W.learn && (!M.isC || M.war27);
const wait = (W, s, x) => { s.step = s.path = null; s.snipe = null; s.hold = 1; s.wt19 = W.t + 1e5; if (!s.fo) W.scoutOrder(s, [{ act: 'snipe' }]); if (s.fo) { s.fo.all = 1; s.fo.t = W.t; } if (!(W.t - (s.wS29a ?? -99) < 40)) { s.wS29a = W.t; W.say(s, ['sn19wt'], 1); } W.rec(s, '적용', x); };
const am0 = S.aimed; S.aimed = function (s, q, l, c) {
  if (q.act !== 'snipe' || !on(this, s) || q.car) return am0.call(this, s, q, l, c); const t = this.t, g = sr(this, s); q.g29a ??= g ? g.kills : 0;
  if (g && q.ph === 2 && !q.any && g.kills > q.g29a) { const E = q.n19 && this.view.enemies.find(e => e.n === q.n19), left = q.n19 ? !!E && !E.gone : this.view.enemies.some(e => !e.gone && hyp(e.x - q.x, e.y - q.z) < 42); // 잠깐 안 보이는 것은 끝난 것이 아니다
    if (!left && t - (s.lf ?? t) > 4) { const V = known(this, s, 230, 40)[0]; q.n19 = 0; q.any = 1; if (s.fo) s.fo.all = 1; if (!s.steps.some(k => !k.sub)) { if (V) { this.say(s, ['nx29a'], 1); this.rec(s, '결과', `${q.name || '표적'} 제압. 표적 ${V.n}번을 이어서 저격`); Object.assign(q, { x: V.x, z: V.y, name: '표적 ' + V.n, ph: undefined, tr: 0, sh9: 0, mv9: 0, rp9: 0, t1: t }); } else return wait(this, s, `${q.name || '표적'} 제압. 보이는 적이 없어 지금 자리에서 살핌. 보이는 대로 저격`); } } }
  if (g && q.ph === 2 && t - q.t1 > 34 && !s.steps.some(k => !k.sub)) return wait(this, s, '보이는 적이 없어 지금 자리에서 살핌. 보이는 대로 저격');
  return am0.call(this, s, q, l, c);
};
// ---------- 5. 엄호: 대상이 멈춰 싸우거나 건물에 들어가면 가까운 엄폐 자리를 한 번 골라 머문다 ----------
const Y = m => M.h(m.x, m.z) + (m.up || 0), sees = (m, T) => { if (hyp(m.x - T.x, m.z - T.z) > m.w.rg * .95) return false; const L = M.los(m.x, Y(m) + 1.2, m.z, T.x, Y(T) + 1.1, T.z); return L >= 0 && L < 1.9; };
const foe = (W, s, u, m) => { let b = null, bs = -1e9; const P = W.ok(s).filter(o => !o.goal).slice(0, 3); for (const e of W.men) { if (!e.side || e.state !== 'ok' || !e.known || W.t - (e.spotT ?? -99) > 12) continue; const d = hyp(e.x - m.x, e.z - m.z); if (d > 130) continue; const v = (e.tgt?.s === u ? 60 : 0) + (e.mg ? 20 : 0) - d * .5 - (W.men.some(o => !o.side && o.s !== s && o.state !== 'dead' && hyp(o.x - e.x, o.z - e.z) < 13) ? 70 : 0) + (P.some(o => sees(o, e)) ? 45 : 0); if (v > bs) { bs = v; b = e; } } return b; };
const nook = (W, s, u, c, m, T) => { const a0 = T ? Math.atan2(T.x - m.x, T.z - m.z) : M.hdg, X = T ? T.x : m.x + Math.sin(a0) * 60, Z = T ? T.z : m.z + Math.cos(a0) * 60; let b = null, bs = -1e9;
  for (let i = 0; i < 110; i++) { const a = Math.random() * 6.283, r = 9 + Math.random() * 22, p = M.nearWalk(M.clamp(m.x + Math.sin(a) * r, 5, M.MW - 5), M.clamp(m.z + Math.cos(a) * r, 5, M.MD - 5)), k = M.ci(...p), D = hyp(p[0] - c.x, p[1] - c.z); if (M.bld[k] >= 0 || M.wet[k] || D > 40 || T && hyp(p[0] - T.x, p[1] - T.z) < Math.max(14, hyp(m.x - T.x, m.z - T.z) - 8)) continue;
    const L = T ? M.los(p[0], M.h(...p) + 1.2, p[1], T.x, Y(T) + 1.1, T.z) : 0, v = M.coverAt(p[0], p[1], X, Z) * 34 - D * .7 + (T && L >= 0 && L < 1.9 ? 16 : 0) - (W.squads.some(o => !o.side && o !== s && o !== u && W.ok(o).length && hyp(W.mid(o).x - p[0], W.mid(o).z - p[1]) < 10) ? 14 : 0); if (v > bs) { bs = v; b = p; } }
  return b; };
const eo0 = S.escOk27; S.escOk27 = function (s, u) { return eo0.call(this, s, u) || !!this.learn && !s.side && INF.test(s.id) && INF.test(u.id) && !s.hv && !u.hv; };
// 대상을 졸졸 따라 걷지 않는다: 보이는 자리에 숨어 쏴 주다가, 대상이 멀어지면 다음 엄폐 자리까지 한 번에 옮긴다
const es0 = S.escort27; S.escort27 = function (s, q, u, l, c, hot) {
  const t = this.t, m = this.mid(u), d = hyp(m.x - c.x, m.z - c.z), bk = u.step?.act === 'retreat' || u.step?.refit; let A = q.s29a; if (bk || d > N.far) { q.s29a = null; return es0.call(this, s, q, u, l, c, hot); }
  q.x = m.x; q.z = m.z; q.name = u.name; s.cv27 = u; s.cvT27 = t; if (s.roe !== 'hold' && s.roe !== 'avoid') s.roe = 'free'; if (s.fo) s.fo.t = t;
  const T = foe(this, s, u, m), eye = T && l.filter(o => !o.goal && sees(o, T)).length >= Math.max(2, l.length * .34); if (T && s.roe === 'free' && !this.men.some(o => !o.side && o.s !== s && o.state !== 'dead' && hyp(o.x - T.x, o.z - T.z) < 13)) s.supp = { x: T.x, z: T.z, end: t + 1.6 };
  // 대상이 멈췄는지: 12초 동안 10m 안에 있거나, 반 넘게 건물이나 참호 안에 들어감
  const H = u.h29a ||= [], U = this.ok(u); if (!H.length || t - H[H.length - 1][2] >= 2) { H.push([m.x, m.z, t]); while (H.length > 1 && t - H[1][2] >= 12) H.shift(); } const inn = U.filter(o => this.inb(o) >= 0 || M.trenchG[M.ci(o.x, o.z)]).length * 2 > U.length, still = (t - H[0][2] >= 11 || inn && t - H[0][2] >= 4) && hyp(m.x - H[0][0], m.z - H[0][1]) < 10;
  const move = st => { const p = nook(this, s, u, c, m, T), here = M.coverAt(c.x, c.z, T ? T.x : m.x + Math.sin(M.hdg) * 60, T ? T.z : m.z + Math.cos(M.hdg) * 60); q.s29a = A = { t, p: null, st }; s.pt = -99; if (!p || hyp(p[0] - c.x, p[1] - c.z) < 5 || st && here > .6 && d > 6) return false; A.p = p; s.steps.unshift(q); s.step = { act: 'move', x: p[0], z: p[1], sub: 1, e27: 1, fast: d > 40 && !hot ? 1 : 0 }; s.path = null; return true; };
  if (still && !A?.st) { if (!q.r29a) { q.r29a = 1; this.rec(s, '자체 판단', `${G.josa(u.name, '이', '가')} 멈춰 있어 가까운 엄폐 자리에서 엄호`); } if (move(1)) return; }
  else if (!still && (!A ? !(eye && d > 7) : d > N.near && !eye || A.st && d > N.near) || still && T && hot && !eye && t - A.t > N.turn && this.avgSup(s) < .55) { if (move(still ? 1 : 0)) return; }
  if (!A) q.s29a = A = { t, p: null, st: 0 }; if (eye) A.t = t;
  if (!A.ps || hot && !(s.pt > t - 45)) { A.ps = 1; s.pt = t; const P = A.p && hyp(A.p[0] - c.x, A.p[1] - c.z) < 12 ? A.p : [c.x, c.z]; this.post(s, P[0], P[1], A.st ? 14 : 8, 0); }
};
// ---------- 6. 이어 가기, 엄호 사격 늘리기, 숨어서 시작한 부대의 첫 사격 ----------
const br0 = S.brain; S.brain = function (s) {
  if (s.side || this.over || this.learn) return br0.call(this, s); const t = this.t;
  if (on(this, s) && s.fo && (SNP(s) || s.wt19 > t)) s.fo.t = t;
  const P = s.cvP; if (P && !P.bare && P.end - t < 2 && this.view.enemies.some(e => !e.gone && t - e.lt < 45 && hyp(e.x - P.x, e.y - P.z) < 50)) P.end = t + 15; // 적이 남아 있으면 엄호를 그만두지 않는다
  const K = s.kp29a; if (K && !s.step && !s.steps.length && this.prop?.s !== s && t - K.t > N.back && !(s.rout > t) && (t - s.contactT > N.quiet || t - K.t > N.long)) { const l = this.ok(s), n = K.L[0], w = { attack: '공격', clear: '점령', move: '이동', recon: '정찰', defend: '방어', snipe: '저격', follow: '엄호', cover: '엄호' }[n.act] || '임무'; 
    if (l.length < Math.min(3, s.n0) || l.filter(m => m.panic).length * 2 > l.length) { if (l.length && l.length < 3 && s.id !== 'rc') { s.kp29a = null; this.info(s, `${l.length}명만 남아 ${n.name ? n.name + ' ' : ''}${G.josa(w, '을', '를')} 이어 갈 수 없습니다. 명령을 내려 주십시오.`); } }
    else if (this.avgSup(s) < .3) { s.kp29a = null; s.steps = K.L; s.hold = 0; s.wait = 0; s.gar = null; s.path = null; this.say(s, ['go29a'], 1, 'go29a', 20); this.rec(s, '자체 판단', `${n.name ? n.name + ' ' : ''}${G.josa(w, '을', '를')} 이어 감`); } }
  const L = live(s), b = s.brT, r = br0.call(this, s); if (s.brT !== b && !live(s).length) keep(this, s, L); return r;
};
const sh0 = S.shoot; S.shoot = function (m, dt) {
  if (!m.side && this.al28 && !this.learn && INF.test(m.s.id)) { const s = m.s, t = this.t; if (!s.sqN && !s.R && !s.step && !s.in29a) { if (this.squads.some(o => !o.side && INF.test(o.id) && t - (o.uf ?? -99) < 10) || m.tgt && hyp(m.tgt.x - m.x, m.tgt.z - m.z) < 45) s.in29a = 1; else { m.burst = 0; return; } } } // 명령을 받기 전에는 공격받거나 적이 다가올 때까지 숨어서 기다린다
  return sh0.call(this, m, dt);
};
G.orders29a = { wait, like, fixed, like, cutOff, build, units };
})(window);
