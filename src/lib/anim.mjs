// Keyframed animation templates. Everything is plain keyframes (no Molang), so
// GeckoLib on the Java edition reads the same files.
//
// Rotation convention (Bedrock): +x pitches a bone's front (-z) downwards and
// swings a hanging leg backwards; +z rolls towards the animal's right.

import { NS } from './constants.mjs';

const r = (n) => Math.round(n * 100) / 100;
const TAU = Math.PI * 2;

/** Sample f(phase in [0,1)) into n keyframes over `length` seconds (looping). */
function cycle(length, n, f) {
  const out = {};
  for (let k = 0; k <= n; k++) {
    const t = (k / n) * length;
    out[r(t).toFixed(2)] = f((k % n) / n).map(r);
  }
  return out;
}

const sin = (phase, offset = 0) => Math.sin((phase + offset) * TAU);

/** Merge bone channels (later wins per channel). */
function bones(...parts) {
  const out = {};
  for (const p of parts) {
    for (const [bone, channels] of Object.entries(p)) {
      if (!bone || bone === 'undefined') continue;
      out[bone] = { ...(out[bone] ?? {}), ...channels };
    }
  }
  return out;
}

const loop = (length, b) => ({ loop: true, animation_length: length, bones: b });
const once = (length, b) => ({ animation_length: length, bones: b });
const hold = (b) => ({ loop: true, bones: b });

// ---------------------------------------------------------------- body plans

/**
 * Upright two-legged walkers (every monster built with giant.mjs): legs
 * (leg -> shin -> foot), long arms (arm -> forearm), a leaning chest, head, jaw and tail.
 * Arms swing opposite to the leg on the same side. Angles add to the model's rest pose.
 */
export function biped(o = {}) {
  const B = {
    body: 'body', chest: 'chest', head: 'head', jaw: 'jaw',
    legL: 'leg_l', legR: 'leg_r', shinL: 'shin_l', shinR: 'shin_r', footL: 'foot_l', footR: 'foot_r',
    armL: 'arm_l', armR: 'arm_r', foreL: 'forearm_l', foreR: 'forearm_r',
    tail: 'tail', tail2: 'tail2', earL: 'ear_l', earR: 'ear_r',
    ...(o.bones ?? {}),
  };
  const n = 8;
  const swing = o.swing ?? 28;

  const stride = (len, amp, lean = 0) => bones(
    { [B.legL]: { rotation: cycle(len, n, (p) => [amp * sin(p), 0, 0]) } },
    { [B.legR]: { rotation: cycle(len, n, (p) => [amp * sin(p, 0.5), 0, 0]) } },
    // The knee bends while the leg comes forward, and the foot stays flat-ish.
    { [B.shinL]: { rotation: cycle(len, n, (p) => [amp * 0.9 * Math.max(0, sin(p, 0.25)), 0, 0]) } },
    { [B.shinR]: { rotation: cycle(len, n, (p) => [amp * 0.9 * Math.max(0, sin(p, 0.75)), 0, 0]) } },
    { [B.footL]: { rotation: cycle(len, n, (p) => [-amp * 0.5 * sin(p), 0, 0]) } },
    { [B.footR]: { rotation: cycle(len, n, (p) => [-amp * 0.5 * sin(p, 0.5), 0, 0]) } },
    { [B.armL]: { rotation: cycle(len, n, (p) => [-amp * 0.8 * sin(p), 0, 0]) } },
    { [B.armR]: { rotation: cycle(len, n, (p) => [-amp * 0.8 * sin(p, 0.5), 0, 0]) } },
    { [B.foreL]: { rotation: cycle(len, n, (p) => [-10 - 10 * Math.max(0, -sin(p)), 0, 0]) } },
    { [B.foreR]: { rotation: cycle(len, n, (p) => [-10 - 10 * Math.max(0, -sin(p, 0.5)), 0, 0]) } },
    { [B.body]: { position: cycle(len, n, (p) => [0, -0.8 * Math.abs(sin(p)), 0]), rotation: cycle(len, n, (p) => [0, 4 * sin(p), 0]) } },
    { [B.chest]: { rotation: cycle(len, n, (p) => [lean + 2 * sin(p * 2), -3 * sin(p), 0]) } },
    { [B.tail]: { rotation: cycle(len, n, (p) => [0, 10 * sin(p), 0]) } },
  );

  const walkLen = o.walkLength ?? 1.1;
  const runLen = o.runLength ?? 0.6;
  return {
    walk: loop(walkLen, stride(walkLen, swing)),
    run: loop(runLen, stride(runLen, swing * 1.5, 12)),
    idle: loop(3, bones(
      // Heavy breathing and a slow sway of the arms and tail.
      { [B.chest]: { rotation: cycle(3, n, (p) => [2 * sin(p), 0, 0]), scale: cycle(3, n, (p) => [1 + 0.02 * sin(p), 1, 1 + 0.03 * sin(p)]) } },
      { [B.armL]: { rotation: cycle(3, n, (p) => [3 * sin(p, 0.2), 0, -2 - 2 * sin(p)]) } },
      { [B.armR]: { rotation: cycle(3, n, (p) => [3 * sin(p, 0.7), 0, 2 + 2 * sin(p)]) } },
      { [B.tail]: { rotation: cycle(3, n, (p) => [0, 12 * sin(p), 0]) } },
      { [B.tail2]: { rotation: cycle(3, n, (p) => [0, 10 * sin(p, -0.2), 0]) } },
      { [B.earL]: { rotation: cycle(3, n, (p) => [0, 0, 6 * Math.max(0, sin(p * 2, 0.1))]) } },
      { [B.jaw]: { rotation: cycle(3, n, (p) => [4 + 4 * Math.max(0, sin(p)), 0, 0]) } },
    )),
    // Raise both clawed arms, then rake them down.
    attack: once(0.6, bones({
      [B.armL]: { rotation: { '0.0': [0, 0, 0], '0.2': [-120, 0, -15], '0.35': [10, 0, 0], '0.6': [0, 0, 0] } },
      [B.armR]: { rotation: { '0.0': [0, 0, 0], '0.25': [-120, 0, 15], '0.4': [10, 0, 0], '0.6': [0, 0, 0] } },
      [B.chest]: { rotation: { '0.0': [0, 0, 0], '0.2': [-10, 0, 0], '0.38': [15, 0, 0], '0.6': [0, 0, 0] } },
      [B.jaw]: { rotation: { '0.0': [0, 0, 0], '0.2': [30, 0, 0], '0.45': [30, 0, 0], '0.6': [0, 0, 0] } },
    })),
    // Straighten up, throw the head back and howl at the moon.
    howl: once(3.0, bones({
      [B.chest]: { rotation: { '0.0': [0, 0, 0], '0.5': [-25, 0, 0], '2.5': [-25, 0, 0], '3.0': [0, 0, 0] } },
      [B.head]: { rotation: { '0.0': [0, 0, 0], '0.5': [-45, 0, 0], '2.5': [-50, 0, 0], '3.0': [0, 0, 0] } },
      [B.jaw]: { rotation: { '0.0': [0, 0, 0], '0.5': [35, 0, 0], '2.5': [35, 0, 0], '3.0': [0, 0, 0] } },
      [B.armL]: { rotation: { '0.0': [0, 0, 0], '0.5': [10, 0, -25], '2.5': [10, 0, -25], '3.0': [0, 0, 0] } },
      [B.armR]: { rotation: { '0.0': [0, 0, 0], '0.5': [10, 0, 25], '2.5': [10, 0, 25], '3.0': [0, 0, 0] } },
    })),
  };
}
/**
 * The animation set for a monster built with giant(): the biped walk, run, idle
 * and attack, plus wing flaps, a swaying trail for floating bodies, and the
 * extra actions a monster asks for (slam, roar, cast, summon, swell). Channels for bones the
 * model does not have are dropped, so the same file works in GeckoLib too.
 */
export function monsterAnims(model, o = {}) {
  const names = new Set(model.bones.map((b) => b.name));
  const trail = model.bones.filter((b) => b.name.startsWith('trail')).map((b) => b.name);
  const base = biped(o);
  const n = 8;
  const out = { idle: base.idle, walk: base.walk, run: base.run, attack: base.attack };

  // Floating bodies bob, and their trail sways behind them.
  if (trail.length) {
    const sway = (len, amp) => bones(
      ...trail.map((t, k) => ({ [t]: { rotation: cycle(len, n, (p) => [amp * (0.6 + k * 0.4) + 4 * sin(p, -k * 0.15), 0, amp * 0.5 * sin(p, -k * 0.2)]) } })),
      { body: { position: cycle(len, n, (p) => [0, 1.5 * sin(p), 0]) } },
    );
    out.idle = loop(3, bones(out.idle.bones, sway(3, 4)));
    out.walk = loop(o.walkLength ?? 1.1, bones(out.walk.bones, sway(o.walkLength ?? 1.1, 14)));
    out.run = loop(o.runLength ?? 0.6, bones(out.run.bones, sway(o.runLength ?? 0.6, 26)));
  }

  // Wings beat slowly when still and faster when moving.
  if (names.has('wing_l')) {
    const flap = (len, amp) => ({
      wing_l: { rotation: cycle(len, n, (p) => [0, -amp * sin(p), -amp * 0.6 * sin(p)]) },
      wing_r: { rotation: cycle(len, n, (p) => [0, amp * sin(p), amp * 0.6 * sin(p)]) },
    });
    out.idle = loop(out.idle.animation_length, bones(out.idle.bones, flap(out.idle.animation_length, 10)));
    out.walk = loop(out.walk.animation_length, bones(out.walk.bones, flap(out.walk.animation_length, 18)));
    out.run = loop(out.run.animation_length, bones(out.run.bones, flap(out.run.animation_length, 30)));
  }

  // Both fists raised overhead and brought down onto the ground.
  if (o.slam) {
    out.attack = once(0.8, bones({
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.3': [-160, 0, 10], '0.45': [-20, 0, 0], '0.8': [0, 0, 0] } },
      arm_r: { rotation: { '0.0': [0, 0, 0], '0.3': [-160, 0, -10], '0.45': [-20, 0, 0], '0.8': [0, 0, 0] } },
      chest: { rotation: { '0.0': [0, 0, 0], '0.3': [-15, 0, 0], '0.45': [25, 0, 0], '0.8': [0, 0, 0] } },
      body: { position: { '0.0': [0, 0, 0], '0.45': [0, -2, 0], '0.8': [0, 0, 0] } },
    }));
  }
  // Rear up, spread the arms and roar.
  if (o.roar) {
    out.roar = once(1.6, bones({
      chest: { rotation: { '0.0': [0, 0, 0], '0.3': [-25, 0, 0], '1.3': [-25, 0, 0], '1.6': [0, 0, 0] } },
      head: { rotation: { '0.0': [0, 0, 0], '0.3': [-30, 0, 0], '1.3': [-30, 0, 0], '1.6': [0, 0, 0] } },
      jaw: { rotation: { '0.0': [0, 0, 0], '0.3': [35, 0, 0], '1.3': [35, 0, 0], '1.6': [0, 0, 0] } },
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.3': [-30, 0, -60], '1.3': [-30, 0, -60], '1.6': [0, 0, 0] } },
      arm_r: { rotation: { '0.0': [0, 0, 0], '0.3': [-30, 0, 60], '1.3': [-30, 0, 60], '1.6': [0, 0, 0] } },
      wing_l: { rotation: { '0.0': [0, 0, 0], '0.3': [0, -30, -30], '1.3': [0, -30, -30], '1.6': [0, 0, 0] } },
      wing_r: { rotation: { '0.0': [0, 0, 0], '0.3': [0, 30, 30], '1.3': [0, 30, 30], '1.6': [0, 0, 0] } },
    }));
  }
  // Thrust one arm forward to throw something.
  if (o.cast) {
    out.attack = once(0.6, bones({
      arm_r: { rotation: { '0.0': [0, 0, 0], '0.2': [-60, 0, 0], '0.35': [-95, 0, 0], '0.6': [0, 0, 0] } },
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.2': [-30, 0, -20], '0.6': [0, 0, 0] } },
      chest: { rotation: { '0.0': [0, 0, 0], '0.35': [10, 0, 0], '0.6': [0, 0, 0] } },
    }));
  }

  // Raise both arms to the sky and throw the head back: rise, my subjects!
  if (o.summon) {
    out.summon = once(1.6, bones({
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.4': [-90, 0, -25], '1.2': [-90, 0, -25], '1.6': [0, 0, 0] } },
      arm_r: { rotation: { '0.0': [0, 0, 0], '0.4': [-90, 0, 25], '1.2': [-90, 0, 25], '1.6': [0, 0, 0] } },
      chest: { rotation: { '0.0': [0, 0, 0], '0.4': [-20, 0, 0], '1.2': [-20, 0, 0], '1.6': [0, 0, 0] } },
      head: { rotation: { '0.0': [0, 0, 0], '0.4': [-30, 0, 0], '1.2': [-30, 0, 0], '1.6': [0, 0, 0] } },
    }));
  }
  // Hiss and swell up, faster and faster, before the blast.
  if (o.swell) {
    const pulse = {};
    for (let k = 0; k <= 12; k++) {
      const t = (k / 12) * 1.5;
      const grow = 1 + 0.18 * (k / 12) + (k % 2 ? 0.04 : 0);
      pulse[t.toFixed(2)] = [grow, grow, grow];
    }
    out.swell = once(1.5, bones({
      chest: { scale: pulse },
      head: { scale: pulse },
      arm_l: { rotation: { '0.0': [0, 0, 0], '1.2': [-20, 0, -40], '1.5': [-20, 0, -40] } },
      arm_r: { rotation: { '0.0': [0, 0, 0], '1.2': [-20, 0, 40], '1.5': [-20, 0, 40] } },
    }));
  }

  // Drop channels for bones this model does not have.
  for (const a of Object.values(out)) {
    for (const b of Object.keys(a.bones)) if (!names.has(b)) delete a.bones[b];
  }
  return out;
}

/** Wrap one form's animations into a Bedrock animation file. */
export function animationFile(form, anims) {
  const out = {};
  for (const [name, a] of Object.entries(anims)) out[`animation.${NS}.${form}.${name}`] = a;
  return { format_version: '1.8.0', animations: out };
}

/**
 * Animations for the beings of this add-on, on top of monsterAnims():
 *  - hold: the right arm holds a weapon still (its swing is dropped from idle, walk and run)
 *  - slash: a sword stroke with the right arm instead of the two-armed rake
 *  - shoot: a short recoil of the raised blaster arm
 *  - cast: a thrust of the left hand (relic powers: storm, push)
 *  - leap: crouch and spring (the Void Hunter's jet pack)
 */
export function beingAnims(model, o = {}) {
  const out = monsterAnims(model, { ...o, cast: false });
  const names = new Set(model.bones.map((b) => b.name));
  if (o.hold) {
    for (const a of ['idle', 'walk', 'run']) for (const b of ['arm_r', 'forearm_r']) delete out[a].bones[b];
  }
  if (o.zombie) {
    // Both arms held out stiffly in front: they don't swing.
    for (const a of ['idle', 'walk', 'run']) for (const b of ['arm_l', 'arm_r', 'forearm_l', 'forearm_r']) delete out[a].bones[b];
  }
  if (o.shield) {
    // The shield arm stays up in front; `block` brings the shield up to the face.
    for (const a of ['idle', 'walk', 'run']) for (const b of ['arm_l', 'forearm_l']) delete out[a].bones[b];
    out.block = once(0.6, bones({
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.1': [-45, -15, 0], '0.45': [-45, -15, 0], '0.6': [0, 0, 0] } },
      forearm_l: { rotation: { '0.0': [0, 0, 0], '0.1': [-20, 0, 0], '0.45': [-20, 0, 0], '0.6': [0, 0, 0] } },
    }));
  }
  if (o.rage) {
    // A battle rage: head back, arms wide.
    out.cast = once(1.0, bones({
      head: { rotation: { '0.0': [0, 0, 0], '0.25': [-30, 0, 0], '0.75': [-30, 0, 0], '1.0': [0, 0, 0] } },
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.25': [0, 0, -60], '0.75': [0, 0, -60], '1.0': [0, 0, 0] } },
      chest: { rotation: { '0.0': [0, 0, 0], '0.25': [-8, 0, 0], '0.75': [-8, 0, 0], '1.0': [0, 0, 0] } },
    }));
  }
  if (o.slash) {
    out.attack = once(0.5, bones({
      arm_r: { rotation: { '0.0': [0, 0, 0], '0.15': [-70, 0, -30], '0.3': [40, 0, 25], '0.5': [0, 0, 0] } },
      forearm_r: { rotation: { '0.0': [0, 0, 0], '0.15': [-20, 0, 0], '0.3': [10, 0, 0], '0.5': [0, 0, 0] } },
      chest: { rotation: { '0.0': [0, 0, 0], '0.15': [0, 20, 0], '0.3': [5, -25, 0], '0.5': [0, 0, 0] } },
    }));
  }
  if (o.shoot) {
    out.attack = once(0.3, bones({
      arm_r: { rotation: { '0.0': [0, 0, 0], '0.05': [-8, 0, 0], '0.3': [0, 0, 0] } },
      chest: { rotation: { '0.0': [0, 0, 0], '0.05': [-3, 0, 0], '0.3': [0, 0, 0] } },
    }));
  }
  if (o.cast) {
    out.cast = once(0.8, bones({
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.25': [-85, 0, -10], '0.6': [-85, 0, -10], '0.8': [0, 0, 0] } },
      forearm_l: { rotation: { '0.0': [0, 0, 0], '0.25': [-5, 0, 0], '0.8': [0, 0, 0] } },
      chest: { rotation: { '0.0': [0, 0, 0], '0.25': [5, -15, 0], '0.6': [5, -15, 0], '0.8': [0, 0, 0] } },
    }));
  }
  if (o.leap) {
    out.leap = once(0.8, bones({
      body: { position: { '0.0': [0, 0, 0], '0.15': [0, -2, 0], '0.3': [0, 1, 0], '0.8': [0, 0, 0] } },
      leg_l: { rotation: { '0.0': [0, 0, 0], '0.15': [-30, 0, 0], '0.3': [20, 0, 0], '0.8': [0, 0, 0] } },
      leg_r: { rotation: { '0.0': [0, 0, 0], '0.15': [-30, 0, 0], '0.3': [20, 0, 0], '0.8': [0, 0, 0] } },
      shin_l: { rotation: { '0.0': [0, 0, 0], '0.15': [50, 0, 0], '0.3': [0, 0, 0] } },
      shin_r: { rotation: { '0.0': [0, 0, 0], '0.15': [50, 0, 0], '0.3': [0, 0, 0] } },
      arm_l: { rotation: { '0.0': [0, 0, 0], '0.3': [20, 0, -40], '0.8': [0, 0, 0] } },
    }));
  }
  for (const a of Object.values(out)) for (const b of Object.keys(a.bones)) if (!names.has(b)) delete a.bones[b];
  return out;
}

/** Four-legged walkers (legs4 bone names), with a nodding head and swishing tail. */
export function quadAnims(model, o = {}) {
  const names = new Set(model.bones.map((b) => b.name));
  const n = 8;
  const amp = o.swing ?? 22;
  const gait = (len, a) => bones(
    { leg_fl: { rotation: cycle(len, n, (p) => [a * sin(p), 0, 0]) } },
    { leg_br: { rotation: cycle(len, n, (p) => [a * sin(p), 0, 0]) } },
    { leg_fr: { rotation: cycle(len, n, (p) => [a * sin(p, 0.5), 0, 0]) } },
    { leg_bl: { rotation: cycle(len, n, (p) => [a * sin(p, 0.5), 0, 0]) } },
    { head: { rotation: cycle(len, n, (p) => [3 * sin(p * 2), 0, 0]) } },
    { body: { position: cycle(len, n, (p) => [0, -0.5 * Math.abs(sin(p)), 0]) } },
    { tail: { rotation: cycle(len, n, (p) => [0, 0, 12 * sin(p)]) } },
  );
  const walkLen = o.walkLength ?? 1.4, runLen = o.runLength ?? 0.8;
  const out = {
    idle: loop(4, bones(
      { head: { rotation: cycle(4, n, (p) => [6 * Math.max(0, sin(p)), 4 * sin(p, 0.3), 0]) } },
      { tail: { rotation: cycle(4, n, (p) => [0, 0, 15 * sin(p * 2)]) } },
    )),
    walk: loop(walkLen, gait(walkLen, amp)),
    run: loop(runLen, gait(runLen, amp * 1.4)),
    attack: once(0.6, bones({
      head: { rotation: { '0.0': [0, 0, 0], '0.2': [-25, 0, 0], '0.35': [25, 0, 0], '0.6': [0, 0, 0] } },
    })),
  };
  for (const a of Object.values(out)) for (const b of Object.keys(a.bones)) if (!names.has(b)) delete a.bones[b];
  return out;
}

/**
 * Four-legged walkers, after minecraft-safari-animals: diagonal (or, with `pace`, same-side)
 * leg pairs, a neck that nods, swaying tails, flicking ears, a body that bounces at a run,
 * and a lunge with the head for an attack. Channels for bones the model lacks are dropped.
 * opts: neck, tail[], ears[], swing, walkLength, runLength, pace, attack (an animation to
 * use instead), idleExtra (bone channels merged into idle: a trunk swinging, say).
 */
export function quadruped(model, o = {}) {
  const names = new Set(model.bones.map((b) => b.name));
  const L = { fl: 'leg_fl', fr: 'leg_fr', bl: 'leg_bl', br: 'leg_br' };
  const head = o.head ?? 'head';
  const neck = o.neck;
  const body = o.body ?? 'body';
  const tails = o.tail ?? ['tail'];
  const ears = o.ears ?? ['ear_l', 'ear_r'];
  const swing = o.swing ?? 30;
  const n = 8;
  const legs = (len, amp, pace) => {
    const off = { fl: 0, br: pace ? 0.5 : 0, fr: 0.5, bl: pace ? 0 : 0.5 };
    return Object.fromEntries(Object.entries(L).map(([k, b]) => [b, { rotation: cycle(len, n, (p) => [amp * sin(p, off[k]), 0, 0]) }]));
  };
  const tailSway = (len, amp) => Object.fromEntries(tails.map((t, i) => [t, { rotation: cycle(len, n, (p) => [0, amp * sin(p, -i * 0.15), 0]) }]));
  const walkLen = o.walkLength ?? 1.0;
  const runLen = o.runLength ?? 0.5;
  // How far the body sinks when lying down: about half the leg (the legs hang from root).
  const legTop = model.bones.find((b) => b.name === L.fl)?.pivot?.[1] ?? 10;
  const drop = o.sleepDrop ?? Math.round(legTop * 0.55);
  const fold = o.legFold ?? 80;
  const out = {
    idle: loop(4, bones(
      tailSway(4, 12),
      Object.fromEntries(ears.map((e, i) => [e, { rotation: cycle(4, n, (p) => [0, 0, (i % 2 ? -1 : 1) * 6 * Math.max(0, sin(p * 2, 0.1))]) }])),
      { [head]: { rotation: cycle(4, n, (p) => [1.5 * sin(p), 3 * sin(p, 0.3), 0]) } },
      o.idleExtra ?? {},
    )),
    walk: loop(walkLen, bones(
      legs(walkLen, swing, o.pace),
      { [neck ?? head]: { rotation: cycle(walkLen, n, (p) => [2 * sin(p * 2), 0, 0]) } },
      tailSway(walkLen, 8),
    )),
    run: loop(runLen, bones(
      legs(runLen, swing * 1.5, false),
      { [body]: { rotation: cycle(runLen, n, (p) => [3 * sin(p * 2), 0, 0]), position: cycle(runLen, n, (p) => [0, 0.6 * Math.abs(sin(p)), 0]) } },
      { [neck ?? head]: { rotation: cycle(runLen, n, (p) => [4 * sin(p * 2, 0.25), 0, 0]) } },
      Object.fromEntries(tails.map((t) => [t, { rotation: cycle(runLen, n, (p) => [-25 + 5 * sin(p * 2), 0, 0]) }])),
    )),
    attack: o.attack ?? once(0.5, bones({
      [neck ?? head]: { rotation: { '0.0': [0, 0, 0], '0.15': [-20, 0, 0], '0.3': [25, 0, 0], '0.5': [0, 0, 0] } },
      [body]: { position: { '0.0': [0, 0, 0], '0.15': [0, 0, 1], '0.3': [0, 0, -2], '0.5': [0, 0, 0] } },
    })),
    // Grazing: the head goes down to the grass and crops it.
    eat: loop(2, bones({
      [neck ?? head]: { rotation: cycle(2, n, (p) => [(neck ? o.grazeNeck ?? 55 : 40) + 5 * sin(p * 4), 0, 0]) },
      ...(neck ? { [head]: { rotation: cycle(2, n, (p) => [10 + 4 * sin(p * 4), 0, 0]) } } : {}),
    })),
    // Lying down: the body sinks onto folded legs, the head turned aside, the tail curled.
    sleep: hold(bones(
      { [body]: { position: [0, -drop, 0] } },
      { [L.fl]: { rotation: [-fold, 0, 0], position: [0, -drop, 0] }, [L.fr]: { rotation: [-fold, 0, 0], position: [0, -drop, 0] } },
      { [L.bl]: { rotation: [fold, 0, 0], position: [0, -drop, 0] }, [L.br]: { rotation: [fold, 0, 0], position: [0, -drop, 0] } },
      { [neck ?? head]: { rotation: [neck ? o.sleepNeck ?? 35 : 15, 25, 0] } },
      Object.fromEntries(tails.slice(0, 1).map((t) => [t, { rotation: [20, 50, 0] }])),
    )),
    // Sitting on its haunches (a tamed animal told to stay).
    sit: hold(bones(
      { [body]: { rotation: [-25, 0, 0], position: [0, -drop / 2, 0] } },
      { [L.bl]: { rotation: [-60, 0, 0], position: [0, -drop / 2, 2] }, [L.br]: { rotation: [-60, 0, 0], position: [0, -drop / 2, 2] } },
      { [L.fl]: { rotation: [25, 0, 0] }, [L.fr]: { rotation: [25, 0, 0] } },
      { [neck ?? head]: { rotation: [20, 0, 0] } },
    )),
  };
  if (o.rest === false) { delete out.sleep; delete out.sit; }
  if (!o.grazes) delete out.eat;
  for (const a of Object.values(out)) for (const b of Object.keys(a.bones)) if (!names.has(b)) delete a.bones[b];
  return out;
}

/** An elephant's trunk swinging gently (bone channels, for quadruped's idleExtra). */
export const trunkSway = (segments) => Object.fromEntries(segments.map((s, i) => [s, { rotation: cycle(4, 8, (p) => [4 * sin(p, i * 0.15), 0, 5 * sin(p, 0.3 + i * 0.15)]) }]));

/** Head back and the jaw wide open (a roar, or the hippo's gape): an attack. */
export const gape = ({ head = 'head', jaw = 'jaw', open = 60, length = 0.8 } = {}) => once(length, bones(
  { [head]: { rotation: { '0.0': [0, 0, 0], [(length * 0.3).toFixed(2)]: [-25, 0, 0], [(length * 0.7).toFixed(2)]: [-25, 0, 0], [length.toFixed(1)]: [0, 0, 0] } } },
  { [jaw]: { rotation: { '0.0': [0, 0, 0], [(length * 0.3).toFixed(2)]: [open, 0, 0], [(length * 0.7).toFixed(2)]: [open, 0, 0], [length.toFixed(1)]: [0, 0, 0] } } },
));

/** A bite: the head lunges and the jaw snaps (cats, hyenas, crocodiles). */
export const bite = ({ head = 'head', jaw = 'jaw', body = 'body' } = {}) => once(0.5, bones(
  { [head]: { rotation: { '0.0': [0, 0, 0], '0.15': [-15, 0, 0], '0.3': [15, 0, 0], '0.5': [0, 0, 0] } } },
  { [jaw]: { rotation: { '0.0': [0, 0, 0], '0.15': [35, 0, 0], '0.3': [0, 0, 0], '0.5': [0, 0, 0] } } },
  { [body]: { position: { '0.0': [0, 0, 0], '0.15': [0, 0, 1], '0.3': [0, 0, -2], '0.5': [0, 0, 0] } } },
));

/** The Slug Baron: a slow wave runs down the body segments, the head sways. */
export function slugAnims(model, segments) {
  const n = 8;
  const wave = (len, amp) => bones(
    ...segments.map((s, k) => ({ [s]: { rotation: cycle(len, n, (p) => [amp * sin(p, -k * 0.2), 0, 0]) } })),
  );
  return {
    idle: loop(4, bones(wave(4, 2), {
      head: { rotation: cycle(4, n, (p) => [0, 8 * sin(p), 0]) },
      arm_l: { rotation: cycle(4, n, (p) => [10 * sin(p), 0, 0]) },
      arm_r: { rotation: cycle(4, n, (p) => [10 * sin(p, 0.5), 0, 0]) },
    })),
    walk: loop(2.5, bones(wave(2.5, 5), { head: { rotation: cycle(2.5, n, (p) => [3 * sin(p), 0, 0]) } })),
    attack: once(0.8, bones({ head: { rotation: { '0.0': [0, 0, 0], '0.3': [-20, 0, 0], '0.5': [15, 0, 0], '0.8': [0, 0, 0] } } })),
  };
}

// ---------------------------------------------------------------- birds

/** The parrot: bobbing head and swaying tail; hops with its wings half open when it walks. */
export function parrotAnims() {
  const n = 8;
  return {
    idle: loop(2, bones(
      { head: { rotation: cycle(2, n, (p) => [6 * Math.max(0, sin(p * 2)), 10 * sin(p), 0]) } },
      { tail: { rotation: cycle(2, n, (p) => [4 * sin(p), 0, 6 * sin(p, 0.3)]) } },
    )),
    walk: loop(0.5, bones(
      { body: { position: cycle(0.5, n, (p) => [0, 1.2 * Math.abs(sin(p)), 0]) } },
      { leg_l: { rotation: cycle(0.5, n, (p) => [30 * sin(p), 0, 0]) } },
      { leg_r: { rotation: cycle(0.5, n, (p) => [30 * sin(p, 0.5), 0, 0]) } },
      { wing_l: { rotation: cycle(0.5, n, (p) => [0, 0, -25 - 25 * sin(p * 2)]) } },
      { wing_r: { rotation: cycle(0.5, n, (p) => [0, 0, 25 + 25 * sin(p * 2)]) } },
    )),
    // Wings up and a squawk: the lookout's warning.
    squawk: once(0.8, bones({
      wing_l: { rotation: { '0.0': [0, 0, 0], '0.15': [0, 0, -70], '0.3': [0, 0, -20], '0.45': [0, 0, -70], '0.8': [0, 0, 0] } },
      wing_r: { rotation: { '0.0': [0, 0, 0], '0.15': [0, 0, 70], '0.3': [0, 0, 20], '0.45': [0, 0, 70], '0.8': [0, 0, 0] } },
      head: { rotation: { '0.0': [0, 0, 0], '0.15': [-25, 0, 0], '0.6': [-25, 0, 0], '0.8': [0, 0, 0] } },
    })),
  };
}

/** A flag of `segments` cloth bones (cloth1..n, each hanging from the last) rippling in the wind. */
export function waveChannels(segments, { len = 1.6, amp = 14, prefix = 'cloth' } = {}) {
  const n = 8;
  const out = {};
  for (let k = 1; k <= segments; k++) {
    out[`${prefix}${k}`] = { rotation: cycle(len, n, (p) => [0, amp * (0.5 + k * 0.25) * sin(p, -k * 0.22), 2 * sin(p, -k * 0.3)]) };
  }
  return out;
}

export function flagAnims(segments) {
  return { wave: loop(1.6, waveChannels(segments)) };
}

/**
 * A ship: it rides the swell (bob), its sails are furled at anchor and full when it
 * sails, and its flag flies. `sails` are the sail bones (scaled up to their yards
 * when furled), `flag` the number of flag segments at the masthead.
 */
export function shipAnims({ sails, flag, len = 4, flagPrefix = 'cloth' }) {
  const n = 8;
  const furl = Object.fromEntries(sails.map((s) => [s, { scale: [1, 0.2, 1] }]));
  const full = Object.fromEntries(sails.map((s, k) => [s, { rotation: cycle(2, n, (p) => [-6 + 2 * sin(p, k * 0.2), 0, 0]) }]));
  return {
    bob: loop(len, bones(
      { hull: { rotation: cycle(len, n, (p) => [1.2 * sin(p, 0.25), 0, 2 * sin(p)]), position: cycle(len, n, (p) => [0, 0.6 * sin(p * 2), 0]) } },
      flag ? waveChannels(flag, { prefix: flagPrefix }) : {},
    )),
    furled: hold(furl),
    sail: loop(2, full),
  };
}

/** The cannon's recoil when it fires. */
export function cannonAnims() {
  return {
    fire: once(0.6, bones({
      barrel: { position: { '0.0': [0, 0, 0], '0.05': [0, 0, 3], '0.6': [0, 0, 0] } },
      carriage: { position: { '0.0': [0, 0, 0], '0.05': [0, 0, 1], '0.6': [0, 0, 0] } },
    })),
  };
}

// ---------------------------------------------------------------- the locust swarm

/** A full turn about y over `length` seconds, in quarter steps (so it never spins back). */
const spin = (length, dir = 1) => Object.fromEntries([0, 1, 2, 3, 4].map((k) => [r((k / 4) * length).toFixed(2), [0, dir * k * 90, 0]]));

/** The swarm buzzing: the whole cloud turns slowly, each flock wheels and jitters on its own. */
export function swarmAnims(flocks, length = 6) {
  const n = 24;
  return {
    buzz: loop(length, bones(
      { cloud: { rotation: spin(length) } },
      ...flocks.map((f, i) => ({
        [f]: {
          position: cycle(length, n, (p) => [3 * sin(p * 4, i * 0.25), 2 * sin(p * 8, i * 0.4), 3 * sin(p * 4, 0.25 + i * 0.25)]),
          rotation: spin(length / 2 * (1 + (i % 2)), i % 2 ? -1 : 1),
        },
      })),
    )),
  };
}

// ---------------------------------------------------------------- the thief

/** Keyframes {time: value} from [[t, value]...] (times in seconds). */
const keys = (...frames) => Object.fromEntries(frames.map(([t, v]) => [t.toFixed(2), v]));

/**
 * The baboon's thieving, for a quadruped with a jaw and its legs on the root:
 * `snatch` rears up and swipes with the right hand, barking; `rummage` digs head-first
 * into a chest with both hands; `screech` sits back and screams, head up and jaw wide;
 * `carry` (while it has loot) gallops off on three legs, the loot clutched to its chest,
 * tail held high.
 */
export function thiefAnims({ head = 'head', jaw = 'jaw', body = 'body', tails = ['tail'] } = {}) {
  const n = 8;
  const z = [0, 0, 0];
  const tailUp = (a) => Object.fromEntries(tails.slice(0, 1).map((t) => [t, { rotation: a }]));
  return {
    snatch: once(0.9, bones(
      { [body]: { rotation: keys([0, z], [0.15, [-28, 0, 0]], [0.55, [-28, 0, 0]], [0.9, z]), position: keys([0, z], [0.15, [0, 2, 0]], [0.55, [0, 2, 0]], [0.9, z]) } },
      { leg_fr: { rotation: keys([0, z], [0.2, [-120, -20, 0]], [0.35, [-70, 10, 0]], [0.55, [-20, 0, 0]], [0.9, z]), position: keys([0, z], [0.15, [0, 4, 0]], [0.55, [0, 4, 0]], [0.9, z]) } },
      { leg_fl: { rotation: keys([0, z], [0.15, [-35, 0, 0]], [0.55, [-35, 0, 0]], [0.9, z]), position: keys([0, z], [0.15, [0, 4, 0]], [0.55, [0, 4, 0]], [0.9, z]) } },
      { [head]: { rotation: keys([0, z], [0.2, [10, 0, 0]], [0.45, [-30, 25, 0]], [0.7, [-30, 25, 0]], [0.9, z]) } },
      { [jaw]: { rotation: keys([0, z], [0.4, z], [0.5, [50, 0, 0]], [0.7, [50, 0, 0]], [0.8, z]) } },
      tailUp(keys([0, z], [0.2, [-35, 0, 0]], [0.7, [-35, 0, 0]], [0.9, z])),
    )),
    rummage: once(1.6, bones(
      { [body]: { rotation: keys([0, z], [0.2, [15, 0, 0]], [1.4, [15, 0, 0]], [1.6, z]) } },
      { [head]: { rotation: keys([0, z], [0.2, [35, 0, 0]], [0.6, [40, -15, 0]], [1.0, [40, 15, 0]], [1.4, [35, 0, 0]], [1.6, z]) } },
      { leg_fr: { rotation: cycle(1.6, n, (p) => (p < 0.1 || p > 0.9 ? z : [-50 + 30 * sin(p * 4), 0, 0])) } },
      { leg_fl: { rotation: cycle(1.6, n, (p) => (p < 0.1 || p > 0.9 ? z : [-50 + 30 * sin(p * 4, 0.5), 0, 0])) } },
      tailUp(cycle(1.6, n, (p) => [-20, 25 * sin(p * 3), 0])),
    )),
    screech: once(1.0, bones(
      { [body]: { rotation: keys([0, z], [0.15, [-20, 0, 0]], [0.8, [-20, 0, 0]], [1.0, z]), position: keys([0, z], [0.15, [0, 1, 0]], [0.8, [0, 1, 0]], [1.0, z]) } },
      { leg_fr: { rotation: keys([0, z], [0.15, [-25, 0, 0]], [0.8, [-25, 0, 0]], [1.0, z]), position: keys([0, z], [0.15, [0, 2, 0]], [0.8, [0, 2, 0]], [1.0, z]) } },
      { leg_fl: { rotation: keys([0, z], [0.15, [-25, 0, 0]], [0.8, [-25, 0, 0]], [1.0, z]), position: keys([0, z], [0.15, [0, 2, 0]], [0.8, [0, 2, 0]], [1.0, z]) } },
      { [head]: { rotation: keys([0, z], [0.2, [-40, 0, 0]], [0.4, [-35, 8, 0]], [0.6, [-40, -8, 0]], [0.8, [-35, 0, 0]], [1.0, z]) } },
      { [jaw]: { rotation: keys([0, z], [0.2, [65, 0, 0]], [0.8, [65, 0, 0]], [1.0, z]) } },
      tailUp(keys([0, z], [0.2, [-45, 0, 0]], [0.8, [-45, 0, 0]], [1.0, z])),
    )),
    carry: loop(0.5, bones(
      { [body]: { rotation: cycle(0.5, n, (p) => [-6 + 4 * sin(p * 2), 0, 0]), position: cycle(0.5, n, (p) => [0, 1 + 0.8 * Math.abs(sin(p)), 0]) } },
      // The loot hand clutched to the chest.
      { leg_fr: { rotation: [-80, 0, -25], position: [0, 3, 1] } },
      { leg_fl: { rotation: cycle(0.5, n, (p) => [40 * sin(p), 0, 0]), position: [0, 1, 0] } },
      { leg_bl: { rotation: cycle(0.5, n, (p) => [45 * sin(p, 0.4), 0, 0]) } },
      { leg_br: { rotation: cycle(0.5, n, (p) => [45 * sin(p, 0.5), 0, 0]) } },
      { [head]: { rotation: cycle(0.5, n, (p) => [4 * sin(p * 2), 0, 0]) } },
      tailUp([-40, 0, 0]),
    )),
  };
}
