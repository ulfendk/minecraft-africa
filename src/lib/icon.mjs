// Pack icon: the savanna at sunset - a great sun low over the grass, a flat-topped acacia
// and a giraffe in silhouette, and a Maasai shield in front. Drawn at 32x32 and scaled up.
import { PNG } from 'pngjs';
import { hex, mix } from './texture.mjs';

export function packIcon(scale = 8) {
  const N = 32;
  const px = Array.from({ length: N }, () => new Array(N));
  const sky = [hex('#6a1e3a'), hex('#d8502a'), hex('#f8b040')];
  for (let y = 0; y < N; y++) {
    const t = y / 24;
    const c = t < 0.5 ? mix(sky[0], sky[1], t / 0.5) : mix(sky[1], sky[2], Math.min(1, (t - 0.5) / 0.5));
    for (let x = 0; x < N; x++) px[y][x] = c;
  }
  const set = (x, y, c) => { if (y >= 0 && y < N && x >= 0 && x < N) px[y][x] = typeof c === 'string' ? hex(c) : c; };
  const DARK = '#2a120e';
  // The sun, low and huge.
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - 18, y - 17) < 8.5) set(x, y, mix(hex('#fff0a0'), hex('#ffb040'), (y - 9) / 14));
  // The grass.
  for (let y = 24; y < N; y++) for (let x = 0; x < N; x++) set(x, y, (x * 5 + y * 3) % 7 === 0 ? '#5a2a14' : mix(hex('#8a4a1e'), hex('#4a2410'), (y - 24) / 8));
  // An acacia: a thin trunk forking into a wide flat crown.
  for (let y = 13; y < 25; y++) set(9, y, DARK);
  for (let k = 0; k < 4; k++) { set(8 - k, 13 - k, DARK); set(10 + k, 13 - k, DARK); }
  for (let x = 1; x < 19; x++) { set(x, 9, DARK); if (x > 2 && x < 17) set(x, 8, DARK); if (x > 4 && x < 15) set(x, 7, DARK); }
  // A giraffe walking right: legs, body, the long neck and the head.
  for (let y = 19; y < 25; y++) { set(21, y, DARK); set(23, y, DARK); set(26, y, DARK); set(28, y, DARK); }
  for (let y = 16; y < 19; y++) for (let x = 21; x < 29; x++) set(x, y, DARK);
  for (let k = 0; k < 9; k++) { set(28 + Math.floor(k / 4), 16 - k, DARK); set(29 + Math.floor(k / 4), 16 - k, DARK); }
  for (const [x, y] of [[30, 7], [31, 7], [31, 8], [30, 6], [29, 5], [30, 5]]) set(x, y, DARK);
  set(20, 17, DARK); set(19, 18, DARK);
  // A Maasai shield in front, lower left: white, black stripe, red half-moons.
  for (let y = 19; y < 32; y++) for (let x = 0; x < 9; x++) {
    const u = (x - 4) / 3.6, v = (y - 25.5) / 6.4;
    if (u * u + v * v > 1) continue;
    let c = '#f0ece0';
    if (u * u + v * v > 0.78) c = '#3a2414';
    else if (x === 4) c = '#141210';
    else if (Math.abs(v) < 0.45 && Math.abs(u) > 0.25 && Math.abs(u) < 0.7) c = '#c8261c';
    else if (Math.abs(v) > 0.62) c = '#c8261c';
    set(x, y, c);
  }
  // A spear behind it.
  for (let k = 0; k < 16; k++) set(10 - Math.floor(k / 3), 31 - k * 1, k > 12 ? '#d8d8d0' : '#5a3a1e');

  const png = new PNG({ width: N * scale, height: N * scale });
  for (let y = 0; y < N * scale; y++) for (let x = 0; x < N * scale; x++) {
    png.data.set(px[Math.floor(y / scale)][Math.floor(x / scale)], (y * N * scale + x) * 4);
  }
  return PNG.sync.write(png);
}
