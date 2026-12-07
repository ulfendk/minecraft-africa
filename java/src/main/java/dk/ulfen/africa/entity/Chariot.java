package dk.ulfen.africa.entity;

import java.util.List;

import com.geckolib.animatable.GeoEntity;
import com.geckolib.animatable.instance.AnimatableInstanceCache;
import com.geckolib.animatable.manager.AnimatableManager;
import com.geckolib.animation.AnimationController;
import com.geckolib.animation.RawAnimation;
import com.geckolib.constant.DataTickets;
import com.geckolib.util.GeckoLibUtil;

import dk.ulfen.africa.AfricaRegistry;
import dk.ulfen.africa.Africa;
import dk.ulfen.africa.species.Rules;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.minecraft.core.particles.ParticleTypes;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LightningBolt;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.MoverType;
import net.minecraft.world.entity.ai.attributes.AttributeSupplier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.Level;
import net.minecraft.world.phys.Vec3;
import org.jspecify.annotations.Nullable;

/**
 * The war chariot: two seats, drawn by its two horses (part of its model). It runs on the
 * ground like a horse (as the Bedrock entity's own ground controls do): walk forward and
 * it goes the way the driver looks; it climbs a block at a time and falls like anything
 * else. Only players can hurt it; sneak and hit it to pick it up again.
 */
public class Chariot extends Mob implements GeoEntity {
	private final AnimatableInstanceCache geoCache = GeckoLibUtil.createInstanceCache(this);

	public Chariot(EntityType<? extends Chariot> type, Level level) {
		super(type, level);
		this.setPersistenceRequired();
	}

	private static Rules.Chariot spec() {
		return SpeciesRegistry.rules().chariot();
	}

	public static AttributeSupplier.Builder createAttributes() {
		return Mob.createMobAttributes()
			.add(Attributes.MAX_HEALTH, spec().health())
			.add(Attributes.MOVEMENT_SPEED, spec().speed())
			.add(Attributes.STEP_HEIGHT, 1.0)
			.add(Attributes.KNOCKBACK_RESISTANCE, 1.0);
	}

	@Override
	protected InteractionResult mobInteract(Player player, InteractionHand hand) {
		if (player.isSecondaryUseActive() || this.getPassengers().size() >= spec().seats().size()) return InteractionResult.PASS;
		if (!this.level().isClientSide()) {
			player.startRiding(this);
			if (this.getFirstPassenger() == player) player.sendOverlayMessage(Component.translatable(Africa.MOD_ID + ".chariot"));
		}
		return InteractionResult.SUCCESS;
	}

	@Override
	protected boolean canAddPassenger(Entity passenger) {
		return this.getPassengers().size() < spec().seats().size();
	}

	@Override
	protected Vec3 getPassengerAttachmentPoint(Entity passenger, net.minecraft.world.entity.EntityDimensions dimensions, float scale) {
		List<List<Double>> seats = spec().seats();
		List<Double> at = seats.get(Math.min(Math.max(0, this.getPassengers().indexOf(passenger)), seats.size() - 1));
		// Bedrock seats are given facing -z; Java's attachment points face +z.
		return new Vec3(at.get(0), at.get(1), -at.get(2)).yRot(-this.getYRot() * ((float) Math.PI / 180F));
	}

	@Override
	public @Nullable LivingEntity getControllingPassenger() {
		return this.getFirstPassenger() instanceof Player p ? p : null;
	}

	@Override
	protected void tickRidden(Player player, Vec3 input) {
		super.tickRidden(player, input);
		this.setRot(player.getYRot(), 0);
		this.yRotO = this.yBodyRot = this.yHeadRot = this.getYRot();
	}

	@Override
	protected Vec3 getRiddenInput(Player player, Vec3 input) {
		return new Vec3(0, 0, player.zza);
	}

	@Override
	protected float getRiddenSpeed(Player player) {
		return (float) spec().speed();
	}

	/** The driver's input as the chariot takes it: forward or back (slower), no sideways. */
	public static Vec3 drive(float forward) {
		return new Vec3(0, 0, forward > 0 ? forward : forward * 0.35);
	}

	@Override
	public void travel(Vec3 input) {
		if (this.getControllingPassenger() instanceof Player) {
			super.travel(drive((float) input.z));
			return;
		}
		super.travel(Vec3.ZERO);
	}

	@Override
	public boolean causeFallDamage(double fallDistance, float damageModifier, DamageSource source) {
		return false;
	}

	@Override
	public void thunderHit(ServerLevel level, LightningBolt bolt) {}

	@Override
	public boolean hurtServer(ServerLevel level, DamageSource source, float damage) {
		if (!(source.getEntity() instanceof Player player)) return false;
		if (player.isShiftKeyDown() || player.isCreative()) {
			if (!this.isVehicle()) {
				if (!player.isCreative()) this.spawnAtLocation(level, new ItemStack(AfricaRegistry.item(SpeciesRegistry.rules().chariot().id())));
				this.discard();
			}
			return false;
		}
		return super.hurtServer(level, source, damage);
	}

	@Override
	public boolean isPushable() {
		return false;
	}

	@Override
	public boolean removeWhenFarAway(double distance) {
		return false;
	}

	@Override
	public void registerControllers(AnimatableManager.ControllerRegistrar controllers) {
		controllers.add(new AnimationController<>("ride", 4, state -> {
			Vec3 v = state.getDataOrDefault(DataTickets.VELOCITY, Vec3.ZERO);
			String anim = v.length() * 20 > 1 ? "move" : "idle";
			return state.setAndContinue(RawAnimation.begin().thenLoop("animation." + Africa.MOD_ID + "." + SpeciesRegistry.rules().chariot().id() + "." + anim));
		}));
	}

	@Override
	public AnimatableInstanceCache getAnimatableInstanceCache() {
		return this.geoCache;
	}
}
