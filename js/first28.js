// 11.28 전투: 아직 지원되지 않는 K9, 보급 트럭을 빼고, 처음 쓰는 부대와 장비를 그때그때 한 장씩 알려 준다. main.js 바로 앞에 온다
(function (G) {
const M = G.M, S = G.Sim?.prototype || Sim.prototype, Co = G.Co, $ = i => document.getElementById(i), T = G.TX.ul28, X = G.TX.ls28, hyp = Math.hypot, lk = k => !!Co.lock28?.(k), esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`); if (!Co.lock28) return;
Object.assign(G.SER, {
  l28aid: '부상자가 생겼습니다. 총성이 멎으면, 부상자 치료를 명령해 주십시오.',
  l28recon: '무작정 들어가면 위험합니다. 시에라를 먼저 보내서, 적이 어디에 있는지 확인하시죠.',
  l28snipe: '적을 찾았습니다. 시에라에게 표적 번호를 불러 주시면, 멀리서 저격합니다.',
  l28fire: '이번 작전부터 박격포반 빅터가 함께합니다. 분대가 들어가기 전에, 적이 모인 곳부터 포격하시죠.',
  l28smoke: '건물까지 숨을 곳이 없습니다. 빅터에게 연막을 맡기고, 가려진 동안 들어가시죠.',
  l28drone: '이번 작전부터 드론이 지급됩니다. 사람이 가기 전에, 드론을 먼저 보내시죠.',
  l28truck: '총알이 줄었습니다. 보급 트럭을 부르시면, 분대가 있는 곳까지 실어다 줍니다.',
  l28pz: '적 장갑차입니다. 총으로는 못 뚫습니다. 판처파우스트로 잡으시죠.',
  l28pzb: '적 벙커입니다. 총으로는 못 부숩니다. 판처파우스트로 부수시죠.',
  l28c4: '튼튼한 진지는 총으로 못 부숩니다. 가까이 붙어서, C4로 부수시죠.'
});
// ---------- 잠긴 지원 ----------
const CAMP = M.isC, g0 = S.gearUp; S.gearUp = function (...a) {
  const r = g0.apply(this, a); if (G.SO9) return r;
  if (CAMP) { // 훈련에는 알파와 브라보만 나온다
    const out = this.squads.filter(s => !s.side && !['p1', 'p2'].includes(s.id)); for (const s of out) { s.men = []; s.out9 = 1; s.dr = s.c4 = s.he = s.sm = s.th = 0; s.steps = []; s.step = null; } this.squads = this.squads.filter(s => !s.out9); this.men = this.men.filter(m => m.side || !m.s.out9); this.men.forEach((m, i) => { m.i = i; }); this.gun.up = 0; G.P3 = ['p1', 'p2'];
  }
  // 받지 않은 특수무기는 이름도 보이지 않는다
  for (const s of this.squads) if (!s.side && /^p\d/.test(s.id) && (CAMP || lk(s.kit))) { s.nk28 = T.rifle; s.dr = s.c4 = 0; for (const m of s.men) { m.pz = 0; if (CAMP && /^(?:대전차 사수|폭파병|드론 조종수)$/.test(m.role)) m.role = m.w.g === 'gl' ? '유탄수' : '소총수'; } }
  if (CAMP || lk('k9')) { this.arty1 = 0; this.noK9 = 1; this.k9S = 1; G.TX.xs.noK9 = T.no.k9; } if (CAMP || lk('truck')) { this.trucks = []; this.no28 = 1; }
  document.body.classList.toggle('nk28', !!this.noK9 && !this.byId.kt); document.body.classList.toggle('nt28', !this.trucks?.length); return r;
};
{ const e = document.createElement('style'); e.textContent = `
body.nk28 #arty,body.nt28 :is(#tkb,#tkp){display:none!important}
#ls28{zoom:var(--uz,1);position:fixed;z-index:12;width:calc(330px*var(--fs));box-sizing:border-box;background:rgba(18,19,14,.93);border:1px solid var(--ln);border-top:2px solid var(--gold);padding:7px 11px 9px;box-shadow:0 4px 16px rgba(0,0,0,.45);opacity:0;transition:opacity .25s;pointer-events:none}
#ls28.on{opacity:1;pointer-events:auto}
#ls28 header{display:flex;align-items:center;gap:8px}#ls28 h3{margin:0;flex:1;font-size:calc(16px*var(--fs));line-height:1.3;color:var(--gold)}
#ls28 header button{padding:2px 9px;font-size:calc(12.5px*var(--fs));background:none;border:1px solid var(--ln);color:#d8d0ba}
#ls28 p{margin:4px 0 0;font-size:calc(14px*var(--fs));line-height:1.45;word-break:keep-all}
#ls28 code{display:block;font-family:inherit;margin:6px 0 0;padding:5px 10px;font-size:calc(16px*var(--fs));line-height:1.35;word-break:keep-all}`; document.head.append(e); }
// 아직 받지 않은 장비를 쓰라고 하면, 떨어졌다고 하지 않고 받지 않았다고 알린다
{ const f0 = S.fail; S.fail = function (s, text, g) { if (s?.out9 && !G.SO9) { if (/응답이 없/.test(text)) text = T.out(s.name); s = null; } /* 이번 작전에 나오지 않은 부대는 통신병이 대신 알린다 */ if (s && !s.side && !CAMP) { const k = /판처/.test(text) ? 'pz' : /C4/.test(text) ? 'c4' : /드론/.test(text) ? 'dr' : ''; if (k && lk(k) && /없|떨어|썼/.test(text)) text = T.no[k]; } if (this.no28 && /보급 트럭이 없/.test(text)) text = T.no.truck; return f0.call(this, s, text, g); }; }
// 받지 않은 장비를 쓰라는 명령은 복창하지 않고 바로 까닭을 말한다
{ const no = (q, s) => q.act === 'pzf' ? 'pz' : q.act === 'c4' && s.kit !== 'dg' ? 'c4' : q.act === 'dstrike' || q.act === 'drecon' && s.id !== 'mt' ? 'dr' : q.act === 'thermal' ? 'th' : q.act === 'resup' && q.truck ? 'truck' : '', has = (k, s) => k === 'truck' ? !!this0(s) : k === 'pz' ? s.men.some(m => m.pz > 0) : k === 'c4' ? s.c4 > 0 : k === 'th' ? s.th > 0 : s.dr > 0, this0 = () => G.sim?.trucks?.length;
  const r0 = S.receive; S.receive = function (s, g, ...a) { if (s && !s.side && !G.SO9 && g?.steps?.length) { const b = g.steps.map(q => { const k = no(q, s); return k && (CAMP || lk(k)) && !has(k, s) ? k : ''; }), k = b.find(Boolean); if (k) { const L = g.steps.filter((q, i) => !b[i]); this.fail(s, T.no[k], g); if (!L.length) return; g = { ...g, steps: L }; } } return r0.call(this, s, g, ...a); };
  const t0 = S.truckOrder; S.truckOrder = function (q, g) { return this.no28 ? this.fail(null, T.no.truck, g) : t0.call(this, q, g); }; }
if (CAMP || G.SO9) return;
// ---------- 처음 쓸 때의 안내: 상황이 맞을 때 한 장씩. 시간을 멈추거나 다른 명령을 막지 않는다 ----------
// 작전마다 새로 알려 주는 것은 두 가지다. 앞 작전에서 못 배운 것은 하나까지만 더 알려 준다. 지원 건의와 부상자 치료는 처음 생겼을 때 알려 준다
const IN = { recon: 'apple', snipe: 'apple', fire: 'town', smoke: 'town', drone: 'field', truck: 'junc', pz: 'field', k9: 'mount', c4: 'mount', th: 'junc' }, ORD = ['sup', 'aid', 'base', 'pz', 'recon', 'drone', 'fire', 'snipe', 'k9', 'smoke', 'c4', 'th', 'truck'];
const rank = op => Co.OPS.findIndex(o => o.id === op), due = k => !IN[k] || rank(IN[k]) >= 0 && rank(M.op) >= rank(IN[k]); // 앞에서 못 배웠으면 뒤 작전에서 배운다
const seen = () => (Co.S.ls28 && typeof Co.S.ls28 === 'object' ? Co.S.ls28 : Co.S.ls28 = {}), inf = s => s.squads.filter(q => !q.side && /^p\d/.test(q.id) && s.ok(q).length), known = s => s.view.enemies.filter(e => !e.gone && s.t - e.t < 100), near = (s, e) => Math.min(...inf(s).flatMap(q => s.ok(q)).map(m => hyp(m.x - e.x, m.z - e.y)));
// 지금 시킬 말. 추천 명령이 고른 말이 있으면 그 말을 쓴다. 없으면 빈 글
const CMD = {
  sup: s => s.sup9?.L?.length ? '승인' : '',
  aid: (s, L) => L(/부상자 (?:조치|치료)/),
  recon: (s, L) => s.t > 6 && s.byId.rc && s.ok(s.byId.rc).length ? L(/^시에라 .*정찰/) : '',
  snipe: s => { const q = s.byId.rc; if (!q || !s.ok(q).length || s.avgSup(q) > .2) return ''; const c = s.mid(q), e = known(s).filter(e => !e.ar && hyp(e.x - c.x, e.y - c.z) < 190).sort((a, b) => hyp(a.x - c.x, a.y - c.z) - hyp(b.x - c.x, b.y - c.z))[0]; return e ? `${q.name} 표적 ${e.n} 저격` : ''; },
  fire: (s, L) => known(s).length ? L(/^빅터 .* 사격$/) : '',
  smoke: (s, L) => L(/^빅터 .*연막/) || (() => { const q = s.byId.mt, O = s.T.objective; return q?.sm > 0 && s.ok(q).length && s.gun.st === 'set' && hyp(O.x - s.gun.x, O.y - s.gun.z) < G.MTR && inf(s).some(u => { const c = s.mid(u), d = hyp(c.x - O.x, c.z - O.y); return d > 40 && d < 125 && ['attack', 'move', 'clear'].includes(u.step?.act); }) ? `${q.name} ${O.name}에 연막` : ''; })(),
  drone: (s, L) => s.t > 6 ? L(/드론으로/) : '',
  truck: (s, L) => s.trucks?.some(k => k.st === 'base') ? L(/보급 트럭 불러/) || (() => { const u = inf(s).find(q => s.ammo(q) < .45 && s.t - q.contactT > 9); return u ? `${u.name} 보급 트럭 불러` : ''; })() : '',
  base: s => { if (!G.base29d?.(s)) return ''; const u = inf(s).find(q => s.ammo(q) < .45 && s.t - q.contactT > 9 && q.step?.act !== 'resup'); return u ? `${u.name} 보급` : ''; }, // 11.29: 트럭이 없는 작전에서는 전진기지에서 채운다
  pz: (s, L) => { const e = known(s).find(e => e.ar && e.ar.state === 'ok'); return e ? L(new RegExp(`표적 ${e.n}에 판처`)) : ''; },
  k9: (s, L) => s.arty1 && s.t > s.k9T ? L(/^킬로 .*포격/) || (() => { const O = s.T.objective, n = known(s).filter(e => hyp(e.x - O.x, e.y - O.y) < 46).reduce((a, e) => a + e.cnt, 0); return n > 2 && near(s, O) > 62 && near(s, O) < 230 ? `킬로 ${O.name}에 포격` : ''; })() : '',
  c4: (s, L) => L(/C4/), th: (s, L) => L(/열상/)
};
// 시킨 일을 실제로 명령했는가
const ACT = { aid: ['aid'], base: ['resup'], recon: ['recon'], snipe: ['snipe'], fire: ['fire'], smoke: ['smoke'], drone: ['drecon', 'dstrike'], pz: ['pzf'], c4: ['c4'], th: ['thermal'], elite: ['fire', 'snipe', 'dstrike', 'pzf', 'arty', 'smoke'] }, WHO = { recon: 'rc', snipe: 'rc', fire: 'mt', smoke: 'mt' };
const did = (s, k, n) => k === 'k9' ? !s.arty1 : k === 'truck' ? s.trucks.some(t => t.st !== 'base') || !!s.tq?.length : s.hist.slice(n).some(h => k === 'sup' ? h.kind === 'ans' : h.g?.some(g => !g.need && (!WHO[k] || g.ids?.includes(WHO[k])) && g.steps?.some(q => ACT[k].includes(q.act))));
const A = G.Advisor.prototype, b0 = A.build; let now = null, last = -99, n9 = 0, tk = 0;
const list = s => { const a = s.adv28 ||= new G.Advisor(s); let L = []; try { L = b0.call(a).slice(); } catch { } return re => L.find(o => re.test(o.text))?.text || ''; };
A.build = function () { const L = b0.call(this) || this.list; if (!now || now.k === 'sup' || this.sim !== now.s || !now.cmd) return L; return this.list = [{ p: 999, text: now.cmd, why: '' }, ...L.filter(o => o.text !== now.cmd)]; };
const note = A.note; A.note = function (t) { const r = note.call(this, t), a = this.sim.adv28; if (a && a !== this) { a.scouted = this.scouted; a.sent = this.sent; a.stage = this.stage; } return r; };
const shut = ok => { if (!now) return; const k = now.k; seen()[k] = ok ? 9 : Math.min(8, (+seen()[k] || 0) + 1); Co.save(); last = now.s.vc; now = null; const e = $('ls28'); e?.classList.remove('on'); setTimeout(() => { if (!now) e?.remove(); }, 300); };
const put = () => { const e = $('ls28'), r = $('radio')?.getBoundingClientRect(); if (!e || !r?.width) return; const z = G.UZ || 1, W = e.offsetWidth * z, H = e.offsetHeight * z, R = Math.min(...['mapw', 'logw'].map(i => { const b = $(i)?.getBoundingClientRect(); return b?.width && b.bottom > innerHeight - H - 12 ? b.left : innerWidth; })); let x = r.right + 10, y = innerHeight - H - 12; if (x + W > R - 8) { x = Math.max(8, r.right - W); y = r.top - H - 8; const s = $('sup')?.getBoundingClientRect(); if (s?.height && s.right > x && s.top < y + H) y = s.top - H - 8; } e.style.left = x / z + 'px'; e.style.top = Math.max(60, y) / z + 'px'; };
const show = (s, k, cmd) => { const q = k === 'pz' && s.armor.some(a => a.bk && cmd.includes(`표적 ${s.view.enemies.find(e => e.ar === a)?.n}에`)) ? X.L.pzb : X.L[k], e = $('ls28') || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'ls28' })); e.setAttribute('role', 'status'); e.innerHTML = `<header><h3>${q[0]}</h3><button type="button">${X.x}</button></header><p>${q[1]}</p>${cmd ? `<code>${esc(cmd)}</code>` : ''}`; e.querySelector('button').onclick = () => shut(1); now = { s, k, cmd, t: s.t, n: s.hist.length }; n9 += IN[k] && IN[k] !== M.op ? 1 : 0; put(); requestAnimationFrame(() => e.classList.add('on')); for (const l of q.slice(2)) s.hq(G.SER[l], { name: '행정보급관', vo: 'ser' }); };
const tick = s => {
  if (s.over) return shut(0); if (now) { if (did(s, now.k, now.n) || now.k === 'sup' && !s.sup9) return shut(1); if (s.t - now.t > 50) return shut(0); const c = CMD[now.k](s, list(s)); if (c && c !== now.cmd) { now.cmd = c; const e = document.querySelector('#ls28 code'); if (e) e.textContent = c; } put(); return; }
  if (s.vc - last < 14 && !s.sup9 || !s.sup9 && (s.prop || s.voice.length > 1)) return; const D = seen(); let L = null;
  for (const k of ORD) { if (+D[k] > 1 || !due(k) || IN[k] && IN[k] !== M.op && n9) continue; if (IN[k] && did(s, k, 0)) { D[k] = 9; continue; } const c = CMD[k](s, L ||= list(s)); if (c) return show(s, k, c); }
};
const st0 = S.step; S.step = function (dt) { const r = st0.call(this, dt); if (G.rig && G.sim === this && (!(this.t < tk) || tk > this.t + 2)) { tk = this.t + .7; try { tick(this); } catch (e) { console.warn('ls28', e); tk = this.t + 20; } } return r; };
G.LS28 = { now: () => now, seen, CMD, show, shut };
})(window);
