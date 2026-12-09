// Checks on the shared specs (node --test): every item can be crafted or is found
// somewhere, every recipe ingredient exists, loot points at real items, and the
// numbers the two editions share make sense.
import { test } from 'node:test';
import assert from 'node:assert/strict';

import { CREATURES } from '../src/creatures/index.mjs';
import { items, itemById, recipes } from '../src/items.mjs';
import { BAOBAB, baobabLayout, CAMP, campLayout, CHEST_TABLES, HUT, hutLayout, KIT_HUT, kitLayout, MANYATTA, manyattaLayout, WATERHOLE, waterholeLayout } from '../src/structures.mjs';
import { blocks } from '../src/blocks.mjs';
import { BLOCKING, shieldColor, SHIELD_DESIGNS } from '../src/shields.mjs';
import { FLAGS, SHIPS } from '../src/vessels.mjs';
import { blockName, LOCALES, itemName, NAMES } from '../src/i18n.mjs';
import { NS } from '../src/lib/constants.mjs';

const own = (id) => id.startsWith(`${NS}:`) && id.slice(NS.length + 1);
const results = new Set(recipes.map((r) => own(Object.values(r)[0].result.item)).filter(Boolean));
const looted = new Set([
  ...CREATURES.flatMap((c) => c.loot.map((l) => own(l.item))),
  ...CREATURES.flatMap((c) => (c.gift?.gives ?? []).map((g) => own(g.item))),
  ...Object.values(CHEST_TABLES).flatMap((t) => [...t.entries, ...(t.always ?? [])].map((l) => own(l.item))),
].filter(Boolean));

test('every item can be crafted or is found', () => {
  for (const i of items) assert.ok(results.has(i.id) || looted.has(i.id), `${i.id} cannot be obtained`);
  for (const b of blocks) assert.ok(results.has(b.id), `block ${b.id} cannot be crafted`);
});

test('recipe ingredients and loot refer to real items of ours', () => {
  for (const r of recipes) {
    const body = Object.values(r)[0];
    const refs = [...Object.values(body.key ?? {}), ...(body.ingredients ?? [])].map((k) => k.item);
    for (const ref of refs) if (own(ref)) assert.ok(itemById[own(ref)] || blocks.some((b) => b.id === own(ref)), `${body.description.identifier} uses unknown ${ref}`);
  }
  for (const c of CREATURES) for (const l of c.loot) if (own(l.item)) assert.ok(itemById[own(l.item)], `${c.id} drops unknown ${l.item}`);
  for (const c of CREATURES) for (const g of c.gift?.gives ?? []) if (own(g.item)) assert.ok(itemById[own(g.item)], `${c.id} gives unknown ${g.item}`);
  for (const c of CREATURES) if (c.gift?.wants && own(c.gift.wants)) assert.ok(itemById[own(c.gift.wants)], `${c.id} wants unknown ${c.gift.wants}`);
  for (const [name, t] of Object.entries(CHEST_TABLES)) for (const l of [...t.entries, ...(t.always ?? [])]) if (own(l.item)) assert.ok(itemById[own(l.item)] || blocks.some((b) => b.id === own(l.item)), `${name} chest has unknown ${l.item}`);
});

test('no two recipes have the same shape and ingredients', () => {
  const seen = new Set();
  for (const r of recipes) {
    const body = Object.values(r)[0];
    const key = JSON.stringify([body.pattern, body.key, body.ingredients && [...body.ingredients.map((i) => i.item)].sort()]);
    assert.ok(!seen.has(key), `${body.description.identifier} repeats another recipe`);
    seen.add(key);
  }
});

test('every being, thing and item has a name in every language', () => {
  for (const locale of LOCALES) {
    for (const c of CREATURES) assert.ok(NAMES[locale][c.id], `${locale}: ${c.id}`);
    for (const t of [...SHIPS, ...FLAGS]) assert.ok(NAMES[locale][t.id], `${locale}: ${t.id}`);
    for (const i of items) assert.ok(itemName(locale, i), `${locale}: ${i.id}`);
    for (const b of blocks) assert.ok(blockName(locale, b), `${locale}: ${b.id}`);
  }
});

test('beings have what their kind, weapon and power need', () => {
  for (const c of CREATURES) {
    if (c.kind === 'companion') assert.ok(c.tame?.items.length, `${c.id}: no taming items`);
    if (c.weapon?.type === 'gun') assert.ok(c.weapon.damage > 0 && c.weapon.range > 0, `${c.id}: gun numbers`);
    if (c.power) assert.ok(c[c.power], `${c.id}: no numbers for power ${c.power}`);
    assert.ok(c.anims.idle && c.anims.walk, `${c.id}: needs idle and walk animations`);
  }
});

test('ships: seats, and the rowed and sailed ones', () => {
  for (const s of SHIPS) {
    assert.ok(s.seats.length >= 2, `${s.id}: seats`);
    assert.ok(s.sea.top > 0 && s.sea.turn > 0, `${s.id}: sea numbers`);
  }
  assert.ok(SHIPS.find((s) => s.id === 'dugout_canoe').sea.rowed);
  const fastest = SHIPS.reduce((a, b) => (b.sea.top > a.sea.top ? b : a));
  assert.equal(fastest.id, 'dhow');
});

test('shields: every design paints rim, boss and face; guards carry real designs', () => {
  for (const d of Object.keys(SHIELD_DESIGNS)) {
    assert.equal(shieldColor(d, 0, 0), shieldColor('cowhide', 0, 0), `${d}: boss`);
    assert.equal(shieldColor(d, 0.62, 0), shieldColor('cowhide', 0.62, 0), `${d}: rim`);
    assert.equal(shieldColor(d, 0, -0.95), shieldColor('cowhide', 0, -0.95), `${d}: rim at the foot`);
    assert.match(shieldColor(d, 0.3, 0.3), /^#[0-9a-f]{6}$/);
  }
  for (const c of CREATURES) if (c.shield) assert.ok(SHIELD_DESIGNS[c.shield], `${c.id}: unknown shield ${c.shield}`);
  assert.ok(BLOCKING.arc > 0 && BLOCKING.arc < 180 && BLOCKING.mobChance > 0 && BLOCKING.mobChance < 1);
});

test('structures: markers for their people and animals, the chests, sizes', () => {
  for (const [name, layout, spec] of [['hut', hutLayout(), HUT], ['manyatta', manyattaLayout(), MANYATTA], ['waterhole', waterholeLayout(), WATERHOLE], ['camp', campLayout(), CAMP], ['baobab', baobabLayout(), BAOBAB], ['kit', kitLayout(), KIT_HUT]]) {
    const [sx, sy, sz] = layout.size;
    assert.ok(sx <= 48 && sz <= 48 && sy <= 64, `${name}: too big`);
    const kinds = new Map();
    for (let x = 0; x < sx; x++) for (let y = 0; y < sy; y++) for (let z = 0; z < sz; z++) {
      const k = layout.at(x, y, z);
      if (k) kinds.set(k, (kinds.get(k) ?? 0) + 1);
    }
    for (const [id, [x, h, z]] of spec.folk) {
      assert.equal(layout.at(x, h + spec.skirt, z), `marker_${id}`, `${name}: no marker for ${id} at ${x},${h},${z}`);
    }
    const chests = [...kinds.keys()].filter((k) => k.includes('chest')).reduce((n, k) => n + kinds.get(k), 0);
    assert.equal(chests, spec.chest ? 1 : 0, `${name}: ${chests} chests`);
    if (!spec.chest) continue;
    const [cx, ch, cz] = spec.chest;
    assert.match(layout.at(cx, ch + spec.skirt, cz) ?? '', /chest/, `${name}: no chest at ${spec.chest}`);
  }
});

test('the Elder trades for beads, now and then', () => {
  const elder = CREATURES.find((c) => c.id === 'maasai_elder');
  assert.equal(elder.gift.wants, 'africa:beads');
  assert.ok(elder.gift.gives.length >= 5 && elder.gift.cooldown >= 30);
  assert.equal(elder.power, 'rally');
});

test('the herd: cattle and goats are tamed with wheat, give milk, and the predators hunt them', () => {
  const herd = CREATURES.filter((c) => c.herd);
  assert.deepEqual(herd.map((c) => c.id).sort(), ['ankole_cow', 'goat']);
  for (const c of herd) {
    assert.ok(c.milk && c.kind === 'companion' && c.tame.items.includes('wheat'), `${c.id}`);
    assert.ok(!c.attack, `${c.id} should not fight`);
  }
  const lion = CREATURES.find((c) => c.id === 'lion');
  for (const c of herd) assert.ok(lion.prey.includes(c.id), `lions hunt ${c.id}`);
  for (const c of CREATURES) for (const p of c.prey ?? []) assert.ok(c.attack > 0, `${c.id} hunts but cannot bite`);
});

test('the big game is neutral and strong; the grazers run', () => {
  for (const id of ['elephant', 'cape_buffalo', 'rhino', 'hippo']) {
    const c = CREATURES.find((x) => x.id === id);
    assert.ok(c.kind === 'neutral' && c.attack >= 8 && c.health >= 50, id);
  }
  for (const id of ['giraffe', 'zebra', 'wildebeest']) assert.equal(CREATURES.find((x) => x.id === id).kind, 'passive', id);
});

test('the manyatta: a boma all round with a gate, the kraal in the middle, huts with doorways', () => {
  const l = manyattaLayout(), S = MANYATTA.skirt, c = 17;
  assert.equal(l.at(c, S, c - 16), 'thorns');
  assert.equal(l.at(c, S + 1, c - 16), 'thorns');
  assert.equal(l.at(c, S, c + 16), 'air', 'the gate to the south');
  assert.equal(l.at(c + 5, S, c), 'wattle');
  assert.equal(l.at(c + 5, S + 1, c), 'thorns');
  // The Elder's hut north of the kraal: a doorway towards the middle, thatch on top.
  assert.equal(l.at(c, S, 9), 'air');
  assert.equal(l.at(c, S + 2, 9), 'mud_wall');
  assert.equal(l.at(c, S + 6, 6), 'thatch');
});

test('the waterhole holds water; the baobab has a trunk of bark', () => {
  const w = waterholeLayout();
  assert.equal(w.at(10, WATERHOLE.skirt - 1, 10), 'water');
  const b = baobabLayout();
  assert.equal(b.at(7, BAOBAB.skirt + 4, 7), 'bark');
});

test('the tricksters, the chameleon and the swarm have sane numbers', async () => {
  const { SWARM, SWARM_THING } = await import('../src/swarm.mjs');
  const baboon = CREATURES.find((m) => m.id === 'baboon');
  assert.ok(baboon.opensDoors, 'the baboon opens doors');
  const t = baboon.thief;
  assert.ok(t.reach > 1 && t.reach < 5 && t.chests >= 4 && t.every > 0 && t.stack >= 1 && t.stack <= 64);
  assert.ok(t.hold[0] > 0 && t.hold[1] >= t.hold[0], 'the baboon holds its loot a while');
  const cham = CREATURES.find((m) => m.id === 'chameleon');
  const skins = Object.keys(cham.skins).length;
  for (const c of cham.camouflage) {
    assert.ok(c.variant >= 0 && c.variant <= skins, `camouflage variant ${c.variant} has a skin`);
    assert.doesNotThrow(() => new RegExp(c.blocks));
  }
  assert.ok(new RegExp(cham.camouflage.find((c) => c.variant === 2).blocks).test('minecraft:sand'));
  assert.ok(SWARM.chance >= 50, 'swarms are rare');
  assert.ok(SWARM.life > 30 && SWARM.speed > 0 && SWARM.height >= 2 && SWARM.radius >= 1);
  assert.ok(SWARM_THING.model.bones.every((b) => (b.cubes ?? []).every((c) => c.size.every(Number.isInteger))), 'locust cubes are whole pixels');
});

test('the baboon acts out its thieving, and the client knows when it has loot', async () => {
  const { buildEntity } = await import('../src/lib/behavior.mjs');
  const { buildAnimationControllers } = await import('../src/lib/client.mjs');
  const baboon = CREATURES.find((m) => m.id === 'baboon');
  for (const a of ['snatch', 'rummage', 'screech', 'carry']) assert.ok(baboon.anims[a], `the baboon has a ${a} animation`);
  for (const a of ['snatch', 'rummage', 'screech']) assert.ok(baboon.anims[a].animation_length > 0 && !baboon.anims[a].loop, `${a} plays once`);
  const e = buildEntity(baboon)['minecraft:entity'];
  assert.equal(e.description.properties['africa:laden'].client_sync, true);
  assert.equal(e.events['africa:laden'].set_property['africa:laden'], true);
  assert.equal(e.events['africa:unladen'].set_property['africa:laden'], false);
  const move = buildAnimationControllers(baboon).animation_controllers['controller.animation.africa.baboon.move'];
  assert.deepEqual(move.states.carrying.animations, ['carry']);
  // No one else carries loot.
  for (const m of CREATURES.filter((c) => !c.thief)) assert.ok(!m.anims.carry && !buildEntity(m)['minecraft:entity'].description.properties, `${m.id} has no loot`);
});
