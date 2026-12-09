package dk.ulfen.africa.entity;

import java.util.List;

import com.geckolib.animatable.manager.AnimatableManager;
import com.geckolib.animation.AnimationController;
import com.geckolib.animation.RawAnimation;
import com.geckolib.animation.object.PlayState;
import com.geckolib.constant.DataTickets;

import dk.ulfen.africa.Africa;
import dk.ulfen.africa.species.Rules;
import dk.ulfen.africa.species.Species;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvent;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.damagesource.DamageSource;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.PathfinderMob;
import net.minecraft.world.entity.TamableAnimal;
import net.minecraft.world.entity.ai.attributes.AttributeSupplier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.ai.goal.EatBlockGoal;
import net.minecraft.world.entity.ai.goal.FloatGoal;
import net.minecraft.world.entity.ai.goal.FollowOwnerGoal;
import net.minecraft.world.entity.ai.goal.GoalSelector;
import net.minecraft.world.entity.ai.goal.LookAtPlayerGoal;
import net.minecraft.world.entity.ai.goal.MeleeAttackGoal;
import net.minecraft.world.entity.ai.goal.PanicGoal;
import net.minecraft.world.entity.ai.goal.RandomLookAroundGoal;
import net.minecraft.world.entity.ai.goal.SitWhenOrderedToGoal;
import net.minecraft.world.entity.ai.goal.WaterAvoidingRandomStrollGoal;
import net.minecraft.world.entity.ai.goal.target.HurtByTargetGoal;
import net.minecraft.world.entity.ai.goal.target.NearestAttackableTargetGoal;
import net.minecraft.world.entity.ai.goal.target.OwnerHurtByTargetGoal;
import net.minecraft.world.entity.ai.goal.target.OwnerHurtTargetGoal;
import net.minecraft.world.entity.animal.golem.IronGolem;
import net.minecraft.world.entity.monster.Creeper;
import net.minecraft.world.entity.monster.Enemy;
import net.minecraft.world.entity.monster.Monster;
import net.minecraft.world.entity.npc.villager.AbstractVillager;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.phys.Vec3;

/**
 * What the beings share, whatever they extend (Monster or TamableAnimal): attributes, goals
 * by kind, the predators' hunting of their prey, the Elder's rally, touch powers, sunfire,
 * the parrot's lookout, the warriors' shields and the GeckoLib controllers. One instance
 * per entity holds its timers.
 */
public final class BeingLogic {
	private final PathfinderMob mob;
	private final Being being;
	private int powerCooldown = 40;
	private int rallyCooldown;

	public <T extends PathfinderMob & Being> BeingLogic(T mob) {
		this.mob = mob;
		this.being = mob;
	}

	private Species s() {
		return this.being.species();
	}

	public static AttributeSupplier.Builder attributes(AttributeSupplier.Builder b, Species s) {
		return b.add(Attributes.MAX_HEALTH, s.health())
			.add(Attributes.MOVEMENT_SPEED, s.speed())
			.add(Attributes.FOLLOW_RANGE, s.followRange())
			.add(Attributes.KNOCKBACK_RESISTANCE, s.knockbackResistance())
			.add(Attributes.STEP_HEIGHT, 1.0)
			.add(Attributes.ATTACK_DAMAGE, Math.max(1, s.attack()));
	}

	/** Does a being that hunts `s.hunts()` go after `target`? (Monsters, but not creepers; giants; the undead.) */
	public static boolean hunted(Species s, LivingEntity target) {
		if (s.hunts().contains("monster") && target instanceof Monster && !(target instanceof Creeper)) return true;
		if (s.hunts().contains("undead") && target.is(net.minecraft.tags.EntityTypeTags.UNDEAD) && target instanceof Enemy) return true;
		return s.hunts().contains("giant") && target instanceof Being b && b.species().giant();
	}

	/** Is this one of the friendly folk (the warriors)? */
	public static boolean folk(Entity e) {
		return e instanceof Being b && b.species().folk();
	}

	/** Is `target` one of `s`'s prey (the herds for the predators, the big game for the poachers)? */
	public static boolean prey(Species s, LivingEntity target) {
		return !s.prey().isEmpty() && target instanceof Being b && s.prey().contains(b.species().id());
	}

	public void addGoals(GoalSelector goals, GoalSelector targets) {
		Species s = s();
		if (!s.prey().isEmpty()) {
			targets.addGoal(4, new NearestAttackableTargetGoal<>(this.mob, Mob.class, 10, true, false,
				(target, level) -> prey(s, target) && !(this.mob instanceof TamableAnimal t && t.isTame()) && target.distanceTo(this.mob) < 16));
		}
		goals.addGoal(0, new FloatGoal(this.mob));
		if (this.mob instanceof TamableAnimal tame) {
			goals.addGoal(1, new SitWhenOrderedToGoal(tame));
			if (s.attack() > 0) {
				goals.addGoal(3, new MeleeAttackGoal(this.mob, 1.25, true));
				targets.addGoal(1, new OwnerHurtByTargetGoal(tame));
				targets.addGoal(2, new OwnerHurtTargetGoal(tame));
				targets.addGoal(3, new HurtByTargetGoal(this.mob).setAlertOthers());
				if (!s.hunts().isEmpty()) {
					targets.addGoal(4, new NearestAttackableTargetGoal<>(this.mob, Mob.class, 10, true, false,
						(target, level) -> hunted(s, target) && target.distanceTo(this.mob) < 16));
				}
				if (s.wildHostile()) {
					targets.addGoal(3, new NearestAttackableTargetGoal<>(this.mob, Player.class, 10, true, false, (target, level) -> !tame.isTame()));
					targets.addGoal(4, new NearestAttackableTargetGoal<>(this.mob, AbstractVillager.class, 10, false, false, (target, level) -> !tame.isTame()));
				}
			} else {
				goals.addGoal(2, new PanicGoal(this.mob, 1.3));
			}
			goals.addGoal(5, new FollowOwnerGoal(tame, 1.1, 10.0F, 3.0F));
		} else if (s.attack() > 0) {
			goals.addGoal(3, new MeleeAttackGoal(this.mob, 1.25, true));
		}
		if (s.opensDoors() && this.mob.getNavigation() instanceof net.minecraft.world.entity.ai.navigation.GroundPathNavigation nav) {
			nav.setCanOpenDoors(true);
			goals.addGoal(6, new net.minecraft.world.entity.ai.goal.OpenDoorGoal(this.mob, false));
		}
		if (s.thief() != null) {
			goals.addGoal(2, new Trickster.RunWithLootGoal(this.mob));
			goals.addGoal(4, new Trickster.RaidChestGoal(this.mob));
		}
		if (!"never".equals(s.sleeps())) goals.addGoal(6, new SleepGoal(this.mob, this.being));
		if (s.grazes()) goals.addGoal(7, new EatBlockGoal(this.mob));
		goals.addGoal(8, new WaterAvoidingRandomStrollGoal(this.mob, 0.8));
		goals.addGoal(9, new LookAtPlayerGoal(this.mob, Player.class, 8.0F));
		goals.addGoal(10, new RandomLookAroundGoal(this.mob));
		if (s.hostile()) {
			targets.addGoal(1, new HurtByTargetGoal(this.mob).setAlertOthers());
			targets.addGoal(2, new NearestAttackableTargetGoal<>(this.mob, Player.class, true));
			targets.addGoal(3, new NearestAttackableTargetGoal<>(this.mob, AbstractVillager.class, false));
			targets.addGoal(3, new NearestAttackableTargetGoal<>(this.mob, IronGolem.class, true));
			targets.addGoal(3, new NearestAttackableTargetGoal<>(this.mob, PathfinderMob.class, 10, true, false, (target, level) -> folk(target)));
		}
	}

	/** Hurt: the Elder rallies every friendly warrior near (speed and strength). Returns how many. */
	public int rally(ServerLevel level) {
		Species.Rally r = s().rally();
		if (r == null || this.rallyCooldown > 0) return 0;
		this.rallyCooldown = r.cooldown() * 20;
		this.being.playAction("cast");
		level.playSound(null, this.mob, SoundEvents.EVOKER_PREPARE_ATTACK, SoundSource.NEUTRAL, 2.0F, 0.7F);
		List<PathfinderMob> folk = level.getEntitiesOfClass(PathfinderMob.class, this.mob.getBoundingBox().inflate(r.radius()), BeingLogic::folk);
		for (PathfinderMob e : folk) {
			e.addEffect(new MobEffectInstance(MobEffects.SPEED, r.seconds() * 20, 0), this.mob);
			e.addEffect(new MobEffectInstance(MobEffects.STRENGTH, r.seconds() * 20, 0), this.mob);
		}
		tellNear(level, r.radius() + 8, "rally");
		return folk.size();
	}

	private static net.minecraft.core.Holder<net.minecraft.world.effect.MobEffect> effect(String id) {
		return BuiltInRegistries.MOB_EFFECT.get(Identifier.withDefaultNamespace(id)).orElseThrow();
	}

	/** After a hit: a touch power's effects. */
	public void afterHit(Entity target) {
		Species.Touch t = s().touch();
		if (t == null || !(target instanceof LivingEntity living)) return;
		living.addEffect(new MobEffectInstance(effect(t.effect()), t.seconds() * 20, t.amplifier()), this.mob);
		if (t.also() != null) living.addEffect(new MobEffectInstance(effect(t.also()), t.seconds() * 20, 0), this.mob);
	}

	/** Ra burns what he fights with sunfire. Returns true if he did. */
	public boolean sunfire(ServerLevel level) {
		Species.Sunfire f = s().sunfire();
		LivingEntity target = this.mob.getTarget();
		if (f == null || target == null || !target.isAlive() || this.rallyCooldown > 0) return false;
		this.rallyCooldown = f.cooldown() * 20;
		this.being.playAction("cast");
		burn(level, this.mob, target.position(), 1.5, f.seconds(), (float) f.damage());
		return true;
	}

	/**
	 * Sunfire at `at`: everything living within `radius` (but `source`) burns for `seconds`
	 * and takes `damage`. Returns how many it struck.
	 */
	public static int burn(ServerLevel level, @org.jspecify.annotations.Nullable LivingEntity source, Vec3 at, double radius, int seconds, float damage) {
		level.sendParticles(net.minecraft.core.particles.ParticleTypes.FLAME, at.x, at.y + 0.5, at.z, 30, radius / 2, 0.5, radius / 2, 0.02);
		level.playSound(null, at.x, at.y, at.z, SoundEvents.BLAZE_SHOOT, SoundSource.NEUTRAL, 1.0F, 0.7F);
		int n = 0;
		for (LivingEntity e : level.getEntitiesOfClass(LivingEntity.class, new net.minecraft.world.phys.AABB(at, at).inflate(radius), e -> e != source && e.isAlive())) {
			e.igniteForSeconds(seconds);
			e.hurtServer(level, source != null ? level.damageSources().indirectMagic(source, source) : level.damageSources().magic(), damage);
			n++;
		}
		return n;
	}

	// ------------------------------------------------------------ boss bar

	private net.minecraft.server.level.@org.jspecify.annotations.Nullable ServerBossEvent bossBar;

	/** The boss bar, or null for those who aren't bosses. */
	public net.minecraft.server.level.@org.jspecify.annotations.Nullable ServerBossEvent bossBar() {
		if (!s().boss()) return null;
		if (this.bossBar == null) {
			this.bossBar = new net.minecraft.server.level.ServerBossEvent(this.mob.getUUID(), this.mob.getDisplayName(),
				net.minecraft.world.BossEvent.BossBarColor.RED, net.minecraft.world.BossEvent.BossBarOverlay.NOTCHED_10);
		}
		return this.bossBar;
	}

	public void seenBy(ServerPlayer p, boolean seen) {
		var bar = bossBar();
		if (bar == null) return;
		if (seen && !(this.mob instanceof TamableAnimal t && t.isTame())) bar.addPlayer(p);
		else bar.removePlayer(p);
	}

	/** Called when hurt: the rally. */
	public void onHurt(ServerLevel level) {
		if ("rally".equals(s().power())) rally(level);
		if (s().thief() != null) {
			Trickster.dropLoot(level, this.mob);
			Trickster.uproar(level, this.mob, false);
		}
	}

	/** A thief's clocks (game ticks): when it drops its loot, and when it may try another trick. */
	long lootUntil;
	long nextTrick;
	private java.util.regex.Pattern[] camouflage;

	/** Which skin a chameleon takes on over `below` (-1: keep its colour). */
	public int camouflageFor(net.minecraft.world.level.block.state.BlockState below) {
		List<Species.Camouflage> c = s().camouflage();
		if (this.camouflage == null) this.camouflage = c.stream().map(k -> java.util.regex.Pattern.compile(k.blocks())).toArray(java.util.regex.Pattern[]::new);
		String id = BuiltInRegistries.BLOCK.getKey(below.getBlock()).toString();
		for (int i = 0; i < c.size(); i++) if (this.camouflage[i].matcher(id).find()) return c.get(i).variant();
		return -1;
	}

	private void tellNear(ServerLevel level, double radius, String key) {
		for (ServerPlayer p : level.players()) if (p.distanceTo(this.mob) < radius) p.sendOverlayMessage(Component.translatable(Africa.MOD_ID + "." + key));
	}

	/** Is `from` in front of `self` (within the shields' arc of where it faces)? */
	public static boolean inFront(LivingEntity self, Vec3 from) {
		Vec3 d = from.subtract(self.position()).multiply(1, 0, 1);
		if (d.lengthSqr() < 1.0E-4) return true;
		Vec3 look = Vec3.directionFromRotation(0, self.getYHeadRot());
		double cos = d.normalize().dot(look);
		return cos >= Math.cos(Math.toRadians(SpeciesRegistry.rules().blocking().arc()));
	}

	/**
	 * Would a guard with a shield catch this blow on it? Only blows (and shots) from
	 * the front, with the guards' chance; `roll` is the dice (0..1).
	 */
	public boolean wouldBlock(DamageSource source, float roll) {
		if (s().shield() == null) return false;
		Entity from = source.getDirectEntity() != null ? source.getDirectEntity() : source.getEntity();
		if (from == null || from == this.mob) return false;
		Rules.Blocking b = SpeciesRegistry.rules().blocking();
		return roll < b.mobChance() && inFront(this.mob, from.position());
	}

	/** If the guard blocks the blow: the clang and the raised shield. Returns true if it was blocked. */
	public boolean tryBlock(ServerLevel level, DamageSource source) {
		if (!wouldBlock(source, this.mob.getRandom().nextFloat())) return false;
		level.playSound(null, this.mob, SoundEvents.SHIELD_BLOCK.value(), SoundSource.NEUTRAL, 1.0F, 0.9F + this.mob.getRandom().nextFloat() * 0.2F);
		this.being.playAction("block");
		return true;
	}

	/** The tame ShoulderBird's lookout: croaks at its owner when a monster is near. Returns true if it did. */
	public boolean lookout(ServerLevel level) {
		Species.Lookout l = s().lookout();
		if (l == null || this.powerCooldown > 0 || !(this.mob instanceof TamableAnimal t) || !t.isTame() || !(t.getOwner() instanceof ServerPlayer owner)) return false;
		boolean danger = !level.getEntitiesOfClass(LivingEntity.class, this.mob.getBoundingBox().inflate(l.radius()), e -> e instanceof Enemy && e.isAlive()).isEmpty();
		if (!danger) return false;
		this.powerCooldown = l.cooldown() * 20;
		this.being.playAction("squawk");
		level.playSound(null, this.mob, SoundEvents.PARROT_AMBIENT, SoundSource.NEUTRAL, 1.5F, 0.5F);
		owner.sendOverlayMessage(Component.translatable(Africa.MOD_ID + ".squawk"));
		return true;
	}

	public void tick(ServerLevel level) {
		var bar = bossBar();
		if (bar != null) {
			bar.setProgress(this.mob.getHealth() / this.mob.getMaxHealth());
			if (this.mob instanceof TamableAnimal t && t.isTame()) bar.removeAllPlayers();
		}
		if (this.mob.tickCount % 10 == 0 && "sunfire".equals(s().power())) sunfire(level);
		if (this.rallyCooldown > 0) this.rallyCooldown--;
		if (this.powerCooldown > 0) this.powerCooldown--;
		else if (this.mob.tickCount % 10 == 0 && "lookout".equals(s().power())) lookout(level);
		if (this.mob.tickCount % 20 == 0 && s().thief() != null) Trickster.tick(level, this.mob, this);
		if (this.mob.tickCount % 20 == 0 && !s().camouflage().isEmpty()) {
			int v = camouflageFor(level.getBlockState(net.minecraft.core.BlockPos.containing(this.mob.getX(), this.mob.getY() - 0.2, this.mob.getZ())));
			if (v >= 0 && v != this.being.skin()) this.being.setSkin(v);
		}
	}

	public static SoundEvent sound(String id) {
		return BuiltInRegistries.SOUND_EVENT.getValue(Identifier.parse(id));
	}

	public float voicePitch() {
		Species.Sounds so = s().sounds();
		return so.pitchMin() + this.mob.getRandom().nextFloat() * (so.pitchMax() - so.pitchMin());
	}

	public String animation(String name) {
		return "animation." + Africa.MOD_ID + "." + s().id() + "." + name;
	}

	/** Ticks left of the grazing animation (client side, set by entity event 10 from EatBlockGoal). */
	private int eatTicks;

	/** Entity event 10: it has begun to crop grass. Returns true if it was handled. */
	public boolean handleEntityEvent(byte id) {
		if (id != 10 || !s().grazes()) return false;
		this.eatTicks = 40;
		return true;
	}

	/** Every tick, both sides: count down grazing; a sleeper stays put. */
	public void restTick() {
		if (this.eatTicks > 0) this.eatTicks--;
		if (this.being.isResting()) this.mob.getNavigation().stop();
	}

	private String pickMove(Species s, double speed) {
		if (this.being.isResting() && s.hasAnimation("sleep")) return "sleep";
		if (this.mob instanceof TamableAnimal t && t.isInSittingPose() && s.hasAnimation("sit")) return "sit";
		if (this.eatTicks > 0 && s.hasAnimation("eat")) return "eat";
		// A thief with loot gallops off clutching it (the main hand is synced to the client).
		if (!this.mob.getMainHandItem().isEmpty() && s.thief() != null && s.hasAnimation("carry")) return "carry";
		if (speed > 4 && s.hasAnimation("run")) return "run";
		if (speed > 0.4 && s.hasAnimation("walk")) return "walk";
		return "idle";
	}

	public void registerControllers(AnimatableManager.ControllerRegistrar controllers) {
		Species s = s();
		controllers.add(new AnimationController<>("move", 4, state -> {
			Vec3 v = state.getDataOrDefault(DataTickets.VELOCITY, Vec3.ZERO);
			double speed = Math.sqrt(v.x * v.x + v.z * v.z) * 20;
			return state.setAndContinue(RawAnimation.begin().thenLoop(animation(pickMove(s, speed))));
		}));
		AnimationController<?> action = new AnimationController<>("action", 2, state -> PlayState.STOP);
		for (String extra : List.of("attack", "cast", "squawk", "block", "snatch", "rummage", "screech")) {
			if (s.hasAnimation(extra)) action.triggerableAnim(extra, RawAnimation.begin().thenPlay(animation(extra)));
		}
		controllers.add(action);
	}
}
