package dk.ulfen.africa.species;

import java.util.List;

import dk.ulfen.africa.Sea;

/** One ship from data/africa/ships.json (src/vessels.mjs): size, the sea numbers, the seats and how far the hull reaches fore and aft (blocks). */
public record ShipSpec(String id, float scale, float width, float height, double health, Sea.Spec sea, List<List<Double>> seats, double reach) {}
