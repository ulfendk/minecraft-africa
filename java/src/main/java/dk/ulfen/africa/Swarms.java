package dk.ulfen.africa;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

import dk.ulfen.africa.entity.LocustSwarm;
import dk.ulfen.africa.species.Rules;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.fabricmc.fabric.api.event.lifecycle.v1.ServerTickEvents;
import net.minecraft.core.Holder;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.tags.BiomeTags;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.biome.Biome;
import net.minecraft.world.level.biome.Biomes;

/**
 * The rare locust swarms: now and then by day, in the savanna, the desert or the badlands,
 * a swarm comes over the horizon at a player. (scripts/tricks.js does the same on Bedrock.)
 */
public final class Swarms {
	private static final Map<UUID, Long> LAST = new HashMap<>();

	private Swarms() {}

	/** Warm, dry locust country? */
	public static boolean locustCountry(ServerLevel level, ServerPlayer p) {
		Holder<Biome> b = level.getBiome(p.blockPosition());
		return b.is(BiomeTags.IS_SAVANNA) || b.is(BiomeTags.IS_BADLANDS) || b.is(Biomes.DESERT);
	}

	private static void tick(ServerLevel level) {
		Rules.Swarm r = SpeciesRegistry.rules().swarm();
		if (level.dimension() != Level.OVERWORLD || level.getGameTime() % (r.every() * 20L) != 0) return;
		if (!level.isBrightOutside()) return;
		long now = level.getGameTime();
		for (ServerPlayer p : level.players()) {
			if (now - LAST.getOrDefault(p.getUUID(), Long.MIN_VALUE / 2) < r.cooldown() * 60L * 20) continue;
			if (level.getRandom().nextInt(r.chance()) != 0 || !locustCountry(level, p)) continue;
			LAST.put(p.getUUID(), now);
			LocustSwarm.summon(level, p, r.near() + level.getRandom().nextInt(Math.max(1, r.far() - r.near())));
		}
	}

	static void register() {
		ServerTickEvents.END_LEVEL_TICK.register(Swarms::tick);
	}
}
