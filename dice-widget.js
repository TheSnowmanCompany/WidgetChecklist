/* Tavern dice widget
  Usage:
    <div id="dice-roller"></div>
    <script src="dice-widget.js"></script>
  (or paste this whole script inline in a <script> tag after the div)
  Optional: data-dice="d20" on the div picks the starting die.
  Ice d20 tavern dice widget
  - 3D dice: @3d-dice/dice-box 1.1.4 (MIT licence, https://github.com/3d-dice/dice-box), loaded from the jsDelivr CDN.
  - If the host defines sendPrompt(text), a "Send" button posts the roll into the chat.
*/
(function () {
  var root = document.getElementById('dice-roller');
  if (!root || root.dataset.ready) return;
  root.dataset.ready = '1';

  if (!document.getElementById('dice-roller-style')) {
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = "https://fonts.googleapis.com/css2?family=Cinzel:wght@600;800&family=Nunito:wght@400;700&display=swap";
    document.head.appendChild(link);
    var style = document.createElement('style');
    style.id = 'dice-roller-style';
    style.textContent = "#dice-roller{color-scheme:light dark;\n  --bg:light-dark(#efe1c6,#1b120b);--ink:light-dark(#2b1a0e,#f4e4c6);--soft:light-dark(#6b4f36,#c7a985);\n  --tray:light-dark(#7a4b26,#5a3519);--tray2:light-dark(#4f2e15,#2f1b0c);--edge:light-dark(#c8954f,#e0a95a);\n  --chip:light-dark(#fff6e4cc,#2a1c11cc);--accent:light-dark(#a3541a,#f0b45a);--kept:light-dark(#2b1a0e,#fff3dc);--drop:light-dark(#a8927a,#7d6650);\n  background:var(--bg);color:var(--ink);font:16px/1.55 Nunito,system-ui,sans-serif;padding:16px;border-radius:20px;max-width:900px;margin:0 auto;box-sizing:border-box}\n:root[data-theme=light] #dice-roller{color-scheme:light}:root[data-theme=dark] #dice-roller{color-scheme:dark}\n#dice-roller *{box-sizing:border-box;min-width:0}\n#dice-roller h2{font:800 clamp(24px,5vw,34px)/1.05 Cinzel,Georgia,serif;margin:0 0 10px}\n#dice-roller .dr-tray{position:relative;height:clamp(240px,45vw,380px);border-radius:22px;overflow:hidden;\n  background:radial-gradient(120% 90% at 30% 10%,var(--tray),var(--tray2));\n  box-shadow:inset 0 0 0 4px var(--edge),inset 0 0 0 9px #2a170a,inset 0 18px 40px #ffd28a22,inset 0 -30px 60px #00000055,0 16px 30px -18px #2a170a99}\n#dice-roller .dr-tray::before{content:\"\";position:absolute;inset:0;pointer-events:none;\n  background:repeating-linear-gradient(90deg,transparent 0 118px,#00000055 118px 121px),\n             repeating-linear-gradient(90deg,transparent 0 23px,#ffffff08 23px 24px,transparent 24px 61px,#0000001a 61px 63px),\n             radial-gradient(60% 50% at 70% 20%,#ffc76a33,transparent 70%)}\n#dice-roller .dr-stage{position:absolute;inset:0}\n#dice-roller .dr-stage canvas{width:100%;height:100%;display:block}\n#dice-roller .dr-status{position:absolute;left:20px;bottom:14px;font-size:14px;color:#f1dcb8;z-index:2}\n#dice-roller .dr-bar{display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between;margin-top:14px}\n#dice-roller .dr-result{display:flex;align-items:baseline;gap:12px;min-height:56px}\n#dice-roller .dr-big{font:800 clamp(40px,8vw,56px)/1 Cinzel,Georgia,serif;color:var(--accent)}\n#dice-roller .dr-big.crit{text-shadow:0 0 18px var(--edge)}\n#dice-roller .dr-detail{color:var(--soft);font-size:15px}\n#dice-roller .dr-detail b{color:var(--kept)}#dice-roller .dr-detail s{color:var(--drop)}\n#dice-roller .dr-ctrls{display:flex;flex-wrap:wrap;gap:8px}\n#dice-roller .dr-seg{display:flex;flex-wrap:wrap;background:var(--chip);border-radius:22px;padding:4px;box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--edge) 60%,transparent)}\n#dice-roller .dr-seg button{border:0;background:none;color:var(--ink);font:700 15px Nunito,sans-serif;min-height:44px;padding:0 13px;border-radius:999px;cursor:pointer}\n#dice-roller .dr-seg button[aria-pressed=true]{background:var(--accent);color:var(--bg)}\n#dice-roller .dr-seg button:disabled{opacity:.35;cursor:default}\n#dice-roller .dr-roll,#dice-roller .dr-send{border:0;min-height:48px;padding:0 24px;border-radius:999px;font:800 17px Cinzel,serif;cursor:pointer;\n  background:var(--ink);color:var(--bg);box-shadow:0 6px 0 color-mix(in srgb,var(--ink) 60%,transparent)}\n#dice-roller .dr-send{font:800 15px Nunito,sans-serif;background:var(--accent)}\n#dice-roller .dr-roll:active,#dice-roller .dr-send:active{transform:translateY(3px);box-shadow:0 3px 0 color-mix(in srgb,var(--ink) 60%,transparent)}\n#dice-roller .dr-roll:disabled{opacity:.5;cursor:wait}\n#dice-roller button:focus-visible{outline:3px solid var(--edge);outline-offset:2px}\n#dice-roller .dr-row{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}\n#dice-roller .dr-credit{margin:12px 0 0;font-size:13px;color:var(--soft)}\n#dice-roller .dr-credit a{color:var(--accent)}\n@media(max-width:600px){#dice-roller .dr-bar{flex-direction:column;align-items:stretch}#dice-roller .dr-roll{flex:1}}\n";
    document.head.appendChild(style);
  }

  root.innerHTML = "  <h2>Tavern dice</h2>\n  <div class=\"dr-tray\"><div class=\"dr-stage\" id=\"dr-stage\"></div><div class=\"dr-status\" id=\"dr-status\">Chilling the dice\u2026</div></div>\n  <div class=\"dr-row\">\n    <div class=\"dr-seg\" role=\"group\" aria-label=\"Die\" id=\"dr-dice\">\n      <button data-d=\"d4\">d4</button><button data-d=\"d6\">d6</button><button data-d=\"d8\">d8</button><button data-d=\"d10\">d10</button>\n      <button data-d=\"d12\">d12</button><button data-d=\"d20\">d20</button><button data-d=\"d100\">d100</button>\n    </div>\n  </div>\n  <div class=\"dr-bar\">\n    <div class=\"dr-result\" aria-live=\"polite\"><span class=\"dr-big\" id=\"dr-big\">\u2013</span><span class=\"dr-detail\" id=\"dr-detail\">Pick a die and roll</span></div>\n    <div class=\"dr-ctrls\">\n      <div class=\"dr-seg\" role=\"group\" aria-label=\"Roll mode\" id=\"dr-mode\">\n        <button data-m=\"normal\">Normal</button><button data-m=\"adv\">Adv</button><button data-m=\"dis\">Dis</button>\n      </div>\n      <button class=\"dr-roll\" id=\"dr-roll\" disabled>Roll</button>\n      <button class=\"dr-send\" id=\"dr-send\" hidden>Send &#8599;</button>\n    </div>\n  </div>\n  <p class=\"dr-credit\">3D dice by <a href=\"https://github.com/3d-dice/dice-box\" target=\"_blank\" rel=\"noopener\">3d-dice/dice-box</a> (MIT). Adv rolls two d20 and keeps the higher; Dis keeps the lower.</p>";

  (async function () {
  const VERSION = '1.1.4';
  const CDN = 'https://cdn.jsdelivr.net';
  const BASE = `/npm/@3d-dice/dice-box@${VERSION}/dist/`;
  const $ = s => root.querySelector(s);
  const big = $('#dr-big'), detail = $('#dr-detail'), status = $('#dr-status'), rollBtn = $('#dr-roll'), sendBtn = $('#dr-send');
  const MODE_NAMES = { adv: 'Advantage', dis: 'Disadvantage' };
  const LINES = { 20: 'Natural 20. The ice sings!', 1: 'Natural 1. Slipped on the ice.' };

  let die = root.dataset.dice || 'd20', mode = 'normal', last = '';
  const paint = () => {
    root.querySelectorAll('#dr-dice button').forEach(b => b.setAttribute('aria-pressed', b.dataset.d === die));
    root.querySelectorAll('#dr-mode button').forEach(b => { b.setAttribute('aria-pressed', b.dataset.m === mode); b.disabled = die !== 'd20' && b.dataset.m !== 'normal'; });
  };
  root.querySelectorAll('#dr-dice button').forEach(b => b.addEventListener('click', () => { die = b.dataset.d; if (die !== 'd20') mode = 'normal'; paint(); }));
  root.querySelectorAll('#dr-mode button').forEach(b => b.addEventListener('click', () => { if (!b.disabled) { mode = b.dataset.m; paint(); } }));
  paint();

  let box;
  const roll = async () => {
    if (!box) return;
    rollBtn.disabled = true; sendBtn.hidden = true;
    big.classList.remove('crit'); big.textContent = '…';
    const two = die === 'd20' && mode !== 'normal';
    detail.textContent = two ? 'Rolling two…' : 'Rolling…';
    const res = await box.roll((two ? '2' : '1') + die);
    const vals = res.map(r => r.value);
    const kept = mode === 'adv' && two ? Math.max(...vals) : mode === 'dis' && two ? Math.min(...vals) : vals[0];
    big.textContent = kept;
    if (die === 'd20' && (kept === 20 || kept === 1)) big.classList.add('crit');
    if (two) {
      const other = vals[1 - vals.indexOf(kept)];
      detail.innerHTML = `${MODE_NAMES[mode]}: <b>${kept}</b> kept, <s>${other}</s> dropped`;
      last = `Rolled d20 with ${MODE_NAMES[mode]}: ${kept} (kept ${kept}, dropped ${other})`;
    } else {
      detail.textContent = 'Normal ' + die + ' roll';
      last = `Rolled ${die}: ${kept}`;
    }
    if (die === 'd20' && LINES[kept]) { detail.append(' · ' + LINES[kept]); last += ' · ' + LINES[kept]; }
    if (typeof sendPrompt === 'function') sendBtn.hidden = false;
    rollBtn.disabled = false;
  };
  rollBtn.addEventListener('click', roll);
  sendBtn.addEventListener('click', () => { if (last && typeof sendPrompt === 'function') sendPrompt(last); });

  try {
    const { default: DiceBox } = await import(CDN + BASE + 'dice-box.es.min.js');
    box = new DiceBox({
      container: '#dr-stage', id: 'dr-canvas-' + Date.now(),
      origin: CDN, assetPath: BASE + 'assets/',
      theme: 'default', themeColor: '#7fd3f7',
      scale: 7, gravity: 2, lightIntensity: 1.1, shadowTransparency: 0.7
    });
    await box.init();
    status.textContent = 'Ready to roll';
    rollBtn.disabled = false;
  } catch (err) {
    status.textContent = 'The 3D dice could not load here: ' + (err && err.message ? err.message : err);
  }
  })();
})();
