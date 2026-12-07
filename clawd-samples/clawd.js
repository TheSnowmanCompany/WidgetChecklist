/* Clawd growth stages on a 32x32 canvas: hatchling, baby, adult.
   Boxy terracotta critter drawn from rectangles, with an automatic outline and bevel shading. */
(function (root) {
  const P = { o: '#4a2216', b: '#d97757', bs: '#b55a3c', bl: '#ef9f80', e: '#1f130e', s: '#fff4ee',
    h: '#f6efe6', hs: '#d9cbbb', hl: '#ffffff', sp: '#e9c9b5', c: '#c4643f', cs: '#9a4a2d' };
  const rect = (x0, y0, x1, y1) => (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1;
  const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const and = (f, g) => (x, y) => f(x, y) && g(x, y);
  const any = (...fs) => (x, y) => fs.some(f => f(x, y));

  function raster(N, layers) {
    const id = Array.from({ length: N }, () => new Array(N).fill(-1));
    layers.forEach((L, i) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (L[0](x + .5, y + .5)) id[y][x] = i; });
    const at = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? -1 : id[y][x];
    const under = Array.from({ length: N }, () => new Array(N).fill(-1));
    layers.forEach((L, i) => { if (!L[4]) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (L[0](x + .5, y + .5)) under[y][x] = i; });
    const grp = i => i < 0 ? -1 : (layers[i][5] || 'L' + i);
    const gat = (x, y) => (x < 0 || y < 0 || x >= N || y >= N) ? -1 : grp(under[y][x]);
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    return id.map((row, y) => row.map((i, x) => {
      if (i < 0) return N4.some(([a, b]) => at(x + a, y + b) >= 0) ? P.o : null;
      const L = layers[i]; if (L[4]) return L[1];
      const g = grp(i);
      if (N4.some(([a, b]) => { const j = at(x + a, y + b); return j >= 0 && j < i && !layers[j][4] && grp(j) !== g; })) return P.o;
      const d = (dx, dy) => gat(x + dx, y + dy) !== g;
      return (d(0, 1) || d(1, 1)) ? L[2] : (d(0, -1) || d(-1, -1)) ? L[3] : L[1];
    }));
  }
  const body = (t, L = 'body') => [t, P.b, P.bs, P.bl, 0, L];
  const eyes = (xs, y0, y1) => xs.map(x => [rect(x, y0, x + 1, y1), P.e, 0, 0, 1]);

  /* Hatchling: little Clawd peeking out of a cracked shell, arms on the rim */
  function hatchling() {
    const zig = x => 19.5 + Math.abs(((x + 1) % 4) - 2);
    return raster(32, [
      body(rect(10, 10, 22, 22)),
      ...eyes([13, 18], 13, 16),
      [and(ell(16, 25, 11.5, 7), (x, y) => y > zig(x)), P.h, P.hs, P.hl, 0, 'shell'],
      body(rect(7, 19, 10, 22), 'armL'), body(rect(22, 19, 25, 22), 'armR'),
      [any(ell(11, 27, 1, .8), ell(21, 26, 1, .8), ell(16, 29.5, .9, .7)), P.sp, 0, 0, 1]
    ]);
  }

  /* Baby: small boxy body, side nubs, four stubby legs */
  function babyC() {
    return raster(32, [
      ...[10, 13, 18, 21].map(x => body(rect(x, 24, x + 2, 29), 'leg' + x)),
      body(rect(8, 13, 24, 25)),
      body(rect(4, 17, 8, 21), 'armL'), body(rect(24, 17, 28, 21), 'armR'),
      ...eyes([12, 19], 16, 20),
      [any(rect(11, 21, 13, 22), rect(19, 21, 21, 22)), '#ec9a86', 0, 0, 1]    // cheeks
    ]);
  }

  /* Adult: big body, longer legs, arms ending in pincer claws, sharper brow */
  function adultC() {
    const pincer = x0 => [and(rect(x0, 8, x0 + 5, 15), (x, y) => !(y < 11.5 && x > x0 + 1.5 && x < x0 + 3.5)), P.c, P.cs, P.bl, 0, 'claw' + x0];
    return raster(32, [
      ...[7, 11, 19, 23].map(x => body(rect(x, 23, x + 2, 31), 'leg' + x)),
      body(rect(5, 10, 27, 24)),
      body(rect(3, 15, 5, 19), 'armL'), body(rect(27, 15, 29, 19), 'armR'),
      pincer(1), pincer(26),
      ...eyes([11, 20], 14, 19)
    ]);
  }

  const toSVG = px => { let out = ''; px.forEach((row, y) => { let x = 0; while (x < 32) { const c = row[x]; if (!c) { x++; continue; }
    let n = 1; while (x + n < 32 && row[x + n] === c) n++; out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`; x += n; } });
    return `<svg viewBox="0 0 32 32" shape-rendering="crispEdges" role="img">${out}</svg>`; };
  root.ClawdStages = [['Hatchling', hatchling()], ['Baby Clawd', babyC()], ['Adult Clawd', adultC()]].map(([name, px]) => ({ name, svg: toSVG(px) }));
})(window);
