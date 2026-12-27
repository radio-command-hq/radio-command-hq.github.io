// 들은 말을 명령 글로 다듬는다. 마이크 엔진이 웹이든 PC든 이 부분은 같다
// G.hear(들은 글, 전장, 언어) → { text: 다듬은 글, fz: 자신이 없어 한 번 물어야 하는가 }
// 좌표에서 글자를 놓치고 숫자만 들었으면 "?3" 처럼 남겨 어느 칸인지 묻게 한다
(function (G) {
const D = { 일: 1, 이: 2, 삼: 3, 사: 4, 오: 5, 육: 6, 칠: 7, 팔: 8, 구: 9 }, num = s => { if (/^\d+$/.test(s)) return +s; const m = /^([이삼사오육칠팔구])?(십)?([일이삼사오육칠팔구])?$/.exec(s); if (!m) return s; return m[2] ? (D[m[1]] || 1) * 10 + (D[m[3]] || 0) : D[m[1] || m[3]] ?? s; };
// ---------- 소리가 얼마나 비슷한가 ----------
const near = L => { const M = {}; for (const [w, g] of L) for (const a of g) for (const b of g) if (a !== b) M[a + ',' + b] = Math.min(M[a + ',' + b] ?? 9, w); return M; };
const C0 = near([[.25, [0, 1, 15]], [.25, [3, 4, 16]], [.25, [7, 8, 17]], [.2, [9, 10]], [.25, [12, 13, 14]], [.6, [2, 5]], [.5, [11, 18]], [.5, [9, 12]]]), V0 = near([[.15, [1, 5]], [.15, [3, 7]], [.3, [1, 3, 5, 7]], [.15, [10, 11, 15]], [.5, [4, 8]], [.5, [13, 18]], [.5, [8, 13]], [.4, [0, 2]], [.4, [4, 6]], [.4, [8, 12]], [.4, [13, 17]], [.3, [19, 20, 16]], [.5, [18, 20]]]), E0 = near([[.3, [1, 2, 24]], [.3, [7, 19, 20, 22, 23, 25]], [.4, [4, 16, 21]], [.3, [17, 26]]]);
const jm = w => [...w].flatMap(c => { const k = c.charCodeAt(0) - 0xAC00; return k < 0 || k > 11171 ? [[3, c]] : [[0, k / 588 | 0], [1, (k % 588) / 28 | 0], ...(k % 28 ? [[2, k % 28]] : [])]; });
const cs = (a, b) => a[0] !== b[0] ? 1.4 : a[1] === b[1] ? 0 : [C0, V0, E0][a[0]]?.[a[1] + ',' + b[1]] ?? 1, gp = a => a[0] === 2 ? .55 : 1;
const dist = (A, B) => { let p = [0]; for (const b of B) p.push(p[p.length - 1] + gp(b)); for (const a of A) { const q = [p[0] + gp(a)]; for (let j = 1; j <= B.length; j++) q[j] = Math.min(p[j] + gp(a), q[j - 1] + gp(B[j - 1]), p[j - 1] + cs(a, B[j - 1])); p = q; } return p[B.length] / Math.max(A.length, B.length); };
G.soundLike = (a, b) => dist(jm(a), jm(b));
// ---------- 좌표: 글자와 숫자의 소리 ----------
const CL = [['에이치|애이치|에치|H', 'H'], ['에이|애이|예이|A', 'A'], ['에프|애프|F', 'F'], ['비|삐|피|뷔|브이|B|P|V', 'B'], ['씨|시|쒸|C', 'C'], ['디|띠|티|D|T', 'D'], ['지|쥐|찌|G|J|Z', 'G'], ['이|E', 'E']], RW = [['원|워', 1], ['투|뚜', 2], ['쓰리|스리|스로이|쓰로이|쓸리|슬리|쓰릴|쓰이|스릴', 3], ['포|뽀', 4], ['파이브|파이프|바이브|화이브|빠이브', 5], ['식스|씩스|식쓰|씩쓰|식수', 6]], RC = [['쓰|스|쓸', 3], ['파이', 5], ['식|씩', 6]];
const all = L => L.map(x => x[0]).join('|'), get = (L, s) => L.find(x => new RegExp('^(?:' + x[0] + ')$', 'i').test(s))?.[1], AFT = '(?=\\s*(?:$|[,.\\s]|으?로|에|쪽|까지|지역|칸|구역))', PRE = '(^|[\\s,]|분대|수색조|박격포반?|부대)';
const W1 = /^(?:지원|이원|기원|시일|시사|시오|시이|시삼|이사|이일|이오|이이|이육|이삼|지사|지일|지이|지오|디오|비일|비오|비이|비사|비육|피오|피사|이포|지포|피일|티일|이스|시스|이식|지식|비식|시식|티식|피식|이파이|시투|이투|비투|에이스)$/, TO = /^\s*(?:으?로|에(?:\s|$)|쪽|까지)/;
const c1 = new RegExp(PRE + '(' + all(CL) + ')(\\s*-?\\s*)(' + all(RW) + '|[1-6])' + AFT, 'gi'), c2 = new RegExp(PRE + '(' + all(CL) + ')(\\s*)([일이삼사오육])' + AFT, 'gi'), c3 = new RegExp(PRE + '(' + all(CL) + ')(\\s*)(' + all(RC) + ')(?=\\s|$|로|에)', 'gi'), c4 = new RegExp('(^|\\s|분대|수색조|부대)(' + all(RW.slice(2)) + '|[1-6]|투|원)(?:번)?(?=으?로(?:\\s|$))', 'g');
const cell = (t, o) => {
  const f = fz => (m, a, c, sp, r, i, s) => { const L = get(CL, c), n = +r || get(RW, r) || D[r] || get(RC, r); if (!L || !n || !sp.trim() && W1.test(c + r) && !TO.test(s.slice(i + m.length))) return m; if (fz) o.fz = 1; return (a === ' ' || !a ? a : a + ' ') + L + n; };
  t = t.replace(c1, f()).replace(c2, f()).replace(c3, f(1)); return t.replace(c4, (m, a, r) => { o.row = 1; return (a === ' ' || !a ? a : a + ' ') + '?' + (+r || get(RW, r)); });
};
// ---------- 부대 이름 ----------
const NN = { 일: 1, 한: 1, 하나: 1, 이: 2, 둘: 2, 삼: 3, 산: 3, 상: 3, 사: 4 }, TM = '(?!\\s*(?:뒤|후|동안|간|있|대기|만|전|안에|이내|정도|기다|쯤))';
const unit = t => t
  .replace(/(^|[\s,])(?:제\s*)?([1-4]|일|이|삼|산|상|사|하나|둘)\s*(?:번\s*)?(?:분|본|붕|번|뿐|뿡|문|푼|군|운|훈)\s*(?:대(?!기|답|대)|데|돼|되|때|떼|댁|내(?!려|가|리)|네)(?:\s*에?(?=\s|$))?/g, (m, a, n, i, s) => a + (NN[n] || n) + '분대' + (/^(?:\s|$|[는은이가도를의만와과,])/.test(s.slice(i + m.length)) ? '' : ' '))
  .replace(new RegExp('(^|[\\s,])([1-4]|일|이|삼|사)\\s*분(?=\\s|$)' + TM, 'g'), (_, a, n) => a + (NN[n] || n) + '분대').replace(/(^|\s)일본(?=\s|$)/g, '$11분대').replace(/(^|\s)첫\s*번째\s*분대/g, '$11분대').replace(/([1-4])\s+분대/g, '$1분대')
  .replace(/(^|\s)(?:전|전체|천|정)\s*(?:부|구|무)\s*(?:대|데)(?=\s|$|[는은가])/g, '$1전 부대');
// ---------- 낱말: 게임 안의 말 가운데 소리가 가장 비슷한 것 ----------
const VOC = ['표적', '건물', '참호', '분대', '부대', '중대', '박격포반', '박격포', '수색조', '저격수', '고폭탄', '연막탄', '연막', '판처파우스트', '판처', '드론', '열상', '수류탄', '유탄', '이동', '공격', '포격', '사격', '정찰', '후퇴', '엄호', '점령', '방어', '정지', '대기', '집결', '보급', '매복', '돌격', '복귀', '정리'], SUF = /^(?:에서부터|에서|에다가|에다|에|으로|로|까지|쪽으로|쪽|을|를|은|는|이|가|도|만|의|해|해라|해줘|하라|하고|하며|하면서|하자|하도록|한다|합니다|하십시오|시켜|중지|개시|반|탄|좀)?$/;
const fix = (t, W, o) => {
  const P = (W?.T?.places || []).flatMap(p => [p.name, ...(p.alias || [])]).filter(n => n && n.length > 1 && !/\d/.test(n)).map(n => n.replace(/\s/g, '')), V = [...new Set([...P, ...VOC])];
  return t.split(' ').map(w => { if (w.length < 2 || !/^[가-힣]+$/.test(w) || V.some(v => w.startsWith(v) && SUF.test(w.slice(v.length)))) return w; const kn = G.knownW?.(w); let b = null; for (const v of kn ? P : V) for (const n of [v.length, v.length - 1, v.length + 1]) { if (n < 2 || n > w.length) continue; const r = w.slice(n); if (!SUF.test(r)) continue; const d = dist(jm(w.slice(0, n)), jm(v)) + (n !== v.length ? .06 : 0) + (r ? 0 : .001); if (!b || d < b.d) b = { d, v, r }; } const k = b && b.v.length > 2 ? 1 : .85; if (!b || b.d > (kn ? .1 : .37 * k)) return w; if (b.d > .225 * k) o.fz = 1; return b.v + (P.includes(b.v) && b.r === '반' ? '' : b.r); }).join(' ');
};
// ---------- 무전 이름과 자주 잘못 들리는 말 ----------
const B9 = '(^|[\\s,])', E9 = '(?=$|[\\s,]|(?:은|는|이|가|을|를|도|만|와|과|랑|하고|한테|에게|부터|의|로)(?:$|\\s))', MIS = [
  ['p1', '알\\s*파|알\\s*바|알\\s*빠|알파고|알하|앞파|얄파|할파|알파\\s*(?:분대|부대|대)'], ['p2', '브\\s*라\\s*보|부라보|브라버|브라부|브라모|블라보|프라보|브라봉|보라보|브라보\\s*(?:분대|부대|대)'], ['p3', '찰\\s*리|찰이|찰니|짤리|잘리|촬리|철리|찰리\\s*(?:분대|부대|대)'], ['p4', '델\\s*타|댈타|델다|벨타|델파|덴타|델타\\s*(?:분대|부대|대)'], ['rc', '시\\s*에\\s*라|씨\\s*에라|시애라|쉬에라|시에나|시에라\\s*(?:분대|부대|대)|시\\s+에라|시예라|수색주|주택주|숙주|소색소|수색소|시애랑|시에랑|시해라|시헤라|희에라|지혜(?:혜)?라|지에라|시엘라|실에라|신에라'], ['mt', '빅\\s*터|빅토|빅더|픽터|믹터|빅타|비터|빅터\\s*(?:분대|부대|대)|악격포|박격보'], ['p1', '일본\\s*(?:데|대|때)'], ['p2', '이\\s*(?:분|군|본)\\s*(?:데|대|때)'], ['p3', '성\\s*분\\s*대|(?:삼|3)\\s*(?:분|군|본)\\s*(?:데|대|때)']].map(([k, r]) => [new RegExp(B9 + '(?:' + r + ')' + E9, 'g'), k]);
let W0 = null, obj0 = ''; const pre = t => { t = t.replace(/(약간|조금|살짝)\s*뒤\s*호텔/g, '$1 뒤로 후퇴').replace(/알파(?=(?:비|비\s*)스로이)/g, '알파 ').replace(/([가-힣]{2,}?)\s*도\s*(?:하|와|아)\s*(?:죠|줘|조|주|쥬|좌)(?=\s|$)/g, '$1 도와줘').replace(/(드론[을를]?\s*)(한|두|세|네)\s*대(?=\s|$)/g, (_, a, n) => a + { 한: 1, 두: 2, 세: 3, 네: 4 }[n] + '대').replace(/모두드/g, '모두').replace(/공격\s*들은(?=\s*(?:모두|다|전부|써|쏴|사용))/g, '공격 드론').replace(/있(?:잖아|는\s*저|는\s*자)?\s*들은은?\s+(?=공격)/g, '있는 드론 ').replace(/표적\s*원(?:의|에)?(?=\s|$)/g, '표적 1에').replace(/(에|있는|에서)\s+[저자]\s+(?=공격|사격|포격)/g, '$1 적 ').replace(new RegExp('^\\s*(' + Object.values(G.UNIT).join('|') + ')(?=[가-힣]{2})(?!에게|한테|부터|보고|하고|이랑|나와|들어|도와)'), '$1 '); if (/읍내/.test(t) && !W0?.some(p => p.name === '읍내') && obj0) t = t.replace(/읍내/g, obj0); for (const [r, k] of MIS) t = t.replace(r, (_, a) => a + G.KNAME[k]); t = G.canon(t);
  t = t.replace(/^\s*(?:(?:네)+|좋고|좋아|자|오케이|아니\s*근데)[\s,.]+(?=\S+\s*\S)/, '').replace(/표정\s*(?:유|뉵)(?=\s|에|$)/g, '표적 육').replace(/표정(?=\s|\d|$|[일이삼사오육칠팔구십])/g, '표적').replace(/(표적\s*\S+?에?)\s+(?:들었다|들었어|들은|드른|들온)\s*$/, '$1 드론 공격').replace(/판[첩청철쳡첨](?=\s|$)/g, '판처').replace(/(\d|[일이삼사오육칠팔])\s*번\s*(?:참오|차모|찬호|차|참)(?=\s|$|로|에)/g, '$1번 참호').replace(/숨[목먹](?=\s|$)/g, '숨어').replace(/아내(?=\s*숨어)/g, '안에').replace(/점유/g, '점령').replace(/주요시/g, '주유소').replace(/(분대|수색조)(?:를|을)?\s*어묵/g, '$1 엄호').replace(/(^|\s)[부보푸]적\s*(칠|삼|오|육|팔|구|십|\d+)/g, '$1표적 $2');
  // "표적 10이 아니라 표적 7": 고쳐 말한 뒤의 것만 남긴다
  t = t.replace(/(?:표적\s*\S+?|[1-4]\s*분대|수색조|박격포반?)(?:이|가)?\s*(?:아니라|아니고|말고)\s*(?=표적|[1-4]\s*분대|수색조|박격포)/g, '');
  // 부대 이름 없이 "3분 뒤에"가 나오면 3분대로 읽는다
  if (!/분대|수색|박격|전원|전\s*부대/.test(t)) t = t.replace(/(^|\s)([1-4]|일|이|삼|사)\s*분\s*(?:뒤|후)(?:에|로)?(?=\s|$)/, (_, a, n) => a + (NN[n] || n) + '분대'); return t; };
// ---------- 두 번 부른 말: 같은 명령으로 보고, 더 또렷한 쪽을 쓰거나 빈 곳을 서로 채운다 ----------
const twice = (t, W) => {
  if (!W?.read9 || /(?:두|세|네|[2-9])\s*(?:번|차례)\s*(?:쏴|쏘|사격|포격|해)/.test(t)) return t; const w = t.split(' '), n = w.length; if (n < 2) return t; const UR = /[1-4]분대|수색조|박격포반?|전원|전\s*부대/, info = x => { let P = null; try { P = W.read9(x); } catch { } const g = P?.find(g => !g.need && g.ids.length) || P?.[0], q = g?.steps?.[0]; return { u: UR.test(x) ? x.match(UR)[0].slice(0, 3) : '', a: q && !g.need ? q.act : '', p: q?.place?.name || '', bad: !P || P.some(g => g.need) }; }; let b = null;
  for (let i = 1; i < n; i++) { const A = w.slice(0, i).join(''), B = w.slice(i).join(''); if (A.length < 3 || B.length < 3 || A.length > B.length * 1.9 || B.length > A.length * 1.9) continue; const d = dist(jm(A), jm(B)); if (!b || d < b.d) b = { d, i }; } if (!b || b.d > .36) return t;
  const A = w.slice(0, b.i).join(' '), B = w.slice(b.i).join(' '), x = info(A), y = info(B); if (x.u && y.u && x.u !== y.u || x.p && y.p && x.p !== y.p || x.a && y.a && x.a !== y.a && x.p && y.p) return t; const sc = q => (q.u ? 3 : 0) + (q.a ? 2 : 0) + (q.p ? 2 : 0) - (q.bad ? 3 : 0); let [m, M, o, O] = sc(y) >= sc(x) ? [B, y, A, x] : [A, x, B, y]; if (!M.u && O.u) m = o.match(UR)[0] + ' ' + m; return m;
};
const ko = (t, W) => {
  const o = {}; W0 = W?.T?.places || null; obj0 = W?.T?.objective?.name || ''; t = ' ' + pre(t.replace(/[.,!?…。·]+(?=\s|$)/g, ' ').replace(/\s+/g, ' ').trim());
  t = t.replace(/(\s)(?:음+|어+|으+|아+|에+|저기요?|그러니까)(?=\s)/g, '$1').replace(/\s([가-힣])(?:\s+\1)+(?=\s|$)/g, ' ').replace(/(\s)(\S{2,})(?:\s+\2)+(?=\s|$)/g, '$1$2').trim();
  // 앞의 숫자가 잘려 "분대"만 남은 것(근데, 군대...)은 넘겨짚지 않고 비워 두어 몇 분대인지 묻게 한다
  t = unit(t.replace(/^(?:근데|근대|군대|분대|본대|그런데|건데|번대|운대|은대|분데)(?:[은는이가])?\s+(?=\S)/, '')).replace(/표적\s*([일이삼사오육칠팔구십]+|\d+)(?:\s*번)?(?=\s|$|[에을를로])/g, (_, n) => '표적 ' + num(n))
    .replace(/(?:백\s*오십\s*오|155)\s*(?:밀리(?:미터)?|미리|mm)/gi, '155mm').replace(/(?:이백\s*이십\s*일|이\s*이\s*일|221)\s*고지/g, '221고지').replace(/(?:케이|캐이|K)\s*-?\s*(?:나인|라인|나이|구|9)(?=\s|$|[로를을가으에])/gi, 'K9').replace(/(?:씨|시|C)\s*-?\s*(?:포|4)(?=\s|$|[로를을가])/gi, 'C4').replace(/판[처저져쳐초]\s*(?:파우스트|바우스트|파우스|바우스)/g, '판처파우스트');
  t = cell(t, o).replace(/([A-H][1-6])\s+(으?로|에)(?=\s|$)/g, '$1$2').replace(/(^|\s)([a-h])\s*([1-6])(?=\s|$|로|에)/g, (_, a, c, n) => a + c.toUpperCase() + n);
  t = t.replace(/박(?:격|력|겨|경|껵)\s*(?:포|표|보|뽀)\s*(?:반|판|방)(?=\s|$)/g, '박격포반').replace(/박(?:격|력|겨|경|껵)\s*(?:표|보|뽀)(?=\s|$)/g, '박격포').replace(/박[격력](?!\s*포(?!격))/g, '박격포').replace(/(^|\s)[수쑤]\s*[색섹쌕]\s*(?:조|죠|쪼|저|초|주|대)(?=\s|$|[는은가도])/g, '$1수색조');
  t = fix(t, W, o);
  // "박격 포격장"의 박격은 부대 이름이다. "격포"는 박격포를 이미 불렀으면 고폭탄이다
  t = t.replace(/(^|\s)격포(?=\s|$)/g, (_, a, i, s) => a + (/박격/.test(s) ? '고폭' : '박격포')).replace(/박격포\s+(?:박격포반?\s*)+(?=\s|$)/g, '박격포 ');
  t = t.replace(/(^|\s)(\S{2,})(?:\s+\2)+(?=\s|$)/g, '$1$2').replace(/([1-4]분대|수색조|박격포반?)(.*?(?:해라?|하고|하라|이동|공격|사격|정찰|후퇴|방어|정지|대기|엄호|가라))\s+(?=(?:[1-4]분대|수색조|박격포반?)\S?\s+\S)/g, '$1$2. ')
    // 말을 고쳐 다시 시작한 것: "1분대 연, 1분대 연병장으로", "1분대 연 연병장으로"
    .replace(/(^|\s)([1-4]분대|수색조|박격포반?|전원|전 ?부대)\s+(\S{1,6}(?:\s\S{1,6})?)\s+\2(?=\s)/g, (m, a, u, x) => /이동|공격|포격|사격|정찰|후퇴|엄호|방어|정지|대기|점령|저격|매복|가라|가고|하고|[1-4]분대|수색조|박격/.test(x) ? m : a + u).replace(/(^|\s)([가-힣]{1,3})\s+(?=\2[가-힣])/g, '$1')
    // 부대만 알아듣고 뒤가 한 글자뿐이면 부대만 부른 것으로 본다
    .replace(/^([1-4]분대|수색조|박격포반?)\s+(?:\d|[ㄱ-ㅎㅏ-ㅣ가-힣])$/, '$1')
    .replace(/\s*(?:이상|오버)\s*$/, '').replace(/\s+/g, ' ').trim();
  t = twice(twice(t, W), W); return { text: G.nick(t), fz: o.fz && !o.row ? 1 : 0 };
};
const H = { ko };
// ---------- 영어 자판으로 친 한글: "1qnseo tkrurwkddp tkrur" → "1분대 사격장에 사격" ----------
const E1 = 'rRseEfaqQtTdwWczxvg', J1 = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', E2 = ['k', 'o', 'i', 'O', 'j', 'p', 'u', 'P', 'h', 'hk', 'ho', 'hl', 'y', 'n', 'nj', 'np', 'nl', 'b', 'm', 'ml', 'l'], E3 = ['', 'r', 'R', 'rt', 's', 'sw', 'sg', 'e', 'f', 'fr', 'fa', 'fq', 'ft', 'fx', 'fv', 'fg', 'a', 'q', 'qt', 't', 'T', 'd', 'w', 'c', 'z', 'x', 'v', 'g'];
const kor = w => { w = /^[A-Z]{3,}$/.test(w) ? w.toLowerCase() : w.replace(/[A-Z]/g, c => 'RETQWOP'.includes(c) ? c : c.toLowerCase()); let o = '', i = 0; const vow = k => { const two = E2.indexOf(w.slice(k, k + 2)); return w[k + 1] && two >= 0 ? [two, 2] : [E2.indexOf(w[k] ?? '?'), 1]; }; while (i < w.length) { const a = E1.indexOf(w[i]); if (a < 0) return null; const [v, n] = vow(i + 1); if (v < 0) return null; i += 1 + n; let c = 0; for (const l of [2, 1]) { const s = w.slice(i, i + l), k = s.length === l ? E3.indexOf(s) : -1; if (k > 0 && (i + l >= w.length || vow(i + l)[0] < 0)) { c = k; i += l; break; } } o += String.fromCharCode(0xAC00 + (a * 21 + v) * 28 + c); } return o; };
G.en2ko = t => t.replace(/[A-Za-z]+/g, (w, i, s) => w.length < 2 || /^(?:go|ok|no|mm|KM)$/i.test(w) && !/\d$/.test(s.slice(0, i)) ? w : kor(w) || w).replace(/([ㅁㅠㅊㅇㄷㄹㅎㅗㅏ])(?=\s*-?\s*[1-9])/g, (_, c) => ({ ㅁ: 'A', ㅠ: 'B', ㅊ: 'C', ㅇ: 'D', ㄷ: 'E', ㄹ: 'F', ㅎ: 'G', ㅗ: 'H', ㅏ: 'K' })[c]);
G.hear = (t, W, l = 'ko') => ({ raw: t.trim(), ...(H[l] ? H[l](t, W) : { text: t.trim() }) });
})(window);
