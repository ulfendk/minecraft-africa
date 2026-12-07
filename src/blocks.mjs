// The blocks: thatch for the roofs, mud and wattle for the walls of the huts, the thorn
// hedge of the boma that keeps the lions out, red ochre clay, shuka cloth, baobab bark
// and leaves, and the painted shields that hang on walls.
//
// Textures are painted here; tools/build.mjs and tools/java.mjs turn each spec into
// the Bedrock block JSON (and geometry) and the Java blockstates and models.
import { PNG } from 'pngjs';

import { NS } from './lib/constants.mjs';
import { hex, mix, noise3, shade } from './lib/texture.mjs';
import { SHIELD_NAMES, shieldPicture } from './shields.mjs';

// ---------------------------------------------------------------- textures

const css = (c) => `#${c.slice(0, 3).map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
const tone = (c, f) => css(shade(hex(c), f));
const mixCss = (a, b, t) => css(mix(hex(a), hex(b), t));
const grain = (x, y, seed) => noise3(x * 0.9, y * 0.9, seed * 7.3);

/** A 16x16 texture from fn(x, y) -> colour (null = transparent). */
export function paint(fn, size = 16) {
  const png = new PNG({ width: size, height: size });
  png.data.fill(0);
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const c = fn(x, y);
      if (c) png.data.set(hex(c), (y * size + x) * 4);
    }
  return PNG.sync.write(png);
}

/** Great stones (two blocks wide, high and deep): none in this add-on, but the machinery stays. */
export const BIG_STONES = {};

export const TEXTURES = {
  // Thatch: bundles of golden grass laid in overlapping courses, the stalk ends showing.
  thatch: paint((x, y) => {
    const row = Math.floor(y / 4), off = row % 2 ? 1 : 0;
    if (y % 4 === 3) return tone('#8a6a28', 0.85 + grain(x, y, 31) * 0.15);
    const n = grain(x * 1.5, y * 0.4, 33);
    return (x + off) % 2 === 0 ? tone('#d8b05a', 0.86 + n * 0.2) : tone('#c09848', 0.86 + n * 0.2);
  }),
  // Mud and dung daubed over the poles, smoothed by hand: warm brown with cracks and straw.
  mud_wall: paint((x, y) => {
    const n = grain(x * 0.7, y * 0.7, 35);
    if (Math.abs(Math.sin(x * 0.9 + y * 0.35 + grain(x, y, 36) * 4)) < 0.06) return tone('#5a3a22', 0.9);
    if (grain(x * 3, y * 3, 37) > 0.88) return '#c8a858';
    return tone('#8a5a36', 0.86 + n * 0.2);
  }),
  // Wattle: sticks woven in and out of upright poles.
  wattle_wall: paint((x, y) => {
    if (x % 5 === 2) return tone('#5a3a1e', 0.9 + grain(x, y, 38) * 0.15);
    const band = Math.floor(y / 3), over = (Math.floor(x / 5) + band) % 2 === 0;
    if (y % 3 === 2) return tone('#3a2614', 0.95);
    return over ? tone('#9a7044', 0.9 + grain(x, y, 39) * 0.15) : tone('#7a5430', 0.9 + grain(x, y, 40) * 0.12);
  }),
  // A thorn hedge (boma): tangled grey acacia branches with long white thorns, gaps between.
  thorn_hedge: paint((x, y) => {
    const a = Math.abs(((x + y * 0.7 + grain(x, y, 41) * 3) % 5) - 2.5) < 0.8;
    const b = Math.abs(((x * 0.6 - y + 32 + grain(x, y, 42) * 3) % 6) - 3) < 0.7;
    if (a || b) return tone('#6a5a4a', 0.8 + grain(x * 2, y * 2, 43) * 0.3);
    if ((x * 7 + y * 3) % 11 === 0) return '#f0ece0';
    if (grain(x * 2.5, y * 2.5, 44) > 0.8) return tone('#6a7a3a', 0.9);
    return null;
  }),
  // Red ochre clay, for painting and for floors.
  ochre_clay: paint((x, y) => {
    const n = grain(x, y, 45);
    return grain(x * 3, y * 3, 46) > 0.86 ? '#d8703a' : tone('#a8402a', 0.86 + n * 0.2);
  }),
  // A bolt of red shuka cloth, checked in dark red and blue.
  shuka_cloth: paint((x, y) => {
    if (x % 6 === 0 || y % 6 === 0) return '#5a1010';
    if (x % 6 === 3 && y % 3 === 0) return '#1a2a6a';
    return tone('#c8261c', 0.94 + grain(x, y, 47) * 0.1);
  }),
  // Baobab bark: smooth, grey-pink, in long soft folds.
  baobab_bark: paint((x, y) => {
    const fold = Math.sin(x * 0.9 + grain(x, y * 0.3, 48) * 3);
    return tone(fold > 0.6 ? '#8a7470' : '#a8908a', 0.9 + grain(x, y, 49) * 0.12);
  }),
  // Baobab leaves: small hand-shaped leaves in clusters, gaps to see through.
  baobab_leaves: paint((x, y) => {
    const n = grain(x * 1.4, y * 1.4, 50);
    if (n < 0.38) return null;
    return tone(n > 0.7 ? '#5a8a2a' : '#3a6a1e', 0.86 + grain(x * 3, y * 3, 51) * 0.2);
  }),
};

/** Each great stone whole, 32 x 32 (for the website). */
export const BIG_PICTURES = Object.fromEntries(Object.entries(BIG_STONES).map(([id, fn]) => [id, paint(fn, 32)]));

for (const [id, fn] of Object.entries(BIG_STONES)) {
  for (const [q, png] of Object.entries(quarters(fn))) TEXTURES[`${id}_${q}`] = png;
}

// ---------------------------------------------------------------- the blocks

/** The wall shields: a painted shield to hang on a wall, one per design. */
export const WALL_SHIELDS = ['cowhide', 'maasai', 'warrior', 'nguni'];
for (const d of WALL_SHIELDS) TEXTURES[`${d}_wall_shield`] = shieldPicture(d);

/**
 * kind: cube (full block), big (a corner of a great 2 x 2 x 2 stone), leaves (a full block
 * you can see through), thorns (a see-through hedge that pricks what pushes into it),
 * wall (a plate against a wall, on one of four sides).
 * sound: Bedrock block sound; javaSound: the Java SoundType; color: map colour.
 */
export const blocks = [
  { id: 'thatch', name: 'Thatch', kind: 'cube', tex: 'thatch', sound: 'grass', javaSound: 'GRASS', color: '#d8b05a', hardness: 0.6, flammable: true },
  { id: 'mud_wall', name: 'Mud Wall', kind: 'cube', tex: 'mud_wall', sound: 'gravel', javaSound: 'MUD_BRICKS', color: '#8a5a36', hardness: 1.0 },
  { id: 'wattle_wall', name: 'Wattle Wall', kind: 'cube', tex: 'wattle_wall', sound: 'wood', javaSound: 'WOOD', color: '#7a5430', hardness: 1.0, flammable: true },
  { id: 'thorn_hedge', name: 'Thorn Boma Hedge', kind: 'thorns', tex: 'thorn_hedge', sound: 'wood', javaSound: 'WOOD', color: '#6a5a4a', hardness: 0.8, flammable: true },
  { id: 'ochre_clay', name: 'Red Ochre Clay', kind: 'cube', tex: 'ochre_clay', sound: 'gravel', javaSound: 'MUD_BRICKS', color: '#a8402a', hardness: 1.0 },
  { id: 'shuka_cloth', name: 'Shuka Cloth', kind: 'cube', tex: 'shuka_cloth', sound: 'cloth', javaSound: 'WOOL', color: '#c8261c', hardness: 0.8, flammable: true },
  { id: 'baobab_bark', name: 'Baobab Bark', kind: 'cube', tex: 'baobab_bark', sound: 'wood', javaSound: 'WOOD', color: '#a8908a', hardness: 2.0, flammable: true },
  { id: 'baobab_leaves', name: 'Baobab Leaves', kind: 'leaves', tex: 'baobab_leaves', sound: 'grass', javaSound: 'GRASS', color: '#4a7a24', hardness: 0.3, flammable: true },
  ...WALL_SHIELDS.map((d) => ({
    id: `${d}_wall_shield`, design: d, name: `${SHIELD_NAMES[d][0]} (Wall)`, da: `${SHIELD_NAMES[d][1]} (væg)`, kind: 'wall', tex: `${d}_wall_shield`,
    box: [1, 1, 15, 15, 15, 16], sound: 'wood', javaSound: 'WOOD', color: '#7a5230', hardness: 0.5,
  })),
];

export const blockById = Object.fromEntries(blocks.map((b) => [b.id, b]));

/** The thorn hedge: what a prick does (both editions). */
export const THORNS = { damage: 1, every: 10 };

/** Danish names of the blocks (the wall shields carry theirs). */
export const DA_BLOCKS = {
  thatch: 'Stråtag', mud_wall: 'Lervæg', wattle_wall: 'Flettet væg', thorn_hedge: 'Tornehæk (boma)', ochre_clay: 'Rødt okkerler',
  shuka_cloth: 'Shuka-stof', baobab_bark: 'Baobabbark', baobab_leaves: 'Baobabblade',
};

/** Which side of its block a plate (a wall shield) is fixed to -> its turn about y (Bedrock, degrees). */
export const WALLS = { south: 0, east: 90, north: 180, west: 270 };

export const isPlate = (b) => b.kind === 'wall';

/**
 * Which quarter of the great stone each face of a big block shows, from the block's
 * place (px, py, pz: 0 or 1, its x, y and z even or odd). Seen from outside, a face's
 * texture runs left to right; the viewer's right is +x on the south face, -x on the
 * north, -z on the east and +z on the west. The top runs +x across and +z down.
 */
export function bigQuarter(face, px, py, pz) {
  const row = face === 'up' ? pz : face === 'down' ? 1 - pz : 1 - py;
  const col = { south: px, north: 1 - px, east: 1 - pz, west: pz, up: px, down: px }[face];
  return `${row ? 'b' : 't'}${col ? 'r' : 'l'}`;
}
export const FACES = ['north', 'south', 'east', 'west', 'up', 'down'];

/** The big block's states for a block at (x, y, z). */
export const bigStates = (x, y, z) => ({ [`${NS}:qx`]: ((x % 2) + 2) % 2, [`${NS}:qy`]: ((y % 2) + 2) % 2, [`${NS}:qz`]: ((z % 2) + 2) % 2 });

// ---------------------------------------------------------------- Bedrock

const tex = (name, render_method = 'opaque') => ({ texture: `${NS}_${name}`, render_method });

export function bedrockBlock(b) {
  const description = { identifier: `${NS}:${b.id}`, menu_category: { category: 'construction' } };
  const components = {
    'minecraft:destructible_by_mining': { seconds_to_destroy: b.hardness },
    'minecraft:destructible_by_explosion': { explosion_resistance: 6 },
    'minecraft:map_color': b.color,
    'minecraft:display_name': `tile.${NS}:${b.id}.name`,
  };
  const out = { format_version: '1.21.90', 'minecraft:block': { description, components } };
  if (b.flammable) components['minecraft:flammable'] = { catch_chance_modifier: 30, destroy_chance_modifier: 20 };
  if (b.kind === 'cube') {
    components['minecraft:geometry'] = 'minecraft:geometry.full_block';
    components['minecraft:material_instances'] = { '*': tex(b.tex) };

  } else if (b.kind === 'big') {
    description.states = { [`${NS}:qx`]: [0, 1], [`${NS}:qy`]: [0, 1], [`${NS}:qz`]: [0, 1] };
    components['minecraft:geometry'] = 'minecraft:geometry.full_block';
    components['minecraft:material_instances'] = { '*': tex(`${b.tex}_tl`) };
    components[`${NS}:big_block`] = {};
    out['minecraft:block'].permutations = [];
    for (const px of [0, 1]) for (const py of [0, 1]) for (const pz of [0, 1]) {
      out['minecraft:block'].permutations.push({
        condition: `q.block_state('${NS}:qx') == ${px} && q.block_state('${NS}:qy') == ${py} && q.block_state('${NS}:qz') == ${pz}`,
        components: { 'minecraft:material_instances': Object.fromEntries(['*', ...FACES].map((f) => [f, tex(`${b.tex}_${bigQuarter(f === '*' ? 'south' : f, px, py, pz)}`)])) },
      });
    }
  } else if (b.kind === 'leaves' || b.kind === 'thorns') {
    components['minecraft:geometry'] = 'minecraft:geometry.full_block';
    components['minecraft:material_instances'] = { '*': tex(b.tex, 'alpha_test') };
    components['minecraft:light_dampening'] = 1;
    // The thorns prick what pushes against them (scripts/herd.js).
    if (b.kind === 'thorns') components[`${NS}:thorns`] = {};
  } else if (isPlate(b)) {
    description.traits = { 'minecraft:placement_direction': { enabled_states: ['minecraft:cardinal_direction'] } };
    const [x0, y0, z0, x1, y1, z1] = b.box;
    components['minecraft:geometry'] = `geometry.${NS}.${b.id}`;
    components['minecraft:material_instances'] = { '*': tex(b.tex, 'alpha_test') };
    components['minecraft:collision_box'] = false;
    components['minecraft:selection_box'] = { origin: [x0 - 8, y0, z0 - 8], size: [x1 - x0, y1 - y0, z1 - z0] };
    components['minecraft:light_dampening'] = 0;
    // Hung on the side of the block the player clicked.
    components['minecraft:placement_filter'] = { conditions: [{ allowed_faces: ['side'] }] };
    out['minecraft:block'].permutations = Object.entries(WALLS).map(([wall, turn]) => ({
      condition: `q.block_state('minecraft:cardinal_direction') == '${wall}'`,
      components: { 'minecraft:transformation': { rotation: [0, turn, 0] } },
    }));
  }
  return out;
}

const geometry = (id, cubes) => ({
  format_version: '1.12.0',
  'minecraft:geometry': [{
    description: { identifier: `geometry.${NS}.${id}`, texture_width: 16, texture_height: 16 },
    bones: [{ name: 'block', pivot: [0, 0, 0], cubes }],
  }],
});

/** Block geometries the blocks need (resource pack models/blocks). */
export function bedrockGeometries() {
  const plate = (b) => {
    const [x0, y0, z0, x1, y1, z1] = b.box;
    const w = x1 - x0, h = y1 - y0, d = z1 - z0;
    // Texture rows run top down: the plate's top (y1) is texture row 16 - y1.
    const front = { uv: [x0, 16 - y1], uv_size: [w, h] };
    return geometry(b.id, [{
      origin: [x0 - 8, y0, z0 - 8], size: [w, h, d],
      uv: {
        north: front, south: front,
        east: { uv: [x0, 16 - y1], uv_size: [d, h] }, west: { uv: [x1 - d, 16 - y1], uv_size: [d, h] },
        up: { uv: [x0 + 6, 16 - y1], uv_size: [w - 12, d] }, down: { uv: [x0 + 6, 16 - y0 - d], uv_size: [w - 12, d] },
      },
    }]);
  };
  return Object.fromEntries(blocks.filter(isPlate).map((b) => [`${NS}.${b.id}`, plate(b)]));
}

// ---------------------------------------------------------------- Java

const jtex = (name) => `${NS}:block/${name}`;

/** Java blockstates and block models for a block. */
export function javaBlockFiles(b) {
  const model = `${NS}:block/${b.id}`;
  const models = {};
  let states;
  if (b.kind === 'cube' || b.kind === 'leaves' || b.kind === 'thorns') {
    models[b.id] = { parent: 'minecraft:block/cube_all', textures: { all: jtex(b.tex) } };
  } else if (b.kind === 'big') {
    const variants = {};
    for (const px of [0, 1]) for (const py of [0, 1]) for (const pz of [0, 1]) {
      const name = `${b.id}_${px}${py}${pz}`;
      models[name] = {
        parent: 'minecraft:block/cube',
        textures: { particle: jtex(`${b.tex}_tl`), ...Object.fromEntries(FACES.map((f) => [f, jtex(`${b.tex}_${bigQuarter(f, px, py, pz)}`)])) },
      };
      variants[`qx=${px},qy=${py},qz=${pz}`] = { model: `${NS}:block/${name}` };
    }
    // The item shows the stone's top-left corner on every side.
    models[b.id] = { parent: 'minecraft:block/cube_all', textures: { all: jtex(`${b.tex}_tl`) } };
    states = { variants };
  } else if (isPlate(b)) {
    // Facing north (the plate's front), fixed to the wall to its south.
    const [x0, y0, z0, x1, y1, z1] = b.box;
    const front = [x0, 16 - y1, x1, 16 - y0];
    models[b.id] = {
      parent: 'minecraft:block/block',
      textures: { plate: jtex(b.tex), particle: jtex(b.tex) },
      elements: [{
        from: [x0, y0, z0], to: [x1, y1, z1],
        faces: {
          north: { uv: front, texture: '#plate' },
          south: { uv: front, texture: '#plate' },
          east: { uv: [x0 + 6, 16 - y1, x0 + 6 + z1 - z0, 16 - y0], texture: '#plate' },
          west: { uv: [x1 - 6 - (z1 - z0), 16 - y1, x1 - 6, 16 - y0], texture: '#plate' },
          up: { uv: [x0 + 6, 16 - y1, x1 - 6, 16 - y1 + z1 - z0], texture: '#plate' },
          down: { uv: [x0 + 6, 16 - y0 - (z1 - z0), x1 - 6, 16 - y0], texture: '#plate' },
        },
      }],
    };
    states = { variants: Object.fromEntries(['north', 'east', 'south', 'west'].map((f, k) => [`facing=${f}`, { model, ...(k ? { y: k * 90 } : {}) }])) };
  }
  return { models, states: states ?? { variants: { '': { model } } } };
}

export { mixCss };
