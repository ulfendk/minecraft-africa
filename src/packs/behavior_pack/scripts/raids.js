// Raids: now and then on a night by the water, a poachers' dhow comes ashore near a player
// and its crew attack. The dhow stays where it landed - beat the crew and it is yours.
// The Hut Kit is here too: it builds a hut in front of you, its doorway towards you.
import { Difficulty, StructureRotation, system, world } from '@minecraft/server';
import { KIT, PLACES, RAID } from './data.js';
import { isCreative, isWater, NS, safely, takeItems, tell } from './util.js';
import { settleArea } from './blocks.js';

/** The top block at (x, z), water included (getTopmostBlock looks through liquids). */
function top(dim, x, z) {
  let b = safely(() => dim.getTopmostBlock({ x, z }));
  for (let k = 0; b && k < 64; k++) {
    const up = safely(() => b.above());
    if (!up || !isWater(up)) break;
    b = up;
  }
  return b;
}

/**
 * Where a raid can land near `at`: a water block (the boat) with dry land (the crew)
 * a little way towards `at`. Returns { water, land } block locations, or null.
 */
export function findLanding(dim, at, { near = RAID.near, far = RAID.far } = {}) {
  const start = Math.floor(Math.random() * 16);
  for (let d = near; d <= far; d += 4) {
    for (let k = 0; k < 16; k++) {
      const a = ((start + k) / 16) * Math.PI * 2;
      const wx = Math.floor(at.x + Math.cos(a) * d), wz = Math.floor(at.z + Math.sin(a) * d);
      const w = top(dim, wx, wz);
      if (!isWater(w)) continue;
      // Is it deep enough for a hull (two blocks of water)?
      if (!isWater(safely(() => w.below()))) continue;
      // Walk towards the player until the water ends.
      for (let s = 1; s <= 14; s++) {
        const lx = Math.floor(wx - Math.cos(a) * s), lz = Math.floor(wz - Math.sin(a) * s);
        const l = top(dim, lx, lz);
        if (!l || isWater(l) || l.isLiquid) continue;
        if (Math.abs(l.location.y - w.location.y) > 4) break;
        return { water: w.location, land: l.location, yaw: (Math.atan2(-(lx - wx), lz - wz) * 180) / Math.PI };
      }
    }
  }
  return null;
}

/** A raid at a landing (see findLanding): the dhow, its crew, a warning. Returns { ship, crew }. */
export function raid(dim, landing) {
  const { water, land, yaw } = landing;
  const ship = dim.spawnEntity(`${NS}:${RAID.ship}`, { x: water.x + 0.5, y: water.y + 1, z: water.z + 0.5 });
  safely(() => ship.setDynamicProperty(`${NS}:raid`, true));
  safely(() => ship.setRotation({ x: 0, y: yaw }));
  const crew = RAID.crew.map((id, k) => {
    const e = dim.spawnEntity(`${NS}:${id}`, { x: land.x + 0.5 + (k % 2), y: land.y + 1, z: land.z + 0.5 + Math.floor(k / 2) });
    safely(() => e.triggerEvent(`${NS}:stay`));
    return e;
  });
  for (const p of dim.getPlayers({ location: land, maxDistance: 96 })) {
    safely(() => p.playSound('raid.horn', { volume: 1.5, pitch: 1.4 }));
    tell(p, `${NS}.raid`);
  }
  return { ship, crew };
}

/** player id -> game tick of their last raid */
const lastRaid = new Map();

function maybeRaid() {
  if (world.getDifficulty() === Difficulty.Peaceful) return;
  const time = world.getTimeOfDay();
  if (time < 13000 || time > 22500) return;
  const now = system.currentTick;
  for (const player of world.getPlayers()) {
    if (player.dimension.id !== 'minecraft:overworld') continue;
    if (now - (lastRaid.get(player.id) ?? -1e9) < RAID.cooldown * 60 * 20) continue;
    if (Math.random() * RAID.chance >= 1) continue;
    const landing = findLanding(player.dimension, player.location);
    if (!landing) continue;
    lastRaid.set(player.id, now);
    safely(() => raid(player.dimension, landing));
  }
}

// ---------------------------------------------------------------- the hut kit

const ROTATIONS = [StructureRotation.None, StructureRotation.Rotate90, StructureRotation.Rotate180, StructureRotation.Rotate270];
/** Which way a player looks: 0 north, 1 east, 2 south, 3 west. */
const facing = (yaw) => ((Math.round((((yaw % 360) + 360) % 360) / 90) % 4) + 2) % 4;
const AHEAD = [[0, -1], [1, 0], [0, 1], [-1, 0]];

/**
 * Builds the kit's hut in front of a player, its doorway (in the middle of its south
 * side, as laid out) towards them. Returns the corner it was placed at.
 */
export function buildKit(dim, at, yaw) {
  const s = world.structureManager.get(`${NS}:kit`);
  if (!s) return null;
  const [sx, , sz] = PLACES.kit.size;
  const f = facing(yaw);
  // Door faces the player: looking north needs no turn; each quarter turn clockwise after that.
  const k = f;
  const door = PLACES.kit.door;
  const turned = [[door[0], door[1]], [sz - 1 - door[1], door[0]], [sx - 1 - door[0], sz - 1 - door[1]], [door[1], sx - 1 - door[0]]][k];
  const [ax, az] = AHEAD[f];
  const target = { x: Math.floor(at.x) + ax * KIT.ahead, z: Math.floor(at.z) + az * KIT.ahead };
  const corner = { x: target.x - turned[0], y: Math.floor(at.y) - PLACES.kit.skirt, z: target.z - turned[1] };
  world.structureManager.place(s, dim, corner, { rotation: ROTATIONS[k] });
  settleArea(dim, corner, PLACES.kit.size);
  return corner;
}

export function setupRaids() {
  system.runInterval(() => safely(maybeRaid), RAID.every * 20);

  world.afterEvents.itemUse.subscribe(({ source: player, itemStack }) => {
    if (itemStack?.typeId !== `${NS}:hut_kit` || player.typeId !== 'minecraft:player') return;
    system.run(() => safely(() => {
      if (!buildKit(player.dimension, player.location, player.getRotation().y)) return;
      if (!isCreative(player)) takeItems(player, `${NS}:hut_kit`, 1);
      tell(player, `${NS}.kit.built`);
    }));
  });
}
