// The ox cart and any mount run on the ground by their own controls (the entities'
// input_ground_controlled). The script only tells the driver how, and lets a player who
// hits the cart while sneaking pick it up again.
import { ItemStack, system, world } from '@minecraft/server';
import { BEINGS, CHARIOT } from './data.js';
import { NS, safely, tell } from './util.js';
import { ridersOf } from './ships.js';

const TYPE = `${NS}:${CHARIOT.id}`;

export function setupChariot() {
  // A word to whoever takes the reins.
  const seen = new Map();
  system.runInterval(() => {
    for (const player of world.getPlayers()) {
      const on = safely(() => player.getComponent('minecraft:riding')?.entityRidingOn);
      const id = on?.typeId === TYPE ? 'chariot' : BEINGS[on?.typeId]?.mount ? 'camel' : null;
      if (id && seen.get(player.id) !== on.id) tell(player, `${NS}.${id}`);
      seen.set(player.id, id ? on.id : undefined);
    }
  }, 10);

  world.afterEvents.entityHitEntity.subscribe(({ damagingEntity: player, hitEntity: chariot }) => {
    if (player?.typeId !== 'minecraft:player' || chariot?.typeId !== TYPE || !player.isSneaking) return;
    safely(() => {
      if (ridersOf(chariot).length) return;
      const at = chariot.location;
      chariot.remove();
      player.dimension.spawnItem(new ItemStack(TYPE, 1), at);
    });
  });
}
