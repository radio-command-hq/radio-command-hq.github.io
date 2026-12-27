// 음성 인식이 쓰는 낱말표와, 알아들은 낱말을 명령 글로 엮는 일
// G.lexicon(전장) → 낱말표,  G.words(인식 결과, 전장) → { text, fz, ok, none, u, off }
(function (G) {
const W = (cls, id, ...say) => ({ cls, id, say: [...new Set(say.map(s => s.replace(/\s/g, '').toLowerCase()))] }), WC = (cost, ...a) => ({ ...W(...a), cost });
const N = ['일', '이', '삼', '사', '오', '육', '칠', '팔', '구'], sino = n => n > 99 ? (n > 199 ? N[(n / 100 | 0) - 1] : '') + '백' + (n % 100 ? sino(n % 100) : '') : n > 9 ? (n > 19 ? N[(n / 10 | 0) - 1] : '') + '십' + (n % 10 ? N[n % 10 - 1] : '') : N[n - 1] || '영';
// 숫자가 든 이름은 숫자 그대로와 읽는 소리를 모두 넣는다
const says = s => /\d/.test(s) ? [s, s.replace(/\d+/g, d => sino(+d))] : [s], S9 = L => L.flatMap(says);
// ---------- 부대 ----------
const CV = { p1: ['알바', '알파고', '알 파'], p2: ['부라보', '브라버', '불아보', '브라바'], p3: ['챨리', '찰니', '차리', '철리', '천리', '전리', '잘리'], p4: ['댈타', '델따'], rc: ['씨에라', '시애라', '시에나', '쉬에라', '시예라'], mt: ['빅토', '빅타', '빅떠'] };
const NU = [['일분대', '1분대', '제일분대', '한분대'], ['이분대', '2분대', '제이분대', '두분대'], ['삼분대', '3분대', '제삼분대', '세분대'], ['사분대', '4분대', '제사분대', '네분대'], ['오분대', '5분대'], ['육분대', '6분대'], ['칠분대', '7분대'], ['팔분대', '8분대']];
const units = sim => { const o = []; G.CODE.forEach((c, i) => { const k = 'p' + (i + 1); if (i < 4 || sim?.byId[k]) o.push(WC(sim?.byId[k] && !sim.byId[k].men.some(m => m.state === 'ok') ? 1.1 : 0, 'U', k, c, c + '분대', ...(CV[k] || []), ...NU[i])); });
  o.push(W('U', 'rc', '시에라', '시에라분대', ...CV.rc, '수색조', '수색대', '수색분대', '수색', '정찰조', '저격조', '저격수'), W('U', 'mt', '빅터', '빅터분대', ...CV.mt, '박격포반', '박격포', '박격', '포반'), W('U', 'all', '전부대', '전원', '모든부대', '전병력', '중대전체', '모두', '다들', '다같이', '전체'), W('U', 'sq', '전분대', '모든분대', '각분대'), W('U', 'rest', '나머지', '나머지분대', '나머지부대', '다른분대', '남은분대'), W('U', 'k9', '케이나인', 'k나인', 'k9', '케이9', '케이나인자주포', '자주포', '포병', '백오십오밀리', '155밀리', '155mm'));
  for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) { o.push(W('U', `p${a + 1}+p${b + 1}`, N[a] + N[b] + '분대', `${a + 1}${b + 1}분대`, `${a + 1},${b + 1}분대`)); for (let c = b + 1; c < 4; c++) o.push(W('U', `p${a + 1}+p${b + 1}+p${c + 1}`, N[a] + N[b] + N[c] + '분대', `${a + 1}${b + 1}${c + 1}분대`)); } return o; };
const UT = u => ({ all: '전 부대', sq: '전 분대', k9: 'K9', rest: '나머지 분대' })[u] || u.split('+').map(i => G.UNIT[i]).join(', ');
// ---------- 할 일: 첫 칸이 명령 글이 된다 ----------
const A = (id, ...say) => W('A', id, id, ...say), acts = [
  A('이동', '가라', '가', '움직여', '이동해라', '기동'), A('전진', '앞으로전진', '진격', '앞으로가'), A('진입', '들어가', '들어가라'), A('집결', '모여', '모여라'), A('공격', '공격해라', '쳐라', '공격개시', '제압', '제압해', '제압해줘', '제압해라', '교전', '교전해', '교전해라', '교전개시', '싸워'), A('돌격'), A('점령', '확보', '탈환', '장악'), A('소탕', '정리'), A('엄호', '엄호사격', '지원사격', '엄호해라', '도와줘', '교전도와줘', '교전지원', '교전지원해', '지원하면서교전해', '지원하며교전해'), WC(.7, 'A', '엄호', '엄모', '어모', '어무', '어묵', '엄오', '어머', '업무', '어호', '어머에', '엄어', '어호해죠', '어호해줘', '오해죠', '오해줘', '엄호해죠', '어모해죠', '어모해줘'), A('지원'), A('정찰', '감시', '살펴봐', '앞에뭐가있는지확인해', '뭐가있는지확인해', '뭐가있는지봐', '앞을확인해', '수색해'), A('사격', '쏴', '쏴라', '쏘라고', '쏘라', '쏴버려', '쏴줘', '발사', '포격', '포격해', '때려'),
  A('고폭탄 사격', '고폭탄', '고폭', '고폭사격', '고폭탄발사'), A('연막 사격', '연막', '연막탄', '연막사격', '연막탄사격', '연막쳐', '연막쏴'), A('열상 탐지', '열상사용', '열상사용해', '열상사', '열상장비사용', '열상', '열상감시', '열상장비', '열상써'), A('드론 정찰', '정찰드론', '드론으로정찰'), A('드론 공격', '공격드론', '드론으로공격', '드론', '드론보내', '드론날려', '드론띄워', '드론띄워라', '드론띄워줘', '자폭드론'), A('드론 복귀', '드론회수'), A('판처파우스트 사격', '판처', '판처파우스트', '판처사격', '판처쏴', '판처발사', '대전차사격', '로켓쏴'), WC(.7, 'A', '판처파우스트 사격', '판척', '판쳤석', '판쳤어', '판처석', '판쳤사', '판처사', '판쳐', '판처써', '판처파'), WC(.7, 'A', '드론 공격', '드롯', '드로'), WC(.7, 'A', 'C4 폭파', '세부', '씹포', '세포', '십호', '씨호', '시호', '스포'), A('C4 폭파', '씨포', 'c4', 'c포', '씨4', '시포', '씨포폭파', '폭파', '폭약설치', '폭파해'),
  A('수류탄 투척', '수류탄', '수류탄던져', '수류탄던지고', '수류탄까'), A('유탄 사격', '유탄', '유탄쏴', '유탄수', '유탄쏴줘', '유탄날려'), A('저격', '저격해라', '저격사격', '저격지원'), A('후퇴', '철수', '퇴각', '복귀', '물러나', '빠져', '뒤로빠져', '뒤로물러나', '뒤로물러서', '물러서'), A('정지', '멈춰', '서라', '멈춰라'), A('대기', '기다려', '그자리에서대기', '그자리에대기', '거기서대기', '제자리대기', '그자리에있어', '거기있어'), A('방어', '사수', '현위치사수', '지금위치사수', '그자리사수', '경계', '경계해', '전방경계', '전방경계해', '엎드려', '엎드려라', '숨어', '몸숙여', '엄폐해', '지켜', '엄폐', '방어해라', '지키고있어'), A('매복'), A('사격 중지', '쏘지마', '사격하지마', '공격중지'), A('자유 사격', '자유사격실시', '마음대로쏴'),
  A('재정비', '재편성', '전열정비'), A('탄약 보급', '보급', '재보급', '보급받아', '탄약보충', '보충'), A('보급 트럭 불러', '보급트럭', '트럭불러', '트럭호출', '보급트럭불러', '보급차불러', '트럭'), A('부상자 치료', '치료', '응급처치', '응급조치', '부상자조치', '부상자구해', '치료해라'), A('투항 권고', '투항권고해', '항복시켜', '투항권유'), A('상황 보고', '보고', '보고하라', '상황보고해', '현황보고', '상황은', '상황어때', '지금상황어때', '지금상황은', '상태어때', '거기상황어때'), A('교전 회피', '교전을피해', '교전피해', '교전하지마', '싸우지마'), A('건물 점령', '건물로들어가', '건물진입', '건물확보'), A('따라가', '따라가라', '뒤따라가', '따라와'), A('합류', '합쳐'), A('산개', '흩어져', '퍼져'), A('라인 형성', '라인형성해', '라인만들어', '옆으로벌려', '횡대로벌려'),
  A('적을 공격할 수 있는 자리로 이동', '공격할수있는자리로이동', '공격할수있는자리로', '적을공격할수있는자리로', '적을공격할수있는곳으로', '공격할수있는곳으로', '쏠수있는자리로', '쏠수있는곳으로', '사거리안으로', '사거리안으로이동', '사거리안으로들어가', '사거리까지이동', '접근하는적공격할수있게이동', '접근하는적을공격할수있게이동', '적공격할수있게이동', '공격할수있게이동', '쏠수있게이동'),
  A('총공격', '총공격해', '전원공격', '총돌격', '총옥쇄', '옥쇄', '반자이', '돌격앞으로'), A('있는 거 다 써', '있는거다써', '있는거다쓰라고', '있는거다써라', '있는것다써', '다써', '전부써', '가진거다써', '있는거전부써', '있는무기다써'), A('아끼지 마', '아끼지마', '아끼지말고', '아끼지마라', '아끼지말고써'), A('특수무기 아껴 써', '아껴써', '아껴라', '특수무기아껴'), A('특수무기 필요할 때 써', '필요할때써', '알아서써'), A('특수무기 자유 사용', '특수무기써', '특수무기사용', '특수무기사용해', '특수무기자유롭게써', '특수무기자유사용', '적극적으로사용해', '적극적으로써', '적극사용', '자유사용', '자유롭게사용', '자유롭게써', '자의사용', '자이사용', '마음껏써', '마음대로써'), A('자동 지원 사격', '자동사격', '자동지원사격', '알아서쏴'), A('자동 사격 중지', '자동사격중지'), A('예약 취소'), A('도하', '강건너', '강을건너'), A('시체 챙겨', '전사자장비챙겨', '전사자무기챙겨', '장비챙겨'),
];
const AID = new Set([...acts.map(a => a.id), '보이는 적 공격']);
// ---------- 꾸미는 말 ----------
const M = (id, ...say) => W('M', id, id, ...say), mods = [M('은밀히', '조용히', '몰래', '살금살금', '은밀하게'), M('신속히', '빨리', '빠르게', '뛰어서', '신속하게', '서둘러', '급히'), M('조심해서', '조심히', '천천히'), M('왼쪽으로 우회해서', '왼쪽으로돌아서', '왼쪽으로우회', '좌측으로우회해서', '좌로우회해서'), M('오른쪽으로 우회해서', '오른쪽으로돌아서', '오른쪽으로우회', '우측으로우회해서', '우로우회해서'), M('우회해서', '돌아서', '돌아가서', '우회'), M('교전을 피해', '적을피해서', '들키지말고'), M('이어서', '그다음', '그다음에', '그리고', '그후', '다음에'), M('동시에'), M('같이', '함께'), M('말고', '하지말고'), M('적 보병', '보병', '보병을', '적보병'), M('건물', '건물로', '건물에', '건물을'), M('옥상으로', '옥상에', '옥상', '지붕으로'), M('이 층으로', '이층으로', '2층으로', '이층에', '2층에'), M('적 기관총', '적기관총을', '기관총', '기관총을'), M('적 장갑차', '장갑차', '장갑차를', '적장갑차에', '적장갑차를', '탱크', '전차'), WC(0, 'A', '보이는 적 공격', '다가오는적을쏴', '다가오는적쏴', '접근하는적을쏴', '접근하는적공격', '저걸쏴', '저걸쏘라고', '저놈쏴', '저기쏴', '보이는적쏴', '보이는적을쏴', '보이는적공격', '확인되는적공격', '확인된적공격', '적을쏴'), M('보이는 적', '접근하는적', '접근하는적을', '확인되는적', '확인되는적을', '확인된적', '다가오는적', '다가오는적을', '저걸', '저놈', '보이는적을', '적을', '적', '적에게'), M('가까운 적', '가까운적을'), M('남은 적', '남은적을', '잔적', '잔적을'), M('남은 것'), M('그냥', '무조건', '어떻게든'), M('다시', '앞명령되풀이', '앞명령다시', '아까거다시', '방금거다시', '방금명령다시', '똑같이해', '한번더', '한대더', '한발더', '또한번'), M('강을 건너', '강건너서'), M('넓게 퍼져서', '넓게벌려서', '산개해서'), M('가까운 순서대로', '차례대로', '순서대로')];
const BAL = [['한', '하나', '일'], ['두', '둘', '이'], ['세', '셋', '삼'], ['네', '넷', '사'], ['다섯', '오']].map((L, i) => W('M', `${i + 1}발`, ...L.map(s => s + '발'), `${i + 1}발`));
// ---------- 표적과 지도 칸 ----------
const L8 = [['에이'], ['비', '삐'], ['씨', '시'], ['디'], ['이'], ['에프'], ['지'], ['에이치', '에치']], EN = ['원', '투', '쓰리', '포', '파이브', '식스'], cells = [], tg = [];
L8.forEach((L, i) => EN.forEach((e, n) => cells.push(W('C', 'ABCDEFGH'[i] + (n + 1), ...[...L, 'abcdefgh'[i]].flatMap(l => [l + N[n], l + e, l + (n + 1), ...(n === 2 ? [l + '스리'] : [])])))));
for (let n = 1; n <= 40; n++) tg.push(W('T', n, '표적' + sino(n), '표적' + sino(n) + '번', '표적' + n, '표적' + n + '번', sino(n) + '번표적', n + '번표적', '타깃' + sino(n), ...({ 1: ['표적원', '표원', '표적워', '표적이레', '표적이래'], 6: ['표적유게'], 7: ['표적치레', '표적치래'], 8: ['표적파레', '표적파래'], 2: ['표적투', '표적기'], 3: ['표적쓰리', '피역3'], 9: ['표적후', '표적고', '표구'] }[n] || [])));
const junk = [...['부숴', '부서', '부셔', '부숴버려', '파괴해', '설치해', '데리고', '허가한다', '띄워', '보내줘'].map(s => WC(.6, 'J', 'x', s)), ...['네', '예', '여기는', '당소', '즉시', '이상', '오버', '음', '어', '그', '그뭐냐', '뭐냐', '뭐지', '저', '자', '아', '지금', '좋고', '좋아', '중대장이다', '중대장', '여기', '야', '얘들아', '바로', '당장', '일단', '좀'].map(s => WC(1.5, 'J', 'x', s))];
// ---------- 건의에 대한 답 ----------
const ans = sim => {
  const X = (id, ...say) => W('X', id, id, ...say), o = [], ck = sim?.squads?.some(s => s.ck && !s.ck.old && sim.t - s.ck.t < 60); const UN9 = new Set([...Object.values(G.UNIT), '전 부대', '전 분대']); for (const a of sim?.prop?.alts || []) if (!UN9.has(a.n)) o.push(W('X', a.n, ...S9([a.n]), a.n + '해', a.n + '해라'));
  if (sim?.sup9 || sim?.prop || ck) o.push(X('승인', '승인한다', '승인해', '허가', '허가한다'), X('모두 승인', '전부승인', '전원승인'), X('대기', '대기해'), X('취소', '취소해', '아니', '아니다', '아니야', '하지마', '됐어', '그만'), X('맞다', '맞아', '맞습니다', '그래', '네', '예', '응', '어', '좋아', '알았다')); if (ck) o.push(X('진행', '진행해', '진행한다', '진행하라', '그대로진행', '계속진행', '강행', '하라면해', '명령이다')); return o;
};
const TO = ['으로', '로', '까지', '쪽으로', '에', '에다', '을', '를', '에서', '방향으로', '부근', '근처', '근처로', '뒤로', '뒤에', '앞으로', '앞에', '옆으로', '옆에', '안으로', '너머로', '옥상으로', '옥상에', '쪽'], US = ['는', '은', '가', '이', '도', '를', '을', '와', '과', '랑', '하고', '한테', '에게', '만'], E1 = ['하라', '해라', '해', '해줘', '하고', '하며', '하면서', '해서', '하고나서', '한다음', '한뒤', '한다음에', '하도록', '한다', '하십시오', '하자', '실시', '개시', '시작', '하고있어'], sub = N.map((s, i) => ({ cls: 'S', id: i + 1, say: ['다시' + s, '의' + s, '에' + s, '다시' + (i + 1), '에' + (i + 1), '대시' + s] }));
const E9 = ['p1', 'p2', 'p3', 'p4', 'rc', 'mt'];
const NS = { 1: 21, 2: 21, 24: 21, 7: 4, 19: 4, 20: 4, 22: 4, 23: 4, 25: 4, 27: 4, 17: 16, 18: 16, 26: 16 }, SAY9 = { '샛말': ['샌말', '샘말', '센말', '새말'], '221고지': ['이이일고지', '이일고지', '2일고지', '21고지', '이십일고지', '이백이십일고지'] };
const flow = s => { const C = [...s].map(c => { const k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? null : [k / 588 | 0, (k % 588) / 28 | 0, k % 28]; }); if (C.includes(null)) return []; for (let i = 0; i + 1 < C.length; i++) { const a = C[i], b = C[i + 1]; if ((b[0] === 2 || b[0] === 6) && NS[a[2]]) a[2] = NS[a[2]]; } const r = C.map(c => String.fromCharCode(0xAC00 + c[0] * 588 + c[1] * 28 + c[2])).join(''); return r === s ? [] : [r]; };
const seenT = sim => sim ? [...sim.view.enemies.filter(e => !e.gone).map(e => e.n), ...sim.T.places.map(p => p.n).filter(Boolean)] : null;
G.lexicon = sim => {
  const sT = seenT(sim), TG = sT ? tg.map(w => sT.includes(w.id) ? w : { ...w, cost: 1.6 }) : tg;
  const P = [], seen = new Set(), add = (id, L) => { L = L.filter(s => s && s.length > 1 && !seen.has(s) && (seen.add(s), true)); if (L.length) P.push(W('P', id, ...S9(L))); };
  for (const p of sim?.T?.places || []) if (!/^표적/.test(p.name)) { const N9 = [p.name, ...(p.alias || [])]; add(p.name, [...N9, ...N9.flatMap(n => flow(n.replace(/\s/g, ''))), ...(SAY9[p.name] || []), ...(/고지$/.test(p.name) && sim.T.places.filter(q => /고지$/.test(q.name)).length === 1 ? ['고지'] : [])]); }
  for (const t of G.M?.tr9 || []) add(t.no + '번 참호', [t.no + '번 참호', '참호 ' + t.no + '번']);
  for (const b of G.M?.buildings || []) { if (b.nm) add(b.nm, [b.nm]); add(b.no + '번 건물', [b.no + '번 건물', b.no + '번 집', '건물 ' + b.no + '번']); }
  return { words: [...ans(sim), ...units(sim), ...P, ...acts, ...mods, ...BAL, ...TG, ...cells, ...junk], suf: { U: US, P: TO, T: TO, C: [...TO, ...sub], S: TO, A: E1 } };
};
// 낱말표를 다시 만들어야 하는 때: 물음이 바뀌었을 때
G.lexKey = sim => sim ? [seenT(sim).join(), sim.prop?.alts.map(a => a.n).join() || '', sim.sup9 ? 1 : 0, sim.squads.some(s => s.ck && !s.ck.old && sim.t - s.ck.t < 60) ? 1 : 0, (G.M?.buildings || []).length, sim.squads.filter(s => !s.side && !s.men.some(m => m.state === 'ok')).map(s => s.id).join()].join('|') : '';
// ---------- 낱말을 명령으로 ----------
const SURE = -1.1, SUREP = -1.7, SUREU = -1.4, OFF = 2.3, core = c => 'UPA'.includes(c);
// 낱말표로 못 엮은 말은 들린 글 그대로 읽어 본다. 부대와 할 일이 모두 분명할 때만 쓴다
G.words = (r, sim) => {
  const q = G.words0(r, sim); if (q.ok || !sim?.read9 || !r.free || !G.hear) return q;
  try { const h = G.hear(r.free, sim), P = h.text && sim.read9(h.text); if (P?.length && /(?:알파|브라보|찰리|델타|시에라|빅터|에코|폭스트롯|골프|호텔|전\s*부대|전원|모두|[1-8]분대|수색조|박격포반?)(?=\s|$|[은는이가도와과랑을를,])/.test(h.text) && P.every(g => g.ids?.length && !g.need && !g.why && (g.steps.length || g.report))) return { text: h.text, fz: h.fz ? 1 : 0, ok: true, none: false, off: q.off, K: q.K, ear: 1 }; } catch { }
  return q;
};
G.words0 = (r, sim) => {
  const len = Math.max(3, r.words.reduce((a, w) => a + w.txt.length, 0)), off = (r.freeLp - r.lp) / len, K = [], fr = (r.free || '').replace(/\s/g, '').toLowerCase();
  for (const w of r.words) { const l = K[K.length - 1]; if (w.suf) { if (l && !l.sf) l.sf = w.txt.replace(/\s/g, ''); continue; } if (!w.cls || w.cls === 'J') continue; if (w.cls === 'S') { if (l?.c === 'P' && l.cell) { l.id += '-' + w.id; } continue; } const c = w.cls === 'T' || w.cls === 'C' ? 'P' : w.cls, id = w.cls === 'T' ? '표적 ' + w.id : w.id; K.push({ c, id, p: w.p, cell: w.cls === 'C', sf: '', x: w.txt }); }
  // 글로도 똑같이 들린 낱말은 또렷한 것이고, 억지로 끼워 맞춘 낱말은 버린다
  for (const k of K) if (k.x && k.x.length > 1 && fr.includes(k.x.replace(/\s/g, '').toLowerCase())) k.p = Math.max(k.p, -.5); for (let i = K.length; i-- && K.length > 1;) if (K[i].p < (K[i].cell ? -2 : /^표적/.test(K[i].id) ? -7 : -4.8)) K.splice(i, 1);
  const no = { text: '', fz: 0, ok: false, none: true, off, K }; if (!K.length || off > OFF) return no;
  const X = K.filter(k => k.c === 'X'); if (X.length) { const U = K.filter(k => k.c === 'U'), u = U[U.length - 1], x = X[X.length - 1]; if (X.length + U.length === K.length) return { text: (u ? UT(u.id) + ' ' : '') + x.id, fz: 0, ok: true, none: false, off, K }; for (const x of X) if (AID.has(x.id)) x.c = 'A'; else K.splice(K.indexOf(x), 1); if (!K.length) return no; }
  // 두 번 부른 말: 같은 명령으로 보고 빈 곳을 서로 채운다. 또렷한 두 낱말이 서로 다르면 두 명령이다
  const sig = L => { const o = { U: [], P: [], A: [] }; for (const k of L) if (core(k.c)) o[k.c].push(k); return o; }, ids = L => L.map(k => k.id).sort().join();
  const merge = L => {
    for (let i = 1; i < L.length; i++) {
      const a = L.slice(0, i), b = L.slice(i), x = sig(a), y = sig(b); let same = 0, bad = 0; const win = {};
      for (const c of 'UPA') { const p = x[c], q = y[c]; if (!p.length || !q.length) { win[c] = p.length ? 0 : 1; continue; } if (ids(p) === ids(q)) { same++; win[c] = Math.min(...p.map(k => k.p)) >= Math.min(...q.map(k => k.p)) ? 0 : 1; continue; } const mp = Math.min(...p.map(k => k.p)), mq = Math.min(...q.map(k => k.p)); if (Math.min(mp, mq) < SURE && Math.abs(mp - mq) > .3) win[c] = mp > mq ? 0 : 1; else bad = 1; }
      if (bad || !same || same < 2 && x.A.length && y.A.length && !(ids(x.A) === ids(y.A) && (!x.P.length || !y.P.length || !x.U.length || !y.U.length))) continue; if (!x.U.length && !y.U.length && same < 2 && (x.P.length && x.A.length) !== (y.P.length && y.A.length) && !x.A.length === !y.A.length) continue;
      const n = s => s.U.length * 3 + s.P.length * 2 + s.A.length * 2, base = n(y) >= n(x) ? 1 : 0, B = (base ? b : a).slice(), O = base ? x : y, me = base ? y : x; for (const c of 'UPA') { const g = win[c] === base ? me[c] : O[c]; if (win[c] === base) { for (const k of me[c]) k.n = 2; continue; } if (!g.length) continue; const at = B.findIndex(k => k.c === c), ins = at >= 0 ? at : c === 'U' ? 0 : c === 'A' ? B.length : Math.max(0, B.findIndex(k => k.c === 'A') < 0 ? B.length : B.findIndex(k => k.c === 'A')); for (let j = B.length; j--;) if (B[j].c === c) B.splice(j, 1); B.splice(Math.min(ins, B.length), 0, ...g); }
      const ms = (base ? a : b).filter(k => k.c === 'M' && !B.some(q => q.id === k.id)); if (ms.length) { const j = B.findIndex(k => k.c === 'A'); B.splice(j < 0 ? B.length : j, 0, ...ms); } return merge(B);
    } return L;
  };
  let L = merge(K); L = L.filter((k, i) => !i || !(k.c === L[i - 1].c && k.id === L[i - 1].id)); let fz = 0, lost = '';
  // 자신 없는 부대 이름은 빼고 어느 부대인지 묻는다. 자신 없는 장소나 할 일은 되묻는다
  if (L.filter(k => k.c === 'U').length === 1) { const u = L.find(k => k.c === 'U'); if (u.p < SUREU && u.id !== 'k9') { L = L.filter(k => k !== u); lost = u.id; } } const sT = seenT(sim) || []; { const k = L.find(k => /^표적 3?[0-9]4$/.test(k.id) && !sT.includes(+k.id.slice(3)) && sT.includes(+k.id.slice(3, -1))); if (k && !L.some(k => k.c === 'A')) { k.id = k.id.slice(0, -1); L.splice(L.indexOf(k) + 1, 0, { c: 'A', id: '사격', p: k.p, sf: '' }); } } // "표적 삼 쏴"가 "표적 삼십사"로 들린 것
  const low = k => k.c === 'P' && k.p < (k.x === '고지' ? -3 : typeof k.id === 'string' && /^표적 \d/.test(k.id) && sT.includes(+k.id.slice(3)) ? -2.2 : /참호$/.test(k.id) ? -1.4 : SUREP); if (L.some(low)) fz = 1; else if (L.some(k => k.c !== 'M' && k.p < SURE)) fz = 2;
  // "저걸 쏴", "다가오는 적": 할 일이 빠져도 뜻은 하나다
  if (!L.some(k => k.c === 'A')) { const k = L.find(k => k.id === '보이는 적' || k.id === '가까운 적'); if (k) { k.id += ' 공격'; k.c = 'A'; } }
  // "판처 C4 드론 자유 사용": 무기를 하나하나 부르며 마음대로 쓰라는 말
  { const WA = { '판처파우스트 사격': '판처', 'C4 폭파': 'C4', '드론 공격': '드론', '드론 정찰': '드론', '수류탄 투척': '수류탄', '유탄 사격': '유탄' }, fr = L.find(k => k.id === '특수무기 자유 사용'), w = L.filter(k => k.c === 'A' && WA[k.id]); if (fr && w.length) { L = L.filter(k => !w.includes(k)); if (w.length === 1) { fr.id = WA[w[0].id] + ' 자유롭게 사용'; } } }
  // "보급 트럭 알파 보급": 트럭을 알파에게 보내라는 한 가지 명령
  { const i = L.findIndex(k => k.id === '보급 트럭 불러'), j = L.findIndex(k => k.id === '탄약 보급'); if (i >= 0 && j > i && L.slice(i, j).some(k => k.c === 'U')) { const [q] = L.splice(i, 1); L[L.findIndex(k => k.id === '탄약 보급')] = q; } }
  if (L.some(k => k.cell && k.p < -.6)) fz = 1;
  const nU = L.filter(k => k.c === 'U').length, hasA = L.some(k => k.c === 'A'), hasP = L.some(k => k.c === 'P'); let t = '', seenA = 0;
  L.forEach((k, i) => { const nx = L[i + 1], pv = L[i - 1]; let s = k.id;
    if (k.c === 'U') { s = UT(k.id); const obj = nU > 1 && pv?.c === 'U' && (nx?.c === 'A' && /엄호|지원|따라|합류/.test(nx.id) || /^[을를]$/.test(k.sf)); if (nx?.id === '같이' && pv?.c === 'U') { t = t.trimEnd() + ' '; s = G.josa(s, '과', '와'); } else if (nx?.c === 'U' && L[i + 2]?.id === '같이' && /^(?:와|과|랑|하고)$/.test(k.sf)) s = G.josa(s, '과', '와'); else if (obj) s = G.josa(s, '을', '를'); else if (pv?.c === 'U' && /[와과]\s*$/.test(t)) { } else if (pv?.c === 'U') t = t.trimEnd() + ', '; else if (seenA) t = t.trimEnd() + '. '; }
    else if (k.c === 'P') { const f = k.sf; if (/^(?:으로|로|쪽으로|방향으로|까지)$/.test(f)) s = G.ro(s); else if (/^(?:에|에다|에서|근처|근처로|부근|뒤로|뒤에|앞으로|앞에|옆으로|옆에|안으로|너머로|옥상으로|옥상에)$/.test(f)) s += (f === '에' || f === '에서' || f === '에다' ? '' : ' ') + f; else if (!hasA && !f) s += ''; }
    else if (k.c === 'A') { seenA = 1; if (/^(?:하고|하며|하면서|해서|하고나서|한다음|한뒤|한다음에)$/.test(k.sf) && nx) s += '하고'; else if (nx && nx.c !== 'U' && nx.c !== 'M' && !/(?:써|마)$/.test(s)) s += '하고'; }
    t += s + ' '; });
  t = t.trim().replace(/ +([.,])/g, '$1').replace(/자리로 이동(?:하고)? 이동/, '자리로 이동').replace(/(드론|판처파우스트|고폭탄|연막|C4) (?:공격|사격|폭파) 다시$/, '$1 다시'); if (!t) return no; if (/^K9 (?!.*(?:사격|포격))/.test(t) && hasP && !hasA) t += '에 포격';
  const to = L.some(k => k.c === 'P' && /로$|까지$/.test(k.sf)), u = nU > 0, ok = u && (hasA || to || L[0].id === 'k9' && hasP || L.some(k => k.id === '다시')) || !u && L.some(k => /총공격|있는 거|아끼지|자유 사용|자유롭게 사용|^다시$/.test(k.id));
  return { text: t, fz, ok, none: false, off, K: L, lost };
};
})(window);
