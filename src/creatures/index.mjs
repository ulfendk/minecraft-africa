// Every being in the add-on, in the order they appear in the creative menu and on the website.
import { elder, poacher, warrior } from './people.mjs';
import { ankole, goat, grey } from './cattle.mjs';
import { buffalo, elephant, giraffe, hippo, rhino, wildebeest, zebra } from './game.mjs';
import { cheetah, crocodile, hyena, leopard, lion, lioness } from './predators.mjs';
import { baboon, chameleon } from './wild.mjs';

export const CREATURES = [
  warrior, elder, poacher,
  ankole, goat, grey,
  elephant, buffalo, rhino, hippo, giraffe, zebra, wildebeest,
  baboon, chameleon,
  lion, lioness, leopard, cheetah, hyena, crocodile,
];

export const KINDS = ['hostile', 'neutral', 'passive', 'companion'];
for (const c of CREATURES) {
  if (!KINDS.includes(c.kind)) throw new Error(`${c.id}: unknown kind ${c.kind}`);
  if (c.kind === 'companion' && !c.tame) throw new Error(`${c.id}: companions need tame items`);
  for (const p of c.prey ?? []) if (!CREATURES.some((o) => o.id === p)) throw new Error(`${c.id}: unknown prey ${p}`);
}
