package dk.ulfen.africa.client;

import dk.ulfen.africa.AfricaRegistry;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.fabricmc.api.ClientModInitializer;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.EntityRenderers;
import net.minecraft.world.entity.EntityType;

public class AfricaClient implements ClientModInitializer {
	@Override
	@SuppressWarnings({ "unchecked", "rawtypes" })
	public void onInitializeClient() {
		AfricaRegistry.TYPES.forEach((id, type) -> {
			var s = SpeciesRegistry.get(id);
			EntityRenderers.register((EntityType) type, (EntityRendererProvider) ctx -> new BeingRenderer(ctx, id, s.glow(), s.scale(), 0.4F * s.scale(), s.skins()));
		});
		AfricaRegistry.SHIPS.forEach((id, type) -> geo(type, id, false, SpeciesRegistry.ship(id).scale(), SpeciesRegistry.ship(id).width() * 0.5F));
		AfricaRegistry.FLAGS.forEach((id, type) -> geo(type, id, false, 1, 0.2F));
		geo(AfricaRegistry.CHARIOT, SpeciesRegistry.rules().chariot().id(), false, 1, 0.8F);
		geo(AfricaRegistry.SWARM, SpeciesRegistry.rules().swarm().id(), false, SpeciesRegistry.rules().swarm().scale(), 0);
	}

	@SuppressWarnings({ "unchecked", "rawtypes" })
	private static void geo(EntityType<?> type, String id, boolean glow, float scale, float shadow) {
		EntityRenderers.register((EntityType) type, (EntityRendererProvider) ctx -> new BeingRenderer(ctx, id, glow, scale, shadow));
	}
}
