import { BlockVolume, ItemStack, system, world } from '@minecraft/server';
import { BEINGS, CHARIOT, FLAGS, ITEMS, PLACES, SHIPS, SWARM, THORNY } from './data.js';
import { initial, step } from './sea.js';
import { sail, setupShips } from './ships.js';
import { rally, setupCrew } from './crew.js';
import { inFront, setupShields, testing as shieldTest, wouldBlock } from './shields.js';
import { buildKit, findLanding, raid, setupRaids } from './raids.js';
import { pickGift, setupGods } from './gods.js';
import { setupChariot } from './chariot.js';
import { setupBlocks } from './blocks.js';
import { againstThorns, callHerd, setupHerd } from './herd.js';
import { bite, camouflageFor, dropLoot, raidChest, setupTricks, summonSwarm } from './tricks.js';
import { LOG, NS, safely } from './util.js';

setupShips();
setupCrew();
setupShields();
setupRaids();
setupGods();
setupChariot();
setupBlocks();
setupHerd();
setupTricks();

// ---------------------------------------------------------------- self test

/**
 * Used by tools/bds-test.sh (`scriptevent africa:selftest`), after it has summoned
 * one of every entity: every being, boat and the ox cart can be spawned and every item
 * exists; the dhow sails; a shield blocks a blow from the front (and not from behind);
 * the Elder rallies; a raid finds its landing and comes ashore; the Hut Kit builds its
 * hut with the doorway towards you; the Elder trades; a lion against a thorn hedge is
 * pricked; the Herder's Staff calls a tame cow.
 */
function selfTest() {
  const problems = [];
  const dim = world.getDimension('overworld');
  const at = { x: 0.5, y: -60, z: 20.5 };
  const spawned = {};
  for (const type of [...Object.keys(BEINGS), ...Object.keys(SHIPS), ...FLAGS, `${NS}:${CHARIOT.id}`, `${NS}:${SWARM.id}`]) {
    const e = safely(() => dim.spawnEntity(type, at));
    if (!e?.isValid) problems.push(`could not spawn ${type}`);
    else spawned[type] = e;
  }
  for (const id of ITEMS) {
    try {
      new ItemStack(id, 1);
    } catch {
      problems.push(`missing item ${id}`);
    }
  }
  // The water model: the dhow with full sail picks up speed.
  let s = initial(0);
  const dhow = SHIPS[`${NS}:dhow`];
  for (let t = 0; t < 100; t++) s = step(s, { fwd: 1, side: 0 }, dhow.sea, { floating: true, inWater: false, grounded: false, wind: { yaw: 0, strength: 1 } }).state;
  if (!(s.speed > dhow.sea.top * 0.5)) problems.push(`the dhow only reached ${s.speed}`);

  // Shields: a warrior facing south blocks (sometimes) a poacher in front, never one behind.
  const guard = spawned[`${NS}:maasai_warrior`];
  const poacher = spawned[`${NS}:poacher`];
  if (guard && poacher) {
    safely(() => {
      guard.teleport({ x: 0.5, y: -60, z: 30.5 }, { rotation: { x: 0, y: 0 } });
      poacher.teleport({ x: 0.5, y: -60, z: 32.5 });
    });
    const src = { damagingEntity: poacher };
    if (!inFront(guard, poacher.location)) problems.push('the poacher is not in front of the warrior');
    if (!wouldBlock(guard, src, 0)) problems.push('the warrior did not block a blow from the front');
    if (wouldBlock(guard, src, 0.99)) problems.push('the warrior blocked beyond his chance');
    safely(() => poacher.teleport({ x: 0.5, y: -60, z: 28.5 }));
    if (wouldBlock(guard, src, 0)) problems.push('the warrior blocked a blow from behind');
  }
  if (shieldTest.mode === 'none') problems.push('shields are not set up');

  const elder = spawned[`${NS}:maasai_elder`];
  if (elder && !(safely(() => rally(elder)) >= 1)) problems.push('the Elder did not rally');

  // A raid: a bay of water to the east of a strip of land.
  safely(() => dim.fillBlocks(new BlockVolume({ x: 30, y: -62, z: 40 }, { x: 50, y: -61, z: 60 }), 'minecraft:water'));
  const landing = safely(() => findLanding(dim, { x: 22, y: -60, z: 50 }, { near: 12, far: 24 }));
  if (!landing) problems.push('no raid landing found');
  else {
    const r = safely(() => raid(dim, landing));
    if (!r?.ship?.isValid || r.crew.filter((e) => e.isValid).length !== 4) problems.push('the raid did not come ashore');
    else for (const e of [r.ship, ...r.crew]) safely(() => e.remove());
  }

  // The kit: looking north from (-40, -60, -20), the doorway is 3 ahead at (-40, -60, -23),
  // and in the middle of the hut, three blocks further in, there is room to stand.
  const corner = safely(() => buildKit(dim, { x: -39.5, y: -60, z: -19.5 }, 180));
  if (!corner) problems.push('the Hut Kit built nothing');
  else {
    const door = dim.getBlock({ x: -40, y: -60, z: -23 })?.typeId;
    const beside = dim.getBlock({ x: -41, y: -60, z: -23 })?.typeId;
    if (door !== 'minecraft:air' || beside !== `${NS}:mud_wall`) problems.push(`the hut's doorway is not towards you (${door}, ${beside}; corner ${JSON.stringify(corner)})`);
    // Looking east: the doorway 3 ahead to the east.
    safely(() => buildKit(dim, { x: -39.5, y: -60, z: 30.5 }, 270));
    const east = dim.getBlock({ x: -37, y: -60, z: 30 })?.typeId, eastWall = dim.getBlock({ x: -37, y: -60, z: 29 })?.typeId;
    if (east !== 'minecraft:air' || eastWall !== `${NS}:mud_wall`) problems.push(`turned east, the hut's doorway is not towards you (${east}, ${eastWall})`);
  }

  // The Elder trades from his list.
  for (const [type, b] of Object.entries(BEINGS)) {
    if (!b.gift) continue;
    for (const roll of [0, 0.5, 0.999]) if (!pickGift(b.gift, roll)?.item) problems.push(`${type} gave nothing`);
  }

  // A lion up against a thorn hedge is pricked.
  safely(() => dim.fillBlocks(new BlockVolume({ x: 60, y: -60, z: 0 }, { x: 60, y: -59, z: 0 }), THORNY[0]));
  const lion = safely(() => dim.spawnEntity(`${NS}:lion`, { x: 59.5, y: -60, z: 0.5 }));
  if (lion) {
    safely(() => lion.teleport({ x: 59.6, y: -60, z: 0.5 }));
    if (!againstThorns(lion)) problems.push('a lion against the hedge is not in the thorns');
    safely(() => lion.remove());
  }

  // The Herder's Staff calls a tame cow to its owner.
  const player = world.getPlayers()[0];
  const cow = spawned[`${NS}:ankole_cow`];
  if (player && cow) {
    const tamed = safely(() => cow.getComponent('minecraft:tameable')?.tame(player));
    if (tamed && callHerd(player, 512) < 1) problems.push('the Herder\'s Staff called no cow');
  }

  // A baboon next to a chest of bread takes some and drops it again when hurt.
  safely(() => dim.fillBlocks(new BlockVolume({ x: 70, y: -61, z: 0 }, { x: 74, y: -61, z: 4 }), 'minecraft:stone'));
  safely(() => dim.setBlockType({ x: 72, y: -60, z: 2 }, 'minecraft:chest'));
  const chest = safely(() => dim.getBlock({ x: 72, y: -60, z: 2 }).getComponent('minecraft:inventory').container);
  safely(() => chest.setItem(0, new ItemStack('minecraft:bread', 20)));
  const baboon = safely(() => dim.spawnEntity(`${NS}:baboon`, { x: 71.5, y: -60, z: 2.5 }));
  if (!chest || !baboon) problems.push('no chest or baboon for the raid');
  else {
    const taken = safely(() => raidChest(baboon));
    const left = safely(() => chest.getItem(0)?.amount);
    if (taken?.typeId !== 'minecraft:bread' || taken.amount !== BEINGS[`${NS}:baboon`].thief.stack || left !== 20 - taken.amount) problems.push(`the baboon did not raid the chest (${taken?.typeId} x${taken?.amount}, ${left} left)`);
    if (!safely(() => dropLoot(baboon))) problems.push('the baboon did not drop its loot');
    if (safely(() => dropLoot(baboon))) problems.push('the baboon dropped its loot twice');
    safely(() => baboon.remove());
  }

  // The chameleon goes sandy on sand, brown on wood, green on grass.
  const cham = `${NS}:chameleon`;
  if (camouflageFor(cham, 'minecraft:sand') !== 2 || camouflageFor(cham, 'minecraft:oak_log') !== 1 || camouflageFor(cham, 'minecraft:grass_block') !== 0) problems.push('the chameleon picks the wrong colours');
  const c = spawned[cham];
  safely(() => c?.triggerEvent(`${NS}:skin_2`));

  // A locust swarm over a wheat field eats it.
  safely(() => dim.setBlockType({ x: 8, y: -61, z: -8 }, 'minecraft:farmland'));
  safely(() => dim.setBlockType({ x: 8, y: -60, z: -8 }, 'minecraft:wheat'));
  let ate;
  try { ate = bite(dim, { x: 8.5, y: -60, z: -7.5 }, 0); } catch (e) { problems.push(`bite threw ${e}`); }
  if (ate !== 'minecraft:wheat' || dim.getBlock({ x: 8, y: -60, z: -8 })?.typeId !== 'minecraft:air') problems.push(`the swarm did not eat the wheat (${ate})`);
  let swarm;
  try { swarm = summonSwarm(dim, { x: 8, y: -60, z: -8 }, 6); } catch (e) { problems.push(`summon threw ${e}`); }
  if (!swarm?.isValid) problems.push('no locust swarm came');
  else safely(() => swarm.remove());

  // Events take effect on the next tick: check the chameleon's colour then.
  system.runTimeout(() => {
    const v = safely(() => c?.getComponent('minecraft:variant')?.value);
    if (c && v !== 2) problems.push(`the chameleon did not change colour (${v})`);
    for (const e of Object.values(spawned)) safely(() => e.remove());
    console.log(problems.length ? `${LOG} selftest FAIL: ${problems.join('; ')}` : `${LOG} selftest PASS (shields: ${shieldTest.mode})`);
  }, 2);
}

/**
 * Used by tools/bds-test.sh: `scriptevent africa:structuretest` puts a hut, a manyatta,
 * a waterhole, a poachers' camp and a baobab down and checks a little later that their
 * people and animals have come and their chests are there.
 */
function structureTest() {
  const dim = world.getDimension('overworld');
  const places = [
    { name: 'hut', corner: { x: 40, y: -64, z: -40 } },
    { name: 'manyatta', corner: { x: 60, y: -64, z: -60 } },
    { name: 'waterhole', corner: { x: 100, y: -64, z: -40 } },
    { name: 'camp', corner: { x: 120, y: -64, z: -80 } },
    { name: 'baobab', corner: { x: 20, y: -64, z: -125 } },
  ];
  for (const p of places) {
    const s = world.structureManager.get(`${NS}:${p.name}`);
    if (!s) return console.log(`${LOG} structures FAIL: no ${p.name} structure`);
    world.structureManager.place(s, dim, p.corner);
  }
  let tries = 0;
  const check = system.runInterval(() => {
    const problems = [];
    for (const p of places) {
      const spec = PLACES[p.name], c = p.corner, dy = spec.skirt;
      for (const [id, [x, h, z]] of spec.folk) {
        const found = dim.getEntities({ type: `${NS}:${id}`, location: { x: c.x + x + 0.5, y: c.y + dy + h, z: c.z + z + 0.5 }, maxDistance: 4 });
        if (!found.length) problems.push(`no ${id} in the ${p.name}`);
      }
      if (!spec.chest) continue;
      const [x, h, z] = spec.chest;
      const chest = dim.getBlock({ x: c.x + x, y: c.y + dy + h, z: c.z + z })?.typeId;
      if (chest !== 'minecraft:chest') problems.push(`no chest in the ${p.name} (found ${chest})`);
    }
    if (problems.length && ++tries < 30) return;
    system.clearRun(check);
    console.log(problems.length ? `${LOG} structures FAIL: ${problems.join('; ')}` : `${LOG} structures PASS after ${tries + 1} s`);
  }, 20);
}

/**
 * Used by tools/bds-test.sh: `scriptevent africa:ramtest` drives the dhow at full sail
 * at a stone shore for 15 seconds and checks it stopped with its bow at the land, not in it.
 */
function ramTest() {
  const dim = world.getDimension('overworld');
  dim.fillBlocks(new BlockVolume({ x: -60, y: -62, z: 30 }, { x: -30, y: -61, z: 50 }), 'minecraft:water');
  dim.fillBlocks(new BlockVolume({ x: -29, y: -62, z: 30 }, { x: -20, y: -58, z: 50 }), 'minecraft:stone');
  const ship = dim.spawnEntity(`${NS}:dhow`, { x: -50.5, y: -60, z: 40.5 });
  ship.setRotation({ x: 0, y: -90 });
  let t = 0;
  const run = system.runInterval(() => {
    if (!ship.isValid) {
      system.clearRun(run);
      return console.log(`${LOG} ramtest FAIL: the boat is gone after ${t} ticks`);
    }
    safely(() => sail(ship, { fwd: 1, side: 0, pilot: true }));
    if (++t < 300) return;
    system.clearRun(run);
    const { x, y, z } = ship.location;
    // The bow stops at the shore (x -29), not inside it.
    const ok = [x, y, z].every(Number.isFinite) && x + SHIPS[`${NS}:dhow`].reach < -28.4 && x > -45;
    console.log(ok ? `${LOG} ramtest PASS at ${x.toFixed(1)} ${y.toFixed(1)} ${z.toFixed(1)}` : `${LOG} ramtest FAIL at ${x} ${y} ${z}`);
    safely(() => ship.remove());
  }, 1);
}

system.afterEvents.scriptEventReceive.subscribe((event) => {
  if (event.id === `${NS}:ramtest`) safely(ramTest);
  if (event.id === `${NS}:selftest`) safely(selfTest);
  if (event.id === `${NS}:structuretest`) safely(structureTest);
});

world.afterEvents.worldLoad.subscribe(() => console.log(`${LOG} loaded`));
