package dk.ulfen.africa.item;

import java.util.List;

import dk.ulfen.africa.Africa;
import dk.ulfen.africa.entity.Ally;
import dk.ulfen.africa.species.Rules;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;

/**
 * The Herder's Staff: raise it, and every animal of your tame herd (cattle and goats)
 * within the staff's radius comes running to you (as scripts/herd.js does on Bedrock).
 */
public class HerdersStaffItem extends Item {
	public HerdersStaffItem(Properties props) {
		super(props);
	}

	/** Calls `player`'s tame herd within `radius` blocks to them. Returns how many came. */
	public static int callHerd(ServerLevel level, Player player, double radius) {
		List<Ally> herd = level.getEntitiesOfClass(Ally.class, player.getBoundingBox().inflate(radius), a -> a.species().herd() && a.isTame() && a.isOwnedBy(player));
		for (int k = 0; k < herd.size(); k++) {
			Ally a = herd.get(k);
			double angle = (k / (double) Math.max(1, herd.size())) * Math.PI * 2;
			a.teleportTo(player.getX() + Math.cos(angle) * 2.5, player.getY(), player.getZ() + Math.sin(angle) * 2.5);
			a.getNavigation().stop();
		}
		level.playSound(null, player.blockPosition(), SoundEvents.GOAT_HORN_SOUND_VARIANTS.get(0).value(), SoundSource.PLAYERS, 1.0F, 1.2F);
		if (player instanceof ServerPlayer sp) sp.sendOverlayMessage(Component.translatable(Africa.MOD_ID + ".herd.called", herd.size()));
		return herd.size();
	}

	@Override
	public InteractionResult use(Level level, Player player, InteractionHand hand) {
		if (!(level instanceof ServerLevel server)) return InteractionResult.SUCCESS;
		Rules.Staff staff = SpeciesRegistry.rules().staff();
		callHerd(server, player, staff.radius());
		player.getCooldowns().addCooldown(player.getItemInHand(hand), staff.cooldown() * 20);
		return InteractionResult.SUCCESS;
	}
}
