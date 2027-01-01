// 11.27 대사: 따라가며 엄호, 합류 요청, 옆 부대 보급. lines.js와 spec-lines.js 뒤에 읽는다
(function (G) {
const P = ['알파', '브라보', '찰리', '델타'], o = G.TX.sup.co, T = G.TX;
T.sup.co = u => P.includes(u) ? `${u}를 따라가며 엄호하겠습니다. 승인 바랍니다.` : o(u);
T.sup.jn = u => `저희도 ${u}와 합류하겠습니다. 승인 바랍니다.`;
T.tk27 = u => `${u}도 이어서 보급하겠습니다.`;
const h0 = G.hasLine, l0 = G.line; G.hasLine = k => k === 'pjn27' || h0(k); G.line = (k, s, a) => k === 'pjn27' ? T.sup.jn(a) : k === 'pcov' && P.includes(a) ? T.sup.co(a) : l0(k, s, a);
})(window);
