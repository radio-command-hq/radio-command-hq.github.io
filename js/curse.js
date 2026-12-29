// 무전 욕설: 말 전체가 욕이면 상황에 맞게 반응하고, 명령에 섞인 욕은 빼고 명령대로 한다. 화면과 기록에는 ○○로 가린다
// 음성은 인식기가 들린 그대로 적은 글(free)만 본다. 낱말표는 넓히지 않는다. 사기, 전공, 승패는 건드리지 않는다
(function (G) {
const S = G.Sim.prototype, C = G.CZ; if (!C) return;
const L = '(?<![가-힣ㄱ-ㅎ])', R = '(?![가-힣ㄱ-ㅎ])', TA = '(?:\\s?(?:놈|새끼|쌔끼|것|거))?(?:들)?(?:아|야|이|의|롬|로마|진짜)?';
// 특정 집단을 비하하는 말: 가리고 명령에서도 빼지만 아무도 반응하지 않는다
const SLUR = [L + '(?:병신|븅신|빙신|ㅂㅅ|ㅄ|애자|짱깨|짱꼴라|쪽바리|쪽발이|깜둥이|조센징|니거|니그로)(?:\\s?(?:새끼|놈|년))?(?:들)?(?:아|야|이|같은|같이)?' + R, '\\b(?:nigg(?:er|a)s?|fag(?:got)?s?|retard(?:ed)?s?|chinks?|gooks?)\\b', 'チョン(?=$|[\\s、。!！])|支那人?|棒子'];
const WEAK = L + '(?:시바|시벌|시불)' + TA + R; // "시에라"가 이렇게 들릴 수도 있는 말
const RAW = [
  L + '(?:씨|쒸|씌)(?:이+)?(?:발|팔|빨|벌|벨|바|뱔|부랄|부럴|불)' + TA + R, L + '씨\\s(?:발|팔|빨|벌)' + TA + R, L + '(?:쓰|시)(?:발|팔|빨|부랄|부럴)' + TA + R, L + '쓰(?:벌|바)' + TA + R, WEAK, L + '(?:ㅅㅂ|ㅆㅂ|ㅅㅍ|ㅆㅍ|ㅈㄴ|ㅈ같|ㅁㅊ|ㄱㅅㄲ|ㅅㄲ|ㄲㅈ|ㄷㅊ)[가-힣ㄱ-ㅎ]{0,2}' + R,
  // 띄어쓰기 없이 이어 들린 "씨발알파다리공격"
  L + '(?:씨발|씨팔|시발)(?=(?:알파|브라보|찰리|델타|에코|시에라|빅터|킬로|전부대|마이크|로미오))',
  L + '(?:좆|좃)(?:같|까|됐|됬|도|만|나|빠|망)?[가-힣]{0,3}' + R, L + '(?:조까|족같은|족같네|존나게?|존내|졸라|쫀나)' + R, L + '씹(?:새끼|새|할|창|년|놈)' + TA + R,
  L + '(?:이|그|저)?\\s?개\\s?(?:새|쌔|세|색|쉐|쉑)(?:끼|키|기|히|이)(?:들)?(?:아|야|가|네|들아)?' + R, L + '개(?:자식|놈|같은|같네|같이|소리|씨발|시발|지랄)(?:들)?(?:아|야|이야|하네|하지마)?' + R,
  // "저 새끼 쏴"는 적을 가리키는 말이라 그대로 둔다. 부르는 말일 때만 뺀다
  L + '(?:(?:이|그|저|야)\\s?)?(?:새끼|쌔끼|새키|쉐끼|쉑기)(?:들)?(?:아|야|들아)' + R, L + '(?:(?:이|그|야)\\s?)?(?:새끼|쌔끼|새키|쉐끼|쉑기)(?:들)?(?=\\s*(?:$|[,.!?~]))',
  L + '(?:지랄|염병|옘병)(?:하네|하지마|하고|이야|이네|들)?' + R, L + '(?:젠장|젠장할|제기랄|제길|빌어먹을|우라질|육시랄|니미|니기미|니미럴|느금마|엠창|쌍놈|쌍년|썅|쌍|호로새끼|호로자식|돌아이|또라이|미친놈|미친새끼|미친|미쳤나|미쳤냐)(?:들)?(?:아|야)?' + R,
  L + '(?:(?:뻑|퍽)(?:\\s?(?:큐|유|킹|킨|오프))?|(?:빡|뻐|퍼)\\s?(?:큐|킹|킨))' + R, L + '(?:마더\\s?퍼커|마더\\s?뻐커|쉣|쒯|불쉿|갓뎀|갓댐|데밋|댐잇|비치)' + R,
  L + '(?:쿠소|쿠쏘|꾸소|쿠소야로|칙쇼|칙쇼오|치쿠쇼|치쿠쇼오|빠가|빠가야로|바카|바카야로|바까야로)' + R, L + '(?:차오니마|차오\\s니마|초니마|타마더|니마더|워차오|워\\s차오|샤비|차오)' + R,
  '\\b(?:mother\\s?)?(?:f+u+c+k+(?:ing|in|er|ed|s)?|fck|fuk|fkn)(?:\\s?(?:you|u|off|this|it))?\\b', '\\b(?:bull|holy\\s?)?shit(?:ty)?\\b', '\\b(?:bitch(?:es)?|ass\\s?holes?|god\\s?damn(?:ed|it)?|damn(?:\\s?it)?|bastards?|wtf|stfu|ssibal|sibal|shibal|kuso|chikusho|bakayaro|baka|cao\\s?ni\\s?ma|tamade|cnm|tmd|nmsl)\\b',
  'くそ(?:ったれ|やろう|野郎)?|クソ(?:ッタレ|ヤロウ|野郎)?|糞|ちくしょう|チクショウ|畜生|(?:ばか|バカ|馬鹿)(?:やろう|ヤロウ|野郎)?|ふざけるな|死ね', '操你(?:妈|媽)|草泥马|我操|卧槽|(?:他|你)?(?:妈|媽)的|操蛋|操(?=$|[\\s，。!！?？])|傻(?:逼|屄|b)|煞笔|混蛋|王八蛋|狗屎',
];
const one = L2 => new RegExp(L2.join('|'), 'giu'), RX = one(RAW), RS = one(SLUR), RW = new RegExp('^' + WEAK + '$', 'u'), RM = one([...SLUR, ...RAW, L + '(?:이|그|저)?\\s?(?:개\\s?)?(?:새끼|쌔끼)', '(?<=씨발|시발|미친|병신)(?:년|놈)']);
// 욕과 함께 나와도 명령이 아닌 말. 욕을 빼고 이런 말만 남으면 말 전체를 욕으로 본다
const FILL = /^(?:아+|야+|어+|으+|오+|하+|헐|와|음|에이|아오|아우|이런|이|저|그|너|니|네|들|진짜|정말|좀|왜|또|자꾸|계속|뭐|뭐야|뭐냐|뭐하냐|뭐하는|거야|거|것|중대장|못해먹겠네|돌겠네|돌아버리겠네|미치겠네|환장하겠네|답답하네|답답해|짜증나|짜증나네|열받네|왜이래|이래|안돼|안되네|안들려|안들리냐|말귀|말귀를|말을|말|귀|먹었냐|막혔냐|(?:못\s?)?(?:알아)?(?:들어|들어먹네|먹어|먹네|듣네|듣냐|들어먹냐|처먹네|처먹냐)|못|알아|안|닥쳐|꺼져|뒤져라?|유|큐|you|man|the)$/i;
const ALONE = new RegExp('^\\s*(?:야\\s*)?(?:닥쳐|꺼져|뒤져라?|뒈져라?|구소)\\s*[.!~]*\\s*$'); // 혼자 쓰일 때만 욕이다. "건물 뒤져"는 수색 명령이다
const tidy = t => t.replace(/\s{2,}/g, ' ').replace(/^[\s,.!?~]+|[\s,~]+$/g, '').trim(), words = t => t.split(/[\s,.!?~…、。，！？]+/).filter(Boolean);
// n 욕의 수, all 말 전체가 욕, rest 욕을 뺀 말, slur 비하하는 말, weak "시에라"일 수도 있는 말
G.curse9 = text => {
  const t = String(text || '').normalize('NFC'); if (ALONE.test(t)) return { n: 1, all: true, rest: '' }; const H = [], sl = []; const rest = tidy(t.replace(RS, m => (sl.push(m), ' ')).replace(RX, m => (H.push(m.trim()), ' '))); const n = H.length + sl.length;
  if (!n) return { n: 0, all: false, rest: t }; return { n, all: words(rest).every(w => FILL.test(w)), rest, slur: !!sl.length, weak: H.length > 0 && !sl.length && H.every(h => RW.test(h)) };
};
G.maskC = t => ALONE.test(String(t || '')) ? C.mask : String(t ?? '').replace(RM, m => (/^\s/.test(m) ? ' ' : '') + C.mask);
// 글자로 친 외국 욕: 영문 글쇠를 한글로 바꾸는 단계에서 망가지지 않게 먼저 한글 소리로 옮긴다
const LAT = new RegExp(RAW.filter(s => s.startsWith('\\b')).join('|'), 'gi'), LSL = new RegExp(SLUR[1], 'gi'), en0 = G.en2ko; G.en2ko = t => en0(String(t).replace(LSL, '니거').replace(LAT, '뻑'));

// ---------- 음성: 욕을 뺀 말로 명령을 읽는다 ----------
const w0 = G.words, UN = /시에라|씨에라|수색/; G.words = (r, sim) => {
  const c = r?.free ? G.curse9(r.free) : null; if (!c?.n) return w0(r, sim); if (c.all) return { none: true };
  if (c.weak && !/알파|브라보|찰리|델타|에코|빅터|킬로|마이크|로미오|분대|부대|전원|트럭|박격/.test(c.rest)) return w0(r, sim); // "시바 정찰해"는 "시에라 정찰해"일 수 있다. 지금처럼 읽는다
  // 욕이 "시에라"로 엮였으면 뺀다. 남은 말에 시에라가 정말 있으면 둔다
  let W = r.words || []; if (!UN.test(c.rest) && !words(c.rest).some(w => G.soundLike && G.soundLike(w.replace(/[^가-힣0-9]/g, ''), '시에라') < .5)) { const i = W.findIndex(w => w.cls === 'U' && w.id === 'rc'); if (i >= 0) W = W.filter((w, k) => k !== i && !(k === i + 1 && w.suf)); }
  return w0({ ...r, free: c.rest, words: W }, sim);
};
const MP = G.Mic?.prototype; if (MP) {
  const got0 = MP.got, show0 = MP.show, end0 = MP.end, rep0 = MP.report, br0 = MP.brief;
  MP.got = function (q, m) {
    const c = G.curse9(m?.heard); if (!c.n || this.skip || this.st !== 'fin') return got0.call(this, q, m); const mk = G.maskC(m.heard);
    if (!c.all) { const Q = this.u.world?.()?.hist, n = Q?.length; this.cm9 = mk; try { return got0.call(this, q, { ...m, heard: c.weak && q.text && !q.none ? m.heard : c.rest }); } finally { this.cm9 = null; if (Q?.[n]) Q[n].raw = mk; } }
    this.D = { raw: mk, text: '', w: [] }; this.heard = ''; const n = this.log.length; this.end('', false, { why: m.why, raw: mk }); this.log.length = Math.min(this.log.length, n); // 못 받은 말로 세지 않고, 배우기에도 쓰지 않는다
    this.u.world?.()?.curse9(m.heard, '음성', c);
  };
  MP.show = function () { if (this.cm9 && this.D) this.D.raw = this.cm9; return show0.call(this); };
  MP.end = function (msg, bad, o) { const T = this.T, W = this.u.world?.(); if (bad && W && (msg === T.again || msg === T.half || msg === T.empty)) W.mh9 = { t: W.t }; return end0.call(this, msg, bad, o); };
  MP.report = function () { return G.maskC(rep0.call(this)); }; MP.brief = function () { return G.maskC(br0.call(this)); };
}

// ---------- 무전 ----------
const send0 = S.send; S.send = function (text, via, H9) {
  if (this.over) return send0.call(this, text, via, H9); if (via === '음성') this.vo9 = this.t; const c = G.curse9(text), v = H9?.raw ? G.curse9(H9.raw) : null; if (!c.n && !v?.n) return send0.call(this, text, via, H9);
  if (c.all) { this.curse9(text, via, c); return; }
  const n = this.hist.length; this.mk9 = G.maskC(c.n ? text : H9.raw); try { return send0.call(this, c.n ? c.rest : text, via, v?.n ? { ...H9, raw: v.all ? undefined : v.rest } : H9); } finally { const R = this.hist[n]; if (R) { R.raw = this.mk9; } this.mk9 = null; }
};
const log0 = S.log; S.log = function (from, name, text, ...a) { if (from === 'CO') { text = this.mk9 || G.maskC(text); } return log0.call(this, from, name, text, ...a); };
// 못 알아들었거나 되물은 때를 적어 둔다
const rec0 = S.rec; S.rec = function (s, kind, text, R) {
  if (kind === '재송신' || kind === '확인 요청' && !/155|K-?9|킬로|위험|아군/.test(text) || kind === '실패' && /알아듣지|이해하지|모르겠|찾지 못했|지도에 없|어느 부대/.test(text)) this.mh9 = { t: this.t, s: s?.id, who: /어느 부대/.test(text) }; return rec0.call(this, s, kind, text, R);
};
const fail0 = S.fail; S.fail = function (s, text, g) { return fail0.call(this, s, G.maskC(text), g); };
const rp0 = S.report, bf0 = S.brief, T2 = t => `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60 | 0).padStart(2, '0')}`, tail = sim => sim.cz9?.L.length ? '\n\n' + C.rec.h(sim.cz9.L.length) + sim.cz9.L.map(o => `\n${T2(o.t)} ${o.via || ''} "${o.x}" ⇒ ${C.rec[o.k]}`).join('') : '';
S.report = function (...a) { return G.maskC(rp0.apply(this, a)) + tail(this); }; if (bf0) S.brief = function (...a) { return G.maskC(bf0.apply(this, a)) + tail(this); };

const pick = (sim, Q) => { const u = sim.czU ||= {}, m = Math.min(...Q.map(k => u[k] || 0)), P = Q.filter(k => (u[k] || 0) === m), k = P[Math.random() * P.length | 0]; u[k] = m + 1; return k; };
// 무전이 빌 때까지 기다렸다가 말한다. 오래 바쁘면 하지 않는다
const quiet = (sim, d, f, left = 14) => sim.later(d, () => { if (sim.over) return; if (sim.voice.length || sim.busy?.() || sim.prop && sim.t - sim.prop.t < 4) return left > 0 ? quiet(sim, 1.5, f, left - 1.5) : 0; f(); });
const talker = (sim, id) => { const ok = s => s && !s.side && /^(?:p\d|rc)$/.test(s.id) && sim.leader(s), last = [].concat(sim.last || []).map(i => sim.byId[i]).find(ok); return ok(sim.byId[id]) ? sim.byId[id] : last || sim.squads.find(ok); };
// 추천 명령을 켜 두었으면 새로 고르고 눈에 띄게 한다
const hint = () => { const e = document.getElementById('chips'); if (!e || e.classList.contains('hide')) return; try { G.chips?.(true); } catch { } e.classList.remove('cz9'); void e.offsetWidth; e.classList.add('cz9'); setTimeout(() => e.classList.remove('cz9'), 4500); };
S.curse9 = function (text, via, c = G.curse9(text)) {
  if (this.over) return; const t = this.t, Z = this.cz9 ||= { L: [], odd: -999, calm: -999 }, e = { t, via, x: G.maskC(text), k: 'none' }; this.log('CO', '중대장', text); this.fx.push({ k: 'radio' }); Z.L.push(e); if (c.slur) { e.sl = 1; return; }
  // 1) 못 알아들은 직후: 사과하고 다시 묻는다. 한 번 못 알아들은 일에 한 번만 사과한다
  const v = this.vo9 !== undefined && t - this.vo9 < 12 && !(Z.vo === this.vo9) ? { t: this.vo9 } : null, m = this.mh9 && t - this.mh9.t < 20 && !this.mh9.ok ? this.mh9 : v;
  if (m) { m.ok = 1; Z.vo = this.vo9; const s = talker(this, m.s); if (s) { e.k = 'sorry'; this.say(s, [pick(this, C.K.sq[m.who ? 'who' : 'sorry'])], 3); hint(); return; } }
  // 2) 피해가 컸을 때: 행정보급관이 다독인다. 그 뒤 한동안은 욕을 해도 나무라지 않는다
  const D = this.men.filter(q => !q.side && (q.state === 'dead' || q.state === 'down') && t - (q.fallT ?? -999) < 75), big = D.length > 2 || D.filter(q => q.state === 'dead').length > 1;
  if (big || t - Z.calm < 60) { if (t - Z.calm >= 60) { Z.calm = t; e.k = 'calm'; quiet(this, 1.2, () => this.ser(pick(this, C.K.ro.calm)), 25); } return; }
  // 3) 이유 없이 40초 안에 거듭하면 분대원이 당황하고, 이어서 행정보급관이 한마디 한다
  const from = Math.max(t - 40, ...Z.L.filter(o => o.k === 'sorry').map(o => o.t)); // 사과를 받은 욕은 세지 않는다
  if (Z.L.filter(o => o.t >= from && o.k !== 'sorry' && !o.sl).length < 2 || t - Z.odd < 90) return; const s = talker(this); if (!s) return; Z.odd = t; e.k = 'odd'; const h = this.hist.length;
  quiet(this, .8, () => { this.say(talker(this) || s, [pick(this, C.K.sq.odd)], 2); quiet(this, 5, () => { if (this.hist.length === h) this.ser(pick(this, C.K.ro.odd)); }); });
};
{ const st = document.createElement('style'); st.textContent = '#chips.cz9 button{animation:cz9 .9s ease-in-out 4}@keyframes cz9{50%{box-shadow:0 0 0 2px var(--gold)}}@media(prefers-reduced-motion:reduce){#chips.cz9 button{animation:none;box-shadow:0 0 0 2px var(--gold)}}'; document.head.append(st); }

// ---------- 녹음 ----------
if (G.Voice) { const c0 = G.Voice.prototype.clip; G.Voice.prototype.clip = async function (k, t) {
  this.X12q ??= fetch('voice/index12q.json').then(r => r.ok ? r.json() : {}).catch(() => ({})); const q = (await this.X12q)[k]?.[t]; if (!q) return c0.call(this, k, t); const id = '~' + k + t; if (this.B.has(id)) return this.B.get(id);
  const b = await ((this.P12q ||= {})[k] ??= fetch(`voice/cz-${k}.webm`).then(r => r.arrayBuffer()).catch(() => null)); if (!b) return null; const a = this.space(await this.c.decodeAudioData(b.slice(q[0], q[0] + q[1])).catch(() => null), t, k.length > 2); this.B.set(id, a); return a;
}; }
})(window);
