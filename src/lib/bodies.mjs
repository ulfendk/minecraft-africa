// Parametric body plans shared by several species (from minecraft-safari-animals):
// felid (big cats and hyenas), pillarBody (rhino, hippo), caprid (goats), and horn helpers.
import { eyes, frontEyes, legs4, nostrils } from './parts.mjs';

/**
 * Big cats and hyenas. All sizes in pixels; widths should be even.
 * Returns a model spec with bones: root, body, head, (mane), ear_l, ear_r, tail, tail2, legs.
 * Materials used: fur, muzzle, paw, ear, tail, tuft, mane, and with options: jaw, fang, brow.
 * mane: true for a head mane, 'full' to continue it down the chest.
 * jaw: a separate, slightly open lower jaw with fangs (a snarl).
 */
export function felid({
  bodyW = 8, bodyH = 8, bodyL = 18, legH = 11, legW = 3,
  headW = 8, headH = 7, headD = 6, muzzleW, muzzleH, muzzleD = 2,
  tailL = 12, tuft = false, mane = false, earH = 2, earW = 2,
  eyeColor = '#c8a23a', hump = 0, slope = 0, jaw = false, jawOpen = 15, brow = false,
} = {}) {
  const bottom = legH - 1;
  const top = bottom + bodyH;
  const zf = -bodyL / 2;
  const zb = bodyL / 2;
  const mw = muzzleW ?? Math.max(2, Math.round(headW / 4) * 2 - 2);
  const mh = muzzleH ?? Math.max(2, Math.floor(headH / 2));
  const hy = top - headH + 2 + hump; // head bottom
  const hzf = zf - headD + 1; // head front
  const bones = [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, top - 2, 0],
      cubes: [
        { origin: [-bodyW / 2, bottom, zf], size: [bodyW, bodyH, bodyL / 2], mat: 'fur' },
        { origin: [-bodyW / 2, bottom, 0], size: [bodyW, bodyH - slope, bodyL / 2], mat: 'fur' },
        ...(hump ? [{ origin: [-bodyW / 2 + 1, top, zf + 1], size: [bodyW - 2, hump, Math.round(bodyL / 3)], mat: 'fur' }] : []),
      ],
    },
    {
      name: 'head', parent: 'body', pivot: [0, top - 1, zf],
      cubes: [
        {
          origin: [-headW / 2, hy, hzf], size: [headW, headH, headD], mat: 'fur',
          marks: frontEyes(headW, { gap: Math.max(2, headW - 6), down: brow ? 2 : Math.max(1, headH - mh - 2), color: eyeColor, pupil: '#111111' }),
        },
        {
          origin: [-mw / 2, hy + (jaw ? 1 : 0), hzf - muzzleD], size: [mw, mh - (jaw ? 1 : 0), muzzleD], mat: 'muzzle',
          marks: [{ face: 'front', x: mw / 2 - 1, y: 0, w: 2, h: 1, color: '#3b2620' }],
        },
        ...(brow ? [{ origin: [-headW / 2, hy + headH - 2, hzf - 1], size: [headW, 1, 1], mat: 'brow' }] : []),
      ],
    },
  ];
  if (jaw) {
    bones[2].cubes.push(
      { origin: [-mw / 2, hy, hzf - muzzleD], size: [1, 1, 1], mat: 'fang' },
      { origin: [mw / 2 - 1, hy, hzf - muzzleD], size: [1, 1, 1], mat: 'fang' },
    );
    bones.push({
      name: 'jaw', parent: 'head', pivot: [0, hy + 1, hzf + 1], rotation: [jawOpen, 0, 0],
      cubes: [{ origin: [-mw / 2, hy, hzf - muzzleD], size: [mw, 1, muzzleD + 1], mat: 'jaw' }],
    });
  }
  if (mane) {
    bones.push({
      name: 'mane', parent: 'head', pivot: [0, top - 1, zf],
      cubes: [
        { origin: [-headW / 2 - 2, hy - 3, hzf + 2], size: [headW + 4, headH + 5, 5], mat: 'mane' },
        { origin: [-headW / 2 - 1, hy - 4, hzf + 6], size: [headW + 2, headH + 4, 4], mat: 'mane' },
        ...(mane === 'full' ? [{ origin: [-headW / 2, hy - 7, hzf + 3], size: [headW, 5, 7], mat: 'mane' }] : []),
      ],
    });
  }
  const earZ = hzf + Math.floor(headD / 2);
  bones.push(
    { name: 'ear_l', parent: 'head', pivot: [headW / 2 - 1, hy + headH, earZ + 0.5], cubes: [{ origin: [headW / 2 - earW, hy + headH, earZ], size: [earW, earH, 1], mat: 'ear' }] },
    { name: 'ear_r', parent: 'head', pivot: [-headW / 2 + 1, hy + headH, earZ + 0.5], cubes: [{ origin: [-headW / 2, hy + headH, earZ], size: [earW, earH, 1], mat: 'ear' }] },
  );
  const half = Math.ceil(tailL / 2);
  const ty = top - 1 - slope;
  bones.push(
    { name: 'tail', parent: 'body', pivot: [0, ty, zb], rotation: [40, 0, 0], cubes: [{ origin: [-1, ty - half, zb], size: [2, half, 2], mat: 'fur' }] },
    {
      name: 'tail2', parent: 'tail', pivot: [0, ty - half, zb + 1], rotation: [-20, 0, 0],
      cubes: [
        { origin: [-1, ty - half - (tailL - half), zb], size: [2, tailL - half, 2], mat: 'tail' },
        ...(tuft ? [{ origin: [-1, ty - tailL - 2, zb], size: [2, 2, 2], mat: 'tuft', inflate: 0.25 }] : []),
      ],
    },
  );
  bones.push(...legs4({ x: bodyW / 2, front: zf + 1, back: zb - 1 - legW, w: legW, h: legH, foot: 1, mat: 'fur', footMat: 'paw' }));
  return { bones };
}

/** Large heavy herbivores on pillar legs (rhino, hippo, elephant use custom heads on this). */
export function pillarBody({ bodyW, bodyH, bodyL, legH, legW, bottomGap = 1 }) {
  const bottom = legH - bottomGap;
  return {
    bottom,
    top: bottom + bodyH,
    bones: [
      { name: 'root', pivot: [0, 0, 0] },
      { name: 'body', parent: 'root', pivot: [0, bottom + bodyH / 2, 0], cubes: [{ origin: [-bodyW / 2, bottom, -bodyL / 2], size: [bodyW, bodyH, bodyL], mat: 'hide' }] },
      ...legs4({ x: bodyW / 2 - 1, front: -bodyL / 2 + 1, back: bodyL / 2 - 1 - legW, w: legW, h: legH, foot: 1, mat: 'hide', footMat: 'toe' }),
    ],
  };
}

/**
 * Goats, sheep, ibex, chamois and yaks: a compact body on slim legs, a short upright neck
 * and a long face. Horns are passed in as cubes (see hornArc) because every species has
 * its own: horns is a list of cubes, or a function that gets the head's edges
 * ({ top, bottom, front, back, side }, model pixels) and returns them.
 * Returns { bones, rear }, rear being the hip and shoulder points for extras.clash().
 * Materials used: hide, face, muzzle, ear, tail, hoof, horn; with options: beard, skirt.
 * beard: a goatee under the chin (px long). hump: a shoulder hump. skirt: a curtain of long
 * hair hanging from the flanks (yak). extra: more bones (saddle, chest).
 */
export function caprid({
  bodyW = 8, bodyH = 8, bodyL = 14, legH = 10, legW = 2,
  neckW = 4, neckH = 7, headW = 4, headH = 4, headD = 6, muzzleD = 2,
  earL = 2, tail = 2, beard = 0, hump = 0, skirt = 0, horns = [], extra = [],
} = {}) {
  const bottom = legH - 1;
  const top = bottom + bodyH;
  const zf = -bodyL / 2;
  const zb = bodyL / 2;
  const neckTop = top - 3 + neckH;
  const hz = zf - 2 - headD; // head front
  const hy = neckTop - headH + 1; // head bottom
  const hip = [bottom + 1, zb - 1 - legW / 2];
  const edges = { top: neckTop + 1, bottom: hy, front: hz, back: hz + headD, side: headW / 2 };
  const bones = [
    { name: 'root', pivot: [0, 0, 0] },
    {
      name: 'body', parent: 'root', pivot: [0, hip[0], hip[1]],
      cubes: [
        { origin: [-bodyW / 2, bottom, zf], size: [bodyW, bodyH, bodyL], mat: 'hide' },
        ...(hump ? [{ origin: [-bodyW / 2 + 1, top, zf + 1], size: [bodyW - 2, hump, Math.round(bodyL / 3)], mat: 'hide' }] : []),
        ...(skirt ? [{ origin: [-bodyW / 2 - 0.5, bottom - skirt, zf + 1], size: [bodyW + 1, skirt + 3, bodyL - 2], mat: 'skirt', hair: true }] : []),
      ],
    },
    {
      name: 'neck', parent: 'body', pivot: [0, top - 2, zf + 2],
      cubes: [{ origin: [-neckW / 2, top - 3, zf - 3], size: [neckW, neckH, 5], mat: 'hide' }],
    },
    {
      name: 'head', parent: 'neck', pivot: [0, neckTop - 1, zf - 2],
      cubes: [
        { origin: [-headW / 2, hy, hz], size: [headW, headH, headD], mat: 'face', marks: eyes(headD, { back: 2, down: 1, color: '#16110d' }) },
        {
          origin: [-(headW - 2) / 2, hy, hz - muzzleD], size: [headW - 2, Math.max(2, headH - 2), muzzleD], mat: 'muzzle',
          marks: nostrils(headW - 2, { gap: 0, color: '#1a1410' }),
        },
        ...(beard ? [{ origin: [-1, hy - beard, hz + 1], size: [2, beard, 2], mat: 'beard' }] : []),
        ...(typeof horns === 'function' ? horns(edges) : horns),
      ],
    },
    { name: 'ear_l', parent: 'head', pivot: [headW / 2, neckTop - 1, hz + headD - 1.5], rotation: [0, 0, -15], cubes: [{ origin: [headW / 2, neckTop - 1.5, hz + headD - 2], size: [earL, 1, 1], mat: 'ear' }] },
    { name: 'ear_r', parent: 'head', pivot: [-headW / 2, neckTop - 1, hz + headD - 1.5], rotation: [0, 0, 15], cubes: [{ origin: [-headW / 2 - earL, neckTop - 1.5, hz + headD - 2], size: [earL, 1, 1], mat: 'ear' }] },
    { name: 'tail', parent: 'body', pivot: [0, top - 1, zb], rotation: [15, 0, 0], cubes: [{ origin: [-1, top - 1 - tail, zb], size: [2, tail, 1], mat: 'tail' }] },
    ...legs4({ x: bodyW / 2 - 0.5, front: zf + 1, back: zb - 1 - legW, w: legW, h: legH, foot: 1 }),
    ...extra,
  ];
  return { bones, rear: { hip, shoulder: [legH, zf + 1 + legW / 2] } };
}

/**
 * A pair of horns as a chain of small cubes along `path`, a list of [x, y, z] points
 * (centres) for the left horn; the right horn mirrors it. size: cube edge, or a list
 * with one entry per point so horns can taper.
 */
export function hornArc(path, { size = 2, mat = 'horn' } = {}) {
  const cubes = [];
  path.forEach(([x, y, z], i) => {
    const s = Array.isArray(size) ? size[Math.min(i, size.length - 1)] : size;
    for (const sx of [x, -x]) cubes.push({ origin: [r2(sx - s / 2), r2(y - s / 2), r2(z - s / 2)], size: [s, s, s], mat });
  });
  return cubes;
}

/** Points along a circle in the side (y-z) plane: angle 0 is straight up, 90 straight back. */
export function sideArc({ x, centre: [cy, cz], radius, from, to, steps, spread = 0, shrink = 0 }) {
  return Array.from({ length: steps }, (_, i) => {
    const t = steps === 1 ? 0 : i / (steps - 1);
    const a = ((from + (to - from) * t) * Math.PI) / 180;
    const rad = radius * (1 - shrink * t);
    return [x + spread * t, cy + rad * Math.cos(a), cz + rad * Math.sin(a)];
  });
}

const r2 = (n) => Math.round(n * 4) / 4;
