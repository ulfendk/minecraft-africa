package dk.ulfen.africa.entity;

import com.geckolib.animatable.GeoEntity;
import com.geckolib.animatable.instance.AnimatableInstanceCache;
import com.geckolib.animatable.manager.AnimatableManager;
import com.geckolib.animation.AnimationController;
import com.geckolib.animation.RawAnimation;
import com.geckolib.util.GeckoLibUtil;

import dk.ulfen.africa.Africa;
import dk.ulfen.africa.species.Rules;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.tags.BlockTags;
import net.minecraft.tags.DamageTypeTags;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.ai.attributes.AttributeSupplier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.gamerules.GameRules;
import net.minecraft.world.level.levelgen.Heightmap;
import org.jspecify.annotations.Nullable;

/**
 * The locust swarm: drifts over the land a few blocks up, after the nearest player, eating
 * crops, grass and leaves beneath it, and buzzing. After its life it is gone. Only players'
 * blows, fire and explosions scatter it. (scripts/tricks.js flies it on Bedrock.)
 */
public class LocustSwarm extends Mob implements GeoEntity {
	private final AnimatableInstanceCache geoCache = GeckoLibUtil.createInstanceCache(this);
	private float heading = Float.NaN;
	private int life;

	public LocustSwarm(EntityType<? extends LocustSwarm> type, Level level) {
		super(type, level);
		this.setNoGravity(true);
		this.noPhysics = true;
	}

	private static Rules.Swarm rules() {
		return SpeciesRegistry.rules().swarm();
	}

	public static AttributeSupplier.Builder createAttributes(double health) {
		return Mob.createMobAttributes().add(Attributes.MAX_HEALTH, health).add(Attributes.MOVEMENT_SPEED, 0).add(Attributes.KNOCKBACK_RESISTANCE, 1);
	}

	/** Sets it off towards `x, z`. */
	public void aimAt(double x, double z) {
		this.heading = (float) Math.toDegrees(Math.atan2(z - this.getZ(), x - this.getX()));
	}

	public int life() {
		return this.life;
	}

	@Override
	public void tick() {
		super.tick();
		this.setDeltaMovement(net.minecraft.world.phys.Vec3.ZERO);
		if (!(this.level() instanceof ServerLevel level)) return;
		Rules.Swarm r = rules();
		if (++this.life > r.life() * 20) {
			level.sendParticles(net.minecraft.core.particles.ParticleTypes.SMOKE, this.getX(), this.getY() + 0.8, this.getZ(), 20, 1.2, 0.6, 1.2, 0.02);
			this.discard();
			return;
		}
		fly(level, r);
		if (this.life % 20 != 0) return;
		if (level.getGameRules().get(GameRules.MOB_GRIEFING)) {
			for (int k = 0; k < r.bites(); k++) bite(level, this.getX(), this.getZ(), r.radius());
		}
		for (Player p : level.getEntitiesOfClass(Player.class, this.getBoundingBox().inflate(r.radius(), r.height() + 1, r.radius()))) {
			p.addEffect(new MobEffectInstance(MobEffects.HUNGER, r.hunger() * 20, 1, false, false));
		}
		if (this.random.nextBoolean()) level.playSound(null, this.getX(), this.getY(), this.getZ(), SoundEvents.BEE_LOOP_AGGRESSIVE, SoundSource.HOSTILE, 3.0F, 0.5F + this.random.nextFloat() * 0.2F);
	}

	/** A step: wander, drift after the nearest player, keep `height` blocks over the ground. */
	private void fly(ServerLevel level, Rules.Swarm r) {
		if (Float.isNaN(this.heading)) this.heading = this.random.nextFloat() * 360;
		Player p = level.getNearestPlayer(this, 64);
		if (p != null) {
			float want = (float) Math.toDegrees(Math.atan2(p.getZ() - this.getZ(), p.getX() - this.getX()));
			float d = ((want - this.heading + 540) % 360) - 180;
			this.heading += d * 0.015F;
		}
		this.heading += (this.random.nextFloat() - 0.5F) * 4;
		double step = r.speed() / 20;
		double x = this.getX() + Math.cos(Math.toRadians(this.heading)) * step;
		double z = this.getZ() + Math.sin(Math.toRadians(this.heading)) * step;
		int ground = level.getHeight(Heightmap.Types.WORLD_SURFACE, (int) Math.floor(x), (int) Math.floor(z));
		double want = ground + r.height();
		double y = this.getY() + Math.max(-0.15, Math.min(0.15, want - this.getY()));
		this.setPos(x, y, z);
	}

	/** Can the swarm eat this (crops, grass, flowers, berry bushes)? */
	public static boolean green(BlockState s) {
		return s.is(BlockTags.CROPS) || s.is(BlockTags.SMALL_FLOWERS) || s.is(Blocks.SHORT_GRASS) || s.is(Blocks.TALL_GRASS) || s.is(Blocks.FERN)
			|| s.is(Blocks.LARGE_FERN) || s.is(Blocks.SWEET_BERRY_BUSH) || s.is(Blocks.BUSH) || s.is(Blocks.SHORT_DRY_GRASS) || s.is(Blocks.TALL_DRY_GRASS);
	}

	/** One mouthful within `radius` of (x, z): what it ate, or null. */
	public static @Nullable Block bite(ServerLevel level, double x, double z, int radius) {
		int bx = (int) Math.floor(x + (level.getRandom().nextDouble() * 2 - 1) * radius);
		int bz = (int) Math.floor(z + (level.getRandom().nextDouble() * 2 - 1) * radius);
		return eatAt(level, new BlockPos(bx, level.getHeight(Heightmap.Types.WORLD_SURFACE, bx, bz) - 1, bz));
	}

	/** Eats the block at `top` if it can: what it ate, or null. */
	public static @Nullable Block eatAt(ServerLevel level, BlockPos top) {
		BlockState s = level.getBlockState(top);
		if (green(s)) {
			level.destroyBlock(top, false);
			return s.getBlock();
		}
		if (s.is(BlockTags.LEAVES) && level.getRandom().nextFloat() < 0.35F) {
			level.setBlockAndUpdate(top, Blocks.AIR.defaultBlockState());
			return s.getBlock();
		}
		if (s.is(Blocks.GRASS_BLOCK) && level.getRandom().nextFloat() < 0.12F) {
			level.setBlockAndUpdate(top, Blocks.DIRT.defaultBlockState());
			return s.getBlock();
		}
		return null;
	}

	/** A swarm appears `d` blocks from the player, heading for them. */
	public static @Nullable LocustSwarm summon(ServerLevel level, Player near, double d) {
		LocustSwarm s = dk.ulfen.africa.AfricaRegistry.SWARM.create(level, net.minecraft.world.entity.EntitySpawnReason.EVENT);
		if (s == null) return null;
		double a = level.getRandom().nextDouble() * Math.PI * 2;
		double x = near.getX() + Math.cos(a) * d, z = near.getZ() + Math.sin(a) * d;
		int ground = level.getHeight(Heightmap.Types.WORLD_SURFACE, (int) Math.floor(x), (int) Math.floor(z));
		s.snapTo(x, ground + rules().height(), z, 0, 0);
		s.aimAt(near.getX(), near.getZ());
		level.addFreshEntity(s);
		for (ServerPlayer p : level.players()) {
			if (p.distanceToSqr(s) > 96 * 96) continue;
			p.sendOverlayMessage(net.minecraft.network.chat.Component.translatable(Africa.MOD_ID + ".swarm"));
			level.playSound(null, p.blockPosition(), SoundEvents.BEE_LOOP_AGGRESSIVE, SoundSource.HOSTILE, 1.0F, 0.5F);
		}
		return s;
	}

	@Override
	public boolean hurtServer(ServerLevel level, DamageSource source, float amount) {
		boolean scatters = source.getEntity() instanceof Player || source.is(DamageTypeTags.IS_FIRE) || source.is(DamageTypeTags.IS_EXPLOSION);
		return scatters && super.hurtServer(level, source, amount);
	}

	@Override
	protected SoundEvent getHurtSound(DamageSource source) {
		return SoundEvents.BEE_HURT;
	}

	@Override
	protected SoundEvent getDeathSound() {
		return SoundEvents.BEE_DEATH;
	}

	@Override
	public boolean isPushable() {
		return false;
	}

	@Override
	protected void doPush(Entity entity) {}

	@Override
	public boolean isPushedByFluid() {
		return false;
	}

	@Override
	public boolean canBeLeashed() {
		return false;
	}

	@Override
	public void registerControllers(AnimatableManager.ControllerRegistrar controllers) {
		controllers.add(new AnimationController<>("buzz", 0, state -> state.setAndContinue(RawAnimation.begin().thenLoop("animation." + Africa.MOD_ID + "." + rules().id() + ".buzz"))));
	}

	@Override
	public AnimatableInstanceCache getAnimatableInstanceCache() {
		return this.geoCache;
	}
}
