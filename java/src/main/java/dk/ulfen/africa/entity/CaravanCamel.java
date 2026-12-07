package dk.ulfen.africa.entity;

import com.geckolib.animatable.instance.AnimatableInstanceCache;
import com.geckolib.animatable.manager.AnimatableManager;
import com.geckolib.util.GeckoLibUtil;

import dk.ulfen.africa.species.Species;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.entity.ai.attributes.AttributeSupplier;
import net.minecraft.world.entity.ai.attributes.Attributes;
import net.minecraft.world.entity.animal.camel.Camel;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.Level;
import org.jspecify.annotations.Nullable;

/**
 * The Caravan Camel: a vanilla camel at heart (it walks, sits, dashes and carries two), in a
 * tasselled saddle cloth with saddle bags - our own model. It always wears its saddle, so you
 * can climb on at once; the rider in front steers. Dates (and cactus) heal it.
 */
public class CaravanCamel extends Camel implements Being {
	private final AnimatableInstanceCache geoCache = GeckoLibUtil.createInstanceCache(this);
	private @Nullable Species species;
	private @Nullable BeingLogic logic;

	public CaravanCamel(EntityType<? extends Camel> type, Level level) {
		super(type, level);
		this.setTamed(true);
	}

	public static AttributeSupplier.Builder createAttributes(Species s) {
		return Camel.createAttributes().add(Attributes.MAX_HEALTH, s.health());
	}

	@Override
	public boolean isFood(ItemStack stack) {
		return species().heal().contains(BuiltInRegistries.ITEM.getKey(stack.getItem()).toString());
	}

	@Override
	public void tick() {
		super.tick();
		if (!this.level().isClientSide() && this.getItemBySlot(EquipmentSlot.SADDLE).isEmpty()) {
			this.setItemSlot(EquipmentSlot.SADDLE, new ItemStack(Items.SADDLE));
		}
	}

	@Override
	public Species species() {
		if (this.species == null) this.species = SpeciesRegistry.of(this.getType());
		return this.species;
	}

	@Override
	public BeingLogic logic() {
		if (this.logic == null) this.logic = new BeingLogic(this);
		return this.logic;
	}

	@Override
	public void registerControllers(AnimatableManager.ControllerRegistrar controllers) {
		logic().registerControllers(controllers);
	}

	@Override
	public AnimatableInstanceCache getAnimatableInstanceCache() {
		return this.geoCache;
	}
}
