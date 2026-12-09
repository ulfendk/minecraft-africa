package dk.ulfen.africa;

import dk.ulfen.africa.species.SpeciesRegistry;
import net.fabricmc.api.ModInitializer;

public class Africa implements ModInitializer {
	public static final String MOD_ID = "africa";

	@Override
	public void onInitialize() {
		SpeciesRegistry.load();
		AfricaRegistry.register();
		Raids.register();
		Swarms.register();
	}
}
