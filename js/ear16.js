// 11.16 "마을로"가 "마로", "마 로", "마 을로"로 들리는 것을 바로잡는다. 이 전장에 '마을'로 부르는 곳이 있을 때만 고친다 (ear18.js 다음에 불러온다)
(function (G) {
let P0, has; const vil = W => { const P = W?.T?.places; if (P !== P0) { P0 = P; has = !!P?.some(p => p.name === '마을' || (p.alias || []).includes('마을')); } return has; };
G.fix16 = (t, W) => vil(W) ? t.replace(/(^|\s)마\s?을?\s?로(?=\s|$|가|다|이동|공격|은밀|정찰|돌격|후퇴|전진|진입)\s*/g, '$1마을로 ').replace(/마을로 다(?=[\s.]|$)/, '마을로 가').replace(/(^|\s)마 (?=을(?:\s|$))/g, '$1마').trimEnd() : t;
const w0 = G.words; G.words = (r, sim) => { if (!r?.free) return w0(r, sim); const f = G.fix16(r.free, sim); return w0(f === r.free ? r : { ...r, free: f }, sim); };
})(window);
