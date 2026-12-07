/* Clawd growth stages: egg, hatchling, baby, adult.
   Flat and simple like the real mascot: one orange, square black eyes, no outline or shading. */
(function (root) {
  const PAL = { b: '#d97757', k: '#1a1a1a', w: '#f7f2e8', c: '#d8cfbf', s: '#e8a58c' };
  const STAGES = [
    ['Egg', [
      '...wwww...',
      '..wwwwww..',
      '.wwwswwww.',
      '.wwwwwwww.',
      'wwwwwwswww',
      'wswwwwwwww',
      'wwwwwwwwww',
      '.wwwwswww.',
      '..wwwwww..']],
    ['Hatchling', [
      '..bbbbbb..',
      '..bkbbkb..',
      'bbbkbbkbbb',
      'c.cc..cc.c',
      'wcwwccwwcw',
      'wwwwwwwwww',
      '.wwwwwwww.',
      '..wwwwww..']],
    ['Baby', [
      '.bbbbbbbb.',
      '.bbkbbkbb.',
      'bbbkbbkbbb',
      '.bbbbbbbb.',
      '.b.b..b.b.']],
    ['Adult', [
      '..bbbbbbbbbbbb..',
      '..bbbbbbbbbbbb..',
      '..bbbkbbbbkbbb..',
      'bbbbbkbbbbkbbbbb',
      'bbbbbbbbbbbbbbbb',
      '..bbbbbbbbbbbb..',
      '..bbbbbbbbbbbb..',
      '...b.b....b.b...',
      '...b.b....b.b...']]];
  const toSVG = g => { const W = g[0].length, H = g.length; let out = '';
    g.forEach((row, y) => [...row].forEach((c, x) => { if (PAL[c]) out += `<rect x="${x}" y="${y}" width="1" height="1" fill="${PAL[c]}"/>`; }));
    return { W, H, svg: `<svg viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" shape-rendering="crispEdges" role="img">${out}</svg>` }; };
  root.ClawdStages = STAGES.map(([name, g]) => ({ name, ...toSVG(g) }));
})(window);
