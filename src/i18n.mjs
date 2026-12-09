// In-game texts (both editions) and website texts, in English and Danish.
import { NS } from './lib/constants.mjs';
import { SHIELD_NAMES } from './shields.mjs';
import { DA_BLOCKS } from './blocks.mjs';

export const LOCALES = ['en_US', 'da_DK'];

const GAME = {
  en_US: {
    description: 'Maasai villages of thatched huts inside thorn bomas, Ankole cattle to herd and milk, warriors to hire, elephants, buffalo, rhinos, hippos, giraffes, zebras and wildebeest - and the lions, leopards, cheetahs and hyenas that hunt them.',
    egg: (name) => `${name} Spawn Egg`,
  },
  da_DK: {
    description: 'Masai-landsbyer af stråtækte hytter bag tornehegn, ankolekvæg at vogte og malke, krigere at hyre, elefanter, bøfler, næsehorn, flodheste, giraffer, zebraer og gnuer - og løverne, leoparderne, geparderne og hyænerne, der jager dem.',
    egg: (name) => `${name}-spawnæg`,
  },
};

/** Messages, as [English, Danish]. Placeholders are %1$s, %2$s… (both editions read them). */
const MESSAGES = {
  itemGroup: ['Africa', 'Afrika'],
  'hud.ship': ['Sail %1$s · %2$s km/h · wind to the %3$s', 'Sejl %1$s · %2$s km/t · vind mod %3$s'],
  'hud.rowboat': ['%1$s km/h', '%1$s km/t'],
  'hud.beached': ['Aground! Push off into deeper water', 'På grund! Skub ud på dybere vand'],
  'hud.helm': ['At the helm: W more sail · S less sail · A/D steer', 'Ved roret: W mere sejl · S mindre sejl · A/D styr'],
  'hud.oars': ['At the paddle: W paddle · S back · A/D steer', 'Ved pagajen: W pagajér · S bak · A/D styr'],
  blocked: ['Blocked!', 'Pareret!'],
  rally: ['"Stand together!" The Elder calls his warriors!', '"Stå sammen!" Den ældste kalder på sine krigere!'],
  squawk: ['Your parrot squawks a warning!', 'Din papegøje skræpper en advarsel!'],
  perch: ['Your parrot hops onto your shoulder (sneak to let it down)', 'Din papegøje hopper op på din skulder (snig for at sætte den ned)'],
  raid: ['A dhow runs ashore in the dark. Poachers!', 'En dhow går i land i mørket. Krybskytter!'],
  swarm: ['A roar of wings – a locust swarm darkens the sky!', 'En brusen af vinger – en græshoppesværm formørker himlen!'],
  'baboon.stole': ['A baboon snatched your %1$s!', 'En bavian snuppede din %1$s!'],
  'baboon.raided': ['The baboons are into your chest!', 'Bavianerne er i din kiste!'],
  gift: ['%1$s takes your beads and gives you something in return', '%1$s tager imod dine perler og giver dig noget igen'],
  'gift.wait': ['%1$s has traded with you already. Come back later', '%1$s har allerede handlet med dig. Kom igen senere'],
  'gift.wants': ['%1$s will trade for %2$s', '%1$s vil gerne bytte for %2$s'],
  'bind.strong': ['It is too strong to bind. Weaken it first!', 'Den er for stærk til at blive bundet. Svæk den først!'],
  bound: ['Bound - and it is yours', 'Bundet - og den er din'],
  chariot: ['W: drive · A/D and where you look: steer · sneak to get out', 'W: kør · A/D og dit blik: styr · snig for at stige ud'],
  camel: ['W: ride · where you look: steer · sneak to get off', 'W: rid · dit blik: styr · snig for at stige af'],
  'seed.grown': ['A great baobab rises out of the ground!', 'Et stort baobabtræ rejser sig af jorden!'],
  'kit.built': ['A hut!', 'En hytte!'],
  'herd.called': ['You call your herd: %1$s come running', 'Du kalder på din flok: %1$s kommer løbende'],
  'dir.n': ['north', 'nord'], 'dir.ne': ['north-east', 'nordøst'], 'dir.e': ['east', 'øst'], 'dir.se': ['south-east', 'sydøst'],
  'dir.s': ['south', 'syd'], 'dir.sw': ['south-west', 'sydvest'], 'dir.w': ['west', 'vest'], 'dir.nw': ['north-west', 'nordvest'],
};
const INTERACT = { board: ['Board', 'Gå om bord'], ride: ['Ride', 'Rid'], milk: ['Milk', 'Malk'] };

const DA_ITEMS = {
  spear: 'Masaispyd',
  simi: 'Simi',
  rungu: 'Rungu',
  warrior_spear: 'Krigerspyd',
  lion_mane_headdress: 'Løvemanke-hovedpynt',
  beaded_headband: 'Perlepandebånd',
  safari_hat: 'Safarihat',
  dugout_canoe: 'Udhulet kano',
  dhow: 'Dhow',
  herders_staff: 'Hyrdestav',
  calabash_milk: 'Kalebas med syrnet mælk',
  ugali: 'Ugali',
  nyama_choma: 'Nyama choma',
  beads: 'Perler',
  lion_claw: 'Løveklo',
  hut_kit: 'Hyttesæt',
  marula_fruit: 'Marulafrugt',
  ox_cart: 'Oksekærre',
  baobab_seed: 'Baobabfrø',
};

/** Item name in a locale (English names live in src/items.mjs). */
export function itemName(locale, item) {
  if (locale === 'en_US') return item.name;
  if (item.kind === 'shield') return SHIELD_NAMES[item.design][1];
  if (DA_ITEMS[item.id]) return DA_ITEMS[item.id];
  throw new Error(`No Danish name for ${item.id}`);
}

/** Block name in a locale. */
export function blockName(locale, b) {
  if (locale === 'en_US') return b.name;
  const n = b.da ?? DA_BLOCKS[b.id];
  if (!n) throw new Error(`No Danish name for block ${b.id}`);
  return n;
}

/** Names of the beings and things, per locale (the website uses the same). */
export const NAMES = {
  en_US: {
    maasai_warrior: 'Maasai Warrior', maasai_elder: 'Village Elder', poacher: 'Poacher',
    ankole_cow: 'Ankole Cow', goat: 'Village Goat', african_grey: 'African Grey Parrot',
    elephant: 'African Elephant', cape_buffalo: 'Cape Buffalo', rhino: 'White Rhino', hippo: 'Hippopotamus', giraffe: 'Giraffe', zebra: 'Zebra', wildebeest: 'Wildebeest',
    baboon: 'Olive Baboon', chameleon: 'Chameleon', locust_swarm: 'Locust Swarm',
    lion: 'Lion', lioness: 'Lioness', leopard: 'Leopard', cheetah: 'Cheetah', hyena: 'Spotted Hyena', crocodile: 'Nile Crocodile',
    dugout_canoe: 'Dugout Canoe', dhow: 'Dhow', ox_cart: 'Ox Cart',
  },
  da_DK: {
    maasai_warrior: 'Masaikriger', maasai_elder: 'Landsbyens ældste', poacher: 'Krybskytte',
    ankole_cow: 'Ankoleko', goat: 'Landsbyged', african_grey: 'Grå jaco',
    elephant: 'Afrikansk elefant', cape_buffalo: 'Kafferbøffel', rhino: 'Hvidt næsehorn', hippo: 'Flodhest', giraffe: 'Giraf', zebra: 'Zebra', wildebeest: 'Gnu',
    baboon: 'Anubisbavian', chameleon: 'Kamæleon', locust_swarm: 'Græshoppesværm',
    lion: 'Løve', lioness: 'Løvinde', leopard: 'Leopard', cheetah: 'Gepard', hyena: 'Plettet hyæne', crocodile: 'Nilkrokodille',
    dugout_canoe: 'Udhulet kano', dhow: 'Dhow', ox_cart: 'Oksekærre',
  },
};

/** Bedrock .lang entries as [key, value] pairs (tools/java.mjs converts them for Java). */
export function langEntries(locale, { creatures, items, blocks, things, version }) {
  const g = GAME[locale];
  const n = NAMES[locale];
  const k = locale === 'en_US' ? 0 : 1;
  return [
    ['pack.description', `${g.description} v${version}`],
    ...creatures.flatMap((m) => [
      [`entity.${NS}:${m.id}.name`, n[m.id]],
      [`item.spawn_egg.entity.${NS}:${m.id}.name`, g.egg(n[m.id])],
    ]),
    ...things.map((t) => [`entity.${NS}:${t.id}.name`, n[t.id]]),
    ...items.map((i) => [`item.${NS}:${i.id}.name`, itemName(locale, i)]),
    ...blocks.map((b) => [`tile.${NS}:${b.id}.name`, blockName(locale, b)]),
    ...Object.entries(MESSAGES).filter(([key]) => key !== 'itemGroup').map(([key, v]) => [`${NS}.${key}`, v[k]]),
    ...Object.entries(INTERACT).map(([key, v]) => [`action.interact.${NS}.${key}`, v[k]]),
    [`itemGroup.${NS}`, MESSAGES.itemGroup[k]],
  ];
}

// ---------------------------------------------------------------- website

export const LANGUAGES = {
  en: { label: 'English', dir: '', htmlLang: 'en', dateLocale: 'en-GB', locale: 'en_US' },
  da: { label: 'Dansk', dir: 'da', htmlLang: 'da', dateLocale: 'da-DK', locale: 'da_DK' },
};

const en = {
  allMods: 'All our mods',
  name: 'Africa',
  title: 'Africa – Minecraft add-on and mod',
  description: 'Africa for Minecraft Bedrock and Java Edition: find Maasai villages of thatched huts inside thorn bomas, herd and milk long-horned Ankole cattle, hire Maasai warriors with beads, meet elephants, buffalo, rhinos, hippos, giraffes, zebras and wildebeest on the savanna – and keep your herd safe from lions, leopards, cheetahs, hyenas and poachers. Free download.',
  tagline: 'Out on the savanna! Build round huts of mud and thatch behind a thorn boma, herd your long-horned cattle, hire Maasai warriors – and keep the lions, leopards and hyenas away from the herd. Elephants, buffalo, rhinos, hippos, giraffes, zebras and wildebeest roam the grass.',
  download: 'iPad, phone, console & Windows: Bedrock',
  downloadJava: 'Mac & PC: Java Edition',
  which: '<b>Which one do I need?</b> Playing on an <b>iPad</b>, iPhone, Android, Xbox, PlayStation, Switch or Minecraft for Windows? That is <b>Bedrock Edition</b> – take the first download. Playing on a computer with the Minecraft <b>Java Edition</b> launcher (Mac, Windows or Linux)? Take the Java download. Not sure? If you bought Minecraft in the App Store or Google Play, it is Bedrock.',
  bedrockTitle: 'Install on iPad, phone, console or Windows (Bedrock)',
  javaTitle: 'Install on Mac or PC (Java Edition)',
  steps: (link) => [
    `<strong>Download</strong> ${link} on your Windows PC, Android phone or tablet, or iPhone or iPad.`,
    '<strong>Open the file.</strong> Minecraft starts and imports both packs.',
    '<strong>Create or edit a world.</strong> Under <em>Behavior Packs</em>, turn on <em>Africa</em>. The resource pack is added automatically.',
    '<strong>Head for the savanna</strong> – the villages, the waterholes and the big game are there.',
  ],
  javaSteps: (jar, fabric, api, gecko) => [
    `<strong>Install</strong> ${fabric} for Minecraft 26.3.`,
    `<strong>Download</strong> ${jar}, plus ${api} and ${gecko}.`,
    '<strong>Put all three files</strong> in your <em>mods</em> folder and start Minecraft with the Fabric profile.',
    '<strong>Head for the savanna</strong>, or find everything in the <em>Africa</em> creative tab.',
  ],
  serverNote: (bp, rp) => `Running a server? Use the separate ${bp('behavior pack')} and ${rp('resource pack')}. Xbox, PlayStation and Switch can’t import add-ons from files, but you can join a world or Realm that has the add-on.`,
  upgradeTitle: 'Upgrading to a new version',
  upgradeSteps: [
    '<strong>Download the new version</strong> and open the file. A newer version replaces the one you have, and your worlds use it the next time you load them.',
    '<strong>Still running the old version?</strong> (or Minecraft says it is already installed): go to <em>Settings → Storage</em>, delete Africa under both <em>Resource Packs</em> and <em>Behavior Packs</em>, then open the new file again.',
    '<strong>Check the world:</strong> in the world’s <em>Edit</em> screen, under <em>Behavior Packs</em> and <em>Resource Packs</em>, make sure Africa is active. A world you imported or downloaded can carry its own old copy: deactivate it there, save, and activate the new one.',
  ],
  upgradeServer: 'On a server, replace the add-on’s folders in <em>behavior_packs</em> and <em>resource_packs</em> with the new ones and restart it.',
  upgradeJava: 'Delete the old Africa jar from your <em>mods</em> folder and put the new one in its place. Keep only one version in the folder. If the new version needs a newer Fabric API or GeckoLib, update those too.',
  allVersions: 'All versions',
  latestVersion: 'Latest version',
  released: 'released',
  install: 'Install',
  peopleTitle: 'The village and the herd',
  peopleLede: 'Maasai warriors guard the villages and fight anything hostile that comes near. Give one beads and they may follow you. Tame cattle and goats with wheat: they follow you, sit when told to (use them with an empty hand) and give milk (use them with a bucket).',
  gameTitle: 'Big game',
  gameLede: 'The elephant, the buffalo, the rhino and the hippo leave you alone – hurt one, and it charges. The giraffe, the zebra and the wildebeest run.',
  predatorsTitle: 'Predators',
  wildTitle: 'Tricksters and small wonders',
  wildLede: 'Lock your doors when the baboons come. A troop barges in, rears up to snatch what you hold, rummages head-first in your chests and gallops off on three legs with the loot clutched to its chest – screaming all the while. And look closely at the leaves: the chameleon is there, in green, brown or sand.',
  locusts: {
    badge: 'Rare event',
    lede: 'Watch the sky in the dry season. Now and then a cloud of locusts rolls over the savanna, the desert or the badlands, buzzing loud enough to hear long before you see it, and everything green beneath it is gone.',
    alt: 'A locust swarm over a savanna field, the wheat eaten down to the dirt beneath it',
    facts: [
      ['Where and when', 'By day, while you are in a savanna, a desert or the badlands. It comes in from the horizon and drifts after you, a few blocks over the ground.'],
      ['How rare', 'Every {every} seconds there is a 1 in {chance} chance – about once in {minutes} minutes of daytime out there. After one, you get {cooldown} minutes of peace.'],
      ['What it eats', 'Crops, grass, flowers and berry bushes within {radius} blocks, several mouthfuls a second. It strips leaves and leaves bare dirt behind (when mob griefing is on).'],
      ['What it does to you', 'Stand in it and you go hungry: it gives you Hunger as long as you stay inside.'],
      ['How to be rid of it', 'Only you, fire and explosions can scatter it – mobs and other harm pass straight through. Or wait: it moves on after {life} seconds.'],
      ['Call one up', 'On Bedrock, {cmd} sends a swarm for you (cheats on).'],
    ],
  },
  predatorsLede: 'Lions, leopards and hyenas hunt you – and the herds: your cattle and goats, the zebras and the wildebeest. Keep your herd inside a thorn boma, and hire warriors to guard it.',
  kinds: { hostile: 'Hostile', neutral: 'Neutral', passive: 'Peaceful', companion: 'Can be hired', tame: 'Can be tamed', herd: 'Herd: tame & milk', god: 'God', bound: 'Boss – can be bound', mount: 'Can be ridden' },
  whereLabel: 'Where',
  beings: {
    maasai_warrior: ['Villages, huts, and the savanna by day.', 'In a red checked shuka, with long ochre braids, a beaded collar, a long spear and a painted Maasai shield that turns aside blows from the front. Give him beads to hire him: he follows you, sits when told to and fights at your side.'],
    maasai_elder: ['The villages (manyattas).', 'The wise old man of the village, in a blue blanket, with his staff and fly whisk. Bring him beads and he trades: milk, ugali, a Herder’s Staff, a shield, a Hut Kit – now and then a Baobab Seed. Hurt him, and he calls his warriors: every warrior near gets faster and stronger.'],
    poacher: ['The savanna at night, poachers’ camps, and the dhows that come ashore.', 'In khaki with a bush hat and a machete. Poachers go after the elephants and the rhinos – and you, the villagers and the warriors.'],
    ankole_cow: ['The savanna, and the kraal in every village.', 'Red-brown with white patches and huge lyre-shaped horns. Tame it with wheat. Milk it with a bucket. Raise a Herder’s Staff and your herd comes running.'],
    goat: ['The savanna and the villages.', 'White with brown patches, a little beard and curved horns. Tame it with wheat, milk it with a bucket.'],
    african_grey: ['The savanna and the jungle.', 'Grey with a bright red tail. Feed it seeds to tame it: it follows you, sits when told to, and squawks a warning when something hostile comes near. Sneak and use it with an empty hand, and it rides on your shoulder.'],
    elephant: ['The savanna.', 'Three blocks tall, with great ears, a long trunk and tusks. It leaves you alone – but hurt it and it hits harder than anything else on the savanna.'],
    cape_buffalo: ['The savanna, in herds.', 'Black and heavy, its horns meeting in a boss over the brow. Hurt one and it charges.'],
    rhino: ['The savanna.', 'Grey and armoured, with two horns on its nose. Peaceful – until you hurt it.'],
    hippo: ['Rivers, swamps and the savanna.', 'A barrel of a body, eyes and ears on top, a mouth full of tusks. It breathes under water. Don’t make it angry.'],
    giraffe: ['The savanna and the waterholes.', 'Over four blocks tall, patched like a map, with little horns on its head. It runs when hurt.'],
    zebra: ['The savanna and the waterholes, in herds.', 'Striped black and white all over. It runs from you unless you sneak up on it.'],
    wildebeest: ['The savanna and the plains, in big herds.', 'Grey with a black beard and mane and curved horns. It runs from you unless you sneak up on it.'],
    baboon: ['The savanna, in loud troops.', 'Olive-grey with a long dog’s muzzle, a shaggy cape and a crooked tail – and a thief. A baboon opens your doors, snatches what you hold, raids your chests and picks up whatever lies about, then runs off screaming. Hit it and it drops what it took (and the whole troop goes for you).'],
    chameleon: ['The savanna and the jungle, alone.', 'Slow, swivel-eyed and curly-tailed, with a tongue that shoots out after flies. It takes on the colour of what it stands on: green on grass and leaves, brown on wood and earth, sandy on sand.'],
    lion: ['The savanna, day and night.', 'Tawny, with a great dark mane, a scarred face and a tufted tail. It hunts you, the villagers – and the herds. Drops a Lion Claw now and then.'],
    lioness: ['The savanna, in prides of two or three.', 'Lean and quick, without a mane: the lionesses do the hunting. A pride will take your cattle if no warrior is watching. Drops a Lion Claw now and then.'],
    leopard: ['The savanna and the jungle at night.', 'Golden, covered in black rosettes. It hunts alone, at night, and never takes fall damage.'],
    cheetah: ['The savanna by day.', 'Slim, spotted, with black tear lines down its face – the fastest animal on the savanna. It hunts goats, zebras and wildebeest, and fights back if you hurt it.'],
    hyena: ['The savanna at night, in packs.', 'Spotted, with a sloping back and round ears. Hyenas hunt in packs – you, the villagers and the herds.'],
    crocodile: ['Rivers and swamps.', 'Long and low, lying in the water. It breathes under water and bites hard, and takes the zebras and wildebeest that come to drink.'],
  },
  shipsTitle: 'Boats',
  shipsLede: 'Craft a boat and use it on the water. The first seat is at the helm: W sets more sail (or paddles), S takes it in, A and D steer. A sailing boat goes fastest with the wind on the quarter and slowly into it – the wind veers round the compass over a few days. Sneak and hit a boat (when nobody is aboard) to pick it up.',
  ships: {
    dugout_canoe: 'Hollowed out of one acacia trunk. Two seats and a paddle: no wind needed, hold W to paddle.',
    dhow: 'The trading boat of the Swahili coast: four seats, a great slanting lateen sail and a cargo of jars and sacks. The poachers come ashore in them, too.',
  },
  villageTitle: 'The manyatta',
  village: 'A Maasai village: a ring of round huts of mud under cones of thatch, inside a thorn boma two blocks high with one gate to the south. In the middle, the kraal of wattle and thorns, where the cattle and the goats sleep. The Elder lives in the hut to the north, with a chest of good things; warriors guard the gate.',
  placesTitle: 'Places',
  places: [
    ['Manyattas', 'Maasai villages of round thatched huts inside a thorn boma, the cattle kraal in the middle. The Elder, warriors, cattle and goats live there. On Java: /locate structure africa:manyatta.'],
    ['Huts', 'A lone round hut of mud under a cone of thatch, a fire outside, a shield by the door – and a warrior who lives there.'],
    ['Waterholes', 'A muddy pool under an acacia, where zebras, wildebeest and giraffes come to drink.'],
    ['Poachers’ camps', 'A khaki tent, crates of stolen goods and a fire – and three poachers. Their chest is worth the fight.'],
    ['Baobabs', 'Great fat-trunked trees with branches like roots in the air. A Baobab Seed raises one in front of you.'],
    ['Raids', 'On a night by the water, a dhow may run ashore near you with four poachers. Beat them, and the dhow is yours: sneak and hit it to pick it up.'],
    ['The thorn boma', 'The Thorn Boma Hedge pricks anything that pushes against it – lions, hyenas, poachers and you – but never your herd. Build it two high around your kraal.'],
    ['The Hut Kit', 'Builds a round thatched hut in front of you, its doorway towards you, with a chest inside.'],
  ],
  gearTitle: 'Gear',
  gearLede: 'Everything can be crafted. The villages, the camps and the Elder have the best of it.',
  gear: [
    ['Building blocks', 'Thatch, mud walls, woven wattle, red ochre clay, shuka cloth, baobab bark and leaves – and the Thorn Boma Hedge.'],
    ['Maasai shields', 'Tall oval shields of hide: plain cowhide, the Maasai shield in red, black and white, the warrior’s chevrons and the black-and-white Nguni hide. Java: hold it up (use it) to block, like a vanilla shield. Bedrock: carry it in either hand and sneak – blows from the front are blocked. Hang them on your walls too.'],
    ['Weapons', 'The Maasai Spear; the Simi, a short sword; the Rungu, a club; and the Warrior’s Spear – better than diamond, made with a Lion Claw.'],
    ['Headwear', 'The Lion-Mane Headdress, the Beaded Headband with its ostrich feather, and the Safari Hat – all 3D when worn.'],
    ['The Herder’s Staff', 'Raise it, and every animal of your herd within 48 blocks comes running to you.'],
    ['The ox cart', 'A two-wheeled cart with a load of hay, drawn by two humped zebu oxen: climb in and drive.'],
    ['Food', 'Fermented milk in a calabash heals and makes you strong. Ugali, a stiff maize porridge, and nyama choma, roast meat, fill you up. The marula fruit heals, shields you, makes you faster and takes away every bad effect.'],
    ['Beads', 'Hire the warriors and trade with the Elder.'],
  ],
  itemsTitle: 'All the items',
  itemsLede: 'Weapons, shields, headwear, boats, food, the Herder’s Staff, the Hut Kit, the ox cart and the blocks.',
  footerSource: (src, issues) => `Africa is free and open source. ${src('Source code on GitHub')} · ${issues('Report a problem')}`,
  footerLegal: 'Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft. Not affiliated with any film, series or game about Africa either – all the people, places and gear are our own.',
};

const da = {
  allMods: 'Alle vores mods',
  name: 'Afrika',
  title: 'Afrika – tilføjelse og mod til Minecraft',
  description: 'Afrika til Minecraft Bedrock og Java Edition: find masai-landsbyer af stråtækte hytter bag tornehegn, vogt og malk langhornet ankolekvæg, hyr masaikrigere for perler, mød elefanter, bøfler, næsehorn, flodheste, giraffer, zebraer og gnuer på savannen – og pas på din flok mod løver, leoparder, geparder, hyæner og krybskytter. Gratis download.',
  tagline: 'Ud på savannen! Byg runde hytter af ler og strå bag et tornehegn, vogt dit langhornede kvæg, hyr masaikrigere – og hold løverne, leoparderne og hyænerne væk fra flokken. Elefanter, bøfler, næsehorn, flodheste, giraffer, zebraer og gnuer strejfer rundt i græsset.',
  download: 'iPad, telefon, konsol & Windows: Bedrock',
  downloadJava: 'Mac & pc: Java Edition',
  which: '<b>Hvilken skal jeg bruge?</b> Spiller du på <b>iPad</b>, iPhone, Android, Xbox, PlayStation, Switch eller Minecraft til Windows? Så er det <b>Bedrock Edition</b> – tag den første download. Spiller du på en computer med Minecraft <b>Java Edition</b>-launcheren (Mac, Windows eller Linux)? Så tag Java-downloaden. I tvivl? Hvis Minecraft er købt i App Store eller Google Play, er det Bedrock.',
  bedrockTitle: 'Installér på iPad, telefon, konsol eller Windows (Bedrock)',
  javaTitle: 'Installér på Mac eller pc (Java Edition)',
  steps: (link) => [
    `<strong>Download</strong> ${link} på din Windows-pc, Android-telefon eller -tablet, iPhone eller iPad.`,
    '<strong>Åbn filen.</strong> Minecraft starter og importerer begge pakker.',
    '<strong>Opret eller redigér en verden.</strong> Slå <em>Africa</em> til under <em>Adfærdspakker</em>. Ressourcepakken kommer automatisk med.',
    '<strong>Tag til savannen</strong> – der ligger landsbyerne og vandhullerne, og der går de store dyr.',
  ],
  javaSteps: (jar, fabric, api, gecko) => [
    `<strong>Installér</strong> ${fabric} til Minecraft 26.3.`,
    `<strong>Download</strong> ${jar} samt ${api} og ${gecko}.`,
    '<strong>Læg alle tre filer</strong> i din <em>mods</em>-mappe, og start Minecraft med Fabric-profilen.',
    '<strong>Tag til savannen</strong>, eller find det hele under fanen <em>Afrika</em> i kreativ tilstand.',
  ],
  serverNote: (bp, rp) => `Kører du en server? Brug den separate ${bp('adfærdspakke')} og ${rp('ressourcepakke')}. Xbox, PlayStation og Switch kan ikke importere tilføjelser fra filer, men du kan deltage i en verden eller Realm, der har tilføjelsen.`,
  upgradeTitle: 'Opdatering til en ny version',
  upgradeSteps: [
    '<strong>Hent den nye version</strong>, og åbn filen. En nyere version erstatter den, du har, og dine verdener bruger den, næste gang du åbner dem.',
    '<strong>Kører den gamle version stadig?</strong> (eller siger Minecraft, at den allerede er installeret): Gå til <em>Indstillinger → Lagerplads</em>, slet Africa under både <em>Ressourcepakker</em> og <em>Adfærdspakker</em>, og åbn så den nye fil igen.',
    '<strong>Tjek verdenen:</strong> Sørg for, at Africa er slået til under <em>Adfærdspakker</em> og <em>Ressourcepakker</em>, når du redigerer verdenen. En verden, du har importeret eller hentet, kan have sin egen gamle kopi med: Slå den fra dér, gem, og slå den nye til.',
  ],
  upgradeServer: 'På en server skal du erstatte tilføjelsens mapper i <em>behavior_packs</em> og <em>resource_packs</em> med de nye og genstarte den.',
  upgradeJava: 'Slet den gamle Africa-jar fra din <em>mods</em>-mappe, og læg den nye i stedet. Hav kun én version i mappen. Kræver den nye version en nyere Fabric API eller GeckoLib, så opdatér dem også.',
  allVersions: 'Alle versioner',
  latestVersion: 'Nyeste version',
  released: 'udgivet',
  install: 'Installér',
  peopleTitle: 'Landsbyen og flokken',
  peopleLede: 'Masaikrigere vogter landsbyerne og slås mod alt fjendtligt, der kommer nær. Giv en af dem perler, så følger de dig måske. Tæm kvæg og geder med hvede: de følger dig, sætter sig på kommando (brug dem med tom hånd) og giver mælk (brug dem med en spand).',
  gameTitle: 'Storvildt',
  gameLede: 'Elefanten, bøflen, næsehornet og flodhesten lader dig være i fred – sår du en af dem, angriber den. Giraffen, zebraen og gnuen løber.',
  predatorsTitle: 'Rovdyr',
  wildTitle: 'Gavtyve og små vidundere',
  wildLede: 'Lås dørene, når bavianerne kommer. En flok trænger ind, rejser sig for at snuppe det, du holder, roder med hovedet først i dine kister og galoperer af sted på tre ben med byttet knuget ind til brystet – og skriger hele tiden. Og kig godt efter i bladene: kamæleonen er der, i grønt, brunt eller sand.',
  locusts: {
    badge: 'Sjælden hændelse',
    lede: 'Hold øje med himlen i tørtiden. En gang imellem ruller en sky af græshopper hen over savannen, ørkenen eller de golde bjerge. Den summer så højt, at du hører den længe før du ser den, og alt grønt under den forsvinder.',
    alt: 'En græshoppesværm over en mark på savannen, hvor hveden er ædt ned til jorden under den',
    facts: [
      ['Hvor og hvornår', 'Om dagen, mens du er på savannen, i ørkenen eller i de golde bjerge. Den kommer ind fra horisonten og driver efter dig, et par blokke over jorden.'],
      ['Hvor sjælden', 'Hvert {every}. sekund er der 1 chance ud af {chance} – cirka én gang på {minutes} minutters dagslys derude. Bagefter har du fred i {cooldown} minutter.'],
      ['Hvad den æder', 'Afgrøder, græs, blomster og bærbuske inden for {radius} blokke, flere mundfulde i sekundet. Den piller bladene af og efterlader bar jord (når mob griefing er slået til).'],
      ['Hvad den gør ved dig', 'Står du i den, bliver du sulten: den giver dig Sult, så længe du er inde i den.'],
      ['Sådan slipper du af med den', 'Kun du, ild og eksplosioner kan sprede den – dyr og anden skade går lige igennem. Eller vent: den drager videre efter {life} sekunder.'],
      ['Kald en frem', 'På Bedrock sender {cmd} en sværm efter dig (snyd slået til).'],
    ],
  },
  predatorsLede: 'Løver, leoparder og hyæner jager dig – og flokkene: dit kvæg og dine geder, zebraerne og gnuerne. Hold din flok inden for et tornehegn, og hyr krigere til at vogte den.',
  kinds: { hostile: 'Fjendtlig', neutral: 'Neutral', passive: 'Fredelig', companion: 'Kan hyres', tame: 'Kan tæmmes', herd: 'Flok: tæm & malk', god: 'Gud', bound: 'Boss – kan bindes', mount: 'Kan rides' },
  whereLabel: 'Hvor',
  beings: {
    maasai_warrior: ['Landsbyer, hytter og savannen om dagen.', 'I en rødternet shuka, med lange okkerfarvede fletninger, en perlekrave, et langt spyd og et malet masaiskjold, der parerer slag forfra. Giv ham perler for at hyre ham: han følger dig, sætter sig på kommando og kæmper ved din side.'],
    maasai_elder: ['Landsbyerne (manyattaer).', 'Landsbyens kloge gamle mand, i et blåt tæppe, med stav og fluekost. Giv ham perler, så bytter han: mælk, ugali, en hyrdestav, et skjold, et hyttesæt – en gang imellem et baobabfrø. Sår du ham, kalder han på sine krigere: alle krigere i nærheden bliver hurtigere og stærkere.'],
    poacher: ['Savannen om natten, krybskyttelejre og de dhows, der går i land.', 'I kakifarvet tøj med buskhat og machete. Krybskytter går efter elefanterne og næsehornene – og dig, landsbyboerne og krigerne.'],
    ankole_cow: ['Savannen og kraalen i hver landsby.', 'Rødbrun med hvide pletter og kæmpestore lyreformede horn. Tæm den med hvede. Malk den med en spand. Løft en hyrdestav, så kommer din flok løbende.'],
    goat: ['Savannen og landsbyerne.', 'Hvid med brune pletter, et lille skæg og krumme horn. Tæm den med hvede, malk den med en spand.'],
    african_grey: ['Savannen og junglen.', 'Grå med en knaldrød hale. Giv den frø for at tæmme den: den følger dig, sætter sig på kommando og skræpper en advarsel, når noget fjendtligt kommer nær. Snig og brug den med tom hånd, så sidder den på din skulder.'],
    elephant: ['Savannen.', 'Tre blokke høj, med store ører, en lang snabel og stødtænder. Den lader dig være – men sår du den, slår den hårdere end noget andet på savannen.'],
    cape_buffalo: ['Savannen, i flokke.', 'Sort og tung, med horn der mødes i en bule over panden. Sår du en, angriber den.'],
    rhino: ['Savannen.', 'Grå og pansret, med to horn på næsen. Fredelig – indtil du sårer den.'],
    hippo: ['Floder, sumpe og savannen.', 'En tønde af en krop, øjne og ører på toppen og en mund fuld af stødtænder. Den kan ånde under vand. Gør den ikke vred.'],
    giraffe: ['Savannen og vandhullerne.', 'Over fire blokke høj, plettet som et landkort, med små horn på hovedet. Den løber, hvis den bliver såret.'],
    zebra: ['Savannen og vandhullerne, i flokke.', 'Sort- og hvidstribet over det hele. Den løber fra dig, medmindre du sniger dig ind på den.'],
    wildebeest: ['Savannen og sletterne, i store flokke.', 'Grå med sort skæg og manke og krumme horn. Den løber fra dig, medmindre du sniger dig ind på den.'],
    baboon: ['Savannen, i larmende flokke.', 'Olivengrå med en lang hundesnude, en pjusket kappe og en knækket hale – og en tyv. En bavian åbner dine døre, snupper det, du holder, plyndrer dine kister og samler alt op, der ligger og flyder, og løber så skrigende væk. Slå den, så taber den byttet (og hele flokken går efter dig).'],
    chameleon: ['Savannen og junglen, alene.', 'Langsom, med drejelige øjne og en krøllet hale, og en tunge der skyder ud efter fluer. Den antager farven af det, den står på: grøn på græs og blade, brun på træ og jord, sandfarvet på sand.'],
    lion: ['Savannen, dag og nat.', 'Gulbrun, med en stor mørk manke og en hale med dusk. Den jager dig, landsbyboerne – og flokkene. Efterlader en gang imellem en løveklo.'],
    lioness: ['Savannen, i flokke af to eller tre.', 'Slank og hurtig, uden manke: det er løvinderne, der jager. En flok tager dit kvæg, hvis ingen kriger holder vagt. Efterlader en gang imellem en løveklo.'],
    leopard: ['Savannen og junglen om natten.', 'Gylden og dækket af sorte rosetter. Den jager alene om natten og tager aldrig faldskade.'],
    cheetah: ['Savannen om dagen.', 'Slank og plettet, med sorte tårestriber ned ad ansigtet – det hurtigste dyr på savannen. Den jager geder, zebraer og gnuer og slår igen, hvis du sårer den.'],
    hyena: ['Savannen om natten, i flokke.', 'Plettet, med skrå ryg og runde ører. Hyæner jager i flok – dig, landsbyboerne og flokkene.'],
    crocodile: ['Floder og sumpe.', 'Lang og lav, liggende i vandet. Den kan ånde under vand, bider hårdt og tager de zebraer og gnuer, der kommer for at drikke.'],
  },
  shipsTitle: 'Både',
  shipsLede: 'Lav en båd, og brug den på vandet. Den første plads er ved roret: W sætter mere sejl (eller pagajerer), S tager sejl ind, A og D styrer. En sejlbåd sejler hurtigst med vinden ind agten for tværs og langsomt op mod den – vinden drejer rundt om kompasset over nogle dage. Snig og slå på en båd (når ingen er om bord) for at samle den op.',
  ships: {
    dugout_canoe: 'Hugget ud af én akaciestamme. To pladser og en pagaj: ingen vind nødvendig, hold W for at pagajere.',
    dhow: 'Swahilikystens handelsbåd: fire pladser, et stort skråt latinersejl og en last af krukker og sække. Krybskytterne kommer også i land i dem.',
  },
  villageTitle: 'Manyattaen',
  village: 'En masai-landsby: en ring af runde lerhytter under kegler af strå, inden for et tornehegn to blokke højt med én port mod syd. I midten kraalen af flettede grene og torne, hvor kvæget og gederne sover. Den ældste bor i hytten mod nord med en kiste med gode sager; krigere vogter porten.',
  placesTitle: 'Steder',
  places: [
    ['Manyattaer', 'Masai-landsbyer af runde stråtækte hytter bag et tornehegn, med kvægkraalen i midten. Den ældste, krigere, kvæg og geder bor der. På Java: /locate structure africa:manyatta.'],
    ['Hytter', 'En enlig rund lerhytte under en kegle af strå, et bål udenfor, et skjold ved døren – og en kriger, der bor der.'],
    ['Vandhuller', 'En mudret dam under en akacie, hvor zebraer, gnuer og giraffer kommer for at drikke.'],
    ['Krybskyttelejre', 'Et kakifarvet telt, kasser med stjålne varer og et bål – og tre krybskytter. Deres kiste er kampen værd.'],
    ['Baobabtræer', 'Store træer med tykke stammer og grene som rødder i luften. Et baobabfrø rejser et foran dig.'],
    ['Røvertogter', 'En nat ved vandet kan en dhow gå i land nær dig med fire krybskytter. Slå dem, så er dhowen din: snig og slå på den for at samle den op.'],
    ['Tornehegnet', 'Tornehækken stikker alt, der presser sig ind mod den – løver, hyæner, krybskytter og dig – men aldrig din flok. Byg den to høj rundt om din kraal.'],
    ['Hyttesættet', 'Bygger en rund stråtækt hytte foran dig med døren mod dig og en kiste indeni.'],
  ],
  gearTitle: 'Udstyr',
  gearLede: 'Alt kan laves på et arbejdsbord. Landsbyerne, lejrene og den ældste har det bedste.',
  gear: [
    ['Byggeblokke', 'Stråtag, lervægge, flettede vægge, rødt okkerler, shuka-stof, baobabbark og -blade – og tornehækken.'],
    ['Masaiskjolde', 'Høje ovale skjolde af skind: almindelig kohud, masaiskjoldet i rødt, sort og hvidt, krigerens chevroner og det sort-hvide nguni-skind. Java: hold det op (brug det) for at parere, som et almindeligt skjold. Bedrock: bær det i en af hænderne og snig – slag forfra pareres. Hæng dem også op på væggen.'],
    ['Våben', 'Masaispyddet; simien, et kort sværd; runguen, en kølle; og krigerspyddet – bedre end diamant, lavet med en løveklo.'],
    ['Hovedbeklædning', 'Løvemanke-hovedpynten, perlepandebåndet med strudsefjer og safarihatten – alle i 3D, når du bærer dem.'],
    ['Hyrdestaven', 'Løft den, så kommer hvert dyr i din flok inden for 48 blokke løbende hen til dig.'],
    ['Oksekærren', 'En tohjulet kærre med et læs hø, trukket af to puklede zeboksér: stig op og kør.'],
    ['Mad', 'Syrnet mælk i en kalebas heler og gør dig stærk. Ugali, en fast majsgrød, og nyama choma, grillet kød, mætter. Marulafrugten heler, skærmer dig, gør dig hurtigere og fjerner alle dårlige virkninger.'],
    ['Perler', 'Hyr krigerne og byt med den ældste.'],
  ],
  itemsTitle: 'Alle tingene',
  itemsLede: 'Våben, skjolde, hovedbeklædning, både, mad, hyrdestaven, hyttesættet, oksekærren og blokkene.',
  footerSource: (src, issues) => `Afrika er gratis og open source. ${src('Kildekode på GitHub')} · ${issues('Meld et problem')}`,
  footerLegal: 'Ikke et officielt Minecraft-produkt. Ikke godkendt af eller tilknyttet Mojang eller Microsoft. Heller ikke tilknyttet nogen film, serie eller spil om Afrika – alle folk, steder og alt udstyr er vores egne.',
};

export const STRINGS = { en, da };
