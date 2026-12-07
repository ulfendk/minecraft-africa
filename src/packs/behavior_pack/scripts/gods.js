// The Elder's trading and the gifts of the savanna, the parts entity JSON can't do:
//  - trading: give the Elder what he wants (beads) and he gives you something from the
//    village (once in a while)
//  - the marula fruit heals and strengthens, and takes away every bad effect
//  - a Baobab Seed raises a great baobab in front of you
import { system, world, ItemStack } from '@minecraft/server';
import { APPLE, BEINGS, GEAR, PLACES } from './data.js';
import { isCreative, NS, safely, takeItems, tell } from './util.js';

// ---------------------------------------------------------------- trading

/** Picks a gift from a being's list (by weight). `roll` in [0, 1). */
export function pickGift(gift, roll = Math.random()) {
  const total = gift.gives.reduce((s, g) => s + (g.weight ?? 1), 0);
  let at = roll * total;
  for (const g of gift.gives) {
    at -= g.weight ?? 1;
    if (at < 0) return g;
  }
  return gift.gives[gift.gives.length - 1];
}

const fullId = (id) => (id.includes(':') ? id : `minecraft:${id}`);
const nameOf = (id) => safely(() => ({ translate: new ItemStack(fullId(id)).localizationKey })) ?? { text: id };
const godName = (god) => ({ translate: `entity.${god.typeId}.name` });

/** A player's trade with the Elder. Returns the gift given, or null. */
export function offer(player, god, now = world.getAbsoluteTime()) {
  const being = BEINGS[god.typeId];
  const gift = being?.gift;
  if (!gift) return null;
  const key = `${NS}:gift_${being.id}`;
  const last = safely(() => player.getDynamicProperty(key)) ?? -1e12;
  if (now - last < gift.cooldown * 20) {
    tell(player, `${NS}.gift.wait`, godName(god));
    return null;
  }
  if (gift.wants && !isCreative(player) && !takeItems(player, fullId(gift.wants), 1)) return null;
  const g = pickGift(gift);
  const n = (g.min ?? 1) + Math.floor(Math.random() * ((g.max ?? 1) - (g.min ?? 1) + 1));
  safely(() => player.setDynamicProperty(key, now));
  safely(() => god.dimension.spawnItem(new ItemStack(fullId(g.item), n), { x: player.location.x, y: player.location.y + 0.5, z: player.location.z }));
  safely(() => god.dimension.playSound('random.levelup', god.location, { pitch: 0.8 }));
  safely(() => god.playAnimation(`animation.${NS}.${being.id}.cast`));
  tell(player, `${NS}.gift`, godName(god));
  return g;
}

// ---------------------------------------------------------------- the marula fruit

const BAD = ['poison', 'wither', 'weakness', 'slowness', 'mining_fatigue', 'nausea', 'blindness', 'hunger', 'darkness', 'bad_omen', 'levitation', 'fatal_poison'];

export function useFruit(player) {
  for (const id of BAD) safely(() => player.removeEffect(id));
  for (const e of APPLE.effects) safely(() => player.addEffect(e.id, e.seconds * 20, { amplifier: e.amplifier }));
}

// ---------------------------------------------------------------- the baobab

/** Raises a baobab with its middle `seedAhead` blocks in front of `at` (looking `yaw`). Returns its corner. */
export function raiseBaobab(dim, at, yaw) {
  const s = world.structureManager.get(`${NS}:baobab`);
  if (!s) return null;
  const p = PLACES.baobab;
  const rad = (yaw * Math.PI) / 180;
  const cx = Math.floor(at.x - Math.sin(rad) * p.seedAhead), cz = Math.floor(at.z + Math.cos(rad) * p.seedAhead);
  const corner = { x: cx - Math.floor(p.size[0] / 2), y: Math.floor(at.y) - p.skirt, z: cz - Math.floor(p.size[2] / 2) };
  world.structureManager.place(s, dim, corner);
  return corner;
}

export function setupGods() {
  // Trading with the Elder.
  world.beforeEvents.playerInteractWithEntity.subscribe((event) => {
    const { player, target, itemStack } = event;
    const being = BEINGS[target?.typeId];
    if (!being) return;
    if (being.gift) {
      const wants = being.gift.wants ? fullId(being.gift.wants) : null;
      event.cancel = true;
      system.run(() => safely(() => {
        if (wants && itemStack?.typeId !== wants) return tell(player, `${NS}.gift.wants`, godName(target), nameOf(wants));
        offer(player, target);
      }));
      return;
    }
  });

  // A Baobab Seed raises a baobab.
  world.afterEvents.itemUse.subscribe(({ source: player, itemStack }) => {
    const gear = GEAR[itemStack?.typeId];
    if (gear?.kind !== 'tree' || player.typeId !== 'minecraft:player') return;
    system.run(() => safely(() => {
      if (!raiseBaobab(player.dimension, player.location, player.getRotation().y)) return;
      if (!isCreative(player)) takeItems(player, itemStack.typeId, 1);
      tell(player, `${NS}.seed.grown`);
    }));
  });

  world.afterEvents.itemCompleteUse.subscribe(({ itemStack, source }) => {
    if (GEAR[itemStack?.typeId]?.kind === 'apple') safely(() => useFruit(source));
  });

}
