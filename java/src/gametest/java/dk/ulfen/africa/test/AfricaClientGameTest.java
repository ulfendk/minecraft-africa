package dk.ulfen.africa.test;

import dk.ulfen.africa.species.Species;
import dk.ulfen.africa.species.SpeciesRegistry;
import net.fabricmc.fabric.api.client.gametest.v1.FabricClientGameTest;
import net.fabricmc.fabric.api.client.gametest.v1.context.ClientGameTestContext;
import net.fabricmc.fabric.api.client.gametest.v1.context.TestSingleplayerContext;

/**
 * Starts a real client and screenshots the beings in a row, the boats on water and
 * the places (run with `./gradlew runClientGameTest`; images land in build/run/clientGameTest/screenshots).
 */
public class AfricaClientGameTest implements FabricClientGameTest {
	@Override
	public void runTest(ClientGameTestContext context) {
		try (TestSingleplayerContext world = context.worldBuilder().create()) {
			var server = world.getServer();
			server.runCommand("gamerule doDaylightCycle false");
			server.runCommand("gamerule doMobSpawning false");
			server.runCommand("weather clear");
			server.runCommand("time set 6000");
			context.waitTicks(20);
			int x = -8;
			for (Species s : SpeciesRegistry.all()) {
				server.runCommand("summon africa:" + s.id() + " " + x + " -60 0 {NoAI:1b,Rotation:[180f,0f]}");
				x += 4;
			}
			server.runCommand("tp @p 0 -58 -9 0 8");
			context.waitTicks(80);
			context.takeScreenshot("africa_crew");
			// A pool with the canoe and the dhow.
			server.runCommand("fill -20 -61 20 20 -61 50 minecraft:water");
			server.runCommand("summon africa:dugout_canoe -8 -60 30 {Rotation:[90f,0f]}");
			server.runCommand("summon africa:dhow 4 -60 34 {Rotation:[120f,0f]}");
			server.runCommand("tp @p 0 -55 4 0 15");
			context.waitTicks(80);
			context.takeScreenshot("africa_boats");
			// A manyatta, a baobab and the ox cart.
			server.runCommand("place template africa:manyatta -40 -62 80");
			server.runCommand("place template africa:baobab 10 -61 80");
			server.runCommand("summon africa:ox_cart 10 -60 70 {Rotation:[200f,0f]}");
			server.runCommand("tp @p -4 -40 50 200 25");
			context.waitTicks(100);
			context.takeScreenshot("africa_places");
		}
	}
}
