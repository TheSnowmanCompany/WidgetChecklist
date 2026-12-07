/* Frost dragon sprites. Stages 1-2 are hand-placed 16x13 grids; stages 3-4 are
   rasterised from simple shapes onto a finer grid, with automatic outline and bevel shading. */
(function (root) {
  const C = { o: '#0b3d5c', b: '#5cc8f0', bs: '#2e9fd2', bl: '#a6e7ff', h: '#eefbff', hs: '#bfe4f3', w: '#a9e2fa', ws: '#6cbfe6',
    e: '#0b2738', s: '#ffffff', p: '#ff9fbe', n: '#9fd8f0', ns: '#5aa9cc', sp: '#3aa7d9' };
  const LOW = { d: C.o, b: C.b, w: C.w, h: C.h, e: '#ffffff', k: C.e, r: '#ffffff' };
  const EGG = ['......dddd......', '.....dhhhhd.....', '....dhhbhhhd....', '...dhhhhhhwhd...', '...dhbhhhhhhd...', '..dhhhhhwhhhhd..', '..dhhwhhhhhbhd..',
    '..dhhhhhbhhhhd..', '..dhbhhhhhhwhd..', '...dhhhwhhhhd...', '...dhhhhhhhhd...', '....dhhhhhhd....', '.....dddddd.....'];
  const CRACK = ['......dddd......', '.....dhhhhd.....', '....dhhbhhhd....', '...dhhhhhhwhd...', '...dhbhhhhhhd...', '..dhhhdhhhhhhd..', '..dhhdhdhhdhbd..',
    '..ddd...dd.ddd..', '..dhbhhhhhhwhd..', '...dhhhwhhhhd...', '...dhhhhhhhhd...', '....dhhhhhhd....', '.....dddddd.....'];

  // shapes
  const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const poly = pts => (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const cap = (ax, ay, bx, by, r1, r2) => (x, y) => { const dx = bx - ax, dy = by - ay; let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t)); const r = r1 + (r2 - r1) * t; return (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= r * r; };
  const and = (f, g) => (x, y) => f(x, y) && g(x, y);

  // layers: [test, base, shade, light, flat?]. flat layers get no bevel and no outline (eyes, details)
  function raster(W, H, layers) {
    const id = Array.from({ length: H }, () => new Array(W).fill(-1));
    layers.forEach((L, i) => { for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (L[0](x + .5, y + .5)) id[y][x] = i; });
    const px = Array.from({ length: H }, () => new Array(W).fill(null));
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : id[y][x];
    const grp = i => i < 0 ? -1 : (layers[i][5] || 'L' + i);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = id[y][x];
      if (i < 0) { if ([[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => at(x + a, y + b) >= 0)) px[y][x] = C.o; continue; }
      const L = layers[i];
      if (L[4]) { px[y][x] = L[1]; continue; }
      // a dark seam where this layer meets a different, non-flat layer drawn earlier (behind it)
      const seam = [[1,0],[-1,0],[0,1],[0,-1]].some(([a, b]) => { const j = at(x + a, y + b); return j >= 0 && j < i && !layers[j][4] && layers[j][5] !== L[5]; });
      if (seam && L[5] !== 'noseam') { px[y][x] = C.o; continue; }
      const g = grp(i), up = grp(at(x - 1, y - 1)) !== g || grp(at(x, y - 1)) !== g, dn = grp(at(x + 1, y + 1)) !== g || grp(at(x, y + 1)) !== g;
      px[y][x] = dn ? L[2] : up ? L[3] : L[1];
    }
    return px;
  }

  function hatchling() {
    const zig = x => 23.5 + Math.abs(((x + 1.5) % 6) - 3);
    const shellTop = (x, y) => y > zig(x);
    const shell = and(ell(18, 27, 13.5, 8.5), shellTop);
    return raster(36, 36, [
      [ell(6.5, 17, 4.5, 3.2), C.w, C.ws, C.h],                      // wing nubs
      [ell(29.5, 17, 4.5, 3.2), C.w, C.ws, C.h],
      [poly([[10, 9], [10.5, 1.5], [15, 7]]), C.n, C.ns, '#e6f7fd'],  // horns
      [poly([[26, 9], [25.5, 1.5], [21, 7]]), C.n, C.ns, '#e6f7fd'],
      [ell(18, 16, 11, 10), C.b, C.bs, C.bl, 0, 'head'],              // head
      [ell(18, 21, 6.5, 4), C.h, C.hs, '#ffffff', 0, 'head'],         // snout / chin
      [ell(13.5, 14.5, 2.2, 2.9), C.e, 0, 0, 1], [ell(22.5, 14.5, 2.2, 2.9), C.e, 0, 0, 1],
      [ell(12.9, 13.4, .8, .9), C.s, 0, 0, 1], [ell(21.9, 13.4, .8, .9), C.s, 0, 0, 1],
      [ell(9.5, 19, 1.8, 1), C.p, 0, 0, 1], [ell(26.5, 19, 1.8, 1), C.p, 0, 0, 1],
      [ell(16.2, 19.6, .5, .5), C.o, 0, 0, 1], [ell(19.8, 19.6, .5, .5), C.o, 0, 0, 1],
      [shell, C.h, C.hs, '#ffffff', 0, 'shell'],
      [ell(11, 24.6, 2.6, 1.8), C.b, C.bs, C.bl, 0, 'claw'],          // little hands on the shell rim
      [ell(25, 24.6, 2.6, 1.8), C.b, C.bs, C.bl, 0, 'claw'],
      [ell(12, 30, 1.2, 1), C.w, 0, 0, 1], [ell(22, 28.5, 1.4, 1.1), C.w, 0, 0, 1], [ell(17, 32, 1, .8), C.b, 0, 0, 1], [ell(26, 31, 1, .9), C.b, 0, 0, 1]
    ]);
  }

  function dragon() {
    return raster(40, 38, [
      [poly([[13, 23], [7, 4], [13, 10], [17, 2.5], [21, 10], [26, 5.5], [25, 22]]), C.w, C.ws, C.h, 0, 'wing'],   // wing
      [(x, y) => cap(20, 21, 8, 5, .45, .45)(x, y) || cap(20, 21, 17, 3.5, .45, .45)(x, y) || cap(21, 21, 25.4, 6.5, .45, .45)(x, y), C.ws, 0, 0, 1],   // wing bones
      [cap(8.5, 30, 3, 25, 2.2, 1.2), C.b, C.bs, C.bl, 0, 'body'],                                   // tail
      [cap(13, 30, 8.5, 30, 3.4, 2.2), C.b, C.bs, C.bl, 0, 'body'],
      [poly([[0.6, 21], [6, 22.6], [3.6, 27.4]]), C.sp, '#2384b5', C.bl, 0, 'tip'],             // tail spade
      [ell(13, 33.5, 3.4, 3.2), C.b, C.bs, C.bl, 0, 'leg'],                                          // back leg
      [ell(18.5, 27, 9.5, 6.8), C.b, C.bs, C.bl, 0, 'body'],                                         // body
      [poly([[21, 25], [26, 13], [32, 14], [28, 28]]), C.b, C.bs, C.bl, 0, 'body'],                  // neck
      [ell(30, 11.5, 6, 5.2), C.b, C.bs, C.bl, 0, 'body'],                                           // head
      [ell(35, 14, 4, 3.2), C.b, C.bs, C.bl, 0, 'body'],                                             // snout
      [poly([[26, 8], [22.5, 1.5], [29, 6.5]]), C.n, C.ns, '#e6f7fd', 0, 'horn'],
      [poly([[30.5, 6.5], [31, 0.5], [33.5, 7]]), C.n, C.ns, '#e6f7fd', 0, 'horn'],
      [and(ell(21.5, 29, 6, 4.6), (x, y) => y > 25), C.h, C.hs, '#ffffff', 0, 'belly'],          // belly
      [poly([[25, 26], [28.5, 17], [31, 18], [28.5, 27]]), C.h, C.hs, '#ffffff', 0, 'belly'],       // throat
      [ell(23.5, 34, 3, 3), C.b, C.bs, C.bl, 0, 'leg'],                                               // front leg
      [poly([[12, 21.2], [13.5, 18.4], [15, 21]]), C.sp, 0, 0, 1], [poly([[16, 20.4], [17.5, 17.6], [19, 20.4]]), C.sp, 0, 0, 1],
      [poly([[20, 21], [21.7, 18.2], [23, 20.6]]), C.sp, 0, 0, 1],                                    // back spikes
      [ell(31.2, 11, 1.9, 2.4), C.e, 0, 0, 1], [ell(30.6, 10.1, .7, .8), C.s, 0, 0, 1],                  // eye + shine
      [ell(33, 14.5, 1.5, .8), C.p, 0, 0, 1], [ell(37.5, 13, .5, .5), C.o, 0, 0, 1],                   // blush, nostril
      [ell(11.5, 36.5, .6, .5), C.s, 0, 0, 1], [ell(14, 36.5, .6, .5), C.s, 0, 0, 1],
      [ell(22.3, 36.6, .6, .5), C.s, 0, 0, 1], [ell(24.8, 36.6, .6, .5), C.s, 0, 0, 1],                 // claws
    ]);
  }

  const fromLow = g => g.map(r => [...r].map(c => LOW[c] || null));
  const toSVG = px => { const H = px.length, W = px[0].length; let out = '';
    px.forEach((row, y) => { let x = 0; while (x < W) { const c = row[x]; if (!c) { x++; continue; } let n = 1; while (x + n < W && row[x + n] === c) n++;
      out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`; x += n; } });
    return `<svg viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img">${out}</svg>`; };

  root.FrostSprites = {
    stages: [
      { name: 'Frost egg', svg: toSVG(fromLow(EGG)) },
      { name: 'Cracking egg', svg: toSVG(fromLow(CRACK)) },
      { name: 'Hatchling', svg: toSVG(hatchling()) },
      { name: 'Frostling', svg: toSVG(dragon()) }]
  };
})(window);
