package dk.ulfen.africa.entity;

import com.geckolib.animatable.GeoEntity;

import dk.ulfen.africa.species.Species;

/** One of the mod's beings (a pirate or the parrot): its species and its one-off animations. */
public interface Being extends GeoEntity {
	Species species();

	/** Plays a one-off animation (attack, cast, squawk) if this being has it. */
	default void playAction(String name) {
		if (species().hasAnimation(name)) triggerAnim("action", name);
	}

	BeingLogic logic();

	/** Lying down asleep (synced to the client for the sleep animation). Only animals with one sleep. */
	default boolean isResting() {
		return false;
	}

	default void setResting(boolean resting) {
	}

	/** Which texture it wears: 0 the default, 1... its skins (the chameleon's colours). */
	default int skin() {
		return 0;
	}

	default void setSkin(int skin) {
	}
}
