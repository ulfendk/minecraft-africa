package dk.ulfen.africa.block;

import dk.ulfen.africa.entity.Being;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.minecraft.core.BlockPos;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.InsideBlockEffectApplier;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.shapes.CollisionContext;
import net.minecraft.world.phys.shapes.VoxelShape;

/**
 * The thorn hedge of a boma: a see-through tangle of acacia branches that pricks whatever
 * pushes into it, like a cactus - but never the herd (cattle and goats). Its collision box
 * is a pixel in from the sides so whatever walks into it touches the thorns. (scripts/herd.js
 * does the same on Bedrock.)
 */
public class ThornHedgeBlock extends Block {
	private static final VoxelShape COLLISION = Block.box(1, 0, 1, 15, 16, 15);

	public ThornHedgeBlock(Properties props) {
		super(props);
	}

	@Override
	protected VoxelShape getCollisionShape(BlockState state, BlockGetter level, BlockPos pos, CollisionContext context) {
		return COLLISION;
	}

	/** Does the hedge prick this one? Everything living but the herd. */
	public static boolean pricks(Entity entity) {
		if (!(entity instanceof LivingEntity)) return false;
		return !(entity instanceof Being b && b.species().herd());
	}

	@Override
	protected void entityInside(BlockState state, Level level, BlockPos pos, Entity entity, InsideBlockEffectApplier effects, boolean intersects) {
		if (!pricks(entity) || entity.tickCount % SpeciesRegistry.rules().thorns().every() != 0) return;
		entity.hurt(level.damageSources().cactus(), SpeciesRegistry.rules().thorns().damage());
	}
}
