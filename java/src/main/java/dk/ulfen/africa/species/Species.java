package dk.ulfen.africa.species;

import java.util.List;

import org.jspecify.annotations.Nullable;

/**
 * One being's stats, weapon, power and spawn rules, generated from src/creatures/*.mjs into
 * data/africa/species.json by tools/java.mjs (the same numbers as the Bedrock add-on).
 */
public record Species(
	String id,
	String kind,
	double health,
	int xp,
	float width,
	float height,
	double speed,
	double attack,
	double knockbackResistance,
	double followRange,
	@Nullable Weapon weapon,
	String power,
	@Nullable Rally rally,
	@Nullable Lookout lookout,
	@Nullable Touch touch,
	@Nullable Sunfire sunfire,
	@Nullable String shield,
	List<String> hunts,
	boolean god,
	boolean giant,
	boolean boss,
	boolean water,
	String wild,
	@Nullable Bind bind,
	@Nullable Gift gift,
	@Nullable Tame tame,
	boolean shoulder,
	@Nullable Mount mount,
	List<String> heal,
	List<String> prey,
	boolean milk,
	boolean herd,
	Traits traits,
	Sounds sounds,
	List<Spawn> spawn,
	List<String> egg,
	List<String> animations,
	boolean glow,
	float scale,
	/** When it lies down to sleep: "night", "day" or "never". */
	String sleeps,
	/** Does it crop grass (with its eat animation)? */
	boolean grazes,
	/** Opens doors (the baboons). */
	boolean opensDoors,
	/** Snatches, raids chests and picks things up (the baboons). */
	@Nullable Thief thief,
	/** Other textures, variant 1, 2...: textures/entity/<id>_<skin>.png (the chameleon). */
	List<String> skins,
	/** Which skin it takes on over which blocks (regular expressions on the block id). */
	List<Camouflage> camouflage
) {
	public boolean hostile() {
		return kind.equals("hostile");
	}

	public boolean hasAnimation(String name) {
		return animations.contains(name);
	}

	/** A friendly one with a weapon: the Maasai warriors. */
	public boolean folk() {
		return !hostile() && !wildHostile() && attack > 0;
	}

	/** Hostile until tamed (bound). */
	public boolean wildHostile() {
		return "hostile".equals(wild);
	}

	/** Melee only, for now. */
	public record Weapon(String type, List<Float> interval, float range, int burst, float spread, float damage) {}

	public record Rally(double radius, int seconds, int cooldown) {}

	public record Lookout(double radius, int cooldown) {}

	/** What a touch does: an effect, and maybe a second one. */
	public record Touch(String effect, int seconds, int amplifier, @Nullable String also) {}

	/** Ra's sunfire on what he fights: how often, how long it burns and how much it hurts. */
	public record Sunfire(int cooldown, int seconds, double damage) {}

	/** A mount's seats (Bedrock positions). */
	public record Mount(List<List<Double>> seats) {}

	/** A being with `bind` can be bound only below this share of its health. */
	public record Bind(double below) {}

	/** An offering: what the god wants (null: nothing), what it gives, and how often (seconds). */
	public record Gift(@Nullable String wants, int cooldown, List<Given> gives) {}

	public record Given(String item, int min, int max, int weight) {}

	public record Tame(List<String> items, float chance) {}

	public record Traits(boolean noFall, boolean undead, boolean burnsInDaylight, boolean fireproof, boolean amphibious) {}

	public record Sounds(String ambient, String hurt, String death, String step, float pitchMin, float pitchMax, int interval) {}

	/** Reach to a player's hand and to a chest (blocks), seconds between tricks, seconds it holds loot, items taken from a chest. */
	public record Thief(double reach, int chests, int every, List<Integer> hold, int stack) {}

	public record Camouflage(int variant, String blocks) {}

	public record Spawn(List<String> biomes, String placement, int weight, int min, int max) {}
}
