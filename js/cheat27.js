// 시험용 관리자 치트(11.27). 출시판에서는 이 파일과 index.html의 한 줄을 지운다. company.js, spec-co.js, level.js, side-co.js, mic20.js 뒤에 온다
// 시작 화면의 옵션에서 마이크 점검 중에 "파워 오버웰밍"이라고 말하면 전공 9999, 모든 작전과 장비, 부대가 열린다. 되돌리기 전까지 이전 기록은 따로 보관한다
(function (G) {
const Co = G.Co, KEY = 'radioCompany', BK = KEY + 'Cheat', $ = i => document.getElementById(i), nm = s => String(s || '').toLowerCase().replace(/[^가-힣a-z]/g, ''); if (!Co) return;
const all = () => Co.OPS.map(o => o.id), on = () => !!Co.S?.all27;
// 열렸는지 묻는 곳에만 모두 이긴 것으로 답한다. 이긴 기록과 이야기는 그대로 둔다
const open = (o, k, yes) => { const f = o?.[k]; if (typeof f !== 'function') return console.warn('cheat27:', k); o[k] = function (...a) { const S = Co.S; if (!S?.all27) return f.apply(this, a); if (yes) return true; const w = S.won; S.won = all(); try { return f.apply(this, a); } finally { S.won = w; } }; };
for (const k of ['slCan', 'supOpen', 'gOpen']) if (Co[k]) open(Co, k); open(Co, 'open', 1); open(Co, 'amOpen', 1); open(Co, 'gupOpen', 1); open(G.LV9, 'open', 1); open(G.Spec?.open ? G.Spec : G.SP, 'open');
G.cheat27 = {
  // 들린 말이 치트인가. 명령 낱말표는 건드리지 않는다
  is: t => { const x = nm(t); return x.length > 2 && x.length < 26 && (/^(?:파|빠|바(?=[워와우]))[워와우]?.{0,2}(?:오버|어버|오벌|오붜)/.test(x) || /power.*over|overwhelm/.test(x) || G.soundLike?.(x, '파워오버웰밍') < .36); },
  run() {
    if (!$('menu') || G.sim) return false; const S = Co.S || Co.load(); if (!S.all27) { try { localStorage.setItem(BK, JSON.stringify({ s: localStorage.getItem(KEY), c: localStorage.getItem('campDone') })); } catch { return false; } }
    Object.assign(S, { all27: 1, camp: 1, given: 1, soK: 1, pt: 9999 }); try { localStorage.setItem('campDone', '1'); } catch { } return Co.save();
  },
  back() { try { const o = JSON.parse(localStorage.getItem(BK)); if (!o) return; if (o.s) localStorage.setItem(KEY, o.s); else localStorage.removeItem(KEY); if (o.c) localStorage.setItem('campDone', o.c); else localStorage.removeItem('campDone'); localStorage.removeItem(BK); } catch { return; } location.reload(); }
};
const box = $('mcb'); if (!box) return; if (!Co.S) Co.load();
if (on()) { const b = document.createElement('button'); b.id = 'ch27'; b.type = 'button'; b.textContent = '치트 끄고 이전 기록으로'; b.style.cssText = 'margin-top:8px'; b.onclick = e => { e.stopPropagation(); G.cheat27.back(); }; box.after(b); }
})(window);
