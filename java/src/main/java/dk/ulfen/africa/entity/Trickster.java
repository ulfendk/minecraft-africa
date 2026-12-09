package dk.ulfen.africa.entity;

import java.util.EnumSet;
import java.util.List;

import dk.ulfen.africa.Africa;
import dk.ulfen.africa.species.Species;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.Container;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.PathfinderMob;
import net.minecraft.world.entity.ai.goal.AvoidEntityGoal;
import net.minecraft.world.entity.ai.goal.Goal;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.entity.BarrelBlockEntity;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.entity.ChestBlockEntity;
import net.minecraft.world.phys.Vec3;
import org.jspecify.annotations.Nullable;

/**
 * The baboons' tricks: they snatch what you hold, raid your chests and pick up what lies
 * about, carry it off (in the main hand, a sure drop if they're killed), drop it when hurt
 * or after a while, and scream about it all. (scripts/tricks.js does the same on Bedrock.)
 */
public final class Trickster {
	private Trickster() {}

	public static boolean hasLoot(Mob b) {
		return !b.getMainHandItem().isEmpty();
	}

	private static Species.Thief thief(Mob b) {
		return ((Being) b).species().thief();
	}

	/** The whole troop near `b` screams (they are loud), all but `b` itself if it is `busy` stealing. */
	public static void uproar(ServerLevel level, Mob b, boolean busy) {
		List<Mob> troop = level.getEntitiesOfClass(Mob.class, b.getBoundingBox().inflate(16), m -> m.getType() == b.getType());
		for (int k = 0; k < Math.min(6, troop.size()); k++) {
			Mob m = troop.get(k);
			level.playSound(null, m.getX(), m.getY(), m.getZ(), SoundEvents.FOX_SCREECH, SoundSource.NEUTRAL, 2.5F, 1.2F + level.getRandom().nextFloat() * 0.4F);
			if (!(busy && m == b) && m instanceof Being being) being.playAction("screech");
		}
	}

	/** It has something: hold it a while, then drop it somewhere else. */
	static void pocket(Mob b, ItemStack stack) {
		b.setItemSlot(EquipmentSlot.MAINHAND, stack);
		b.setDropChance(EquipmentSlot.MAINHAND, 2.0F);
		Species.Thief t = thief(b);
		int hold = t.hold().get(0) + b.getRandom().nextInt(Math.max(1, t.hold().get(1) - t.hold().get(0)));
		((Being) b).logic().lootUntil = b.level().getGameTime() + hold * 20L;
	}

	/** Drops whatever it carries. Returns true if it had something. */
	public static boolean dropLoot(ServerLevel level, Mob b) {
		ItemStack loot = b.getMainHandItem();
		if (loot.isEmpty()) return false;
		b.setItemSlot(EquipmentSlot.MAINHAND, ItemStack.EMPTY);
		b.spawnAtLocation(level, loot);
		return true;
	}

	/** Snatches one of what `player` holds. Returns it, or EMPTY. */
	public static ItemStack snatch(ServerLevel level, Mob b, Player player) {
		ItemStack held = player.getMainHandItem();
		if (held.isEmpty()) return ItemStack.EMPTY;
		ItemStack taken = held.split(1);
		pocket(b, taken);
		((Being) b).playAction("snatch");
		Vec3 away = b.position().subtract(player.position()).multiply(1, 0, 1);
		away = away.lengthSqr() < 1.0E-4 ? new Vec3(1, 0, 0) : away.normalize();
		b.setDeltaMovement(away.x * 0.8, 0.4, away.z * 0.8);
		uproar(level, b, true);
		if (player instanceof ServerPlayer sp) sp.sendOverlayMessage(Component.translatable(Africa.MOD_ID + ".baboon.stole", taken.getHoverName()));
		return taken;
	}

	private static @Nullable Container container(ServerLevel level, BlockPos p) {
		BlockEntity be = level.getBlockEntity(p);
		return be instanceof ChestBlockEntity || be instanceof BarrelBlockEntity ? (Container) be : null;
	}

	/** At a chest: takes up to `stack` items from one of its stacks. Returns them, or EMPTY. */
	public static ItemStack raidChest(ServerLevel level, Mob b) {
		Species.Thief t = thief(b);
		for (BlockPos p : BlockPos.betweenClosed(b.blockPosition().offset(-2, -1, -2), b.blockPosition().offset(2, 2, 2))) {
			Container c = container(level, p);
			if (c == null) continue;
			List<Integer> full = new java.util.ArrayList<>();
			for (int i = 0; i < c.getContainerSize(); i++) if (!c.getItem(i).isEmpty()) full.add(i);
			if (full.isEmpty()) continue;
			int slot = full.get(b.getRandom().nextInt(full.size()));
			ItemStack taken = c.removeItem(slot, t.stack());
			c.setChanged();
			pocket(b, taken);
			((Being) b).playAction("rummage");
			level.playSound(null, p, SoundEvents.CHEST_OPEN, SoundSource.BLOCKS, 1.0F, 1.0F);
			uproar(level, b, true);
			for (ServerPlayer pl : level.players()) {
				if (pl.distanceToSqr(b) < 24 * 24) pl.sendOverlayMessage(Component.translatable(Africa.MOD_ID + ".baboon.raided"));
			}
			return taken;
		}
		return ItemStack.EMPTY;
	}

	/** The nearest chest or barrel with something in it within `range`, or null. */
	static @Nullable BlockPos findChest(ServerLevel level, Mob b, int range) {
		BlockPos best = null;
		double bestD = Double.MAX_VALUE;
		for (BlockPos p : BlockPos.betweenClosed(b.blockPosition().offset(-range, -3, -range), b.blockPosition().offset(range, 3, range))) {
			Container c = container(level, p);
			if (c == null || c.isEmpty()) continue;
			double d = p.distSqr(b.blockPosition());
			if (d < bestD) {
				bestD = d;
				best = p.immutable();
			}
		}
		return best;
	}

	/** Once a second: drops old loot, picks up what lies about, snatches from a hand within reach. */
	public static void tick(ServerLevel level, PathfinderMob b, BeingLogic logic) {
		Species.Thief t = thief(b);
		long now = level.getGameTime();
		if (hasLoot(b)) {
			// Done with it (or it has been reloaded and lost the clock): drop it.
			if (logic.lootUntil == 0) logic.lootUntil = now + t.hold().get(0) * 20L;
			// Done with it: it screams and throws it down.
			if (now >= logic.lootUntil && dropLoot(level, b)) ((Being) b).playAction("screech");
			return;
		}
		List<ItemEntity> lying = level.getEntitiesOfClass(ItemEntity.class, b.getBoundingBox().inflate(1.0), e -> e.isAlive() && !e.getItem().isEmpty());
		if (!lying.isEmpty()) {
			ItemEntity e = lying.get(0);
			pocket(b, e.getItem().copy());
			e.discard();
			((Being) b).playAction("snatch");
			return;
		}
		if (now < logic.nextTrick) return;
		Player p = level.getNearestPlayer(b, t.reach());
		if (p != null && !p.isCreative() && !p.isSpectator() && !p.getMainHandItem().isEmpty() && b.getRandom().nextFloat() < 0.3F) {
			snatch(level, b, p);
			logic.nextTrick = now + t.every() * 20L;
		}
	}

	/** By day, now and then: off to the nearest chest, and into it. */
	public static class RaidChestGoal extends Goal {
		private final PathfinderMob mob;
		private @Nullable BlockPos chest;
		private int ticks;

		public RaidChestGoal(PathfinderMob mob) {
			this.mob = mob;
			this.setFlags(EnumSet.of(Goal.Flag.MOVE));
		}

		@Override
		public boolean canUse() {
			if (!(this.mob.level() instanceof ServerLevel level) || !level.isBrightOutside() || hasLoot(this.mob)) return false;
			BeingLogic logic = ((Being) this.mob).logic();
			if (level.getGameTime() < logic.nextTrick || this.mob.getRandom().nextInt(reducedTickDelay(200)) != 0) return false;
			this.chest = findChest(level, this.mob, thief(this.mob).chests());
			return this.chest != null;
		}

		@Override
		public boolean canContinueToUse() {
			return this.chest != null && this.ticks < 600 && !hasLoot(this.mob);
		}

		@Override
		public void start() {
			this.ticks = 0;
			((Being) this.mob).logic().nextTrick = this.mob.level().getGameTime() + thief(this.mob).every() * 20L;
			this.mob.getNavigation().moveTo(this.chest.getX() + 0.5, this.chest.getY(), this.chest.getZ() + 0.5, 1.2);
		}

		@Override
		public void tick() {
			this.ticks++;
			if (this.chest == null || !(this.mob.level() instanceof ServerLevel level)) return;
			if (this.mob.blockPosition().distSqr(this.chest) <= 4.5) {
				raidChest(level, this.mob);
				this.chest = null;
			} else if (this.ticks % 20 == 0) {
				this.mob.getNavigation().moveTo(this.chest.getX() + 0.5, this.chest.getY(), this.chest.getZ() + 0.5, 1.2);
			}
		}

		@Override
		public void stop() {
			this.chest = null;
			this.mob.getNavigation().stop();
		}
	}

	/** With loot in hand it keeps away from players. */
	public static class RunWithLootGoal extends AvoidEntityGoal<Player> {
		public RunWithLootGoal(PathfinderMob mob) {
			super(mob, Player.class, 10.0F, 1.2, 1.5);
		}

		@Override
		public boolean canUse() {
			return hasLoot(this.mob) && super.canUse();
		}

		@Override
		public boolean canContinueToUse() {
			return hasLoot(this.mob) && super.canContinueToUse();
		}
	}
}
