/* Clawd Study Quest widget
  Usage:
    <div id="clawd-quest"></div>
    <script src="clawd-quest-widget.js"></script>
  (or paste this whole script inline in a <script> tag after the div)
  Clawd Study Quest widget
  - Each set starts Clawd as an egg. He grows with the share of cards you get right:
    Egg under 25%, Hatchling at 25%, Baby at 50%, Adult at 100% (with confetti).
  - Bars: Health, Strength, Brain Boost (cards right / total). Roll the ice d20 for rewards.
  - 3D dice: @3d-dice/dice-box 1.1.4 (MIT licence, https://github.com/3d-dice/dice-box), loaded from the jsDelivr CDN.
  - Progress is saved in this browser (localStorage). If the host defines sendPrompt(text), "Send progress" posts a summary to the chat.
*/
(function () {
  var root = document.getElementById('clawd-quest');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';

  if (!document.getElementById('clawd-quest-style')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Nunito:wght@400;700;800&family=Pixelify+Sans:wght@500;700&display=swap";
    document.head.appendChild(link);
    var style = document.createElement('style');
    style.id = 'clawd-quest-style';
    style.textContent = "#clawd-quest{position:relative;color-scheme:light dark;\n  --bg:light-dark(#efe1c6,#1b120b);--ink:light-dark(#2b1a0e,#f4e4c6);--soft:light-dark(#6b4f36,#c7a985);\n  --card:light-dark(#f8eedb,#25180e);--line:light-dark(#d6b98c,#4a3220);\n  --tray:light-dark(#7a4b26,#5a3519);--tray2:light-dark(#4f2e15,#2f1b0c);--edge:light-dark(#c8954f,#e0a95a);\n  --chip:light-dark(#fff6e4,#2a1c11);--accent:light-dark(#a3541a,#f0b45a);--kept:light-dark(#2b1a0e,#fff3dc);--drop:light-dark(#a8927a,#7d6650);\n  --hp:#e0566f;--str:#e8962f;--brain:#7a6cf0;--track:light-dark(#e7d6b6,#140d07);\n  background:var(--bg);color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif;padding:16px;border-radius:20px;max-width:1040px;margin:0 auto;box-sizing:border-box}\n:root[data-theme=light] #clawd-quest{color-scheme:light}:root[data-theme=dark] #clawd-quest{color-scheme:dark}\n#clawd-quest *{box-sizing:border-box;min-width:0}\n#clawd-quest h2{font:800 clamp(24px,5vw,36px)/1.05 Cinzel,Georgia,serif;margin:0 0 4px}\n#clawd-quest h3{font:700 19px/1.2 \"Pixelify Sans\",monospace;margin:0 0 10px}\n#clawd-quest .cq-sub{margin:0 0 14px;color:var(--soft);max-width:70ch}\n#clawd-quest .cq-hero{display:grid;grid-template-columns:300px minmax(0,1fr);gap:14px}\n#clawd-quest .cq-card{background:var(--card);border-radius:18px;padding:16px;box-shadow:inset 0 0 0 2px var(--line)}\n#clawd-quest .cq-sheet{display:flex;flex-direction:column;gap:10px}\n#clawd-quest .cq-pet{position:relative;height:150px;display:flex;align-items:flex-end;justify-content:center;padding-bottom:12px;border-radius:14px;\n  background:radial-gradient(70% 60% at 50% 70%,color-mix(in srgb,var(--edge) 30%,transparent),transparent)}\n#clawd-quest .cq-pet svg{image-rendering:pixelated;animation:cq-bob 2.4s ease-in-out infinite}\n#clawd-quest .cq-pet svg.hop{animation:cq-hop .5s ease-out 2}\n#clawd-quest .cq-lvl{position:absolute;left:8px;top:8px;font:700 14px \"Pixelify Sans\",monospace;background:var(--ink);color:var(--bg);padding:2px 10px;border-radius:999px}\n#clawd-quest .cq-spark{position:absolute;inset:0;display:grid;place-items:center;font:700 18px \"Pixelify Sans\",monospace;color:var(--accent);opacity:0;pointer-events:none}\n#clawd-quest .cq-spark.go{animation:cq-spark 2s ease-out}\n#clawd-quest .cq-name{font:700 18px \"Pixelify Sans\",monospace;margin:0;text-align:center}\n#clawd-quest .cq-steps{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;text-align:center;font:500 12px/1.2 \"Pixelify Sans\",monospace;color:var(--soft)}\n#clawd-quest .cq-steps span{padding:4px 2px;border-radius:8px}\n#clawd-quest .cq-steps span.now{background:var(--accent);color:var(--bg)}\n#clawd-quest .cq-steps span.done{color:var(--ink)}\n#clawd-quest .cq-stat{display:grid;grid-template-columns:100px minmax(0,1fr);gap:2px 10px;align-items:center;font:500 15px \"Pixelify Sans\",monospace}\n#clawd-quest .cq-stat small{grid-column:2;font:13px Nunito,sans-serif;color:var(--soft)}\n#clawd-quest .cq-meter{height:16px;border-radius:4px;background:var(--track);box-shadow:inset 0 0 0 2px var(--line);overflow:hidden}\n#clawd-quest .cq-meter.ticks{background:linear-gradient(90deg,transparent calc(25% - 1px),var(--line) 0 calc(25% + 1px),transparent 0 calc(50% - 1px),var(--line) 0 calc(50% + 1px),transparent 0 calc(75% - 1px),var(--line) 0 calc(75% + 1px),transparent 0),var(--track)}\n#clawd-quest .cq-meter i{display:block;height:100%;width:0;transition:width .6s ease;background:repeating-linear-gradient(90deg,var(--c) 0 10px,color-mix(in srgb,var(--c) 78%,#fff) 10px 12px)}\n#clawd-quest .cq-tray{position:relative;min-height:clamp(260px,42vw,380px);border-radius:22px;overflow:hidden;\n  background:radial-gradient(120% 90% at 30% 10%,var(--tray),var(--tray2));\n  box-shadow:inset 0 0 0 4px var(--edge),inset 0 0 0 9px #2a170a,inset 0 18px 40px #ffd28a22,inset 0 -30px 60px #00000055}\n#clawd-quest .cq-tray::before{content:\"\";position:absolute;inset:0;pointer-events:none;\n  background:repeating-linear-gradient(90deg,transparent 0 118px,#00000055 118px 121px),\n             repeating-linear-gradient(90deg,transparent 0 23px,#ffffff08 23px 24px,transparent 24px 61px,#0000001a 61px 63px),\n             radial-gradient(60% 50% at 70% 20%,#ffc76a33,transparent 70%)}\n#clawd-quest .cq-stage{position:absolute;inset:0}\n#clawd-quest .cq-stage canvas{width:100%;height:100%;display:block}\n#clawd-quest .cq-status{position:absolute;left:20px;bottom:14px;font-size:14px;color:#f1dcb8;z-index:2}\n#clawd-quest .cq-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin:14px 0}\n#clawd-quest .cq-result{display:flex;align-items:baseline;gap:12px;min-height:56px;flex:1 1 300px}\n#clawd-quest .cq-big{font:800 clamp(40px,8vw,56px)/1 Cinzel,Georgia,serif;color:var(--accent)}\n#clawd-quest .cq-big.crit{text-shadow:0 0 18px var(--edge)}\n#clawd-quest .cq-detail{color:var(--soft);font-size:15px}\n#clawd-quest .cq-detail b{color:var(--kept)}#clawd-quest .cq-detail s{color:var(--drop)}\n#clawd-quest .cq-ctrls,#clawd-quest .cq-row{display:flex;flex-wrap:wrap;gap:8px}\n#clawd-quest .cq-seg{display:flex;background:var(--chip);border-radius:999px;padding:4px;box-shadow:inset 0 0 0 1px var(--line)}\n#clawd-quest .cq-seg button{border:0;background:none;color:var(--ink);font:700 15px Nunito,sans-serif;min-height:44px;padding:0 14px;border-radius:999px;cursor:pointer}\n#clawd-quest .cq-seg button[aria-pressed=true]{background:var(--accent);color:var(--bg)}\n#clawd-quest .cq-btn{border:0;min-height:46px;padding:0 18px;border-radius:999px;font:800 15px Nunito,sans-serif;cursor:pointer;background:var(--ink);color:var(--bg)}\n#clawd-quest .cq-btn.ghost{background:none;color:var(--ink);box-shadow:inset 0 0 0 2px var(--line)}\n#clawd-quest .cq-btn:disabled{opacity:.45;cursor:default}\n#clawd-quest .cq-roll{font:800 17px Cinzel,serif;box-shadow:0 6px 0 color-mix(in srgb,var(--ink) 60%,transparent)}\n#clawd-quest .cq-roll:active{transform:translateY(3px);box-shadow:0 3px 0 color-mix(in srgb,var(--ink) 60%,transparent)}\n#clawd-quest button:focus-visible,#clawd-quest input:focus-visible{outline:3px solid var(--edge);outline-offset:2px}\n#clawd-quest .cq-grid{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}\n#clawd-quest label{display:block;font-size:14px;color:var(--soft);margin-bottom:4px}\n#clawd-quest input[type=number]{width:100%;font:700 18px Nunito,sans-serif;min-height:44px;padding:0 12px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--ink)}\n#clawd-quest .cq-two{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:12px}\n#clawd-quest .cq-hint{font-size:14px;color:var(--soft);margin:10px 0 0}\n#clawd-quest table{width:100%;border-collapse:collapse;font-size:15px}\n#clawd-quest td{padding:7px 6px;border-top:1px solid var(--line);vertical-align:top}\n#clawd-quest td:first-child{font:700 15px \"Pixelify Sans\",monospace;white-space:nowrap;text-align:right;width:58px;color:var(--accent)}\n#clawd-quest tr.hit td{background:color-mix(in srgb,var(--accent) 20%,transparent)}\n#clawd-quest .cq-clock{font:700 clamp(40px,7vw,56px)/1 \"Pixelify Sans\",monospace;margin:4px 0 6px}\n#clawd-quest .cq-move{font-weight:800;min-height:3em;margin:0 0 10px}\n#clawd-quest .cq-foot{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;margin-top:14px;font-size:13px;color:var(--soft)}\n#clawd-quest .cq-foot a{color:var(--accent)}\n@keyframes cq-bob{50%{transform:translateY(-5px)}}\n@keyframes cq-hop{40%{transform:translateY(-20px)}}\n@keyframes cq-spark{0%{opacity:0;transform:scale(.8)}20%{opacity:1;transform:scale(1)}100%{opacity:0;transform:translateY(-30px)}}\n@media(prefers-reduced-motion:reduce){#clawd-quest *{animation:none!important;transition:none!important}}\n@media(max-width:860px){#clawd-quest .cq-hero,#clawd-quest .cq-grid{grid-template-columns:minmax(0,1fr)}}\n@media(max-width:600px){#clawd-quest .cq-bar{flex-direction:column;align-items:stretch}#clawd-quest .cq-result{flex:none}#clawd-quest .cq-roll{flex:1}}\n";
    document.head.appendChild(style);
  }

  root.innerHTML = "  <canvas id=\"cq-confetti\" aria-hidden=\"true\" style=\"position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:10\"></canvas>\n  <h2>Clawd Study Quest</h2>\n  <p class=\"cq-sub\">Every set starts Clawd as an egg. Get cards right to grow him: Hatchling at 25%, Baby at 50%, Adult at 100%. Roll the ice d20 after each round for a reward. 80% or more right earns Advantage.</p>\n\n  <div class=\"cq-hero\">\n    <section class=\"cq-card cq-sheet\" aria-label=\"Your Clawd\">\n      <div class=\"cq-pet\" id=\"cq-pet\"><span class=\"cq-lvl\" id=\"cq-lvl\">Lv 1</span><span class=\"cq-spark\" id=\"cq-spark\"></span></div>\n      <p class=\"cq-name\" id=\"cq-name\">Egg</p>\n      <div class=\"cq-steps\" id=\"cq-steps\"></div>\n      <div class=\"cq-stat\" style=\"--c:var(--hp)\"><span>Health</span><div class=\"cq-meter\"><i id=\"cq-hp\"></i></div><small id=\"cq-hpTxt\"></small></div>\n      <div class=\"cq-stat\" style=\"--c:var(--str)\"><span>Strength</span><div class=\"cq-meter\"><i id=\"cq-str\"></i></div><small id=\"cq-strTxt\"></small></div>\n      <div class=\"cq-stat\" style=\"--c:var(--brain)\"><span>Brain Boost</span><div class=\"cq-meter ticks\"><i id=\"cq-brain\"></i></div><small id=\"cq-brainTxt\"></small></div>\n      <p class=\"cq-hint\" id=\"cq-growTxt\" style=\"margin:0;text-align:center\"></p>\n    </section>\n    <div class=\"cq-tray\"><div class=\"cq-stage\" id=\"cq-stage\"></div><div class=\"cq-status\" id=\"cq-status\">Warming up the dice\u2026</div></div>\n  </div>\n\n  <div class=\"cq-bar\">\n    <div class=\"cq-result\" aria-live=\"polite\"><span class=\"cq-big\" id=\"cq-big\">\u2013</span><span class=\"cq-detail\" id=\"cq-detail\">Finish a study round, then roll for a reward</span></div>\n    <div class=\"cq-ctrls\">\n      <div class=\"cq-seg\" role=\"group\" aria-label=\"Roll mode\" id=\"cq-mode\">\n        <button data-m=\"normal\">Normal</button><button data-m=\"adv\">Adv</button><button data-m=\"dis\">Dis</button>\n      </div>\n      <button class=\"cq-btn cq-roll\" id=\"cq-roll\" disabled>Roll for reward</button>\n    </div>\n  </div>\n\n  <div class=\"cq-grid\">\n    <section class=\"cq-card\" aria-labelledby=\"cq-h-study\">\n      <h3 id=\"cq-h-study\">Brain Boost</h3>\n      <div class=\"cq-two\">\n        <div><label for=\"cq-total\">Cards, terms or slides</label><input id=\"cq-total\" type=\"number\" min=\"0\" inputmode=\"numeric\"></div>\n        <div><label for=\"cq-right\">Got right</label><input id=\"cq-right\" type=\"number\" min=\"0\" inputmode=\"numeric\"></div>\n      </div>\n      <div class=\"cq-row\">\n        <button class=\"cq-btn\" id=\"cq-plus\">+1 right</button>\n        <button class=\"cq-btn ghost\" id=\"cq-minus\">Undo 1</button>\n        <button class=\"cq-btn ghost\" id=\"cq-new\">New set</button>\n      </div>\n      <p class=\"cq-hint\" id=\"cq-hint\"></p>\n    </section>\n\n    <section class=\"cq-card\" aria-labelledby=\"cq-h-loot\">\n      <h3 id=\"cq-h-loot\">Reward table (d20)</h3>\n      <table><tbody id=\"cq-loot\"></tbody></table>\n    </section>\n\n    <section class=\"cq-card\" aria-labelledby=\"cq-h-stretch\">\n      <h3 id=\"cq-h-stretch\">Stretch break</h3>\n      <div class=\"cq-clock\" id=\"cq-clock\">0:00</div>\n      <p class=\"cq-move\" id=\"cq-move\">Roll a stretch reward to start a break.</p>\n      <div class=\"cq-row\">\n        <button class=\"cq-btn\" id=\"cq-go\" disabled>Start</button>\n        <button class=\"cq-btn ghost\" id=\"cq-skip\" disabled>Next stretch</button>\n        <button class=\"cq-btn ghost\" id=\"cq-done\" disabled>Done</button>\n      </div>\n    </section>\n  </div>\n\n  <div class=\"cq-foot\">\n    <span>Dice: <a href=\"https://github.com/3d-dice/dice-box\" target=\"_blank\" rel=\"noopener\">3d-dice/dice-box</a> (MIT). Progress saves in this browser only.</span>\n    <span class=\"cq-row\"><button class=\"cq-btn ghost\" id=\"cq-send\" hidden>Send progress \u2197</button><button class=\"cq-btn ghost\" id=\"cq-reset\">Start over</button></span>\n  </div>";

  (async function () {
  const $ = s => root.querySelector(s);

  /* ---------- Clawd sprites: b orange, k eye, w shell, c crack, s speckle ---------- */
  const PAL = { b: '#d97757', k: '#1a1a1a', w: '#f7f2e8', c: '#d8cfbf', s: '#e8a58c' };
  const STAGES = [
    { name: 'Egg', grid: ['...wwww...', '..wwwwww..', '.wwwswwww.', '.wwwwwwww.', 'wwwwwwswww', 'wswwwwwwww', 'wwwwwwwwww', '.wwwwswww.', '..wwwwww..'] },
    { name: 'Hatchling', grid: ['..bbbbbb..', '..bkbbkb..', 'bbbkbbkbbb', 'c.cc..cc.c', 'wcwwccwwcw', 'wwwwwwwwww', '.wwwwwwww.', '..wwwwww..'] },
    { name: 'Baby Clawd', grid: ['.bbbbbbbb.', '.bbkbbkbb.', 'bbbkbbkbbb', '.bbbbbbbb.', '.b.b..b.b.'] },
    { name: 'Adult Clawd', grid: ['..bbbbbbbbbbbb..', '..bbbbbbbbbbbb..', '..bbbkbbbbkbbb..', 'bbbbbkbbbbkbbbbb', 'bbbbbbbbbbbbbbbb', '..bbbbbbbbbbbb..', '..bbbbbbbbbbbb..', '...b.b....b.b...', '...b.b....b.b...'] }];
  const PX = 11; // same pixel size for every stage, so Clawd visibly grows
  const sprite = g => { const W = g[0].length, H = g.length; let r = '';
    g.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) r += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL[c]}"/>`; }));
    return `<svg viewBox="0 0 ${W} ${H}" width="${W * PX}" height="${H * PX}" shape-rendering="crispEdges" role="img" aria-label="Clawd">${r}</svg>`; };
  const AT = [0, 25, 50, 100];
  $('#cq-steps').innerHTML = STAGES.map((s, i) => `<span>${s.name.replace(' Clawd', '')}<br>${AT[i]}%</span>`).join('');
  const stageFor = p => p >= 100 ? 3 : p >= 50 ? 2 : p >= 25 ? 1 : 0;

  /* ---------- saved state ---------- */
  const KEY = 'clawd-quest-v2';
  const fresh = { hp: 50, str: 0, total: 20, right: 0, mode: 'normal', perfectSets: 0, setDone: false };
  let S = { ...fresh };
  try { S = { ...fresh, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

  let shown = -1;
  const pct = () => S.total > 0 ? Math.round(100 * Math.min(S.right, S.total) / S.total) : 0;
  const hop = () => { const svg = $('#cq-pet svg'); if (!svg) return; svg.classList.remove('hop'); void svg.getBBox(); svg.classList.add('hop'); };
  const spark = t => { const el = $('#cq-spark'); el.textContent = t; el.classList.remove('go'); void el.offsetWidth; el.classList.add('go'); };

  const render = () => {
    S.stage = stageFor(pct());
    if (shown !== S.stage) {
      $('#cq-pet').querySelector('svg')?.remove();
      $('#cq-pet').insertAdjacentHTML('beforeend', sprite(STAGES[S.stage].grid));
      shown = S.stage;
    }
    $('#cq-name').textContent = STAGES[S.stage].name;
    $('#cq-lvl').textContent = pct() + '%';
    root.querySelectorAll('#cq-steps span').forEach((s, i) => { s.className = i === S.stage ? 'now' : i < S.stage ? 'done' : ''; });
    $('#cq-hp').style.width = S.hp + '%'; $('#cq-hpTxt').textContent = S.hp + ' / 100';
    $('#cq-str').style.width = S.str + '%'; $('#cq-strTxt').textContent = S.str + ' / 100';
    const p = pct();
    $('#cq-brain').style.width = p + '%';
    $('#cq-brainTxt').textContent = Math.min(S.right, S.total) + ' of ' + S.total + ' right · ' + p + '%';
    const need = t => Math.max(0, Math.ceil(S.total * t / 100) - Math.min(S.right, S.total));
    $('#cq-growTxt').textContent = S.total <= 0 ? 'Enter how many cards are in this set'
      : S.stage === 3 ? 'Adult Clawd! Every card right'
      : 'Next: ' + STAGES[S.stage + 1].name + ' at ' + AT[S.stage + 1] + '% · ' + need(AT[S.stage + 1]) + ' more right' + (p >= 75 ? ' · almost grown!' : '');
    $('#cq-total').value = S.total; $('#cq-right').value = S.right;
    $('#cq-hint').textContent = S.setDone ? 'Perfect set! Press New set to start again from the egg.'
      : p >= 80 ? 'Brain Boost 80%+: Advantage earned!'
      : 'Get 80% right to earn Advantage.';
    root.querySelectorAll('#cq-mode button').forEach(b => b.setAttribute('aria-pressed', b.dataset.m === S.mode));
    if (typeof sendPrompt === 'function') $('#cq-send').hidden = false;
    save();
  };

  /* ---------- Brain Boost + growth (only a perfect set grows Clawd) ---------- */
  const changeBrain = () => {
    const before = pct(), stageBefore = stageFor(before);
    S.total = Math.max(0, parseInt($('#cq-total').value, 10) || 0);
    S.right = Math.max(0, Math.min(S.total, parseInt($('#cq-right').value, 10) || 0));
    const now = pct(), stageNow = stageFor(now);
    if (before < 80 && now >= 80) S.mode = 'adv';
    const perfect = now === 100 && S.total > 0 && !S.setDone;
    if (perfect) { S.setDone = true; S.perfectSets++; }
    render();
    if (stageNow > stageBefore) { hop(); spark(stageNow === 3 ? 'Adult Clawd!' : 'Clawd grew: ' + STAGES[stageNow].name + '!'); }
    if (perfect) confetti();
  };

  /* ---------- confetti at 100% ---------- */
  function confetti() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cv = $('#cq-confetti'), r = root.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    cv.width = r.width * dpr; cv.height = r.height * dpr;
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    const COLS = ['#d97757', '#f0b45a', '#7fd3f7', '#f7f2e8', '#e0566f', '#7a6cf0'];
    const pet = $('#cq-pet').getBoundingClientRect(), ox = pet.left - r.left + pet.width / 2, oy = pet.top - r.top + pet.height / 2;
    const bits = Array.from({ length: 160 }, () => ({ x: ox, y: oy, vx: (Math.random() - .5) * 14, vy: -Math.random() * 13 - 3,
      s: 4 + Math.random() * 5, c: COLS[Math.floor(Math.random() * COLS.length)], a: Math.random() * 6, va: (Math.random() - .5) * .4 }));
    const t0 = performance.now();
    (function frame(t) {
      ctx.clearRect(0, 0, r.width, r.height);
      bits.forEach(b => { b.vy += .32; b.vx *= .99; b.x += b.vx; b.y += b.vy; b.a += b.va;
        ctx.save(); ctx.translate(b.x, b.y); ctx.rotate(b.a); ctx.fillStyle = b.c; ctx.fillRect(-b.s / 2, -b.s / 4, b.s, b.s / 2); ctx.restore(); });
      if (t - t0 < 3200) requestAnimationFrame(frame); else ctx.clearRect(0, 0, r.width, r.height);
    })(t0);
  }
  $('#cq-total').addEventListener('input', changeBrain);
  $('#cq-right').addEventListener('input', changeBrain);
  $('#cq-plus').addEventListener('click', () => { $('#cq-right').value = S.right + 1; changeBrain(); });
  $('#cq-minus').addEventListener('click', () => { $('#cq-right').value = Math.max(0, S.right - 1); if (S.right - 1 < S.total) S.setDone = false; changeBrain(); });
  $('#cq-new').addEventListener('click', () => { S.right = 0; S.setDone = false; S.mode = 'normal'; render(); });
  $('#cq-reset').addEventListener('click', () => { S = { ...fresh }; render(); });
  root.querySelectorAll('#cq-mode button').forEach(b => b.addEventListener('click', () => { S.mode = b.dataset.m; render(); }));
  $('#cq-send').addEventListener('click', () => {
    if (typeof sendPrompt === 'function') sendPrompt(`Clawd Study Quest: ${STAGES[S.stage].name}. Health ${S.hp}/100, Strength ${S.str}/100, Brain Boost ${pct()}% (${Math.min(S.right, S.total)} of ${S.total}). Perfect sets: ${S.perfectSets}.`);
  });

  /* ---------- rewards ---------- */
  const LOOT = [
    { lo: 1, hi: 1, text: 'Slipped on the ice! Shake it off: 5-minute stretch', stretch: 5 },
    { lo: 2, hi: 7, text: '5-minute stretch break', stretch: 5 },
    { lo: 8, hi: 13, text: 'Extra Health: +20', hp: 20 },
    { lo: 14, hi: 19, text: 'Strength Boost: +20', str: 20 },
    { lo: 20, hi: 20, text: 'Legendary: 7-minute stretch, +20 Health, +20 Strength', stretch: 7, hp: 20, str: 20 }];
  $('#cq-loot').innerHTML = LOOT.map((r, i) => `<tr data-i="${i}"><td>${r.lo === r.hi ? r.lo : r.lo + '–' + r.hi}</td><td>${r.text}</td></tr>`).join('');
  const grant = n => {
    const i = LOOT.findIndex(r => n >= r.lo && n <= r.hi), r = LOOT[i];
    root.querySelectorAll('#cq-loot tr').forEach(tr => tr.classList.toggle('hit', +tr.dataset.i === i));
    if (r.hp) S.hp = Math.min(100, S.hp + r.hp);
    if (r.str) S.str = Math.min(100, S.str + r.str);
    if (r.stretch) setupStretch(r.stretch);
    render(); hop();
    return r.text;
  };

  /* ---------- stretch timer ---------- */
  const MOVES = ['Reach both arms up high and wiggle your fingers', 'Slow neck rolls, 5 each way', 'Shoulder shrugs: up, back, down', 'Side bend left, then right', 'Wrist and ankle circles',
    'Fold forward and let your arms hang', 'March in place like Clawd', 'Open your chest: hands behind your back', 'Calf raises, 10 slow ones', 'Big breath in, long breath out, 3 times'];
  let left = 0, timer = null, mi = 0;
  const fmt = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');
  const showMove = () => { $('#cq-move').textContent = MOVES[mi % MOVES.length]; };
  const btns = on => ['#cq-go', '#cq-skip', '#cq-done'].forEach(s => $(s).disabled = !on);
  const stopTimer = () => { clearInterval(timer); timer = null; $('#cq-go').textContent = 'Start'; };
  function setupStretch(min) { stopTimer(); left = min * 60; mi = Math.floor(Math.random() * MOVES.length); $('#cq-clock').textContent = fmt(left); showMove(); btns(true); }
  $('#cq-go').addEventListener('click', () => {
    if (timer) return stopTimer();
    $('#cq-go').textContent = 'Pause';
    timer = setInterval(() => {
      left--; $('#cq-clock').textContent = fmt(Math.max(0, left));
      if (left > 0 && left % 40 === 0) { mi++; showMove(); }
      if (left <= 0) { stopTimer(); btns(false); S.hp = Math.min(100, S.hp + 5); $('#cq-move').textContent = 'Break complete! Clawd feels refreshed: +5 Health'; render(); hop(); }
    }, 1000);
  });
  $('#cq-skip').addEventListener('click', () => { mi++; showMove(); });
  $('#cq-done').addEventListener('click', () => { stopTimer(); btns(false); $('#cq-clock').textContent = '0:00'; $('#cq-move').textContent = 'Back to the books!'; });

  render();

  /* ---------- ice d20 (dice-box from jsDelivr) ---------- */
  const CDN = 'https://cdn.jsdelivr.net', BASE = '/npm/@3d-dice/dice-box@1.1.4/dist/';
  const big = $('#cq-big'), detail = $('#cq-detail'), status = $('#cq-status'), rollBtn = $('#cq-roll');
  const LINES = { 20: 'Natural 20. The ice sings!', 1: 'Natural 1. Slipped on the ice.' };
  let box;
  rollBtn.addEventListener('click', async () => {
    if (!box) return;
    rollBtn.disabled = true; big.classList.remove('crit'); big.textContent = '…';
    const two = S.mode !== 'normal';
    detail.textContent = two ? 'Rolling two…' : 'Rolling…';
    const vals = (await box.roll(two ? '2d20' : '1d20')).map(r => r.value);
    const kept = S.mode === 'adv' ? Math.max(...vals) : S.mode === 'dis' ? Math.min(...vals) : vals[0];
    big.textContent = kept;
    if (kept === 20 || kept === 1) big.classList.add('crit');
    if (two) detail.innerHTML = (S.mode === 'adv' ? 'Advantage' : 'Disadvantage') + ': <b>' + kept + '</b> kept, <s>' + vals[1 - vals.indexOf(kept)] + '</s> dropped';
    else detail.textContent = 'Normal roll';
    if (LINES[kept]) detail.append(' · ' + LINES[kept]);
    detail.append(' → ' + grant(kept));
    rollBtn.disabled = false;
  });
  try {
    const { default: DiceBox } = await import(CDN + BASE + 'dice-box.es.min.js');
    box = new DiceBox({ container: '#cq-stage', id: 'cq-canvas-' + Date.now(), origin: CDN, assetPath: BASE + 'assets/',
      theme: 'default', themeColor: '#7fd3f7', scale: 7, gravity: 2, lightIntensity: 1.1, shadowTransparency: 0.7 });
    await box.init();
    status.textContent = 'Finish a round, then roll';
    rollBtn.disabled = false;
  } catch (err) {
    status.textContent = 'The 3D dice could not load here: ' + (err && err.message ? err.message : err);
  }
  })();
})();
