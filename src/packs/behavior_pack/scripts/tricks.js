// The tricksters and the plagues: baboons that snatch what you hold, raid your chests and
// pick up what lies about (their legs are in the entity: `raider` walks one to a chest,
// `laden` makes it run from players); chameleons that take on the colour of the ground;
// and the rare locust swarm, which drifts over the savanna eating everything green.
// (BeingLogic/Trickster/LocustSwarm do the same on Java.)
import { system, world } from '@minecraft/server';
import { BEINGS, SWARM } from './data.js';
import { isCreative, mayGrief, NS, safely, tell } from './util.js';

const THIEVES = Object.keys(BEINGS).filter((t) => BEINGS[t].thief);
const CHAMELEONS = Object.keys(BEINGS).filter((t) => BEINGS[t].camouflage);
const CONTAINERS = new Set(['minecraft:chest', 'minecraft:barrel', 'minecraft:trapped_chest']);
const chance = (p) => Math.random() < p;

/** Every entity of `type` within `r` blocks of some player, once each. */
function nearPlayers(type, r) {
  const seen = new Map();
  for (const p of world.getPlayers()) {
    for (const e of safely(() => p.dimension.getEntities({ type, location: p.location, maxDistance: r })) ?? []) seen.set(e.id, e);
  }
  return [...seen.values()];
}

// ---------------------------------------------------------------- baboons

const bag = (b) => safely(() => b.getComponent('minecraft:inventory')?.container);
const loot = (b) => safely(() => bag(b)?.getItem(0));
/** Not before this tick does it try another trick (a dynamic property, so the troop forgets on reload). */
const ready = (b, now) => (safely(() => b.getDynamicProperty(`${NS}:next`)) ?? 0) <= now;
const rest = (b, now, seconds) => safely(() => b.setDynamicProperty(`${NS}:next`, now + seconds * 20));

/** Plays one of its one-off animations (snatch, rummage, screech) if it has it. */
export function act(b, name) {
  if (BEINGS[b.typeId]?.anims.includes(name)) safely(() => b.playAnimation(`animation.${NS}.${BEINGS[b.typeId].id}.${name}`));
}

/** The whole troop near `at` screams (they are loud), all but `thief`, who is busy. */
export function uproar(dim, at, thief) {
  const troop = safely(() => dim.getEntities({ location: at, maxDistance: 16, families: ['baboon'] })) ?? [];
  troop.slice(0, 6).forEach((b, k) => system.runTimeout(() => safely(() => {
    if (!b.isValid) return;
    dim.playSound('mob.fox.screech', b.location, { volume: 2.5, pitch: 1.2 + Math.random() * 0.4 });
    if (b.id !== thief?.id) act(b, 'screech');
  }), k * 4));
}

/** It has something: hold it a while, then drop it somewhere else. */
function pocket(b, item, now) {
  const t = BEINGS[b.typeId].thief;
  bag(b)?.setItem(0, item);
  safely(() => b.setDynamicProperty(`${NS}:until`, now + (t.hold[0] + Math.random() * (t.hold[1] - t.hold[0])) * 20));
  safely(() => b.triggerEvent(`${NS}:laden`));
}

/** Drops whatever it carries. */
export function dropLoot(b) {
  const item = loot(b);
  if (!item) return false;
  bag(b)?.setItem(0, undefined);
  safely(() => b.dimension.spawnItem(item, b.location));
  safely(() => b.triggerEvent(`${NS}:unladen`));
  return true;
}

/** Snatches one of what `player` holds. Returns the item, or undefined. */
export function snatch(b, player, now = system.currentTick) {
  const inv = safely(() => player.getComponent('minecraft:inventory')?.container);
  const slot = player.selectedSlotIndex;
  const held = safely(() => inv?.getItem(slot));
  if (!held) return undefined;
  const taken = held.clone();
  taken.amount = 1;
  if (held.amount > 1) {
    held.amount -= 1;
    inv.setItem(slot, held);
  } else inv.setItem(slot, undefined);
  pocket(b, taken, now);
  act(b, 'snatch');
  const away = { x: b.location.x - player.location.x, z: b.location.z - player.location.z };
  const len = Math.hypot(away.x, away.z) || 1;
  safely(() => b.applyImpulse({ x: (away.x / len) * 0.8, y: 0.4, z: (away.z / len) * 0.8 }));
  uproar(b.dimension, b.location, b);
  tell(player, `${NS}.baboon.stole`, { translate: taken.localizationKey });
  return taken;
}

/** At a chest: takes up to `stack` items from one of its stacks. Returns the item, or undefined. */
export function raidChest(b, now = system.currentTick) {
  const t = BEINGS[b.typeId].thief;
  const { x, y, z } = b.location;
  for (let dx = -2; dx <= 2; dx++) for (let dy = -1; dy <= 2; dy++) for (let dz = -2; dz <= 2; dz++) {
    const block = safely(() => b.dimension.getBlock({ x: Math.floor(x) + dx, y: Math.floor(y) + dy, z: Math.floor(z) + dz }));
    if (!block || !CONTAINERS.has(block.typeId)) continue;
    const c = safely(() => block.getComponent('minecraft:inventory')?.container);
    if (!c) continue;
    const full = [...Array(c.size).keys()].filter((i) => c.getItem(i));
    if (!full.length) continue;
    const slot = full[Math.floor(Math.random() * full.length)];
    const stack = c.getItem(slot);
    const n = Math.min(stack.amount, t.stack);
    const taken = stack.clone();
    taken.amount = n;
    if (stack.amount > n) {
      stack.amount -= n;
      c.setItem(slot, stack);
    } else c.setItem(slot, undefined);
    pocket(b, taken, now);
    act(b, 'rummage');
    safely(() => b.dimension.playSound('random.chestopen', block.location));
    uproar(b.dimension, b.location, b);
    for (const p of b.dimension.getPlayers({ location: b.location, maxDistance: 24 })) tell(p, `${NS}.baboon.raided`);
    return taken;
  }
  return undefined;
}

function tricks() {
  const now = system.currentTick;
  const day = (() => { const t = world.getTimeOfDay(); return t < 12000 || t > 23500; })();
  for (const type of THIEVES) {
    const t = BEINGS[type].thief;
    for (const b of nearPlayers(type, 32)) {
      if (!b.isValid) continue;
      if (loot(b)) {
        const until = safely(() => b.getDynamicProperty(`${NS}:until`)) ?? 0;
        // Done with it (it screams and throws it down), or the clock was reset by a reload.
        if (now >= until || until - now > t.hold[1] * 20) {
          if (dropLoot(b)) act(b, 'screech');
        }
        continue;
      }
      // Something lying about?
      const item = safely(() => b.dimension.getEntities({ type: 'minecraft:item', location: b.location, maxDistance: 1.6 }))?.[0];
      const stack = item && safely(() => item.getComponent('minecraft:item')?.itemStack);
      if (stack) {
        safely(() => item.remove());
        pocket(b, stack, now);
        act(b, 'snatch');
        continue;
      }
      if (!ready(b, now)) continue;
      // A hand within reach?
      const player = safely(() => b.dimension.getPlayers({ location: b.location, maxDistance: t.reach }))?.find((p) => !isCreative(p));
      if (player && chance(0.3)) {
        if (snatch(b, player, now)) rest(b, now, t.every);
        continue;
      }
      // Off to raid a chest, by day.
      if (day && chance(0.05)) {
        safely(() => b.triggerEvent(`${NS}:go_raid`));
        rest(b, now, t.every);
        // Gives up if it hasn't got there in half a minute.
        system.runTimeout(() => safely(() => { if (b.isValid && !loot(b)) b.triggerEvent(`${NS}:unladen`); }), 600);
      }
    }
  }
}

// ---------------------------------------------------------------- chameleons

/** Which skin a chameleon takes on over the block `id` (or -1 to keep its colour). */
export function camouflageFor(type, id) {
  const m = BEINGS[type].camouflage.find((c) => new RegExp(c.blocks).test(id));
  return m ? m.variant : -1;
}

function camouflage() {
  for (const type of CHAMELEONS) {
    for (const c of nearPlayers(type, 32)) {
      const { x, y, z } = c.location;
      const below = safely(() => c.dimension.getBlock({ x: Math.floor(x), y: Math.floor(y - 0.2), z: Math.floor(z) })?.typeId) ?? '';
      const v = camouflageFor(type, below);
      if (v < 0) continue;
      if ((safely(() => c.getComponent('minecraft:variant')?.value) ?? 0) !== v) safely(() => c.triggerEvent(`${NS}:skin_${v}`));
    }
  }
}

// ---------------------------------------------------------------- the locust swarm

const SWARM_TYPE = `${NS}:${SWARM.id}`;
const GREEN = /^minecraft:(wheat|carrots|potatoes|beetroot|short_grass|tall_grass|fern|large_fern|sweet_berry_bush|melon_stem|pumpkin_stem|dandelion|poppy|azure_bluet|oxeye_daisy|cornflower|.*_tulip|allium|bush|short_dry_grass|tall_dry_grass)$/;
const LEAVES = /leaves$/;

/** The top block at (x, z), plants included (getTopmostBlock looks through them). */
function topAt(dim, x, z) {
  let b = safely(() => dim.getTopmostBlock({ x, z }));
  for (let k = 0; b && k < 2; k++) {
    const up = safely(() => b.above());
    if (!up || up.isAir) break;
    b = up;
  }
  return b;
}

/** One mouthful under the swarm: what it ate (a block id), or null. */
export function bite(dim, at, radius = SWARM.radius) {
  const x = Math.floor(at.x + (Math.random() * 2 - 1) * radius), z = Math.floor(at.z + (Math.random() * 2 - 1) * radius);
  const b = topAt(dim, x, z);
  if (!b) return null;
  const id = b.typeId;
  if (GREEN.test(id)) {
    // Both halves of a tall plant go.
    const under = safely(() => b.below());
    safely(() => b.setType('minecraft:air'));
    if (under?.typeId === id) safely(() => under.setType('minecraft:air'));
    return id;
  }
  if (LEAVES.test(id) && chance(0.35)) {
    safely(() => b.setType('minecraft:air'));
    return id;
  }
  if (id === 'minecraft:grass_block' && chance(0.12)) {
    safely(() => b.setType('minecraft:dirt'));
    return id;
  }
  return null;
}

/** A swarm appears `d` blocks from `at`, heading for it. */
export function summonSwarm(dim, at, d = SWARM.near) {
  const a = Math.random() * Math.PI * 2;
  const x = at.x + Math.cos(a) * d, z = at.z + Math.sin(a) * d;
  const ground = topAt(dim, Math.floor(x), Math.floor(z));
  const y = (ground?.location.y ?? at.y) + 1 + SWARM.height;
  const s = dim.spawnEntity(SWARM_TYPE, { x, y, z });
  safely(() => s.setDynamicProperty(`${NS}:yaw`, (Math.atan2(at.z - z, at.x - x) * 180) / Math.PI));
  safely(() => s.setDynamicProperty(`${NS}:end`, system.currentTick + SWARM.life * 20));
  for (const p of dim.getPlayers({ location: { x, y, z }, maxDistance: 96 })) {
    tell(p, `${NS}.swarm`);
    safely(() => p.playSound('mob.bee.aggressive', { volume: 1, pitch: 0.5 }));
  }
  return s;
}

/** Flies every swarm a step (every 2 ticks), eats and buzzes (every second), and ends old ones. */
function flySwarms(eat) {
  const now = system.currentTick;
  for (const s of safely(() => world.getDimension('overworld').getEntities({ type: SWARM_TYPE })) ?? []) {
    if (!s.isValid) continue;
    const end = safely(() => s.getDynamicProperty(`${NS}:end`));
    // Its clock was lost (a reload): give it a fresh, shorter life.
    if (end === undefined || end - now > SWARM.life * 20) safely(() => s.setDynamicProperty(`${NS}:end`, now + SWARM.life * 10));
    if (end !== undefined && now >= end) {
      safely(() => s.dimension.spawnParticle('minecraft:basic_smoke_particle', s.location));
      safely(() => s.remove());
      continue;
    }
    let yaw = safely(() => s.getDynamicProperty(`${NS}:yaw`)) ?? Math.random() * 360;
    // Wander, and drift after the nearest player.
    const p = safely(() => s.dimension.getPlayers({ location: s.location, maxDistance: 64, closest: 1 }))?.[0];
    if (p) {
      const want = (Math.atan2(p.location.z - s.location.z, p.location.x - s.location.x) * 180) / Math.PI;
      let d = ((want - yaw + 540) % 360) - 180;
      yaw += d * 0.03;
    }
    yaw += (Math.random() - 0.5) * 8;
    safely(() => s.setDynamicProperty(`${NS}:yaw`, yaw));
    const step = SWARM.speed / 10;
    const x = s.location.x + Math.cos((yaw * Math.PI) / 180) * step, z = s.location.z + Math.sin((yaw * Math.PI) / 180) * step;
    const ground = topAt(s.dimension, Math.floor(x), Math.floor(z));
    const want = (ground?.location.y ?? s.location.y) + 1 + SWARM.height;
    const y = s.location.y + Math.max(-0.3, Math.min(0.3, want - s.location.y));
    safely(() => s.teleport({ x, y, z }, { keepVelocity: false }));
    if (!eat) continue;
    const below = { x, y: y - SWARM.height, z };
    if (mayGrief()) for (let k = 0; k < SWARM.bites; k++) bite(s.dimension, below);
    for (const q of safely(() => s.dimension.getPlayers({ location: { x, y: y - 1, z }, maxDistance: SWARM.radius + 1 })) ?? []) {
      safely(() => q.addEffect('hunger', SWARM.hunger * 20, { amplifier: 1, showParticles: false }));
    }
    if (chance(0.5)) safely(() => s.dimension.playSound('mob.bee.aggressive', s.location, { volume: 3, pitch: 0.5 + Math.random() * 0.2 }));
  }
}

/** Is `at` warm and dry enough for locusts (savanna, desert, badlands)? */
function locustCountry(dim, at) {
  const biome = safely(() => dim.getBiome(at)?.id);
  if (biome) return SWARM.biomes.some((b) => biome.includes(b));
  // No biome lookup: go by the ground.
  const g = safely(() => dim.getBlock({ x: Math.floor(at.x), y: Math.floor(at.y) - 1, z: Math.floor(at.z) })?.typeId) ?? '';
  return /sand|terracotta|coarse_dirt/.test(g);
}

/** player id -> game tick of their last swarm */
const lastSwarm = new Map();

function maybeSwarm() {
  const t = world.getTimeOfDay();
  if (t > 12000 && t < 23500) return;
  const now = system.currentTick;
  for (const player of world.getPlayers()) {
    if (player.dimension.id !== 'minecraft:overworld') continue;
    if (now - (lastSwarm.get(player.id) ?? -1e9) < SWARM.cooldown * 60 * 20) continue;
    if (Math.random() * SWARM.chance >= 1) continue;
    if (!locustCountry(player.dimension, player.location)) continue;
    lastSwarm.set(player.id, now);
    safely(() => summonSwarm(player.dimension, player.location, SWARM.near + Math.random() * (SWARM.far - SWARM.near)));
  }
}

export function setupTricks() {
  system.runInterval(() => safely(tricks), 20);
  system.runInterval(() => safely(camouflage), 20);
  let k = 0;
  system.runInterval(() => safely(() => flySwarms(++k % 10 === 0)), 2);
  system.runInterval(() => safely(maybeSwarm), SWARM.every * 20);

  world.afterEvents.dataDrivenEntityTrigger.subscribe(({ entity, eventId }) => {
    if (eventId !== `${NS}:at_chest`) return;
    system.run(() => safely(() => raidChest(entity)));
  });
  world.afterEvents.entityHurt.subscribe(({ hurtEntity }) => {
    if (!THIEVES.includes(hurtEntity?.typeId)) return;
    safely(() => {
      dropLoot(hurtEntity);
      uproar(hurtEntity.dimension, hurtEntity.location);
    });
  });
  // `/scriptevent africa:swarm`: a swarm comes for you (or for the first player).
  system.afterEvents.scriptEventReceive.subscribe(({ id, sourceEntity }) => {
    if (id !== `${NS}:swarm`) return;
    const p = sourceEntity?.typeId === 'minecraft:player' ? sourceEntity : world.getPlayers()[0];
    if (p) safely(() => summonSwarm(p.dimension, p.location));
  });
}
