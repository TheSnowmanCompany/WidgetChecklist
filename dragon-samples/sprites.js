/* Frost dragon sprites, 4 stages.
   1-2: hand-placed 16x13 grids. 3-4: rasterised from shapes onto a finer grid,
   with an automatic outline and bevel shading (light from the top left). */
(function (root) {
  const LOWPAL = { d: '#0b3d5c', b: '#5cc8f0', w: '#a9e2fa', h: '#eefbff', e: '#ffffff', k: '#0b2738', r: '#ffffff' };
  const EGG = ['......dddd......', '.....dhhhhd.....', '....dhhbhhhd....', '...dhhhhhhwhd...', '...dhbhhhhhhd...', '..dhhhhhwhhhhd..', '..dhhwhhhhhbhd..',
    '..dhhhhhbhhhhd..', '..dhbhhhhhhwhd..', '...dhhhwhhhhd...', '...dhhhhhhhhd...', '....dhhhhhhd....', '.....dddddd.....'];
  const HATCH = ['.....r....r.....', '.....dddddd.....', '....dbbbbbbd....', '...dbekbbekbd...', '...dbbbbbbbbd...', '...dbbbhhbbbd...', '..d.dbbhhbbd.d..',
    '..dhd.dddd.dhd..', '..dhhdhhhhdhhd..', '..dhbhhhhhhwhd..', '...dhhhwhhhhd...', '....dhhhhhhd....', '.....dddddd.....'];

  const ell = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
  const poly = pts => (x, y) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
  const cap = (ax, ay, bx, by, r1, r2 = r1) => (x, y) => { const dx = bx - ax, dy = by - ay; let t = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy);
    t = Math.max(0, Math.min(1, t)); const r = r1 + (r2 - r1) * t; return (x - ax - t * dx) ** 2 + (y - ay - t * dy) ** 2 <= r * r; };
  const path = (pts, r1, r2) => { const n = pts.length - 1, segs = pts.slice(1).map((p, i) => cap(...pts[i], ...p, r1 + (r2 - r1) * i / n, r1 + (r2 - r1) * (i + 1) / n));
    return (x, y) => segs.some(f => f(x, y)); };
  const and = (f, g) => (x, y) => f(x, y) && g(x, y);
  const any = (...fs) => (x, y) => fs.some(f => f(x, y));

  // layer: [test, base, shade, light, flat, group]. Flat = painted as is. Same group = one smooth surface.
  // opts: scale (pixel density), shade: 'bevel' | 'flat' | 'dither', outline: 'dark' | 'self' (darker version of the part's colour)
  function raster(W0, H0, OUT, layers, opts = {}) {
    const k = opts.scale || 1, shade = opts.shade || 'bevel', outline = opts.outline || 'dark';
    const W = Math.round(W0 * k), H = Math.round(H0 * k);
    const id = Array.from({ length: H }, () => new Array(W).fill(-1));
    const small = !!opts.small;
    layers.forEach((L, i) => { if (L[6] && (k < .75 || small)) return;
      const need = small ? (L[4] ? .2 : .45) : 0;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        if (!small) { if (L[0]((x + .5) / k, (y + .5) / k)) id[y][x] = i; continue; }
        let hit = 0; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (L[0]((x + (a + .5) / 4) / k, (y + (b + .5) / 4) / k)) hit++;
        if (hit / 16 >= need && hit > 0) id[y][x] = i; } });
    const at = (x, y) => (x < 0 || y < 0 || x >= W || y >= H) ? -1 : id[y][x];
    const grp = i => i < 0 ? -1 : (layers[i][5] || 'L' + i);
    const N4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    const solid = i => i >= 0 && !layers[i][4];
    return id.map((row, y) => row.map((i, x) => {
      if (i < 0) { const j = N4.map(([a, b]) => at(x + a, y + b)).find(j => j >= 0);
        return j === undefined ? null : outline === 'self' ? (layers[j][2] || layers[j][1]) : OUT; }
      const L = layers[i];
      if (L[4]) return L[1];
      const g = grp(i);
      if (!opts.small && N4.some(([a, b]) => { const j = at(x + a, y + b); return solid(j) && j < i && grp(j) !== g; })) return outline === 'self' ? L[2] : OUT;
      if (opts.small && N4.some(([a, b]) => { const j = at(x + a, y + b); return solid(j) && j < i && grp(j) !== g; })) return L[2];
      if (shade === 'flat') return L[1];
      const diff = (dx, dy) => grp(at(x + dx, y + dy)) !== g;
      const dn = diff(1, 1) || diff(0, 1), up = diff(-1, -1) || diff(0, -1);
      if (dn) return L[2]; if (up) return L[3];
      if (shade === 'dither') { const chk = (x + y) % 2 === 0;
        if (diff(2, 2) || diff(0, 2)) return chk ? L[2] : L[1];
        if (diff(-2, -2) || diff(0, -2)) return chk ? L[3] : L[1]; }
      return L[1];
    }));
  }

  /* Level 3: baby dragon, sitting, big head but a real dragon: snout, horns, wings, spade tail, little fang */
  function baby(opts) {
    const P = { o: '#0b3d5c', b: '#4fbfeb', bs: '#2690c4', bl: '#9fe2fb', h: '#e6f8ff', hs: '#b4dcee', w: '#9bd8f3', ws: '#5fb0d9',
      n: '#d9f2fb', ns: '#7fbcd6', e: '#0b2738', s: '#ffffff', y: '#7ff0ff', sp: '#1f7fb3' };
    const belly = and(ell(21, 28.5, 4.6, 6), (x, y) => x > 17.4);
    return raster(40, 38, P.o, [
      [poly([[17, 19], [8, 3], [13, 7.5], [16, 2], [20, 8], [24, 5], [23, 18]]), P.w, P.ws, P.bl, 0, 'wing'],
      [any(cap(18, 19, 9, 4, .5), cap(18, 19, 16.5, 2.8, .5), cap(19, 19, 23.5, 5.8, .5)), P.ws, 0, 0, 1],
      [path([[13, 33], [7, 34], [3.5, 31], [4, 27]], 2.6, 1.1), P.b, P.bs, P.bl, 0, 'body'],
      [poly([[1.4, 22.5], [6.6, 25.6], [2, 28.6]]), P.sp, '#165f88', P.bl, 0, 'tip'],
      [ell(18, 27, 8, 8.2), P.b, P.bs, P.bl, 0, 'body'],
      [cap(20, 23, 24.5, 15, 4.2, 3.6), P.b, P.bs, P.bl, 0, 'body'],
      [ell(26.5, 11.5, 7, 6), P.b, P.bs, P.bl, 0, 'body'],
      [poly([[28, 9], [37.5, 11.5], [37, 16.5], [28, 17.5]]), P.b, P.bs, P.bl, 0, 'body'],
      [poly([[22.5, 8], [17, 1], [25.5, 6]]), P.n, P.ns, '#ffffff', 0, 'horn'],
      [poly([[26.5, 6.2], [25, -.5], [30, 6]]), P.n, P.ns, '#ffffff', 0, 'horn'],
      [belly, P.h, P.hs, '#ffffff', 0, 'belly'],
      [and(belly, (x, y) => (y % 2.6) < .7), P.hs, 0, 0, 1, 0, true],
      [ell(13, 31.5, 4.6, 4.2), P.b, P.bs, P.bl, 0, 'leg'],
      [ell(15.5, 35.6, 3.4, 1.4), P.b, P.bs, P.bl, 0, 'foot'],
      [cap(23, 26, 24, 33, 1.9), P.b, P.bs, P.bl, 0, 'arm'],
      [ell(25, 34.6, 2.6, 1.3), P.b, P.bs, P.bl, 0, 'arm'],
      [any(...[[13.2, 18.6], [16.6, 17.8], [20.6, 17.4], [13.4, 20.4]].slice(0, 3).map(([x, y]) => poly([[x - 1.4, y + 1.6], [x, y - 1.6], [x + 1.4, y + 1.6]]))), P.sp, 0, 0, 1],
      [poly([[20.6, 9], [21.8, 6.4], [23, 8.6]]), P.sp, 0, 0, 1],
      [ell(28.6, 10.8, 1.9, 2.1), P.y, 0, 0, 1], [ell(29, 11, .7, 1.8), P.e, 0, 0, 1], [ell(28.1, 10.1, .45, .5), P.s, 0, 0, 1],
      [cap(26.4, 8.2, 31, 8.8, .55), P.o, 0, 0, 1],                                  // brow
      [cap(30, 15.6, 37, 14.8, .4), P.o, 0, 0, 1],                                   // mouth line
      [poly([[33.2, 15.4], [34.6, 15.3], [33.9, 17]]), '#ffffff', 0, 0, 1],          // fang
      [ell(36.2, 11.9, .5, .5), P.o, 0, 0, 1],
      [any(ell(14.2, 36.8, .5, .45), ell(16.6, 36.8, .5, .45), ell(24.4, 35.8, .5, .45), ell(26.6, 35.6, .5, .45)), '#ffffff', 0, 0, 1]
    ], opts);
  }

  /* Level 4: adult dragon, standing, wings raised, long neck, swept horns, jaw with teeth, glowing slit eye */
  function adult(opts) {
    const P = { o: '#08304a', b: '#3a9fd6', bs: '#1d6a9c', bl: '#86d3f5', far: '#2b7fb2', fars: '#185983', h: '#cfeefb', hs: '#94cde3',
      w: '#7ec6ea', ws: '#4b9ccb', fw: '#5aa8d3', fws: '#357fae', n: '#e8f7fd', ns: '#8db9cc', e: '#04121c', y: '#9ff6ff', sp: '#0f5a86' };
    const belly = and(ell(29, 33.5, 11, 4), (x, y) => y > 31.4);
    return raster(56, 46, P.o, [
      [poly([[30, 24], [26, 8], [31, 11], [36, 2], [39, 13], [36, 24]]), P.fw, P.fws, P.fw, 0, 'farwing'],      // far wing
      [cap(37, 32, 39, 42, 2.1), P.far, P.fars, P.far, 0, 'farleg'], [ell(40, 43, 2.8, 1.2), P.far, P.fars, P.far, 0, 'farleg'],
      [cap(21, 34, 23, 42, 2), P.far, P.fars, P.far, 0, 'farleg2'], [ell(24, 43, 2.8, 1.2), P.far, P.fars, P.far, 0, 'farleg2'],
      [path([[18, 31], [11, 34], [5, 32], [2.5, 26], [4, 21]], 3.6, 1), P.b, P.bs, P.bl, 0, 'body'],             // tail
      [poly([[-.5, 15], [7, 18.6], [2.4, 23.8], [3.6, 19.4]]), P.sp, '#0a4466', P.bl, 0, 'tip'],
      [ell(19.5, 33, 5.4, 5.4), P.b, P.bs, P.bl, 0, 'thigh'],                                                    // hind leg
      [path([[19.5, 35], [16.5, 39], [18.5, 43]], 2.3, 1.8), P.b, P.bs, P.bl, 0, 'thigh'],
      [ell(20, 44, 3.6, 1.4), P.b, P.bs, P.bl, 0, 'thigh'],
      [ell(29, 30, 12.5, 7.4), P.b, P.bs, P.bl, 0, 'body'],                                                      // body
      [path([[37, 28], [40, 20], [43, 14]], 5, 3.4), P.b, P.bs, P.bl, 0, 'body'],                                 // neck
      [ell(46, 11.5, 5, 4.4), P.b, P.bs, P.bl, 0, 'body'],                                                       // skull
      [poly([[46, 8], [55.5, 11.8], [55, 13.6], [46, 15.4]]), P.b, P.bs, P.bl, 0, 'body'],                       // upper snout
      [poly([[45, 14.4], [53.5, 14.6], [52, 17], [45, 17.2]]), P.b, P.bs, P.bl, 0, 'jaw'],                       // lower jaw
      [poly([[43.5, 9], [33.5, 4], [44.5, 7]]), P.n, P.ns, '#ffffff', 0, 'horn'],
      [poly([[45, 8], [38, .5], [47.5, 7.6]]), P.n, P.ns, '#ffffff', 0, 'horn'],
      [poly([[42.8, 15], [39.5, 18], [43.6, 17]]), P.n, P.ns, '#ffffff', 0, 'horn'],                               // cheek spike
      [belly, P.h, P.hs, '#ffffff', 0, 'belly'],
      [and(belly, (x, y) => ((x + .3 * y) % 3.6) < .7), P.hs, 0, 0, 1, 0, true],
      [path([[37.5, 30.5], [41, 23], [44, 17.5]], 2.4, 1.8), P.h, P.hs, '#ffffff', 0, 'belly'],                  // throat
      [and(path([[37.5, 30.5], [41, 23], [44, 17.5]], 2.4, 1.8), (x, y) => (y % 2.5) < .7), P.hs, 0, 0, 1, 0, true],
      [path([[35, 33], [36.5, 38], [35.5, 42.5]], 2.6, 2), P.b, P.bs, P.bl, 0, 'fleg'],                           // front leg
      [ell(37, 44, 3.6, 1.4), P.b, P.bs, P.bl, 0, 'fleg'],
      [poly([[33, 26], [37, 4], [31, 3.4], [23, 1], [25.5, 9.5], [17, 10], [21, 17], [15, 21], [25, 24]]), P.w, P.ws, P.bl, 0, 'wing'],  // near wing
      [any(cap(33.5, 26, 37, 4.5, .9), cap(37, 4.5, 23.5, 1.6, .55), cap(37, 4.5, 17.5, 10.4, .55), cap(37, 4.5, 15.6, 20.8, .55)), P.b, 0, 0, 1],
      [poly([[36.4, 4.6], [38.6, 1.6], [38.4, 5]]), P.n, 0, 0, 1],                                                 // wing thumb claw
      [any(...[[17, 25.4], [21, 23.6], [12, 29], [8, 30.6], [41, 15.6], [39.6, 19.6]].map(([x, y]) => poly([[x - 1.3, y + 1.4], [x - .2, y - 1.8], [x + 1.3, y + 1.4]]))), P.sp, 0, 0, 1],  // spines
      [poly([[46, 10.2], [50, 10.6], [49.6, 12], [46.4, 11.8]]), P.y, 0, 0, 1], [ell(48.4, 11.1, .45, .9), P.e, 0, 0, 1],                 // slit eye
      [cap(45.2, 9.4, 50.6, 10, .6), P.o, 0, 0, 1],                                                                // brow ridge
      [cap(45.5, 14.6, 53.8, 14.4, .45), P.o, 0, 0, 1],                                                            // mouth line
      [any(...[48, 50.2, 52.2].map(x => poly([[x - .8, 14.6], [x + .8, 14.6], [x, 16.2]]))), '#ffffff', 0, 0, 1], // teeth
      [ell(54, 12, .5, .5), P.o, 0, 0, 1],
      [any(ell(17.6, 45.1, .5, .45), ell(20.2, 45.2, .5, .45), ell(22.6, 45, .5, .45), ell(34.6, 45.1, .5, .45), ell(37.2, 45.2, .5, .45), ell(39.6, 45, .5, .45)), '#ffffff', 0, 0, 1]
    ], opts);
  }


  /* 24x24 set: every stage on the same 24x24 canvas */
  function egg24(opts) {
    const P = { o: '#0b3d5c', h: '#eefbff', hs: '#b9e0f0', b: '#5cc8f0', w: '#a9e2fa' };
    return raster(24, 24, P.o, [
      [ell(12, 13, 8.3, 10.4), P.h, P.hs, '#ffffff', 0, 'egg'],
      ...[[9, 7, P.b], [14, 9, P.w], [8, 13, P.w], [15, 15, P.b], [11, 18, P.b], [16, 20, P.w], [12, 11, P.b], [7, 17, P.b]].map(([x, y, c]) => [ell(x + .5, y + .5, .9, .9), c, 0, 0, 1])
    ], opts);
  }
  function hatch36(opts) {
    const P = { o: '#0b3d5c', b: '#5cc8f0', bs: '#2e9fd2', bl: '#a6e7ff', h: '#eefbff', hs: '#bfe4f3', e: '#0b2738', s: '#ffffff', n: '#9fd8f0', ns: '#5aa9cc', p: '#ff9fbe', w: '#a9e2fa' };
    const zig = x => 23.5 + Math.abs(((x + 1.5) % 6) - 3);
    return raster(36, 36, P.o, [
      [poly([[10, 10], [10.5, 2], [15.5, 7.5]]), P.n, P.ns, '#e6f7fd', 0, 'horn'],
      [poly([[26, 10], [25.5, 2], [20.5, 7.5]]), P.n, P.ns, '#e6f7fd', 0, 'horn'],
      [ell(18, 16, 11, 10), P.b, P.bs, P.bl, 0, 'head'],
      [ell(18, 21, 5, 3.4), P.h, P.hs, '#ffffff', 0, 'snout'],
      [ell(13, 14.5, 2.6, 3.2), P.e, 0, 0, 1], [ell(23, 14.5, 2.6, 3.2), P.e, 0, 0, 1],
      [ell(12.2, 13.2, 1, 1.1), P.s, 0, 0, 1], [ell(22.2, 13.2, 1, 1.1), P.s, 0, 0, 1],
      [and(ell(18, 27, 14, 9), (x, y) => y > zig(x)), P.h, P.hs, '#ffffff', 0, 'shell'],
      [ell(10, 29, 1.4, 1.2), P.w, 0, 0, 1], [ell(24, 30, 1.6, 1.3), P.b, 0, 0, 1], [ell(17, 32, 1.2, 1), P.w, 0, 0, 1]
    ], opts);
  }

  const fromLow = g => g.map(r => [...r].map(c => LOWPAL[c] || null));
  const toSVG = px => { const H = px.length, W = px[0].length; let out = '';
    px.forEach((row, y) => { let x = 0; while (x < W) { const c = row[x]; if (!c) { x++; continue; } let n = 1; while (x + n < W && row[x + n] === c) n++;
      out += `<rect x="${x}" y="${y}" width="${n}" height="1" fill="${c}"/>`; x += n; } });
    return `<svg viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" role="img">${out}</svg>`; };

  const lum = c => { const n = parseInt(c.slice(1), 16); return (.3 * (n >> 16) + .59 * (n >> 8 & 255) + .11 * (n & 255)) / 255; };
  const remap = (px, f) => px.map((r, y) => r.map((c, x) => c && f(c, x, y)));
  const GB = ['#0f380f', '#306230', '#8bac0f', '#c4cfa1'];
  const gameboy = px => remap(px, c => GB[Math.min(3, Math.floor(lum(c) * 4.2))]);
  const onebit = px => remap(px, (c, x, y) => { const l = lum(c); return l < .32 ? '#1d1b22' : l < .62 ? ((x + y) % 2 ? '#1d1b22' : '#f3efe6') : '#f3efe6'; });
  const RETRO = ['#0b2a4a', '#1f6fb2', '#58b8f0', '#d8f4ff', '#ffffff', '#ffd84a', '#ff8fae'];
  const retro = px => remap(px, c => { if (/^#(9ff6ff|7ff0ff)$/i.test(c)) return '#ffd84a'; if (/^#ff9fbe$/i.test(c)) return '#ff8fae'; const l = lum(c); return RETRO[l < .25 ? 0 : l < .5 ? 1 : l < .78 ? 2 : l < .93 ? 3 : 4]; });
  const BABY16 = ["..........n..n..", "..o......onoono.", ".owo....obbbbbo.", ".owwo...oblkbbbo", ".owwwo..obbbbbbo", "..owwwoobbbsoooo", "...owwobbbho....", "....oobbbhho....", "...obbbbbhho....", "o.obbbbbshho....", "ob.obbbbbhhbo...", "obbobbsbbhbbo...", ".obbbbbsobbbo...", "..oobbbbooboo...", "....ooooo.oo....", "................"];
  const B16PAL = { o: '#0b3d5c', b: '#4fbfeb', s: '#2690c4', l: '#9fe2fb', h: '#e6f8ff', w: '#9bd8f3', k: '#0b2738', n: '#d9f2fb', e: '#ffffff' };
  const baby16 = () => BABY16.map(r => [...r].map(c => B16PAL[c] || null));
  const f16 = f => f({ scale: 16 / 38, shade: 'bevel' }), f32 = f => f({ scale: 32 / 46, shade: 'bevel' });
  const STYLES = [
    { name: 'Shaded', note: 'Clean outline, soft bevel light', make: f => f({}) },
    { name: 'Retro 8-bit', note: 'Chunky pixels, 5-colour palette', make: f => retro(f({ scale: .7, shade: 'bevel' })) },
    { name: 'Hi-res dither', note: 'Finer pixels, dithered shading, coloured outline', make: f => f({ scale: 1.5, shade: 'dither', outline: 'self' }) },
    { name: 'Handheld green', note: 'Four shades of old-handheld green', make: f => gameboy(f({ scale: .8, shade: 'dither' })) },
    { name: '1-bit ink', note: 'Black and white with checker shading', make: f => onebit(f({ shade: 'dither' })) },
    { name: 'Soft flat', note: 'No black lines, flat colour blocks', make: f => f({ shade: 'flat', outline: 'self' }) }];
  // place a sprite on a fixed square canvas, centred horizontally, standing on the bottom row
  const pad = (px, N) => { const h = px.length, w = px[0].length, ox = Math.floor((N - w) / 2), oy = N - h;
    return Array.from({ length: N }, (_, y) => Array.from({ length: N }, (_, x) => (px[y - oy] || [])[x - ox] || null)); };
  const fit = (f, W, H, size) => f({ scale: Math.min(size / W, size / H), shade: 'bevel', small: true });
  const b32 = () => pad(fit(baby, 40, 38, 27), 32), a32 = () => pad(fit(adult, 56, 46, 32), 32);
  root.Frost32 = { ice: { baby: toSVG(b32()), adult: toSVG(a32()) }, green: { baby: toSVG(gameboy(b32())), adult: toSVG(gameboy(a32())) } };
  root.FrostGB = {
    ice: { baby: toSVG(baby16()), adult: toSVG(f32(adult)) },
    green: { baby: toSVG(gameboy(baby16())), adult: toSVG(gameboy(f32(adult))) },
    size: { baby: [16, 16], adult: [f32(adult)[0].length, f32(adult).length] } };
  root.Frost24 = { stages: [
    ['Frost egg', egg24({})], ['Hatchling', hatch36({ scale: 24 / 36 })],
    ['Baby dragon', baby({ scale: 24 / 38 })], ['Adult dragon', adult({ scale: 24 / 46 })]].map(([name, px]) => ({ name, px, svg: toSVG(px) })) };
  root.FrostStyles = STYLES.map(st => ({ name: st.name, note: st.note, baby: toSVG(st.make(baby)), adult: toSVG(st.make(adult)) }));

  root.FrostSprites = { stages: [
    { name: 'Frost egg', svg: toSVG(fromLow(EGG)) },
    { name: 'Hatchling', svg: toSVG(fromLow(HATCH)) },
    { name: 'Baby dragon', svg: toSVG(baby()) },
    { name: 'Adult dragon', svg: toSVG(adult()) }] };
})(window);
