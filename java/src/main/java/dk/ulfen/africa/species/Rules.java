package dk.ulfen.africa.species;

import java.util.List;

/** The shared numbers in data/africa/rules.json: fermented milk and the marula fruit, shields, raids, the kit, the Herder's Staff, the thorns, the ox cart, the banners and the places. */
public record Rules(Mead mead, Mead apple, Blocking blocking, Raid raid, Kit kit, Staff staff, Thorns thorns, Chariot chariot, List<Flag> flags, Places places, Swarm swarm) {
	public record Mead(List<Effect> effects, int hunger) {}

	public record Effect(String id, int seconds, int amplifier) {}

	/** Degrees either side of where you face that count as "the front"; a guard's chance to block; durability. */
	public record Blocking(double arc, double mobChance, int durability, double wear) {}

	/** Checked every `every` seconds at night; 1 in `chance`; not again for `cooldown` minutes. The boat and its crew. */
	public record Raid(int every, int chance, int cooldown, int near, int far, String ship, List<String> crew) {}

	public record Kit(int ahead) {}

	/** The locust swarm (src/swarm.mjs): when it comes, how it flies, what it eats. */
	public record Swarm(String id, int every, int chance, int cooldown, int near, int far, double speed, double height, int life, int radius, int bites, int hunger, float width, float height2, float scale, double health) {}

	/** The Herder's Staff: the tame herd within `radius` blocks comes; not again for `cooldown` seconds. */
	public record Staff(double radius, int cooldown) {}

	/** The thorn hedge: `damage` per prick, at most every `every` ticks. */
	public record Thorns(float damage, int every) {}

	public record Chariot(String id, double speed, float width, float height, double health, List<List<Double>> seats) {}

	public record Flag(String id, float width, float height, double health) {}

	public record Folk(String id, List<Integer> at) {}

	public record Place(List<Folk> folk, @org.jspecify.annotations.Nullable List<Integer> chest, List<Integer> door, int skirt, List<Integer> size, int seedAhead) {}

	public record Places(Place hut, Place manyatta, Place waterhole, Place camp, Place baobab, Place kit) {}
}
