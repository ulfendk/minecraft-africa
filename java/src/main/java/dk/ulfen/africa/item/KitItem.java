package dk.ulfen.africa.item;

import java.util.List;

import dk.ulfen.africa.AfricaRegistry;
import dk.ulfen.africa.Africa;
import dk.ulfen.africa.species.Rules;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Mirror;
import net.minecraft.world.level.block.Rotation;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructurePlaceSettings;
import net.minecraft.world.level.levelgen.structure.templatesystem.StructureTemplate;

/**
 * The Hut Kit: builds a round thatched hut (the template data/africa/structure/hut_kit.nbt)
 * in front of you, its doorway a few blocks ahead and turned towards you (as scripts/raids.js
 * does on Bedrock).
 */
public class KitItem extends Item {
	public KitItem(Properties props) {
		super(props);
	}

	/** The turn that puts the doorway (in the south side) towards someone looking `facing`. */
	public static Rotation turnFor(Direction facing) {
		return switch (facing) {
			case EAST -> Rotation.CLOCKWISE_90;
			case SOUTH -> Rotation.CLOCKWISE_180;
			case WEST -> Rotation.COUNTERCLOCKWISE_90;
			default -> Rotation.NONE;
		};
	}

	/**
	 * Builds the hut with its doorway at `door` (on the ground there), turned by
	 * `rotation`. Returns the corner it was placed at, or null if there is no template.
	 */
	public static BlockPos build(ServerLevel level, BlockPos door, Rotation rotation) {
		StructureTemplate t = level.getStructureTemplateManager().get(AfricaRegistry.id("hut_kit")).orElse(null);
		if (t == null) return null;
		Rules.Place p = SpeciesRegistry.rules().places().kit();
		List<Integer> d = p.door();
		BlockPos local = StructureTemplate.transform(new BlockPos(d.get(0), 0, d.get(1)), Mirror.NONE, rotation, BlockPos.ZERO);
		BlockPos corner = door.offset(-local.getX(), -p.skirt(), -local.getZ());
		StructurePlaceSettings settings = new StructurePlaceSettings().setRotation(rotation).setRotationPivot(BlockPos.ZERO);
		t.placeInWorld(level, corner, corner, settings, level.getRandom(), Block.UPDATE_ALL);
		return corner;
	}

	@Override
	public InteractionResult use(Level level, Player player, InteractionHand hand) {
		if (!(level instanceof ServerLevel server)) return InteractionResult.SUCCESS;
		Direction facing = player.getDirection();
		int ahead = SpeciesRegistry.rules().kit().ahead();
		BlockPos door = player.blockPosition().relative(facing, ahead);
		if (build(server, door, turnFor(facing)) == null) return InteractionResult.FAIL;
		player.getItemInHand(hand).consume(1, player);
		player.sendOverlayMessage(Component.translatable(Africa.MOD_ID + ".kit.built"));
		server.playSound(null, door, SoundEvents.PLAYER_LEVELUP, SoundSource.PLAYERS, 0.8F, 1.2F);
		return InteractionResult.SUCCESS;
	}
}
