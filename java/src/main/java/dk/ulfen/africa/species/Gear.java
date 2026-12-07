package dk.ulfen.africa.species;

import org.jspecify.annotations.Nullable;

/**
 * One item of the mod, from data/africa/items.json (src/items.mjs). `kind` is one of
 * basic, food, sword, shield, ship, flag, hat, drink, apple, chariot, kit, tree, staff;
 * `design` is a shield's painting, `food` what a food does.
 */
public record Gear(String id, String kind, int stack, @Nullable Sword sword, @Nullable Hat hat, @Nullable String design, @Nullable Food food) {

	public record Sword(float damage, float speed, int durability, String tier, String repair, int enchant) {}

	public record Hat(int armor) {}

	public record Food(int hunger, float saturation) {}
}
