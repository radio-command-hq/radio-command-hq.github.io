// 12.0 그래픽이 끊겨도 전투를 잃지 않게 한다. 다른 게임 파일보다 먼저 읽는다
// 1. 그래픽이 끊기면 전투를 멈추고, 돌아오면 화면을 다시 준비한 뒤 이어 간다. 오래 안 돌아오면 전술지도로 지휘한다
// 2. 전투 기록을 몇 초마다 저장해, 꺼졌다 켠 뒤에도 시작 화면과 중대 관리에서 복사할 수 있다
(function (G) {
const KEY = 'rec12', $ = i => document.getElementById(i), S = G.Safe12 = { ev: [], held: false, map: false }, T2 = t => `${String(t / 60 | 0).padStart(2, '0')}:${String(t % 60 | 0).padStart(2, '0')}`;
const TX = { off: '그래픽이 잠시 끊겼습니다', wait: '전투를 멈추고 화면을 되살리고 있습니다.', warm: '화면을 다시 준비하고 있습니다.', back: '화면을 되살렸습니다', go: '전투는 끊긴 순간에 멈춰 두었습니다.', gob: '전투 계속 (스페이스바)', many: '계속 끊기면 환경설정에서 화질을 낮추십시오.',
  long: '화면이 아직 돌아오지 않습니다', longt: '전술지도로 지휘를 계속할 수 있습니다. 전투 기록은 저장되어 있습니다.', mapb: '전술지도로 계속', mapt: '3D 화면이 꺼져 있습니다', cut: '지난 전투가 갑자기 종료되었습니다.', copy: '전투 기록 복사', ok: '복사했습니다', no: '복사하지 못했습니다' };
// 한 번 그려 두고 계속 쓰는 그림(작은 지도의 땅, 간판, 무늬)은 그래픽이 끊기면 지워진다. 그래픽카드로 올린 것을 적어 두었다가 압축해 보관하고, 끊기면 다시 그려 넣는다
let tm = 0; const PIC = new Map(), pic = c => { if (c && !PIC.has(c) && c.width * c.height > 1) { PIC.set(c, null); tm ||= setInterval(stash, 200); } };
{ const P = G.WebGL2RenderingContext?.prototype; if (P) for (const k of ['texImage2D', 'texSubImage2D']) { const f = P[k]; P[k] = function (...a) { const c = a[a.length - 1]; if (c instanceof HTMLCanvasElement) pic(c); return f.apply(this, a); }; } }
const BZ = new Set(), stash = () => { if (S.held || S.gone()) return; for (const [c, b] of PIC) { if (BZ.size > 2) return; if (b || BZ.has(c)) continue; BZ.add(c); const n = run; c.toBlob(x => { BZ.delete(c); if (n === run && x) PIC.set(c, x); }, 'image/webp', .98); } };
const mend = async () => { await Promise.all([...PIC].map(async ([c, b]) => { if (!b) return; try { const m = await createImageBitmap(b), g = c.getContext('2d'); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.filter = 'none'; g.globalCompositeOperation = 'copy'; g.drawImage(m, 0, 0); g.restore(); m.close(); } catch (e) { console.warn('그림', e.message); } })); const C = u.cmap, big = C.open && (C.hq || C.o0); C.hq = C.o0 = null; if (big) C.repaint12(); };

// ---------- 전투 기록 ----------
// localStorage는 크롬이 모았다가 늦게 디스크에 적는다. 컴퓨터가 꺼져도 남게 IndexedDB에 바로 적고, 나갈 때만 localStorage에도 적는다
let cur = null, REC = [], db = null; const fine = L => Array.isArray(L) ? L.filter(r => r && typeof r.x === 'string' && r.x) : [], read = () => REC;
const join = L => { const Q = new Map(); for (const r of [...REC, ...fine(L)]) { const o = Q.get(r.id); if (!o || r.at > o.at) Q.set(r.id, r); } REC = [...Q.values()].sort((a, b) => b.id - a.id).slice(0, 2); };
try { join(JSON.parse(localStorage.getItem(KEY))); } catch { }
const dbP = new Promise(ok => { try { const q = indexedDB.open(KEY, 1); q.onupgradeneeded = () => q.result.createObjectStore('r'); q.onsuccess = () => { db = q.result; const g = db.transaction('r').objectStore('r').get('L'); g.onsuccess = () => { join(g.result); ok(); }; g.onerror = () => ok(); }; q.onerror = () => ok(); } catch { ok(); } });
const put = ls => { if (db) try { db.transaction('r', 'readwrite', { durability: 'strict' }).objectStore('r').put(REC, 'L'); } catch (e) { console.warn('기록', e.message); } if (ls || !db) try { localStorage.setItem(KEY, JSON.stringify(REC)); } catch { } };
S.keep = out => { const s = S.u?.sim; if (!s || !cur) return; const k = s.over ? 2 : 0; if (!out && cur.k === k && cur.t === s.t && cur.h === s.hist.length) return; let x; try { x = s.brief(`버전 ${G.VER}`) + S.u.mic.brief(); } catch (e) { console.warn('기록', e.message); return; }
  Object.assign(cur, { at: Date.now(), t: s.t, h: s.hist.length, k, x, win: s.over ? +!!s.over.win : null }); if (out) cur.out = 1; else delete cur.out; join([{ ...cur }]); put(out || k); };
addEventListener('pagehide', () => S.keep(1)); document.addEventListener('visibilitychange', () => { if (document.hidden) S.keep(); });
const text = r => r.x + (r.k ? '' : `\n\n[저장] ${new Date(r.at).toLocaleString('ko-KR')}, 전투가 끝나기 전에 ${r.out ? '나감' : '꺼짐'}`);
const copy = async (b, r) => { const t = b.textContent, x = text(r); let ok = false; try { await navigator.clipboard.writeText(x); ok = true; } catch { const z = document.createElement('textarea'); z.value = x; document.body.append(z); z.select(); try { ok = document.execCommand('copy'); } catch { } z.remove(); } b.textContent = ok ? TX.ok : TX.no; setTimeout(() => { b.textContent = t; }, 2500); };
const btn = (t, f) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = t; b.onclick = () => f(b); return b; };
// 시작 화면: 지난 전투가 갑자기 꺼졌을 때만 알린다. 중대 관리: 지난 두 판의 기록을 복사한다
S.menu = () => { const r = read()[0], m = $('menu'); if (m && r && !r.k && !r.out && !$('cut12')) { const d = document.createElement('div'); d.id = 'cut12'; const p = document.createElement('p'); p.textContent = TX.cut; d.append(p, btn(`${r.n} ${TX.copy}`, b => copy(b, r))); m.append(d); }
  const C = G.Co; if (!C?.view || C.view.s12) return; const v0 = C.view; C.view = function (el, st) { const o = v0.apply(this, arguments), f = el.querySelector(':scope > footer') || el.querySelector('footer'); if (f && !st.prep && !f.querySelector('.r12')) for (const r of read()) { const b = btn(`${r.n} ${T2(r.t)} ${TX.copy}`, b => copy(b, r)); b.className = 'r12'; f.append(b); } return o; }; C.view.s12 = 1; };

// ---------- 그래픽 끊김 ----------
let box = null, run = 0, t0 = 0, lateT = 0, u = null, aw = false; const show = (h, p, b, f) => { if (!box) { box = document.createElement('div'); box.id = 'gl12'; box.setAttribute('role', 'alertdialog'); document.body.append(box); } const d = document.createElement('div'), H = document.createElement('h2'), P = document.createElement('p'); H.textContent = h; P.textContent = p; d.append(H, P); if (b) { const q = btn(b, f); q.className = 'go'; d.append(q); } box.replaceChildren(d); box.className = b ? 'ask' : ''; if (b) box.querySelector('button').focus({ preventScroll: true }); };
const hide = () => { box?.remove(); box = null; }, sound = on => { if (on === !aw) return; aw = !on; try { on ? document.hasFocus() && u.snd.c?.resume() : u.mic.busy || u.snd.c?.suspend(); } catch { } };
const free = () => { S.held = false; u.redo(); sound(true); hide(); };
const lost = () => { run++; u.ren.domElement.style.visibility = 'hidden'; /* 끊긴 화면은 하얗게 비어 보인다 */ t0 = performance.now(); S.ev.push({ t: u.sim.t, d: 0 }); S.held = true; S.live = !u.still(); S.map = false; document.body.classList.remove('map12'); sound(false); show(TX.off, TX.wait); S.keep(); clearTimeout(lateT); const me = run; lateT = setTimeout(async () => { if (me === run && S.gone()) await mend(); if (me === run && S.gone()) show(TX.long, TX.longt, TX.mapb, () => { S.map = true; document.body.classList.add('map12'); if (!$('mo12')) { const q = document.createElement('span'); q.id = 'mo12'; q.textContent = TX.mapt; $('bx').after(q); } free(); if (!u.sim.over) u.setBig(true); }); }, 12000); };
const back = async () => { const me = ++run, ok = () => me === run && !S.gone(), { ren, scene, cam, sim } = u, nap = n => new Promise(r => setTimeout(r, n)); clearTimeout(lateT); const wasMap = S.map; S.map = false; document.body.classList.remove('map12'); S.held = true; if (wasMap) S.live = !u.still(); sound(false); show(TX.off, TX.warm); await nap(300); if (me !== run) return; await mend();
  // 처음 시작할 때와 같은 차례로 프로그램과 그림을 미리 올린다. 이어 하자마자 끊기지 않게
  try { if (ok() && !u.soft) { u.pre(3); u.pre(0); await Promise.race([Promise.all([G.uq15(scene, () => ren.compileAsync(scene, cam)), ...(G.Lag14?.scenes(u.look()) || [])]), nap(8000)]); } if (ok()) { u.draw(); if (!u.soft) { await Promise.race([G.Shade15?.done(ren), nap(6000)]); if (ok()) { G.Shade15?.all?.(ren, scene, cam, u.rt()); await Promise.race([G.Shade15?.done(ren), nap(6000)]); } } } if (ok()) u.draw(); } catch (e) { console.warn('되살리기', e.message); }
  if (!ok()) return; ren.domElement.style.visibility = ''; const e = S.ev[S.ev.length - 1]; if (e) e.d = (performance.now() - t0) / 1000; S.keep(); if (!S.live || sim.over) return free(); show(TX.back, TX.go + (S.ev.length > 1 ? ' ' + TX.many : ''), TX.gob, free); };
S.pics = () => [...PIC.values()].map(b => b ? b.size : 0);
S.gone = () => !!u && u.ren.getContext().isContextLost();
S.hold = fix => S.held && !fix;
addEventListener('keydown', e => { if (!S.held || !box) return; if (box.className !== 'ask') { if (e.code !== 'KeyV') { e.preventDefault(); e.stopImmediatePropagation(); } return; } if (e.code === 'KeyV') { box.querySelector('button').click(); return; } e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat && ['Space', 'Enter', 'NumpadEnter'].includes(e.code)) box.querySelector('button').click(); }, true);
// main.js가 전투를 열 때 부른다
S.boot = o => { u = S.u = o; S.ev = []; const s = o.sim, M = G.M; cur = { id: Date.now(), n: M.OP.n, op: M.op, t: 0, h: -1, k: 0, x: '' };
  for (const k of ['brief', 'report']) { const f = s[k]; s[k] = function (...a) { const r = f.apply(this, a); return S.ev.length ? r + '\n\n[화면 끊김]\n' + S.ev.map(e => `${T2(e.t)} ${e.d ? `그래픽이 끊겼다가 ${e.d.toFixed(1)}초 뒤 돌아옴` : '그래픽이 끊겨 돌아오지 않음'}`).join('\n') + `\n그래픽카드: ${G.gpu || '모름'}, 화질: ${$('qual')?.textContent || ''}` : r; }; }
  const c = o.ren.domElement; c.addEventListener('webglcontextlost', lost); c.addEventListener('webglcontextrestored', back); setInterval(() => S.keep(), 4000); const L = [...PIC]; PIC.clear(); pic(o.cmap.mini); pic(o.cmap.o1?.c); for (const [c, b] of L) PIC.set(c, b); /* 작은 지도부터 보관한다 */ if (S.gone()) lost(); };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => dbP.then(S.menu)); else dbP.then(S.menu);
})(window);
