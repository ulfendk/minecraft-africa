package dk.ulfen.africa;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.function.Predicate;

import dk.ulfen.africa.block.BigBlock;
import dk.ulfen.africa.block.ThornHedgeBlock;
import dk.ulfen.africa.block.WallPlateBlock;
import dk.ulfen.africa.entity.CaravanCamel;
import dk.ulfen.africa.entity.Chariot;
import dk.ulfen.africa.entity.FlagEntity;
import dk.ulfen.africa.item.BaobabSeedItem;
import dk.ulfen.africa.item.HerdersStaffItem;
import dk.ulfen.africa.entity.Hostile;
import dk.ulfen.africa.entity.ShoulderBird;
import dk.ulfen.africa.entity.ShipEntity;
import dk.ulfen.africa.entity.Ally;
import dk.ulfen.africa.item.KitItem;
import dk.ulfen.africa.item.PlaceItem;
import dk.ulfen.africa.item.ShipItem;
import dk.ulfen.africa.species.BlockSpec;
import dk.ulfen.africa.species.Gear;
import dk.ulfen.africa.species.Rules;
import dk.ulfen.africa.species.ShipSpec;
import dk.ulfen.africa.species.Species;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.fabricmc.fabric.api.biome.v1.BiomeModifications;
import net.fabricmc.fabric.api.biome.v1.BiomeSelectionContext;
import net.fabricmc.fabric.api.biome.v1.BiomeSelectors;
import net.fabricmc.fabric.api.creativetab.v1.FabricCreativeModeTab;
import net.fabricmc.fabric.api.object.builder.v1.entity.FabricDefaultAttributeRegistry;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Holder;
import net.minecraft.core.Registry;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.tags.BiomeTags;
import net.minecraft.tags.TagKey;
import net.minecraft.util.RandomSource;
import net.minecraft.world.Difficulty;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.EquipmentSlotGroup;
import net.minecraft.world.entity.Mob;
import net.minecraft.world.entity.MobCategory;
import net.minecraft.world.entity.SpawnPlacementTypes;
import net.minecraft.world.entity.SpawnPlacements;
import net.minecraft.world.entity.ai.attributes.AttributeModifier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.monster.Monster;
import net.minecraft.world.food.FoodProperties;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.ItemUseAnimation;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.SpawnEggItem;
import net.minecraft.world.item.ToolMaterial;
import net.minecraft.world.item.component.Consumable;
import net.minecraft.world.item.component.ItemAttributeModifiers;
import net.minecraft.world.item.consume_effects.ApplyStatusEffectsConsumeEffect;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.component.BlocksAttacks;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.material.MapColor;
import java.util.Optional;
import net.minecraft.world.item.equipment.Equippable;
import net.minecraft.world.level.ServerLevelAccessor;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.biome.Biomes;
import net.minecraft.world.level.levelgen.Heightmap;

/** Everything the mod adds to the game registries: the people and the animals, the boats, the ox cart, items, blocks and the creative tab. */
public final class AfricaRegistry {
	/** Entity types of the beings by species id, in the order of src/creatures/index.mjs. */
	public static final Map<String, EntityType<? extends Mob>> TYPES = new LinkedHashMap<>();
	public static final Map<String, EntityType<ShipEntity>> SHIPS = new LinkedHashMap<>();
	public static final Map<String, EntityType<FlagEntity>> FLAGS = new LinkedHashMap<>();
	public static final Map<String, Item> SPAWN_EGGS = new LinkedHashMap<>();
	public static final Map<String, Item> ITEMS = new LinkedHashMap<>();
	public static final Map<String, Block> BLOCKS = new LinkedHashMap<>();
	public static EntityType<Chariot> CHARIOT;
	public static EntityType<dk.ulfen.africa.entity.LocustSwarm> SWARM;

	private AfricaRegistry() {}

	public static Identifier id(String path) {
		return Identifier.fromNamespaceAndPath(Africa.MOD_ID, path);
	}

	public static Item item(String id) {
		Item i = ITEMS.get(id);
		if (i == null) throw new IllegalArgumentException("Unknown item " + id);
		return i;
	}

	@SuppressWarnings("unchecked")
	public static <T extends Mob> EntityType<T> type(String speciesId) {
		EntityType<? extends Mob> t = TYPES.get(speciesId);
		if (t == null) throw new IllegalArgumentException("Unknown being " + speciesId);
		return (EntityType<T>) t;
	}

	private static <T extends net.minecraft.world.entity.Entity> EntityType<T> entity(String name, EntityType.Builder<T> builder) {
		ResourceKey<EntityType<?>> key = ResourceKey.create(Registries.ENTITY_TYPE, id(name));
		return Registry.register(BuiltInRegistries.ENTITY_TYPE, key, builder.build(key));
	}

	static void register() {
		for (Species s : SpeciesRegistry.all()) registerBeing(s);
		for (ShipSpec s : SpeciesRegistry.ships()) {
			EntityType<ShipEntity> type = entity(s.id(), EntityType.Builder.<ShipEntity>of(ShipEntity::new, MobCategory.MISC).sized(s.width(), s.height()).clientTrackingRange(16));
			FabricDefaultAttributeRegistry.register(type, ShipEntity.createAttributes(s));
			SHIPS.put(s.id(), type);
		}
		Rules rules = SpeciesRegistry.rules();
		for (Rules.Flag f : rules.flags()) {
			EntityType<FlagEntity> type = entity(f.id(), EntityType.Builder.of(FlagEntity::new, MobCategory.MISC).sized(f.width(), f.height()).clientTrackingRange(10));
			FabricDefaultAttributeRegistry.register(type, FlagEntity.createAttributes(f.health()));
			FLAGS.put(f.id(), type);
		}

		Rules.Chariot c = rules.chariot();
		CHARIOT = entity(c.id(), EntityType.Builder.of(Chariot::new, MobCategory.MISC).sized(c.width(), c.height()).clientTrackingRange(10));
		FabricDefaultAttributeRegistry.register(CHARIOT, Chariot.createAttributes());

		Rules.Swarm sw = rules.swarm();
		SWARM = entity(sw.id(), EntityType.Builder.of(dk.ulfen.africa.entity.LocustSwarm::new, MobCategory.MISC).sized(sw.width(), sw.height2()).clientTrackingRange(10).updateInterval(1));
		FabricDefaultAttributeRegistry.register(SWARM, dk.ulfen.africa.entity.LocustSwarm.createAttributes(sw.health()));

		registerBlocks();
		registerItems();

		CreativeModeTab tab = FabricCreativeModeTab.builder()
			.title(Component.translatable("itemGroup." + Africa.MOD_ID))
			.icon(() -> new ItemStack(item("maasai_shield")))
			.displayItems((params, out) -> {
				ITEMS.values().forEach(out::accept);
				SPAWN_EGGS.values().forEach(out::accept);
			})
			.build();
		Registry.register(BuiltInRegistries.CREATIVE_MODE_TAB, id("africa"), tab);
	}

	private static void registerBeing(Species s) {
		EntityType.Builder<? extends Mob> builder = s.mount() != null
			? EntityType.Builder.<CaravanCamel>of(CaravanCamel::new, MobCategory.CREATURE)
			: s.hostile()
				? EntityType.Builder.<Hostile>of(Hostile::new, MobCategory.MONSTER)
				: s.shoulder()
					? EntityType.Builder.<ShoulderBird>of(ShoulderBird::new, MobCategory.CREATURE)
					: EntityType.Builder.<Ally>of(Ally::new, s.wildHostile() ? MobCategory.MONSTER : MobCategory.CREATURE);
		builder.sized(s.width(), s.height()).eyeHeight(s.height() * 0.88F).clientTrackingRange(s.boss() ? 16 : 10);
		if (s.god() || s.traits().fireproof()) builder.fireImmune();
		EntityType<? extends Mob> type = entity(s.id(), builder);
		TYPES.put(s.id(), type);
		FabricDefaultAttributeRegistry.register(type, s.mount() != null ? CaravanCamel.createAttributes(s) : s.hostile() ? Hostile.createAttributes(s) : s.shoulder() ? ShoulderBird.createAttributes(s) : Ally.createAttributes(s));
		registerSpawns(s, type);
	}

	// ---------------------------------------------------------------- items

	private static Item register(String name, Function<Item.Properties, Item> factory, Item.Properties props) {
		ResourceKey<Item> key = ResourceKey.create(Registries.ITEM, id(name));
		return Registry.register(BuiltInRegistries.ITEM, key, factory.apply(props.setId(key)));
	}

	/** A hat is a helmet: worn on the head, with its armour. Its 3D model is drawn on the head (no armour texture). */
	private static Item.Properties hat(String id, int armor) {
		return new Item.Properties().stacksTo(1)
			.component(DataComponents.EQUIPPABLE, Equippable.builder(EquipmentSlot.HEAD).setEquipSound(SoundEvents.ARMOR_EQUIP_LEATHER).build())
			.attributes(ItemAttributeModifiers.builder()
				.add(Attributes.ARMOR, new AttributeModifier(id(id + "_armor"), armor, AttributeModifier.Operation.ADD_VALUE), EquipmentSlotGroup.HEAD)
				.build());
	}

	/** The marula fruit: heals, shields and strengthens, and takes away every bad effect. */
	private static Item.Properties apple() {
		Rules.Mead r = SpeciesRegistry.rules().apple();
		List<MobEffectInstance> effects = new ArrayList<>();
		for (Rules.Effect e : r.effects()) {
			Holder<net.minecraft.world.effect.MobEffect> effect = BuiltInRegistries.MOB_EFFECT.get(Identifier.withDefaultNamespace(e.id())).orElseThrow();
			effects.add(new MobEffectInstance(effect, e.seconds() * 20, e.amplifier()));
		}
		List<Holder<net.minecraft.world.effect.MobEffect>> bad = new ArrayList<>();
		for (var e : BuiltInRegistries.MOB_EFFECT.listElements().toList()) if (e.value().getCategory() == net.minecraft.world.effect.MobEffectCategory.HARMFUL) bad.add(e);
		Consumable eat = Consumable.builder().consumeSeconds(1.6F).animation(ItemUseAnimation.EAT).sound(SoundEvents.GENERIC_EAT)
			.onConsume(new net.minecraft.world.item.consume_effects.RemoveStatusEffectsConsumeEffect(net.minecraft.core.HolderSet.direct(bad)))
			.onConsume(new ApplyStatusEffectsConsumeEffect(effects)).build();
		FoodProperties food = new FoodProperties.Builder().nutrition(r.hunger()).saturationModifier(1.2F).alwaysEdible().build();
		return new Item.Properties().stacksTo(16).food(food, eat).component(DataComponents.ENCHANTMENT_GLINT_OVERRIDE, true);
	}

	private static Item.Properties mead() {
		Rules.Mead r = SpeciesRegistry.rules().mead();
		List<MobEffectInstance> effects = new ArrayList<>();
		for (Rules.Effect e : r.effects()) {
			Holder<net.minecraft.world.effect.MobEffect> effect = BuiltInRegistries.MOB_EFFECT.get(Identifier.withDefaultNamespace(e.id())).orElseThrow();
			effects.add(new MobEffectInstance(effect, e.seconds() * 20, e.amplifier()));
		}
		Consumable drink = Consumable.builder().consumeSeconds(1.6F).animation(ItemUseAnimation.DRINK).sound(SoundEvents.GENERIC_DRINK).hasConsumeParticles(false)
			.onConsume(new ApplyStatusEffectsConsumeEffect(effects)).build();
		FoodProperties food = new FoodProperties.Builder().nutrition(r.hunger()).saturationModifier(0.3F).alwaysEdible().build();
		return new Item.Properties().stacksTo(16).food(food, drink).usingConvertsTo(Items.GLASS_BOTTLE);
	}

	private static void registerItems() {
		for (Gear g : SpeciesRegistry.gear()) {
			Item.Properties p = new Item.Properties().stacksTo(g.stack());
			Item item = switch (g.kind()) {
				case "sword" -> {
					Gear.Sword s = g.sword();
					boolean diamond = s.tier().equals("diamond");
					// The material adds 2 (iron) or 3 (diamond), the fist 1.
					yield register(g.id(), Item::new, p.sword(diamond ? ToolMaterial.DIAMOND : ToolMaterial.IRON, s.damage() - 1 - (diamond ? 3 : 2), s.speed()).durability(s.durability()));
				}
				case "shield" -> register(g.id(), Item::new, shield(p));
				case "kit" -> register(g.id(), KitItem::new, p);
				case "food" -> register(g.id(), Item::new, p.food(new FoodProperties.Builder().nutrition(g.food().hunger()).saturationModifier(g.food().saturation()).build()));
				case "flag" -> register(g.id(), props -> new PlaceItem(() -> FLAGS.get(g.id()), props), p);
				case "ship" -> register(g.id(), props -> new ShipItem(() -> SHIPS.get(g.id()), props), p);
				case "hat" -> register(g.id(), Item::new, hat(g.id(), g.hat().armor()));
				case "drink" -> register(g.id(), Item::new, mead());
				case "apple" -> register(g.id(), Item::new, apple());
				case "chariot" -> register(g.id(), props -> new PlaceItem(() -> CHARIOT, props), p);
				case "tree" -> register(g.id(), BaobabSeedItem::new, p);
				case "staff" -> register(g.id(), HerdersStaffItem::new, p);
				default -> register(g.id(), Item::new, p);
			};
			ITEMS.put(g.id(), item);
		}
		BLOCKS.forEach((id, block) -> ITEMS.put(id, register(id, props -> new BlockItem(block, props), new Item.Properties().useBlockDescriptionPrefix())));
		for (Species s : SpeciesRegistry.all()) {
			SPAWN_EGGS.put(s.id(), register(s.id() + "_spawn_egg", SpawnEggItem::new, new Item.Properties().spawnEgg(TYPES.get(s.id()))));
		}
	}

	/**
	 * A cowhide shield: held up (used), it blocks blows from the front like the vanilla shield;
	 * carried in the off hand. The numbers are the vanilla shield's, the durability ours.
	 */
	private static Item.Properties shield(Item.Properties p) {
		Rules.Blocking b = SpeciesRegistry.rules().blocking();
		BlocksAttacks blocks = new BlocksAttacks(0.25F, 1.0F,
			List.of(new BlocksAttacks.DamageReduction((float) b.arc(), Optional.empty(), 0.0F, 1.0F)),
			new BlocksAttacks.ItemDamageFunction(3.0F, 1.0F, (float) b.wear()),
			Optional.empty(), Optional.of(SoundEvents.SHIELD_BLOCK), Optional.of(SoundEvents.SHIELD_BREAK));
		return p.durability(b.durability()).component(DataComponents.BLOCKS_ATTACKS, blocks)
			.equippableUnswappable(EquipmentSlot.OFFHAND).repairable(Items.LEATHER).enchantable(1);
	}

	// ---------------------------------------------------------------- blocks

	private static SoundType soundType(String name) {
		try {
			return (SoundType) SoundType.class.getField(name).get(null);
		} catch (ReflectiveOperationException e) {
			throw new IllegalArgumentException("Unknown sound type " + name, e);
		}
	}

	private static MapColor mapColor(BlockSpec b) {
		return switch (b.id()) {
			case "thatch" -> MapColor.SAND;
			case "mud_wall" -> MapColor.DIRT;
			case "ochre_clay", "shuka_cloth" -> MapColor.TERRACOTTA_RED;
			case "baobab_leaves" -> MapColor.PLANT;
			case "baobab_bark" -> MapColor.TERRACOTTA_PINK;
			default -> MapColor.WOOD;
		};
	}

	private static void registerBlocks() {
		for (BlockSpec b : SpeciesRegistry.blocks()) {
			BlockBehaviour.Properties p = BlockBehaviour.Properties.of().mapColor(mapColor(b)).sound(soundType(b.sound())).strength(b.hardness(), b.hardness() * 3);
			Function<BlockBehaviour.Properties, Block> factory = Block::new;
			if (b.kind().equals("leaves")) p = p.noOcclusion().isViewBlocking((st, l, pos, box) -> false).isSuffocating((st, l, pos) -> false);
			if (b.kind().equals("wall")) {
				p = p.noOcclusion().noCollision().isViewBlocking((st, l, pos, box) -> false).isSuffocating((st, l, pos) -> false);
				factory = props -> new WallPlateBlock(props, b.box());
			}
			if (b.kind().equals("thorns")) {
				p = p.noOcclusion().isViewBlocking((st, l, pos, box) -> false).isSuffocating((st, l, pos) -> false);
				factory = ThornHedgeBlock::new;
			}
			if (b.kind().equals("big")) factory = BigBlock::new;
			if (b.sound().equals("STONE")) p = p.requiresCorrectToolForDrops();
			if (b.flammable()) p = p.ignitedByLava();
			ResourceKey<Block> key = ResourceKey.create(Registries.BLOCK, id(b.id()));
			BLOCKS.put(b.id(), Registry.register(BuiltInRegistries.BLOCK, key, factory.apply(p.setId(key))));
		}
	}

	// ---------------------------------------------------------------- spawning

	@SuppressWarnings({ "unchecked", "rawtypes" })
	private static void registerSpawns(Species s, EntityType<? extends Mob> type) {
		SpawnPlacements.register((EntityType) type, s.water() ? SpawnPlacementTypes.IN_WATER : SpawnPlacementTypes.ON_GROUND, s.water() ? Heightmap.Types.OCEAN_FLOOR : Heightmap.Types.MOTION_BLOCKING_NO_LEAVES,
			(SpawnPlacements.SpawnPredicate) (t, level, reason, pos, random) -> checkSpawn(s, (EntityType<? extends Mob>) t, level, reason, pos, random));
		MobCategory category = s.hostile() || s.wildHostile() ? MobCategory.MONSTER : MobCategory.CREATURE;
		for (Species.Spawn sp : s.spawn()) {
			Predicate<BiomeSelectionContext> where = sp.biomes().stream().map(AfricaRegistry::biomes).reduce(Predicate::or).orElse(c -> false);
			BiomeModifications.addSpawn(where, category, type, sp.weight(), sp.min(), sp.max());
		}
	}

	/** A spawn is allowed if any of the species' spawn entries allows it here (biome and placement). */
	@SuppressWarnings({ "unchecked", "rawtypes" })
	private static boolean checkSpawn(Species s, EntityType<? extends Mob> type, ServerLevelAccessor level, EntitySpawnReason reason, BlockPos pos, RandomSource random) {
		boolean hostile = s.hostile() || s.wildHostile();
		if (hostile && level.getDifficulty() == Difficulty.PEACEFUL) return false;
		// The bosses are rare: most chances to spawn one are let go.
		if (s.boss() && reason == EntitySpawnReason.NATURAL && random.nextInt(8) != 0) return false;
		boolean spawner = reason == EntitySpawnReason.SPAWNER || reason == EntitySpawnReason.TRIAL_SPAWNER;
		Holder<Biome> biome = level.getBiome(pos);
		EntityType raw = type;
		for (Species.Spawn sp : s.spawn()) {
			if (!spawner && sp.biomes().stream().noneMatch(b -> inBiome(biome, b))) continue;
			boolean ok = switch (sp.placement()) {
				case "night" -> hostile ? Monster.checkMonsterSpawnRules(raw, level, reason, pos, random) : level.getRawBrightness(pos, 0) <= 7;
				case "day" -> Mob.checkMobSpawnRules(raw, level, reason, pos, random) && level.getRawBrightness(pos, 0) > 8;
				case "any" -> hostile ? Monster.checkAnyLightMonsterSpawnRules(raw, level, reason, pos, random) : Mob.checkMobSpawnRules(raw, level, reason, pos, random);
				case "water" -> level.getFluidState(pos).is(net.minecraft.tags.FluidTags.WATER) && pos.getY() < level.getSeaLevel() - 6;
				default -> false;
			};
			if (ok) return true;
		}
		return false;
	}

	/** Biome groups used in the shared spec (src/lib/behavior.mjs has the Bedrock tags). */
	private static final Map<String, List<Object>> BIOMES = new LinkedHashMap<>();

	static {
		BIOMES.put("desert", List.of(Biomes.DESERT));
		BIOMES.put("savanna", List.of(BiomeTags.IS_SAVANNA));
		BIOMES.put("plains", List.of(Biomes.PLAINS, Biomes.SUNFLOWER_PLAINS));
		BIOMES.put("badlands", List.of(BiomeTags.IS_BADLANDS));
		BIOMES.put("river", List.of(BiomeTags.IS_RIVER));
		BIOMES.put("swamp", List.of(Biomes.SWAMP, Biomes.MANGROVE_SWAMP));
		BIOMES.put("jungle", List.of(BiomeTags.IS_JUNGLE));
		BIOMES.put("beach", List.of(BiomeTags.IS_BEACH));
		BIOMES.put("ocean", List.of(BiomeTags.IS_OCEAN));
		BIOMES.put("overworld", List.of(BiomeTags.IS_OVERWORLD));
	}

	private static List<Object> group(String name) {
		List<Object> g = BIOMES.get(name);
		if (g == null) throw new IllegalArgumentException("Unknown biome group " + name);
		return g;
	}

	@SuppressWarnings("unchecked")
	private static Predicate<BiomeSelectionContext> biomes(String name) {
		List<Predicate<BiomeSelectionContext>> out = new ArrayList<>();
		List<ResourceKey<Biome>> keys = new ArrayList<>();
		for (Object o : group(name)) {
			if (o instanceof TagKey<?> tag) out.add(BiomeSelectors.tag((TagKey<Biome>) tag));
			else keys.add((ResourceKey<Biome>) o);
		}
		if (!keys.isEmpty()) out.add(BiomeSelectors.includeByKey(keys));
		return out.stream().reduce(Predicate::or).orElse(c -> false);
	}

	@SuppressWarnings("unchecked")
	private static boolean inBiome(Holder<Biome> biome, String name) {
		for (Object o : group(name)) {
			if (o instanceof TagKey<?> tag ? biome.is((TagKey<Biome>) tag) : biome.is((ResourceKey<Biome>) o)) return true;
		}
		return false;
	}
}
