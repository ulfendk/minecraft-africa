// The gear of the savanna: the Maasai spear, the simi (the short sword), the rungu (the
// throwing club) and the long Warrior's Spear, the painted shields, the lion-mane
// headdress, the beaded headband and the safari hat, the dugout canoe and the dhow,
// fermented milk in a calabash, ugali and nyama choma, beads, lion claws, the Hut Kit,
// the marula fruit, the Baobab Seed, the Herder's Staff and the ox cart.
// Icons are 16x16 pixel art drawn in code.
//
// Each item has a `kind` that both editions understand:
//   basic, food, sword, shield, ship, hat, drink, apple (the marula fruit), chariot (the
//   ox cart), kit (the hut), tree (the Baobab Seed, which raises a baobab) and staff
//   (the Herder's Staff, which calls your herd to you).
import { NS } from './lib/constants.mjs';
import { hex, mix, pixelIcon, shade } from './lib/texture.mjs';
import { SHIPS } from './vessels.mjs';
import { HELMETS } from './helmets.mjs';
import { BLOCKING, SHIELD_NAMES, SHIELDS, shieldPicture } from './shields.mjs';
import { WALL_SHIELDS } from './blocks.mjs';

const css = (c) => `#${c.slice(0, 3).map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')}`;

const IRON = { W: '#f0f0ec', S: '#b8b8b0', D: '#6a6a66', H: '#7a5230', h: '#4a2e18', R: '#c8261c', B: '#2a5ab8' };

const ICONS = {
  spear: [[
    '..............W.',
    '.............WSW',
    '............WSD.',
    '...........WSD..',
    '..........DD....',
    '.........H......',
    '........H.......',
    '.......R........',
    '......H.........',
    '.....H..........',
    '....H...........',
    '...H............',
    '..D.............',
    '.D..............',
    'D...............',
    '................',
  ], IRON],
  simi: [[
    '................',
    '.............W..',
    '............WS..',
    '...........WSD..',
    '..........WSD...',
    '.........WSD....',
    '........WSD.....',
    '.......WSD......',
    '......WSD.......',
    '.....RSD........',
    '....RhR.........',
    '....hR..........',
    '...hR...........',
    '..hR............',
    '..R.............',
    '................',
  ], IRON],
  rungu: [[
    '................',
    '..........hHh...',
    '.........hHHHh..',
    '.........HHHHH..',
    '.........hHHHh..',
    '..........hHh...',
    '.........H......',
    '........H.......',
    '.......H........',
    '......H.........',
    '.....H..........',
    '....H...........',
    '...B............',
    '..R.............',
    '.H..............',
    '................',
  ], { H: '#6a4426', h: '#3a2414', R: '#c8261c', B: '#2a5ab8' }],
  warrior_spear: [[
    '.............WW.',
    '............WSSW',
    '...........WSSD.',
    '..........WSSD..',
    '..........SDD...',
    '.........DD.....',
    '........R.......',
    '.......B........',
    '......H.........',
    '.....H..........',
    '....H...........',
    '...H............',
    '..D.............',
    '.SD.............',
    'S...............',
    '................',
  ], IRON],
  lion_mane_headdress: [[
    '................',
    '....MMMMMMMM....',
    '...MmMMmMMmMM...',
    '..MMmMMMMmMMMM..',
    '..MMBBBBBBBBMM..',
    '..MMRWRWRWRWMM..',
    '.MMM........MMM.',
    '.MmM........MmM.',
    '.MMM........MMM.',
    '.MmM........MmM.',
    '.MMM........MMM.',
    '..MMM......MMM..',
    '...MmM....MmM...',
    '....MM....MM....',
    '................',
    '................',
  ], { M: '#8a5a24', m: '#5a3410', B: '#2a5ab8', R: '#c8261c', W: '#f4f0e4' }],
  beaded_headband: [[
    '.......F........',
    '.......FF.......',
    '.......FK.......',
    '.......FF.......',
    '.......F........',
    '..RWBWRWBWRWBW..',
    '.WRWBWYYYWBWRWB.',
    '.R....YRY....R..',
    '.W....YYY....W..',
    '.B...........B..',
    '.W...........W..',
    '.R...........R..',
    '.Y...........Y..',
    '................',
    '................',
    '................',
  ], { F: '#f4f0e4', K: '#1a1a1a', R: '#c8261c', W: '#f4f0e4', B: '#2a5ab8', Y: '#e8c020' }],
  safari_hat: [[
    '................',
    '................',
    '................',
    '......KKKK......',
    '.....KKKKKK.....',
    '....KKKKKKKK....',
    '....KKKKKKKK....',
    '....BBBBBBBB....',
    '..KKKKKKKKKKKK..',
    '.KkkkkkkkkkkkkK.',
    '..kkkkkkkkkkkk..',
    '................',
    '................',
    '................',
    '................',
    '................',
  ], { K: '#c8b888', k: '#a89868', B: '#5a3a22' }],
  dugout_canoe: [[
    '................',
    '................',
    '................',
    '................',
    '..........P.....',
    '.........P......',
    '........P.......',
    '.......P........',
    '......pP........',
    '.HHHHHHHHHHHHHH.',
    '.HhhhhhhhhhhhhH.',
    '..HHHHHHHHHHHH..',
    '...HHHHHHHHHH...',
    '..WWWWWWWWWWWW..',
    '.W..W..W..W..W..',
    '................',
  ], { H: '#6a4426', h: '#3a2414', P: '#8a6a3a', p: '#5a3a1e', W: '#4a8ac8' }],
  dhow: [[
    '...........S....',
    '..........SSS...',
    '.........SSSS...',
    '........SSSSS...',
    '.......SSSSSS...',
    '......SSSSSSS...',
    '.....SSSSSSSM...',
    '....SSSSSSSSM...',
    '...SSSSSSSSSM...',
    '..........M.M...',
    'H.........M.M..H',
    '.HHHHHHHHHHHHHH.',
    '..HhhhhhhhhhhH..',
    '...HHHHHHHHHH...',
    '..WWWWWWWWWWWW..',
    '.W..W..W..W..W..',
  ], { S: '#f0ead8', M: '#6a4426', H: '#7a4a26', h: '#4a2a14', W: '#2a6aa8' }],
  calabash_milk: [[
    '................',
    '.......SS.......',
    '.......CC.......',
    '......CBBC......',
    '.....CBRBBC.....',
    '.....CBBBBC.....',
    '......CCCC......',
    '.....CccccC.....',
    '....CccccccC....',
    '...CccRcRcccC...',
    '...CcRcRcRccC...',
    '...CccccccccC...',
    '....CccccccC....',
    '.....CCCCCC.....',
    '................',
    '................',
  ], { S: '#3a2414', C: '#6a4426', c: '#c89a48', B: '#d8b060', R: '#c8261c' }],
  ugali: [[
    '................',
    '................',
    '................',
    '................',
    '......WWWW......',
    '.....WwWWWW.....',
    '....WWWWWwWW....',
    '....WWwWWWWW....',
    '...WWWWWWWWWW...',
    '.PPPPPPPPPPPPPP.',
    '.PpppppppppppPP.',
    '..PPPPPPPPPPPP..',
    '................',
    '................',
    '................',
    '................',
  ], { W: '#f4f0e0', w: '#d8d0b8', P: '#8a5a32', p: '#6a4426' }],
  nyama_choma: [[
    '................',
    '.............S..',
    '............S...',
    '.....MMM...S....',
    '....MmMMM.S.....',
    '...MMMMmMS......',
    '...MmMMMSM......',
    '....MMMSMM......',
    '.....MSMMmM.....',
    '....SMMMmMM.....',
    '...S.MMMMM......',
    '..S...MMM.......',
    '.S..............',
    'S...............',
    '................',
    '................',
  ], { M: '#8a3a1e', m: '#5a2410', S: '#b8b8b0' }],
  beads: [[
    '................',
    '................',
    '.....RRWWBB.....',
    '....Y......Y....',
    '...R........G...',
    '..W..........W..',
    '..B..........R..',
    '..W..........Y..',
    '..R..........W..',
    '...G........B...',
    '....Y......R....',
    '.....WWBBRR.....',
    '................',
    '................',
    '................',
    '................',
  ], { R: '#c8261c', W: '#f4f0e4', B: '#2a5ab8', Y: '#e8c020', G: '#2a8a3a' }],
  lion_claw: [[
    '................',
    '................',
    '.........WW.....',
    '........WWWW....',
    '.......WWW.W....',
    '......WWW.......',
    '.....WWW........',
    '....WWWW........',
    '....WWWW........',
    '....WWWw........',
    '.....Www........',
    '......ww........',
    '................',
    '................',
    '................',
    '................',
  ], { W: '#f0e8d4', w: '#b8a888' }],
  hut_kit: [[
    '................',
    '.......TT.......',
    '......TTTT......',
    '.....TTTTTT.....',
    '....TtTTtTTT....',
    '...TTTTTTtTTT...',
    '..TTtTTTTTTtTT..',
    '.TTTTTTTTTTTTTT.',
    '...MMMMMMMMMM...',
    '...MmMMDDMMmM...',
    '...MMMMDDMMMM...',
    '...MMmMDDMMmM...',
    '...MMMMDDMMMM...',
    '.GGGGGGGGGGGGGG.',
    '................',
    '................',
  ], { T: '#d8b05a', t: '#a8803a', M: '#8a5a36', m: '#6a4426', D: '#2a1a10', G: '#6a8a2a' }],
  marula_fruit: [[
    '................',
    '........S.......',
    '.......SL.......',
    '......L.LL......',
    '.....YYYY.......',
    '....YyYYYY......',
    '...YYYYYYYY.....',
    '...YyYYYYYY.....',
    '...YYYYYYoY.....',
    '...YYYYYoYY.....',
    '....YYYYYY......',
    '.....YYYY.......',
    '................',
    '................',
    '................',
    '................',
  ], { S: '#5a3a1e', L: '#4a8a2a', Y: '#e8c838', y: '#fff0a0', o: '#c89a28' }],
  ox_cart: [[
    '................',
    '................',
    '...........HHH..',
    '..HHHHHHHH.HHH..',
    '..HhhhhhhH.HH...',
    '..HHHHHHHHHHH...',
    '..WW.....WW.....',
    '.WWWW...WWWW....',
    'WW..WW.WW..WW...',
    'W.WW.W.W.WW.W...',
    'WW..WW.WW..WW...',
    '.WWWW...WWWW....',
    '..WW.....WW.....',
    '................',
    '................',
    '................',
  ], { H: '#d8b848', h: '#b89830', W: '#6a4426' }],
  baobab_seed: [[
    '................',
    '................',
    '................',
    '......BBBB......',
    '.....BbBBBB.....',
    '....BBBBBbBB....',
    '....BBbBBBBB....',
    '....BBBBBBbB....',
    '....BbBBBBBB....',
    '....BBBBbBBB....',
    '.....BBBBBB.....',
    '......BBBB......',
    '.......SS.......',
    '................',
    '................',
    '................',
  ], { B: '#a8907a', b: '#7a6a5a', S: '#5a3a1e' }],
  herders_staff: [[
    '............HHH.',
    '...........H...H',
    '...........H...H',
    '............H...',
    '...........H....',
    '..........H.....',
    '.........H......',
    '........B.......',
    '.......H........',
    '......H.........',
    '.....H..........',
    '....H...........',
    '...H............',
    '..H.............',
    '.H..............',
    '................',
  ], { H: '#6a4426', B: '#c8261c' }],
};

// ---------------------------------------------------------------- the items

/** Weapon numbers: damage (fist included), attack speed, durability, tier. */
export const SWORDS = {
  spear: { damage: 7, speed: -2.7, durability: 280, tier: 'iron', repair: 'iron_ingot', enchant: 14 },
  simi: { damage: 6, speed: -2.2, durability: 260, tier: 'iron', repair: 'iron_ingot', enchant: 14 },
  rungu: { damage: 5, speed: -2.0, durability: 200, tier: 'iron', repair: 'stick', enchant: 10 },
  warrior_spear: { damage: 9, speed: -2.6, durability: 1600, tier: 'diamond', repair: 'iron_ingot', enchant: 22 },
};

/** Fermented milk from a calabash: what drinking it does (both editions). */
export const MEAD = { effects: [{ id: 'regeneration', seconds: 10, amplifier: 0 }, { id: 'strength', seconds: 45, amplifier: 0 }, { id: 'saturation', seconds: 1, amplifier: 0 }], hunger: 4 };

/** The marula fruit: what eating it does (both editions); it also takes away every bad effect. */
export const APPLE = { effects: [{ id: 'regeneration', seconds: 15, amplifier: 1 }, { id: 'absorption', seconds: 120, amplifier: 1 }, { id: 'speed', seconds: 60, amplifier: 0 }, { id: 'jump_boost', seconds: 60, amplifier: 0 }], hunger: 6 };

/** Plain food. */
export const FOODS = { ugali: { hunger: 6, saturation: 0.7 }, nyama_choma: { hunger: 9, saturation: 0.9 } };

/** The Herder's Staff: your tamed herd within `radius` blocks comes to you. */
export const STAFF = { radius: 48, cooldown: 3 };

const NAMES = {
  spear: 'Maasai Spear', simi: 'Simi', rungu: 'Rungu', warrior_spear: "Warrior's Spear",
  calabash_milk: 'Calabash of Fermented Milk', ugali: 'Ugali', nyama_choma: 'Nyama Choma', beads: 'Beads', lion_claw: 'Lion Claw',
  hut_kit: 'Hut Kit', marula_fruit: 'Marula Fruit', ox_cart: 'Ox Cart', baobab_seed: 'Baobab Seed', herders_staff: "Herder's Staff",
};

export const items = [
  ...Object.entries(SWORDS).map(([id, s]) => ({ id, kind: 'sword', name: NAMES[id], category: 'equipment', stack: 1, sword: s, icon: pixelIcon(...ICONS[id]) })),
  ...SHIELDS.map((s) => ({ id: s.id, kind: 'shield', design: s.design, name: SHIELD_NAMES[s.design][0], category: 'equipment', stack: 1, icon: shieldPicture(s.design) })),
  ...Object.entries(HELMETS).map(([id, h]) => ({ id, kind: 'hat', name: h.name, category: 'equipment', stack: 1, hat: { armor: h.armor }, icon: pixelIcon(...ICONS[id]) })),
  ...SHIPS.map((s) => ({ id: s.id, kind: 'ship', name: s.name, category: 'equipment', stack: 1, icon: pixelIcon(...ICONS[s.id]) })),
  { id: 'herders_staff', kind: 'staff', name: NAMES.herders_staff, category: 'equipment', stack: 1, staff: STAFF, icon: pixelIcon(...ICONS.herders_staff) },
  { id: 'calabash_milk', kind: 'drink', name: NAMES.calabash_milk, category: 'items', stack: 16, icon: pixelIcon(...ICONS.calabash_milk) },
  ...Object.entries(FOODS).map(([id, food]) => ({ id, kind: 'food', name: NAMES[id], category: 'items', food, icon: pixelIcon(...ICONS[id]) })),
  { id: 'beads', kind: 'basic', name: NAMES.beads, category: 'items', icon: pixelIcon(...ICONS.beads) },
  { id: 'lion_claw', kind: 'basic', name: NAMES.lion_claw, category: 'items', icon: pixelIcon(...ICONS.lion_claw) },
  { id: 'hut_kit', kind: 'kit', name: NAMES.hut_kit, category: 'items', stack: 16, icon: pixelIcon(...ICONS.hut_kit) },
  { id: 'marula_fruit', kind: 'apple', name: NAMES.marula_fruit, category: 'items', stack: 16, icon: pixelIcon(...ICONS.marula_fruit) },
  { id: 'ox_cart', kind: 'chariot', name: NAMES.ox_cart, category: 'equipment', stack: 1, icon: pixelIcon(...ICONS.ox_cart) },
  { id: 'baobab_seed', kind: 'tree', name: NAMES.baobab_seed, category: 'items', stack: 16, icon: pixelIcon(...ICONS.baobab_seed) },
];

export const itemById = Object.fromEntries(items.map((i) => [i.id, i]));

// ---------------------------------------------------------------- recipes

const ref = (name) => (name.includes(':') ? name : `minecraft:${name}`);
const own = (id) => `${NS}:${id}`;

const shaped = (id, pattern, key, { result = own(id), count = 1, name = id } = {}) => ({
  'minecraft:recipe_shaped': {
    description: { identifier: `${NS}:${name}` },
    tags: ['crafting_table'],
    pattern,
    key: Object.fromEntries(Object.entries(key).map(([k, v]) => [k, { item: ref(v) }])),
    result: { item: result, count },
  },
});

const shapeless = (id, ingredients, { result = own(id), count = 1, name = id } = {}) => ({
  'minecraft:recipe_shapeless': {
    description: { identifier: `${NS}:${name}` },
    tags: ['crafting_table'],
    ingredients: ingredients.map((i) => ({ item: ref(i) })),
    result: { item: result, count },
  },
});

/** The dyes that paint a cowhide shield into each design. */
const SHIELD_DYES = { maasai: ['red_dye', 'black_dye'], warrior: ['red_dye', 'white_dye'], nguni: ['black_dye', 'white_dye'] };

export const recipes = [
  shaped('spear', ['  I', ' S ', 'L  '], { I: 'iron_ingot', S: 'stick', L: 'leather' }),
  shaped('simi', [' I', 'IL', 'S '], { I: 'iron_ingot', L: 'leather', S: 'stick' }),
  shaped('rungu', [' L', 'S '], { L: 'acacia_log', S: 'stick' }),
  shapeless('warrior_spear', [own('spear'), 'diamond', own('lion_claw'), own('beads')]),
  shaped('cowhide_shield', ['LSL', 'LSL', ' L '], { L: 'leather', S: 'stick' }),
  ...SHIELDS.filter((s) => s.design !== 'cowhide').map((s) => shapeless(s.id, [own('cowhide_shield'), ...SHIELD_DYES[s.design]])),
  shaped('lion_mane_headdress', ['CLC', 'L L'], { C: own('lion_claw'), L: 'leather' }),
  shaped('beaded_headband', ['BFB'], { B: own('beads'), F: 'feather' }),
  shaped('safari_hat', [' W ', 'WWW'], { W: 'yellow_wool' }),
  shaped('dugout_canoe', ['L L', 'LLL'], { L: 'acacia_log' }),
  shaped('dhow', [' W ', 'SWS', 'PPP'], { W: 'white_wool', S: 'stick', P: 'acacia_planks' }),
  shaped('herders_staff', ['  S', ' S ', 'S  '], { S: 'stick' }),
  shapeless('calabash_milk', ['milk_bucket', 'glass_bottle', 'glass_bottle', 'glass_bottle'], { count: 3 }),
  shapeless('ugali', ['wheat', 'wheat', 'water_bucket'], { count: 2 }),
  shapeless('nyama_choma', ['cooked_beef', 'charcoal']),
  shapeless('beads', ['clay_ball', 'red_dye', 'blue_dye', 'white_dye'], { count: 8 }),
  shaped('hut_kit', [' T ', 'TMT', 'MMM'], { T: own('thatch'), M: own('mud_wall') }),
  shaped('ox_cart', ['L L', 'PHP', 'W W'], { L: 'lead', P: 'acacia_planks', H: 'hay_block', W: 'acacia_log' }),
  // The building blocks.
  shaped('thatch', ['WW', 'WW'], { W: 'wheat' }, { count: 2 }),
  shapeless('mud_wall', ['mud', 'mud', 'wheat'], { count: 2 }),
  shaped('wattle_wall', ['SSS', 'SSS'], { S: 'stick' }, { count: 2 }),
  shaped('thorn_hedge', ['SCS', 'CSC', 'SCS'], { S: 'stick', C: 'cactus' }, { count: 4 }),
  shapeless('ochre_clay', ['clay_ball', 'clay_ball', 'red_dye'], { count: 2 }),
  shapeless('shuka_cloth', ['red_wool', 'blue_dye']),
  shapeless('baobab_bark', ['acacia_log', 'bone_meal'], { count: 2 }),
  shapeless('baobab_leaves', ['acacia_leaves', 'bone_meal']),
  ...WALL_SHIELDS.map((d) => shapeless(`${d}_wall_shield`, [own(`${d}_shield`)])),
];

// ---------------------------------------------------------------- Bedrock

/** Bedrock item JSON. */
export function buildItem(item) {
  const c = {
    'minecraft:icon': `${NS}_${item.id}`,
    'minecraft:display_name': { value: `item.${NS}:${item.id}.name` },
    'minecraft:max_stack_size': item.stack ?? 64,
  };
  if (item.kind === 'sword') {
    const s = item.sword;
    c['minecraft:hand_equipped'] = { value: true };
    c['minecraft:damage'] = { value: s.damage - 1 };
    c['minecraft:durability'] = { max_durability: s.durability };
    c['minecraft:enchantable'] = { slot: 'sword', value: s.enchant };
    c['minecraft:repairable'] = { repair_items: [{ items: [ref(s.repair)], repair_amount: Math.round(s.durability / 4) }] };
    c['minecraft:can_destroy_in_creative'] = { value: false };
  }
  if (item.kind === 'shield') {
    // Carried in either hand; scripts/shields.js blocks blows from the front while you sneak.
    c['minecraft:allow_off_hand'] = { value: true };
    c['minecraft:hand_equipped'] = { value: true };
    c['minecraft:durability'] = { max_durability: BLOCKING.durability };
    c['minecraft:repairable'] = { repair_items: [{ items: ['minecraft:leather'], repair_amount: 84 }] };
    c['minecraft:enchantable'] = { slot: 'all', value: 1 };
    c['minecraft:can_destroy_in_creative'] = { value: false };
  }
  if (item.kind === 'ship') {
    c['minecraft:entity_placer'] = { entity: `${NS}:${item.id}`, use_on: ['minecraft:water', 'minecraft:flowing_water'] };
    c['minecraft:liquid_clipped'] = { value: true };
  }
  if (item.kind === 'hat') c['minecraft:wearable'] = { slot: 'slot.armor.head', protection: item.hat.armor };
  if (item.kind === 'staff') {
    c['minecraft:hand_equipped'] = { value: true };
    c['minecraft:cooldown'] = { category: `${NS}_staff`, duration: item.staff.cooldown };
  }
  if (item.kind === 'chariot') c['minecraft:entity_placer'] = { entity: `${NS}:${item.id}` };
  if (item.kind === 'apple') {
    // The marula fruit: eaten, it heals and strengthens.
    c['minecraft:food'] = { nutrition: APPLE.hunger, saturation_modifier: 1.2, can_always_eat: true };
    c['minecraft:use_animation'] = 'eat';
    c['minecraft:use_modifiers'] = { use_duration: 1.6, movement_modifier: 0.35 };
    c['minecraft:glint'] = { value: true };
  }
  if (item.kind === 'food') {
    c['minecraft:food'] = { nutrition: item.food.hunger, saturation_modifier: item.food.saturation };
    c['minecraft:use_animation'] = 'eat';
    c['minecraft:use_modifiers'] = { use_duration: 1.6, movement_modifier: 0.35 };
  }
  if (item.kind === 'drink') {
    c['minecraft:food'] = { nutrition: MEAD.hunger, saturation_modifier: 0.3, can_always_eat: true, using_converts_to: 'minecraft:glass_bottle' };
    c['minecraft:use_animation'] = 'drink';
    c['minecraft:use_modifiers'] = { use_duration: 1.6, movement_modifier: 0.35 };
  }
  return {
    format_version: '1.21.90',
    'minecraft:item': {
      description: { identifier: `${NS}:${item.id}`, menu_category: { category: item.category ?? 'items' } },
      components: c,
    },
  };
}

/** Lighter or darker version of a colour, for callers drawing their own icons. */
export const tint = (c, k) => css(k > 1 ? mix(hex(c), hex('#ffffff'), k - 1) : shade(hex(c), k));
