package dk.ulfen.africa.test;

import java.io.IOException;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;
import java.util.List;

import com.google.gson.Gson;
import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;

import dk.ulfen.africa.AfricaRegistry;
import dk.ulfen.africa.Raids;
import dk.ulfen.africa.Sea;
import dk.ulfen.africa.block.ThornHedgeBlock;
import dk.ulfen.africa.entity.Ally;
import dk.ulfen.africa.entity.Being;
import dk.ulfen.africa.entity.BeingLogic;
import dk.ulfen.africa.entity.CaravanCamel;
import dk.ulfen.africa.entity.Chariot;
import dk.ulfen.africa.entity.Hostile;
import dk.ulfen.africa.entity.LocustSwarm;
import dk.ulfen.africa.entity.Trickster;
import dk.ulfen.africa.entity.ShipEntity;
import dk.ulfen.africa.entity.ShoulderBird;
import dk.ulfen.africa.item.BaobabSeedItem;
import dk.ulfen.africa.item.HerdersStaffItem;
import dk.ulfen.africa.item.KitItem;
import dk.ulfen.africa.species.Gear;
import dk.ulfen.africa.species.ShipSpec;
import dk.ulfen.africa.species.Species;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.fabricmc.fabric.api.gametest.v1.GameTest;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.Registries;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.component.ItemAttributeModifiers;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;

/**
 * Server-side checks run by `./gradlew runGameTest` (and in CI): every being spawns as the
 * right kind and size, the water model matches the Bedrock one, the dhow sails, shields
 * block (from the front only), the headwear is worn on the head, warriors are hired, cattle
 * tamed and milked and the parrot perches, the Herder's Staff calls the herd, the lions hunt
 * the herd, the thorns prick, the Elder rallies and trades, the Hut Kit turns its doorway
 * towards you, raids come ashore, a Baobab Seed raises a baobab, and the places bring their
 * people and animals.
 */
public class AfricaGameTests {
	private static <T extends Mob> T spawn(GameTestHelper helper, String id, int x, int z) {
		T m = helper.spawn(AfricaRegistry.<T>type(id), new BlockPos(x, 1, z));
		m.setNoAi(true);
		return m;
	}

	@GameTest(maxTicks = 100)
	public void everyBeingSpawns(GameTestHelper helper) {
		int x = 1;
		for (Species s : SpeciesRegistry.all()) {
			Mob m = spawn(helper, s.id(), x % 8, 1 + (x / 8) * 4);
			x += 2;
			Class<?> expected = s.mount() != null ? CaravanCamel.class : s.hostile() ? Hostile.class : s.shoulder() ? ShoulderBird.class : Ally.class;
			if (!expected.isInstance(m)) helper.fail(s.id() + " is a " + m.getClass().getSimpleName());
			if (Math.abs(m.getBbHeight() - s.height()) > 0.01F) helper.fail(s.id() + " is " + m.getBbHeight() + " tall, expected " + s.height());
			if (Math.abs(m.getMaxHealth() - s.health()) > 0.01) helper.fail(s.id() + " has " + m.getMaxHealth() + " health");
		}
		helper.succeed();
	}

	/** Sea.java agrees with src/lib/sea.mjs on every fixture tools/java.mjs wrote. */
	@GameTest(maxTicks = 20)
	public void seaMatchesJs(GameTestHelper helper) {
		JsonArray fixtures;
		try (InputStream in = AfricaGameTests.class.getResourceAsStream("/data/africa/sea_fixtures.json")) {
			fixtures = new Gson().fromJson(new InputStreamReader(in, StandardCharsets.UTF_8), JsonArray.class);
		} catch (IOException e) {
			throw new IllegalStateException(e);
		}
		int checked = 0;
		for (JsonElement el : fixtures) {
			JsonObject f = el.getAsJsonObject();
			ShipSpec ship = SpeciesRegistry.ship(f.get("ship").getAsString());
			JsonObject w = f.getAsJsonObject("wind");
			Sea.Env env = new Sea.Env(true, false, false, new Sea.Wind(w.get("yaw").getAsDouble(), w.get("strength").getAsDouble()));
			Sea.State s = Sea.State.initial(f.get("start").getAsDouble());
			JsonArray inputs = f.getAsJsonArray("inputs"), states = f.getAsJsonArray("states");
			for (int t = 0; t < inputs.size(); t++) {
				JsonArray in = inputs.get(t).getAsJsonArray(), want = states.get(t).getAsJsonArray();
				Sea.Step r = Sea.step(s, in.get(0).getAsInt(), in.get(1).getAsInt(), ship.sea(), env);
				s = r.state();
				double[] got = { s.yaw(), s.speed(), s.sail(), r.vx(), r.vz() };
				for (int k = 0; k < got.length; k++) {
					if (Math.abs(got[k] - want.get(k).getAsDouble()) > 1e-4) helper.fail(ship.id() + " tick " + t + " value " + k + ": " + got[k] + " vs " + want.get(k));
				}
				checked++;
			}
		}
		if (checked == 0) helper.fail("No sea fixtures");
		helper.succeed();
	}

	/** The dhow on open water (a pool well longer than she is) sails ahead with full sail. */
	@GameTest(maxTicks = 200)
	public void dhowSails(GameTestHelper helper) {
		BlockPos corner = helper.absolutePos(new BlockPos(-20, 30, -20));
		for (int x = 0; x < 48; x++) for (int z = 0; z < 48; z++) {
			helper.getLevel().setBlock(corner.offset(x, 0, z), Blocks.STONE.defaultBlockState(), 2);
			helper.getLevel().setBlock(corner.offset(x, 1, z), Blocks.WATER.defaultBlockState(), 2);
		}
		ShipEntity ship = helper.spawn(AfricaRegistry.SHIPS.get("dhow"), new BlockPos(4, 32, 4));
		Vec3 start = ship.position();
		ship.testInput = new int[] { 1, 0 };
		helper.succeedWhen(() -> helper.assertTrue(ship.position().distanceTo(start) > 1.0 && ship.sea().sail() > 0.5, "The dhow has not sailed: " + ship.position()));
	}

	/** A dugout canoe paddled hard at the shore stops dead with its bow at the land, not in it. */
	@GameTest(maxTicks = 300)
	public void shipRamsLand(GameTestHelper helper) {
		for (int x = 0; x < 8; x++) for (int z = 0; z < 8; z++) {
			helper.setBlock(new BlockPos(x, 1, z), x < 6 ? Blocks.WATER : Blocks.STONE);
			helper.setBlock(new BlockPos(x, 2, z), x < 6 ? Blocks.AIR : Blocks.STONE);
		}
		ShipEntity ship = helper.spawn(AfricaRegistry.SHIPS.get("dugout_canoe"), new BlockPos(1, 2, 4));
		ship.setYRot(-90);
		ship.setSea(Sea.State.initial(-90));
		ship.testInput = new int[] { 1, 0 };
		double shore = helper.absolutePos(new BlockPos(6, 0, 0)).getX();
		helper.runAfterDelay(200, () -> {
			if (!ship.isAlive()) helper.fail("The boat is gone");
			if (ship.getX() + ship.spec.reach() > shore + 0.6) helper.fail("The bow ran " + (ship.getX() + ship.spec.reach() - shore) + " blocks into the land");
			if (ship.getX() < shore - ship.spec.reach() - 1.5) helper.fail("The boat never reached the shore: " + ship.getX());
			if (ship.sea().speed() != 0) helper.fail("The boat is still pushing at the land: " + ship.sea().speed());
			helper.succeed();
		});
	}

	/** Shields block like a vanilla shield; a warrior catches blows from the front, never from behind. */
	@GameTest(maxTicks = 40)
	public void shieldsBlock(GameTestHelper helper) {
		for (Gear g : SpeciesRegistry.gear()) {
			if (!g.kind().equals("shield")) continue;
			ItemStack stack = new ItemStack(AfricaRegistry.item(g.id()));
			if (stack.get(DataComponents.BLOCKS_ATTACKS) == null) helper.fail(g.id() + " does not block");
			if (stack.getMaxDamage() < 100) helper.fail(g.id() + " has no durability");
		}
		Ally w = spawn(helper, "maasai_warrior", 2, 2);
		Hostile poacher = spawn(helper, "poacher", 2, 4);
		w.setYRot(0);
		w.setYHeadRot(0);
		w.yBodyRot = 0;
		var front = helper.getLevel().damageSources().mobAttack(poacher);
		if (!w.logic().wouldBlock(front, 0)) helper.fail("The warrior did not block a blow from the front");
		if (w.logic().wouldBlock(front, 0.99F)) helper.fail("The warrior blocked beyond his chance");
		poacher.teleportTo(poacher.getX(), poacher.getY(), w.getZ() - 2);
		if (w.logic().wouldBlock(front, 0)) helper.fail("The warrior blocked a blow from behind");
		helper.succeed();
	}

	/** The ox cart spawns and drives; the headwear is worn on the head; the blocks are there; the food is food. */
	@GameTest(maxTicks = 60)
	public void gearWorks(GameTestHelper helper) {
		if (!(helper.spawn(AfricaRegistry.CHARIOT, new BlockPos(5, 1, 5)) instanceof Chariot)) helper.fail("No ox cart");
		if (Chariot.drive(1).z <= 0 || Chariot.drive(-1).z >= 0 || Chariot.drive(-1).z < -0.5) helper.fail("The ox cart does not drive forward and slowly back");
		for (String hat : List.of("lion_mane_headdress", "beaded_headband", "safari_hat")) {
			ItemStack stack = new ItemStack(AfricaRegistry.item(hat));
			var equippable = stack.get(DataComponents.EQUIPPABLE);
			if (equippable == null || equippable.slot() != EquipmentSlot.HEAD) helper.fail(hat + " is not worn on the head");
			double armor = stack.getOrDefault(DataComponents.ATTRIBUTE_MODIFIERS, ItemAttributeModifiers.EMPTY).compute(Attributes.ARMOR, 0, EquipmentSlot.HEAD);
			if (armor < 1) helper.fail(hat + " gives no armour as a helmet");
		}
		for (String b : List.of("thatch", "mud_wall", "wattle_wall", "thorn_hedge", "baobab_bark", "maasai_wall_shield")) {
			if (AfricaRegistry.BLOCKS.get(b) == null) helper.fail("No block " + b);
		}
		for (String f : List.of("ugali", "nyama_choma", "calabash_milk", "marula_fruit")) {
			if (new ItemStack(AfricaRegistry.item(f)).get(DataComponents.FOOD) == null) helper.fail(f + " is not food");
		}
		var player = helper.makeMockServerPlayerInLevel();
		player.addEffect(new MobEffectInstance(MobEffects.POISON, 200, 0));
		ItemStack fruit = new ItemStack(AfricaRegistry.item("marula_fruit"));
		fruit.finishUsingItem(helper.getLevel(), player);
		if (player.hasEffect(MobEffects.POISON)) helper.fail("The marula fruit did not cure poison");
		if (!player.hasEffect(MobEffects.ABSORPTION)) helper.fail("The marula fruit gave no absorption");
		helper.succeed();
	}

	/** Warriors take beads and follow; cattle take wheat and give milk; the parrot takes seeds and perches; the staff calls the herd. */
	@GameTest(maxTicks = 100)
	public void hireTameAndHerd(GameTestHelper helper) {
		var player = helper.makeMockServerPlayerInLevel();
		player.setGameMode(net.minecraft.world.level.GameType.SURVIVAL);
		Ally w = spawn(helper, "maasai_warrior", 2, 2);
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(AfricaRegistry.item("beads"), 64));
		for (int k = 0; k < 60 && !w.isTame(); k++) w.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!w.isTame() || !w.isOwnedBy(player)) helper.fail("The warrior was not hired");
		Ally cow = spawn(helper, "ankole_cow", 6, 6);
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(Items.WHEAT, 64));
		for (int k = 0; k < 60 && !cow.isTame(); k++) cow.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!cow.isTame() || !cow.isOwnedBy(player)) helper.fail("The cow was not tamed");
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(Items.BUCKET));
		cow.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!player.getItemInHand(InteractionHand.MAIN_HAND).is(Items.MILK_BUCKET)) helper.fail("The cow gave no milk: " + player.getItemInHand(InteractionHand.MAIN_HAND));
		ShoulderBird r = spawn(helper, "african_grey", 4, 4);
		player.setItemInHand(InteractionHand.MAIN_HAND, new ItemStack(Items.WHEAT_SEEDS, 64));
		for (int k = 0; k < 60 && !r.isTame(); k++) r.mobInteract(player, InteractionHand.MAIN_HAND);
		if (!r.isTame() || !r.isOwnedBy(player)) helper.fail("The parrot was not tamed");
		if (!r.perch(player) || !r.isPerched()) helper.fail("The parrot did not perch");
		// The staff calls the cow (but not the warrior, who is no part of the herd).
		player.teleportTo(cow.getX() + 6, cow.getY(), cow.getZ());
		if (HerdersStaffItem.callHerd(helper.getLevel(), player, 32) != 1) helper.fail("The staff did not call exactly the cow");
		if (cow.distanceTo(player) > 4) helper.fail("The cow did not come: " + cow.distanceTo(player));
		helper.succeed();
	}

	/** The lion hunts the herd, the poacher the big game; the thorns prick the lion but spare the cow. */
	@GameTest(maxTicks = 40)
	public void predatorsAndThorns(GameTestHelper helper) {
		Hostile lion = spawn(helper, "lion", 2, 2);
		Ally cow = spawn(helper, "ankole_cow", 5, 5);
		Ally elephant = spawn(helper, "elephant", 2, 6);
		Hostile poacher = spawn(helper, "poacher", 6, 2);
		if (!BeingLogic.prey(lion.species(), cow)) helper.fail("The lion does not hunt cattle");
		if (BeingLogic.prey(lion.species(), elephant)) helper.fail("The lion hunts elephants");
		if (!BeingLogic.prey(poacher.species(), elephant)) helper.fail("The poacher does not hunt elephants");
		if (!ThornHedgeBlock.pricks(lion)) helper.fail("The thorns spare the lion");
		if (ThornHedgeBlock.pricks(cow)) helper.fail("The thorns prick the cow");
		helper.succeed();
	}

	/**
	 * Animals lie down to sleep in their resting hours (the hippo by day, the zebra by night;
	 * whichever it is now) and wake when hurt. Grazers graze; the crocodile never sleeps.
	 */
	@GameTest(maxTicks = 400)
	public void animalsSleepAndWake(GameTestHelper helper) {
		boolean day = helper.getLevel().isBrightOutside();
		for (int x = 0; x < 9; x++) for (int z = 0; z < 9; z++) helper.setBlock(x, 0, z, net.minecraft.world.level.block.Blocks.GRASS_BLOCK);
		Ally sleeper = spawn(helper, day ? "hippo" : "zebra", 4, 4);
		sleeper.setNoAi(false);
		Species s = sleeper.species();
		if (!s.sleeps().equals(day ? "day" : "night")) helper.fail(s.id() + " sleeps " + s.sleeps());
		if (!s.grazes() || !s.hasAnimation("eat") || !s.hasAnimation("sleep")) helper.fail(s.id() + " cannot graze or lie down");
		if (!SpeciesRegistry.get("crocodile").sleeps().equals("never")) helper.fail("The crocodile sleeps");
		helper.succeedWhen(() -> {
			helper.assertTrue(sleeper.isResting(), s.id() + " has not lain down");
			sleeper.hurtServer(helper.getLevel(), helper.getLevel().damageSources().generic(), 1.0F);
			helper.assertFalse(sleeper.isResting(), s.id() + " sleeps on when hurt");
		});
	}

	/**
	 * The baboon opens doors, snatches one of what you hold and drops it when hurt, and
	 * takes a handful out of a chest beside it.
	 */
	@GameTest(maxTicks = 40)
	public void baboonTricks(GameTestHelper helper) {
		Ally baboon = spawn(helper, "baboon", 4, 4);
		if (!baboon.getNavigation().getNodeEvaluator().canOpenDoors()) helper.fail("The baboon can't open doors");
		var player = helper.makeMockServerPlayerInLevel();
		player.setGameMode(net.minecraft.world.level.GameType.SURVIVAL);
		player.setItemInHand(net.minecraft.world.InteractionHand.MAIN_HAND, new ItemStack(net.minecraft.world.item.Items.BREAD, 5));
		ItemStack taken = Trickster.snatch(helper.getLevel(), baboon, player);
		if (!taken.is(net.minecraft.world.item.Items.BREAD) || player.getMainHandItem().getCount() != 4 || !Trickster.hasLoot(baboon)) helper.fail("The baboon did not snatch the bread");
		baboon.logic().onHurt(helper.getLevel());
		if (Trickster.hasLoot(baboon)) helper.fail("The baboon kept its loot when hurt");
		if (helper.getLevel().getEntitiesOfClass(net.minecraft.world.entity.item.ItemEntity.class, baboon.getBoundingBox().inflate(2)).isEmpty()) helper.fail("The baboon dropped nothing");

		helper.setBlock(5, 1, 4, net.minecraft.world.level.block.Blocks.CHEST);
		var chest = helper.getBlockEntity(new BlockPos(5, 1, 4), net.minecraft.world.level.block.entity.ChestBlockEntity.class);
		chest.setItem(0, new ItemStack(net.minecraft.world.item.Items.WHEAT, 20));
		ItemStack raided = Trickster.raidChest(helper.getLevel(), baboon);
		int stack = baboon.species().thief().stack();
		if (raided.getCount() != stack || chest.getItem(0).getCount() != 20 - stack || !baboon.getMainHandItem().is(net.minecraft.world.item.Items.WHEAT)) helper.fail("The baboon did not raid the chest: " + raided + ", left " + chest.getItem(0));
		helper.succeed();
	}

	/** The chameleon goes sandy on sand, brown on wood, green on grass - by itself, standing on sand. */
	@GameTest(maxTicks = 100)
	public void chameleonChangesColour(GameTestHelper helper) {
		for (int x = 0; x < 9; x++) for (int z = 0; z < 9; z++) helper.setBlock(x, 0, z, net.minecraft.world.level.block.Blocks.SAND);
		Ally c = spawn(helper, "chameleon", 4, 4);
		if (c.logic().camouflageFor(net.minecraft.world.level.block.Blocks.SAND.defaultBlockState()) != 2
			|| c.logic().camouflageFor(net.minecraft.world.level.block.Blocks.OAK_LOG.defaultBlockState()) != 1
			|| c.logic().camouflageFor(net.minecraft.world.level.block.Blocks.GRASS_BLOCK.defaultBlockState()) != 0) helper.fail("The chameleon picks the wrong colours");
		helper.succeedWhen(() -> helper.assertTrue(c.skin() == 2, "The chameleon on sand is skin " + c.skin()));
	}

	/** A locust swarm eats a wheat field, flies, and scatters only for players. */
	@GameTest(maxTicks = 60)
	public void locustsEat(GameTestHelper helper) {
		helper.setBlock(2, 0, 2, net.minecraft.world.level.block.Blocks.FARMLAND);
		helper.setBlock(2, 1, 2, net.minecraft.world.level.block.Blocks.WHEAT);
		BlockPos wheat = helper.absolutePos(new BlockPos(2, 1, 2));
		var ate = LocustSwarm.eatAt(helper.getLevel(), wheat);
		if (ate != net.minecraft.world.level.block.Blocks.WHEAT || !helper.getLevel().getBlockState(wheat).isAir()) helper.fail("The swarm did not eat the wheat: " + ate);
		LocustSwarm s = helper.spawn(AfricaRegistry.SWARM, new BlockPos(4, 4, 4));
		var start = s.position();
		s.hurtServer(helper.getLevel(), helper.getLevel().damageSources().generic(), 100);
		if (!s.isAlive()) helper.fail("A non-player killed the swarm");
		helper.succeedWhen(() -> helper.assertTrue(s.position().distanceTo(start) > 0.5, "The swarm has not moved"));
	}

	/** The Elder rallies his warriors and trades for beads, then makes you wait. */
	@GameTest(maxTicks = 40)
	public void elderRalliesAndTrades(GameTestHelper helper) {
		Ally elder = spawn(helper, "maasai_elder", 2, 2);
		Ally warrior = spawn(helper, "maasai_warrior", 4, 2);
		if (elder.logic().rally(helper.getLevel()) < 1) helper.fail("The rally reached no one");
		if (warrior.getActiveEffects().isEmpty()) helper.fail("The warrior was not rallied");
		var player = helper.makeMockServerPlayerInLevel();
		player.setGameMode(net.minecraft.world.level.GameType.SURVIVAL);
		if (elder.offer(player, new ItemStack(Items.DIRT)) != null) helper.fail("The Elder took dirt");
		ItemStack beads = new ItemStack(AfricaRegistry.item("beads"), 4);
		ItemStack gift = elder.offer(player, beads);
		if (gift == null || gift.isEmpty()) helper.fail("The Elder gave nothing for beads");
		if (beads.getCount() != 3) helper.fail("The Elder did not take the beads");
		if (elder.offer(player, beads) != null) helper.fail("The Elder traded again at once");
		helper.succeed();
	}

	/** The kit builds the hut with its doorway where you asked, whichever way it is turned. */
	@GameTest(maxTicks = 40)
	public void kitBuildsTowardsYou(GameTestHelper helper) {
		BlockPos door = helper.absolutePos(new BlockPos(4, 60, 4));
		for (Direction facing : List.of(Direction.NORTH, Direction.EAST)) {
			BlockPos d = facing == Direction.NORTH ? door : door.offset(40, 0, 0);
			if (KitItem.build(helper.getLevel(), d, KitItem.turnFor(facing)) == null) helper.fail("No hut template");
			if (!helper.getLevel().getBlockState(d).isAir()) helper.fail("The doorway is blocked (" + facing + "): " + helper.getLevel().getBlockState(d));
			BlockPos inside = d.relative(facing, 3);
			if (!helper.getLevel().getBlockState(inside).isAir() && !helper.getLevel().getBlockState(inside).is(Blocks.CHEST)) helper.fail("No room inside the hut (" + facing + "): " + helper.getLevel().getBlockState(inside));
			BlockPos side = d.relative(facing.getClockWise());
			if (!helper.getLevel().getBlockState(side).is(AfricaRegistry.BLOCKS.get("mud_wall"))) helper.fail("The hut's wall is not beside the doorway (" + facing + "): " + helper.getLevel().getBlockState(side));
		}
		helper.succeed();
	}

	/** A raid finds water near a player and comes ashore with its crew. */
	@GameTest(maxTicks = 40)
	public void raidComesAshore(GameTestHelper helper) {
		for (int x = 4; x < 8; x++) for (int z = 0; z < 8; z++) for (int y = 1; y <= 2; y++) helper.setBlock(new BlockPos(x, y, z), Blocks.WATER);
		for (int x = 0; x < 4; x++) for (int z = 0; z < 8; z++) helper.setBlock(new BlockPos(x, 2, z), Blocks.SAND);
		ServerLevel level = helper.getLevel();
		Raids.Landing landing = Raids.findLanding(level, helper.absolutePos(new BlockPos(1, 3, 3)), 4, 6);
		if (landing == null) helper.fail("No landing found");
		List<Mob> crew = Raids.raid(level, landing);
		if (crew.size() != SpeciesRegistry.rules().raid().crew().size()) helper.fail(crew.size() + " poachers");
		if (level.getEntitiesOfClass(ShipEntity.class, new AABB(landing.water()).inflate(3)).isEmpty()) helper.fail("No dhow");
		helper.succeed();
	}

	/** A Baobab Seed raises a great baobab: bark at its heart. */
	@GameTest(maxTicks = 40)
	public void seedRaisesBaobab(GameTestHelper helper) {
		ServerLevel level = helper.getLevel();
		BlockPos centre = helper.absolutePos(new BlockPos(4, 100, 4));
		BlockPos corner = BaobabSeedItem.grow(level, centre);
		if (corner == null) helper.fail("No baobab template");
		var size = SpeciesRegistry.rules().places().baobab().size();
		BlockPos trunk = corner.offset(size.get(0) / 2, SpeciesRegistry.rules().places().baobab().skirt() + 2, size.get(2) / 2);
		if (!level.getBlockState(trunk).is(AfricaRegistry.BLOCKS.get("baobab_bark"))) helper.fail("No trunk in the raised baobab: " + level.getBlockState(trunk));
		helper.succeed();
	}

	private static void structure(GameTestHelper helper, String name, int people, int chests) {
		if (helper.getLevel().registryAccess().lookupOrThrow(Registries.STRUCTURE).getValue(AfricaRegistry.id(name)) == null) helper.fail("No " + name + " structure");
		AABB area = helper.getBounds();
		List<Mob> folk = helper.getLevel().getEntitiesOfClass(Mob.class, area, m -> m instanceof Being);
		if (folk.size() != people) helper.fail(folk.size() + " beings in the " + name + ", expected " + people);
		for (Mob p : folk) if (!p.isPersistenceRequired() && p instanceof Hostile) helper.fail("Someone in the " + name + " may despawn");
		long found = BlockPos.betweenClosedStream(area.deflate(0.5)).filter(p -> helper.getLevel().getBlockState(p).is(Blocks.CHEST)).count();
		if (found != chests) helper.fail(found + " chests in the " + name);
		helper.succeed();
	}

	@GameTest(structure = "africa:hut", maxTicks = 60)
	public void hut(GameTestHelper helper) {
		structure(helper, "hut", 1, 1);
	}

	@GameTest(structure = "africa:manyatta", maxTicks = 60)
	public void manyatta(GameTestHelper helper) {
		structure(helper, "manyatta", 10, 1);
	}

	@GameTest(structure = "africa:waterhole", maxTicks = 60)
	public void waterhole(GameTestHelper helper) {
		structure(helper, "waterhole", 4, 0);
	}

	@GameTest(structure = "africa:camp", maxTicks = 60)
	public void camp(GameTestHelper helper) {
		structure(helper, "camp", 3, 1);
	}

	@GameTest(structure = "africa:baobab", maxTicks = 60)
	public void baobab(GameTestHelper helper) {
		structure(helper, "baobab", 0, 0);
	}
}
