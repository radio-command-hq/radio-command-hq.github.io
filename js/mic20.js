// 11.20 옵션의 마이크: 마이크 고르기, 소리 크기, 게임 전 점검. mic.js와 code.js 뒤에 온다
(function (G) {
const $ = i => document.getElementById(i), KEY = 'mic20', X = G.TX.mic20, V = () => G.Asr;
let S = { dev: '', name: '', gain: 100 }; try { const o = JSON.parse(localStorage.getItem(KEY)); if (o) S = { dev: String(o.dev || ''), name: String(o.name || ''), gain: Math.max(50, Math.min(300, +o.gain || 100)) }; } catch { }
const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const O = G.MicOpt = { get S() { return S; }, apply(v) { if (!v?.mic) return; v.mic.dev = S.dev; v.mic.setGain(S.gain / 100); } };
const sel = $('mdev'), rng = $('mgn'), btn = $('mchk'), box = $('mcb'); if (!sel || !rng || !btn || !box) return;
// 허락하기 전에는 브라우저가 마이크 이름을 알려 주지 않는다
const list = async () => {
  let L = []; try { L = (await navigator.mediaDevices.enumerateDevices()).filter(d => d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default' && d.deviceId !== 'communications'); } catch { }
  sel.replaceChildren(new Option(X.def, '')); L.forEach((d, i) => sel.append(new Option(d.label || X.nth(i + 1), d.deviceId))); if (S.dev && !L.some(d => d.deviceId === S.dev)) sel.append(new Option((S.name || X.old) + X.gone, S.dev)); sel.value = S.dev;
};
let st = '', pk = 0, t0 = 0, tm = 0;
const say = (t, c = '') => { box.className = 'mcb ' + c; box.querySelector('p').textContent = t; }, lv = r => box.style.setProperty('--lv', Math.min(1, r * 14).toFixed(2));
const stop = () => { clearInterval(tm); tm = 0; if (st) { st = ''; G.Code.leave(); } btn.textContent = X.go; lv(0); };
// 점검이 끝나면 들린 말과 소리 크기를 함께 알려 준다
const done = (k, t) => { const p = pk; stop(); if (k === 'fail') return say(t || X.fail, 'bad'); if (k === 'idle') return say(X.hint); const low = p < .02, hi = p > .6; if (k === 'ok' && G.cheat27?.is(t)) { const y = G.cheat27.run(); if (y) setTimeout(() => location.reload(), 1800); return say(y ? '치트를 켰습니다. 전공 9,999, 모든 작전과 장비가 열립니다.' : '시작 화면의 옵션에서만 켤 수 있습니다.', y ? '' : 'bad'); } if (k !== 'ok') return say(low ? X.low : X.none, 'bad'); say(X.ok(t) + (low ? ' ' + X.low : hi ? ' ' + X.high : ''), low || hi ? 'mid' : 'good'); };
const check = () => {
  if (st === 'on') return V().v.up(); if (st) return; if (G.mic?.busy) return; const v = V(); pk = 0; if (!v || v.st !== 'ready') { V()?.start?.(); say(v?.st === 'fail' ? v.slow ? v.text : X.fail : v?.text || X.wait, v?.st === 'fail' ? 'bad' : ''); if (v?.st !== 'fail' && !tm) tm = setInterval(() => { if (box.offsetParent === null) return stop(); const q = V(); if (q.st === 'load') say(q.text); else { clearInterval(tm); tm = 0; q.st === 'ready' ? say(X.rdy) : say(X.fail, 'bad'); } }, 500); return; }
  st = 'open'; say(X.open); G.Code.grab((k, t) => { if (!st) return; if (k === 'on') { st = 'on'; t0 = performance.now(); btn.textContent = X.end; say(X.on); list(); } else if (k === 'think') { st = 'think'; btn.textContent = X.go; say(X.think); } else done(k, t); }, (r, on) => { if (st !== 'on') return; lv(r); pk = Math.max(pk, r); if (pk < .006 && performance.now() - t0 > 2500) say(X.quiet, 'mid'); });
};
btn.onclick = e => { e.stopPropagation(); check(); };
sel.onchange = async () => { stop(); S.dev = sel.value; S.name = S.dev ? sel.selectedOptions[0].text : ''; keep(); const v = V()?.v; O.apply(v); if (v?.micOn) { v.closeMic(); if (await v.openMic()) return say(X.fail, 'bad'); } say(v?.mic?.miss ? X.miss : X.hint); };
const gain = () => { rng.nextElementSibling.textContent = S.gain + '%'; O.apply(V()?.v); }; rng.value = S.gain; gain(); rng.oninput = () => { S.gain = +rng.value; gain(); keep(); };
btn.textContent = X.go; say(X.hint); list(); navigator.mediaDevices?.addEventListener?.('devicechange', list);
// 옵션을 닫으면 점검도 끝낸다
new MutationObserver(() => { if ($('esc').classList.contains('hide') || $('pgset').classList.contains('hide')) { if (st || tm) { stop(); say(X.hint); } } else if (!st) list(); }).observe($('esc'), { attributes: true, subtree: true, attributeFilter: ['class'] });
})(window);
