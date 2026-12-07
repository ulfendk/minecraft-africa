package dk.ulfen.africa.species;

import java.util.List;

import org.jspecify.annotations.Nullable;

/**
 * One block of the mod, from data/africa/blocks.json (src/blocks.mjs). `kind` is cube,
 * leaves, thorns, big or wall; `sound` names a vanilla SoundType field; `box` is a wall
 * plate in pixels (x0, y0, z0, x1, y1, z1), fixed to the wall to its south.
 */
public record BlockSpec(String id, String kind, String sound, String color, float hardness, boolean flammable, @Nullable List<Integer> box) {}
