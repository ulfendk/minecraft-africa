package dk.ulfen.africa.block;

import net.minecraft.core.BlockPos;
import net.minecraft.world.item.context.BlockPlaceContext;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Mirror;
import net.minecraft.world.level.block.Rotation;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.StateDefinition;
import net.minecraft.world.level.block.state.properties.IntegerProperty;

/**
 * A great stone block (src/blocks.mjs, kind 'big'): one corner of a stone two blocks wide,
 * high and deep. Which corner (qx, qy, qz) comes from where it is placed - even or odd x, y
 * and z - so blocks laid side by side show the quarters of great stones with a joint every
 * two blocks. Turned in a structure, the corners are turned with it.
 */
public class BigBlock extends Block {
	public static final IntegerProperty QX = IntegerProperty.create("qx", 0, 1);
	public static final IntegerProperty QY = IntegerProperty.create("qy", 0, 1);
	public static final IntegerProperty QZ = IntegerProperty.create("qz", 0, 1);

	public BigBlock(Properties props) {
		super(props);
		registerDefaultState(this.stateDefinition.any().setValue(QX, 0).setValue(QY, 0).setValue(QZ, 0));
	}

	@Override
	protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {
		builder.add(QX, QY, QZ);
	}

	/** The block's state for its place. */
	public BlockState at(BlockPos pos) {
		return defaultBlockState().setValue(QX, pos.getX() & 1).setValue(QY, pos.getY() & 1).setValue(QZ, pos.getZ() & 1);
	}

	@Override
	public BlockState getStateForPlacement(BlockPlaceContext context) {
		return at(context.getClickedPos());
	}

	/**
	 * Turned with its structure: a quarter turn clockwise takes x to -z and z to x, so the
	 * corner along x comes from the one along z, mirrored. (The parity of the offset may shift
	 * the whole pattern by a block, which still leaves whole stones.)
	 */
	@Override
	protected BlockState rotate(BlockState state, Rotation rotation) {
		int qx = state.getValue(QX), qz = state.getValue(QZ);
		return switch (rotation) {
			case CLOCKWISE_90 -> state.setValue(QX, 1 - qz).setValue(QZ, qx);
			case CLOCKWISE_180 -> state.setValue(QX, 1 - qx).setValue(QZ, 1 - qz);
			case COUNTERCLOCKWISE_90 -> state.setValue(QX, qz).setValue(QZ, 1 - qx);
			default -> state;
		};
	}

	@Override
	protected BlockState mirror(BlockState state, Mirror mirror) {
		return switch (mirror) {
			case LEFT_RIGHT -> state.setValue(QZ, 1 - state.getValue(QZ));
			case FRONT_BACK -> state.setValue(QX, 1 - state.getValue(QX));
			default -> state;
		};
	}
}
