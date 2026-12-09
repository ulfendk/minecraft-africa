package dk.ulfen.africa.client;

import java.util.List;

import com.geckolib.animatable.GeoAnimatable;
import com.geckolib.animatable.GeoEntity;
import com.geckolib.constant.dataticket.DataTicket;
import com.geckolib.model.DefaultedEntityGeoModel;
import com.geckolib.renderer.GeoEntityRenderer;
import com.geckolib.renderer.base.GeoRenderState;
import com.geckolib.renderer.layer.builtin.AutoGlowingGeoLayer;

import dk.ulfen.africa.AfricaRegistry;
import dk.ulfen.africa.entity.Being;
import net.minecraft.client.renderer.entity.EntityRendererProvider;
import net.minecraft.client.renderer.entity.state.LivingEntityRenderState;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.Mob;
import org.jspecify.annotations.Nullable;

/**
 * Draws a being or a thing from its GeckoLib files: geckolib/models/entity/<id>.geo.json,
 * textures/entity/<id>.png and geckolib/animations/entity/<id>.animation.json, all generated
 * by tools/java.mjs, `scale` times its model's size (ships are drawn big). A being with
 * skins (the chameleon) wears textures/entity/<id>_<skin>.png for skin 1, 2...
 */
public class BeingRenderer<T extends Mob & GeoEntity> extends GeoEntityRenderer<T, LivingEntityRenderState> {
	private static final DataTicket<Integer> SKIN = DataTicket.create("africa_skin", Integer.class);

	public BeingRenderer(EntityRendererProvider.Context context, String id, boolean glow, float scale, float shadow) {
		this(context, id, glow, scale, shadow, List.of());
	}

	public BeingRenderer(EntityRendererProvider.Context context, String id, boolean glow, float scale, float shadow, List<String> skins) {
		super(context, new SkinnedModel<>(AfricaRegistry.id(id), skins));
		this.shadowRadius = shadow;
		if (scale != 1) this.withScale(scale);
		if (glow) withRenderLayer(AutoGlowingGeoLayer::new);
	}

	@Override
	public void captureDefaultRenderState(T animatable, @Nullable Void relatedObject, LivingEntityRenderState state, float partialTick) {
		super.captureDefaultRenderState(animatable, relatedObject, state, partialTick);
		if (animatable instanceof Being b) state.addGeckolibData(SKIN, b.skin());
	}

	/** The default model, with the texture picked by skin. */
	private static class SkinnedModel<T extends GeoAnimatable> extends DefaultedEntityGeoModel<T> {
		private final Identifier[] skins;

		SkinnedModel(Identifier id, List<String> names) {
			super(id);
			this.skins = names.stream().map(n -> id.withPath("textures/entity/" + id.getPath() + "_" + n + ".png")).toArray(Identifier[]::new);
		}

		@Override
		public Identifier getTextureResource(GeoRenderState state) {
			Integer skin = state.getGeckolibData(SKIN);
			if (skin != null && skin > 0 && skin <= this.skins.length) return this.skins[skin - 1];
			return super.getTextureResource(state);
		}
	}
}
