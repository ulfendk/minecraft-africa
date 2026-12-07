// The places of the savanna, one layout each for both editions (tools/structure.mjs
// writes a Bedrock .mcstructure and a Java template):
//  - the Hut: a round hut of mud and wattle under a cone of thatch, a fire outside; a
//    Maasai warrior lives there.
//  - the Manyatta: a Maasai village. A ring of huts inside a thorn boma, the cattle kraal
//    in the middle; the Elder, warriors, cattle and goats live there.
//  - the Waterhole: a pool under an acacia tree where zebras, wildebeest and giraffes drink.
//  - the Poachers' Camp: a tent, crates and a fire - and the poachers.
//  - the Baobab: a great baobab tree. A Baobab Seed raises one in front of you.
//  - the Kit: the hut the Hut Kit builds.
// Coordinates: x east, y up, z south. Layouts give a kind of block (BLOCKS in
// tools/structure.mjs) or null to leave the world as it is.
//
// Structures can't bring mobs with them on Bedrock, so marker blocks stand where the
// people and the animals are: when a player first comes near, each calls up its being
// and is gone (scripts/crew.js). The Java templates have them in them.

/** A small deterministic hash in [0, 1) so a place is the same every build. */
function hash(x, y, z) {
  let h = (x * 374761393 + y * 668265263 + z * 2147483647) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

const folkMap = (spec) => new Map(spec.folk.map(([id, [x, h, z]]) => [`${x},${h},${z}`, id]));

/**
 * A round hut centred on (cx, cz): mud walls `wallH` high and `r` out, a cone of thatch
 * overhanging by one, a doorway two high in the wall facing `door` ([dx, dz]).
 * Returns the block kind at (x, h, z), or undefined outside the hut.
 */
export function roundHut(cx, cz, { r = 3, wallH = 3, door = [0, 1], wall = 'mud_wall' } = {}) {
  // The doorway: the one wall block nearest the point where the door faces.
  const doorX = Math.round(cx + door[0] * r), doorZ = Math.round(cz + door[1] * r);
  return (x, h, z) => {
    const dx = x - cx, dz = z - cz, d = Math.hypot(dx, dz);
    if (h < 0) return undefined;
    if (h < wallH) {
      if (x === doorX && z === doorZ) return h < 2 ? 'air' : wall;
      if (d >= r - 0.5 && d < r + 0.5) {
        // A band of ochre round the wall, under the eaves.
        return h === wallH - 1 && (x + z) % 3 === 0 ? 'ochre' : wall;
      }
      if (d < r - 0.5) return 'air';
      return undefined;
    }
    // The roof: a cone, one wider than the wall at the eaves, rising to a point.
    const rr = r + 1 - (h - wallH) * 1.1;
    if (rr < -0.2) return undefined;
    if (d < rr + 0.5) return d > rr - 0.9 || rr < 0.8 ? 'thatch' : 'air';
    return undefined;
  };
}

// ---------------------------------------------------------------- the hut

export const HUT = {
  size: [13, 0, 13],
  skirt: 2,
  clear: 9,
  bedrockChance: 140,
  javaSpacing: 26,
  javaSeparation: 9,
  chest: [5, 0, 5],
  folk: [['maasai_warrior', [7, 0, 7]]],
};

export function hutLayout() {
  const H = HUT;
  const [sx, , sz] = H.size;
  const S = H.skirt, sy = S + H.clear;
  const folk = folkMap(H);
  const hut = roundHut(6, 6, { r: 3, wallH: 3 });
  const at = (x, y, z) => {
    const h = y - S;
    if (h < 0) return h === -1 ? (Math.hypot(x - 6, z - 6) < 3 ? 'ochre' : 'coarse_dirt') : 'dirt';
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    if (h === 0 && x === H.chest[0] && z === H.chest[2]) return 'hut_chest_south';
    if (h === 0 && x === 7 && z === 4) return 'shuka';
    const k = hut(x, h, z);
    if (k) return k;
    // A shield on the wall by the door, a fire and a log outside.
    if (h === 1 && x === 8 && z === 9) return 'shield_maasai_north';
    if (h === 0 && x === 9 && z === 11) return 'campfire';
    if (h === 0 && x === 2 && z === 10) return 'acacia_log_x';
    return h < H.clear - 1 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the manyatta

export const MANYATTA = {
  size: [35, 0, 35],
  skirt: 2,
  clear: 9,
  bedrockChance: 500,
  javaSpacing: 44,
  javaSeparation: 18,
  // The Elder's chest, in the hut north of the kraal.
  chest: [17, 0, 5],
  folk: [
    ['maasai_elder', [17, 0, 10]],
    ['maasai_warrior', [17, 0, 29]],
    ['maasai_warrior', [9, 0, 17]],
    ['maasai_warrior', [25, 0, 17]],
    ['ankole_cow', [15, 0, 16]],
    ['ankole_cow', [19, 0, 16]],
    ['ankole_cow', [17, 0, 19]],
    ['ankole_cow', [15, 0, 19]],
    ['goat', [19, 0, 19]],
    ['goat', [18, 0, 15]],
  ],
};

/** The six huts round the kraal, their doors towards the middle. */
const HUTS = [0, 1, 2, 3, 4, 5].map((k) => {
  const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
  const cx = Math.round(17 + Math.cos(a) * 11), cz = Math.round(17 + Math.sin(a) * 11);
  const d = Math.hypot(17 - cx, 17 - cz);
  return roundHut(cx, cz, { r: 2.6, wallH: 3, door: [(17 - cx) / d, (17 - cz) / d] });
});

export function manyattaLayout() {
  const M = MANYATTA;
  const [sx, , sz] = M.size;
  const S = M.skirt, sy = S + M.clear, c = 17;
  const folk = folkMap(M);
  const at = (x, y, z) => {
    const h = y - S;
    const d = Math.hypot(x - c, z - c);
    if (h < 0) return h === -1 ? (d < 5 ? 'coarse_dirt' : 'grass') : 'dirt';
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    if (h === 0 && x === M.chest[0] && z === M.chest[2]) return 'manyatta_chest_south';
    // The boma: a ring of thorn hedge two high, its gate open to the south.
    if (d >= 15.5 && d < 16.5 && h < 2) return z > c && Math.abs(x - c) <= 1 ? 'air' : 'thorns';
    // The kraal: wattle with thorns on top, a gap to the north.
    if (d >= 4.5 && d < 5.5 && h < 2) return z < c && x === c ? 'air' : h === 0 ? 'wattle' : 'thorns';
    if (h === 0 && x === c && z === c + 2) return 'hay';
    for (const hut of HUTS) {
      const k = hut(x, h, z);
      if (k) return k;
    }
    // The cooking fire by the Elder's hut.
    if (h === 0 && x === c + 3 && z === 10) return 'campfire';
    return h < M.clear - 1 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the waterhole

export const WATERHOLE = {
  size: [21, 0, 21],
  skirt: 3,
  clear: 9,
  bedrockChance: 160,
  javaSpacing: 30,
  javaSeparation: 10,
  chest: null,
  folk: [['zebra', [17, 0, 10]], ['zebra', [16, 0, 14]], ['wildebeest', [4, 0, 16]], ['giraffe', [16, 0, 4]]],
};

/** An acacia: a bare trunk, then a wide flat crown. */
function acacia(tx, tz, { trunk = 5, crown = 3 } = {}) {
  return (x, h, z) => {
    if (x === tx && z === tz && h < trunk) return 'acacia_log';
    const d = Math.hypot(x - tx, z - tz);
    if (h === trunk && d < crown + 0.5) return d < 0.5 ? 'acacia_log' : 'acacia_leaves';
    if (h === trunk + 1 && d < crown - 0.8) return 'acacia_leaves';
    return undefined;
  };
}

export function waterholeLayout() {
  const W = WATERHOLE;
  const [sx, , sz] = W.size;
  const S = W.skirt, sy = S + W.clear, c = 10;
  const folk = folkMap(W);
  const tree = acacia(4, 4);
  const at = (x, y, z) => {
    const h = y - S;
    const d = Math.hypot((x - c) * 1.1, z - c);
    if (h < 0) {
      if (d < 5) return h === -S ? 'mud' : h === -1 && d >= 4 ? 'mud' : 'water';
      if (h === -1) return d < 6.5 ? 'mud' : 'grass';
      return 'dirt';
    }
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    const k = tree(x, h, z);
    if (k) return k;
    return h < W.clear - 1 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the poachers' camp

export const CAMP = {
  size: [15, 0, 15],
  skirt: 1,
  clear: 7,
  bedrockChance: 320,
  javaSpacing: 36,
  javaSeparation: 14,
  chest: [6, 0, 4],
  folk: [['poacher', [10, 0, 9]], ['poacher', [4, 0, 11]], ['poacher', [12, 0, 3]]],
};

export function campLayout() {
  const C = CAMP;
  const [sx, , sz] = C.size;
  const S = C.skirt, sy = S + C.clear;
  const folk = folkMap(C);
  const at = (x, y, z) => {
    const h = y - S;
    if (h < 0) return 'coarse_dirt';
    const who = folk.get(`${x},${h},${z}`);
    if (who) return `marker_${who}`;
    if (h === 0 && x === C.chest[0] && z === C.chest[2]) return 'camp_chest_south';
    // A ridge tent of khaki canvas, open to the south.
    if (x >= 3 && x <= 9 && z >= 3 && z <= 8) {
      const half = 3 - h;
      if (half < 0) return h < C.clear - 1 ? 'air' : null;
      if (Math.abs(x - 6) === half) return 'canvas';
      if (Math.abs(x - 6) < half) return z === 3 ? 'canvas' : 'air';
    }
    // Crates of stolen goods, a fire, a hay bale.
    if (h === 0 && ((x === 11 && z === 6) || (x === 12 && z === 6) || (x === 11 && z === 7))) return 'barrel';
    if (h === 1 && x === 11 && z === 6) return 'barrel';
    if (h === 0 && x === 7 && z === 11) return 'campfire';
    if (h === 0 && x === 2 && z === 2) return 'hay';
    return h < C.clear - 1 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the baobab

export const BAOBAB = {
  size: [15, 0, 15],
  skirt: 1,
  clear: 14,
  bedrockChance: 90,
  javaSpacing: 20,
  javaSeparation: 7,
  chest: null,
  folk: [],
  // A Baobab Seed raises the tree with its middle this far in front of you.
  seedAhead: 8,
};

export function baobabLayout() {
  const B = BAOBAB;
  const [sx, , sz] = B.size;
  const S = B.skirt, sy = S + B.clear, c = 7;
  const at = (x, y, z) => {
    const h = y - S;
    const dx = x - c, dz = z - c, d = Math.hypot(dx, dz);
    if (h < 0) return d < 3 ? 'coarse_dirt' : null;
    // The fat trunk, swelling in the middle.
    const tr = h < 8 ? 2.4 + (h > 1 && h < 6 ? 0.5 : 0) : -1;
    if (d < tr + 0.5) return 'bark';
    // Stubby branches spreading from the top, like roots in the air.
    const along = Math.abs(dx) === Math.abs(dz) || dx === 0 || dz === 0;
    if (h === 8 && along && d < 4.5) return 'bark';
    if (h === 9 && along && d >= 3 && d < 5.5) return 'bark';
    if ((h === 10 || h === 11) && along && d >= 4.5 && d < 6) return 'bark';
    // Clusters of leaves at the branch ends.
    if (h >= 9 && h <= 12 && d < 7.2 && d > 2.5 && hash(x, h, z) < (h === 12 ? 0.35 : 0.7) && !(h === 12 && d > 6)) return 'baobab_leaves';
    if (h >= 9 && h <= 11 && d <= 2.5) return h === 11 && hash(x, h, z) < 0.6 ? 'baobab_leaves' : null;
    return h < 8 ? 'air' : null;
  };
  return { size: [sx, sy, sz], at };
}

// ---------------------------------------------------------------- the kit's hut

/** The hut the Hut Kit builds: its doorway in the middle of its south side. */
export const KIT_HUT = {
  size: [9, 0, 9],
  skirt: 1,
  clear: 8,
  chest: [3, 0, 3],
  door: [4, 7],
  folk: [],
};

export function kitLayout() {
  const K = KIT_HUT;
  const [N, , ] = K.size;
  const S = K.skirt, sy = S + K.clear;
  const hut = roundHut(4, 4, { r: 3, wallH: 3 });
  const at = (x, y, z) => {
    const h = y - S;
    if (h < 0) return Math.hypot(x - 4, z - 4) < 3 ? 'ochre' : 'coarse_dirt';
    if (h === 0 && x === K.chest[0] && z === K.chest[2]) return 'kit_chest_south';
    const k = hut(x, h, z);
    if (k) return k;
    return h < 3 ? 'air' : null;
  };
  return { size: [N, sy, N], at };
}

// ---------------------------------------------------------------- loot

/** The chests' loot, for both editions: { table: { rolls, entries, always? } }. */
export const CHEST_TABLES = {
  hut: {
    rolls: [3, 6],
    entries: [
      { item: 'africa:beads', min: 2, max: 6, weight: 10 },
      { item: 'africa:ugali', min: 2, max: 5, weight: 10 },
      { item: 'africa:calabash_milk', min: 1, max: 3, weight: 6 },
      { item: 'africa:nyama_choma', min: 1, max: 3, weight: 6 },
      { item: 'wheat', min: 2, max: 8, weight: 8 },
      { item: 'leather', min: 1, max: 4, weight: 6 },
      { item: 'africa:rungu', min: 1, max: 1, weight: 3 },
      { item: 'africa:spear', min: 1, max: 1, weight: 2 },
      { item: 'africa:cowhide_shield', min: 1, max: 1, weight: 2 },
      { item: 'africa:herders_staff', min: 1, max: 1, weight: 2 },
      { item: 'africa:hut_kit', min: 1, max: 1, weight: 1 },
    ],
  },
  manyatta: {
    rolls: [5, 8],
    always: [{ item: 'africa:beads', min: 4, max: 10 }],
    entries: [
      { item: 'africa:calabash_milk', min: 2, max: 4, weight: 10 },
      { item: 'africa:ugali', min: 2, max: 6, weight: 10 },
      { item: 'africa:shuka_cloth', min: 2, max: 6, weight: 6 },
      { item: 'africa:beaded_headband', min: 1, max: 1, weight: 4 },
      { item: 'africa:lion_mane_headdress', min: 1, max: 1, weight: 2 },
      { item: 'africa:maasai_shield', min: 1, max: 1, weight: 3 },
      { item: 'africa:simi', min: 1, max: 1, weight: 3 },
      { item: 'africa:herders_staff', min: 1, max: 1, weight: 3 },
      { item: 'africa:marula_fruit', min: 1, max: 2, weight: 3 },
      { item: 'africa:baobab_seed', min: 1, max: 1, weight: 1 },
      { item: 'africa:ox_cart', min: 1, max: 1, weight: 1 },
    ],
  },
  camp: {
    rolls: [4, 7],
    always: [{ item: 'iron_ingot', min: 2, max: 5 }],
    entries: [
      { item: 'africa:simi', min: 1, max: 1, weight: 4 },
      { item: 'africa:safari_hat', min: 1, max: 1, weight: 3 },
      { item: 'leather', min: 2, max: 6, weight: 8 },
      { item: 'bone', min: 2, max: 6, weight: 6 },
      { item: 'africa:lion_claw', min: 1, max: 2, weight: 4 },
      { item: 'gold_ingot', min: 1, max: 3, weight: 4 },
      { item: 'emerald', min: 1, max: 4, weight: 4 },
      { item: 'africa:warrior_spear', min: 1, max: 1, weight: 1 },
      { item: 'africa:dhow', min: 1, max: 1, weight: 1 },
    ],
  },
  kit: {
    rolls: [1, 2],
    entries: [
      { item: 'africa:ugali', min: 1, max: 3, weight: 4 },
      { item: 'africa:beads', min: 1, max: 3, weight: 3 },
      { item: 'wheat', min: 2, max: 4, weight: 2 },
    ],
  },
};

/** How the Hut Kit puts its hut down: this far in front of you, doorway towards you. */
export const KIT = { ahead: 3 };

/**
 * Raids: now and then on a night by the water, a poachers' dhow comes ashore near a player
 * and its crew attack. Checked every `every` seconds at night for each player in the
 * Overworld; a raid comes with chance 1 in `chance`, and then not again for that player
 * for `cooldown` minutes.
 */
export const RAID = {
  every: 30, chance: 40, cooldown: 40,
  near: 22, far: 44, // how far from the player the boat lands
  ship: 'dhow',
  crew: ['poacher', 'poacher', 'poacher', 'poacher'],
};
