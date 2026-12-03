"use client";

/**
 * Hero showpiece: a floating glass phone holding a plain product photo.
 * Scrolling through the hero turns the photo into a finished ad (the
 * background burns away into particles, a new scene builds behind the
 * product, the headline and price badge slide in). Six finished ads orbit
 * the phone at different depths and the whole group leans toward the cursor.
 *
 * SLOT: to use a real phone model, export it as Draco-compressed GLB to
 * /public/models/phone.glb, load it with drei's useGLTF("/models/phone.glb", true)
 * and replace <GlassPhone>. Keep the screen plane at z = SCREEN_Z.
 */
import { Environment, Float, Lightformer, RoundedBox } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { Component, Suspense, use, useEffect, useMemo, useRef, useState, type MutableRefObject, type ReactNode, type RefObject } from "react";
import * as THREE from "three";
import { AD_COPY, type IndustryKey } from "@/lib/constants";
import { clamp, easeInOutCubic, easeOutBack, seg } from "@/lib/cn";
import { loading } from "@/lib/loading";
import {
  adTexture,
  dissolveField,
  feedTexture,
  fieldTexture,
  glowTexture,
  labelTexture,
  layerTexture,
  productTexture,
  rawPhoto,
  rawPixels,
  sceneTexture,
} from "@/lib/textures";
import { Backdrop } from "./Backdrop";
import { dissolveFragment, dissolveVertex, particleFragment, particleVertex } from "./shaders";

const HERO_INDUSTRY: IndustryKey = "food";
// food, fashion, real estate, salon, coaching, event
const ORBIT: { industry: IndustryKey; style: number }[] = [
  { industry: "food", style: 2 },
  { industry: "fashion", style: 0 },
  { industry: "realestate", style: 0 },
  { industry: "salon", style: 0 },
  { industry: "coaching", style: 0 },
  { industry: "events", style: 0 },
];

const PHONE_W = 2.22;
const PHONE_H = 4.52;
const PHONE_D = 0.3;
const SCREEN_Z = PHONE_D / 2 + 0.002;
const AD_PLANE_W = 1.92;
const AD_PLANE_H = 2.4;
const AD_Y = 0.37;
/** 8° in radians: the most the group leans toward the cursor */
const MAX_TILT = THREE.MathUtils.degToRad(8);
/** Layer 1 holds things only the main camera sees (backdrop), not reflections */
const MAIN_ONLY = 1;

export type PointerState = { x: number; y: number };

type Props = {
  tier: "high" | "low";
  container: RefObject<HTMLElement | null>;
  anchor: RefObject<HTMLElement | null>;
  /** 0–1 progress of the pinned hero scroll */
  scroll: MutableRefObject<number>;
  pointer: MutableRefObject<PointerState>;
  active: boolean;
  onStage: (i: number) => void;
  onReady: () => void;
};

/* ------------------------------------------------------------------ */
/* Assets                                                              */
/* ------------------------------------------------------------------ */

type Assets = Awaited<ReturnType<typeof loadAssets>>;
const assetPromises = new Map<string, ReturnType<typeof loadAssets>>();

async function loadAssets(lite: boolean) {
  const cols = lite ? 60 : 96;
  const rows = lite ? 75 : 120;
  const ind = HERO_INDUSTRY;
  const jobs = {
    feed: feedTexture(ind),
    raw: rawPhoto(ind),
    scene: sceneTexture(ind, 0),
    product: productTexture(ind, 0),
    brand: layerTexture(ind, 0, "brand"),
    headline: layerTexture(ind, 0, "headline"),
    price: layerTexture(ind, 0, "price"),
    cta: layerTexture(ind, 0, "cta"),
    label: labelTexture(AD_COPY[ind].detect),
    pixels: rawPixels(ind, cols, rows),
    cards: Promise.all(ORBIT.map((o) => adTexture(o.industry, o.style, lite ? 0.8 : 1))),
  };
  const entries = Object.entries(jobs);
  let done = 0;
  entries.forEach(([, p]) =>
    (p as Promise<unknown>).then(() => {
      done++;
      loading.set(0.15 + 0.75 * (done / entries.length));
    }),
  );
  const values = await Promise.all(entries.map(([, p]) => p));
  const out = Object.fromEntries(entries.map(([k], i) => [k, values[i]])) as {
    [K in keyof typeof jobs]: Awaited<(typeof jobs)[K]>;
  };
  const field = dissolveField(cols, rows);
  return { ...out, field, fieldTex: fieldTexture(field, cols, rows), cols, rows };
}

function getAssets(lite: boolean) {
  const key = lite ? "lite" : "full";
  let p = assetPromises.get(key);
  if (!p) {
    p = loadAssets(lite);
    assetPromises.set(key, p);
  }
  return p;
}

/* ------------------------------------------------------------------ */
/* Layout: follow the DOM anchor so the 3D phone lines up with the poster */
/* ------------------------------------------------------------------ */

type LayoutState = { x: number; y: number; scale: number; wide: boolean; glow: { a: [number, number]; b: [number, number]; c: [number, number] } };

function useAnchorLayout(container: Props["container"], anchor: Props["anchor"]) {
  const layout = useRef<LayoutState>({ x: 0, y: 0, scale: 1, wide: true, glow: { a: [0.7, 0.55], b: [0.25, 0.2], c: [0.85, 0.2] } });
  const { camera, size } = useThree();

  useEffect(() => {
    const measure = () => {
      const c = container.current?.getBoundingClientRect();
      const a = anchor.current?.getBoundingClientRect();
      if (!c || !a || c.height === 0) return;
      const cam = camera as THREE.PerspectiveCamera;
      const worldH = 2 * cam.position.z * Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
      const unit = worldH / c.height;
      const cx = a.left + a.width / 2 - c.left;
      const cy = a.top + a.height / 2 - c.top;
      layout.current.x = (cx - c.width / 2) * unit;
      layout.current.y = -(cy - c.height / 2) * unit;
      layout.current.scale = (a.height * unit) / PHONE_H;
      layout.current.wide = c.width >= 1024;
      const u = cx / c.width;
      const v = 1 - cy / c.height;
      layout.current.glow = { a: [u + 0.04, v + 0.1], b: [u - 0.3, v - 0.32], c: [u + 0.2, v - 0.28] };
    };
    measure();
    const ro = new ResizeObserver(measure);
    if (container.current) ro.observe(container.current);
    if (anchor.current) ro.observe(anchor.current);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [camera, size, container, anchor]);

  return layout;
}

/* ------------------------------------------------------------------ */
/* Phone                                                                */
/* ------------------------------------------------------------------ */

/** Rounded slab of physical glass: transmission 1, roughness 0.1. */
function GlassPhone({ tier }: { tier: Props["tier"] }) {
  return (
    <group>
      <RoundedBox args={[PHONE_W, PHONE_H, PHONE_D]} radius={0.3} smoothness={tier === "high" ? 6 : 4}>
        <meshPhysicalMaterial
          color="#ece8ff"
          transmission={1}
          roughness={0.1}
          thickness={0.9}
          ior={1.45}
          metalness={0}
          clearcoat={1}
          clearcoatRoughness={0.06}
          attenuationColor="#b9a8ff"
          attenuationDistance={2.4}
          specularIntensity={1}
          envMapIntensity={1.15}
        />
      </RoundedBox>
      {/* side buttons */}
      {[
        [-PHONE_W / 2 - 0.014, 1.15, 0.42],
        [-PHONE_W / 2 - 0.014, 0.6, 0.42],
        [PHONE_W / 2 + 0.014, 0.9, 0.7],
      ].map(([x, y, h], i) => (
        <RoundedBox key={i} args={[0.04, h, 0.1]} radius={0.018} smoothness={2} position={[x, y, 0]}>
          <meshStandardMaterial color="#c9c3ff" metalness={0.9} roughness={0.2} />
        </RoundedBox>
      ))}
    </group>
  );
}

function basic(map: THREE.Texture, opts: Partial<THREE.MeshBasicMaterialParameters> = {}) {
  return new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false, ...opts });
}

type Anim = { build: number; spread: number; stage: number };

function PhoneLayers({ assets, anim, tier, scaleRef }: { assets: Assets; anim: MutableRefObject<Anim>; tier: Props["tier"]; scaleRef: MutableRefObject<LayoutState> }) {
  const gl = useThree((s) => s.gl);
  const mats = useMemo(() => {
    const raw = new THREE.ShaderMaterial({
      vertexShader: dissolveVertex,
      fragmentShader: dissolveFragment,
      uniforms: {
        uMap: { value: assets.raw },
        uField: { value: assets.fieldTex },
        uProgress: { value: 0 },
        uOpacity: { value: 1 },
        uEdgeA: { value: new THREE.Color(1.0, 0.85, 0.4) },
        uEdgeB: { value: new THREE.Color(0.2, 0.11, 1.0) },
      },
      transparent: true,
      depthWrite: false,
    });
    return {
      // the screen is slightly see-through so the glass body reads as glass
      feed: new THREE.MeshBasicMaterial({ map: assets.feed, transparent: true, opacity: 0.94, toneMapped: false, depthWrite: false }),
      scene: basic(assets.scene, { opacity: 0 }),
      raw,
      product: basic(assets.product, { opacity: 0 }),
      brand: basic(assets.brand, { opacity: 0 }),
      headline: basic(assets.headline, { opacity: 0 }),
      price: basic(assets.price, { opacity: 0 }),
      cta: basic(assets.cta, { opacity: 0 }),
      label: basic(assets.label, { opacity: 0 }),
      scan: new THREE.MeshBasicMaterial({ color: new THREE.Color(0.2, 2.6, 3.2), transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
      scanGlow: new THREE.MeshBasicMaterial({
        map: glowTexture(),
        color: new THREE.Color(0.05, 0.65, 0.86),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        toneMapped: false,
        depthWrite: false,
      }),
    };
  }, [assets]);

  const particles = useMemo(() => {
    const { cols, rows, pixels, field } = assets;
    const pos: number[] = [];
    const col: number[] = [];
    const thr: number[] = [];
    const dir: number[] = [];
    const size: number[] = [];
    const c = new THREE.Color();
    let seed = 11;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let j = 0; j < rows; j++) {
      for (let i = 0; i < cols; i++) {
        const k = j * cols + i;
        if (pixels.mask[k * 4 + 3] > 110) continue; // keep the product itself intact
        const x = ((i + 0.5) / cols - 0.5) * AD_PLANE_W;
        const y = (0.5 - (j + 0.5) / rows) * AD_PLANE_H;
        pos.push(x, y, 0);
        c.setRGB(pixels.color[k * 4] / 255, pixels.color[k * 4 + 1] / 255, pixels.color[k * 4 + 2] / 255, THREE.SRGBColorSpace);
        col.push(c.r, c.g, c.b);
        thr.push(field[k]);
        const len = Math.hypot(x, y + 0.2) || 1;
        dir.push((x / len) * (0.6 + rnd() * 0.8), (y / len) * 0.5 + rnd() * 0.6, rnd() * 0.8);
        size.push(2.2 + rnd() * 2.4);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(col, 3));
    g.setAttribute("aThr", new THREE.Float32BufferAttribute(thr, 1));
    g.setAttribute("aDir", new THREE.Float32BufferAttribute(dir, 3));
    g.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
    const m = new THREE.ShaderMaterial({
      vertexShader: particleVertex,
      fragmentShader: particleFragment,
      uniforms: {
        uProgress: { value: 0 },
        uTime: { value: 0 },
        uPixelRatio: { value: Math.min(gl.getPixelRatio(), 2) },
        uScale: { value: 1 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { g, m };
  }, [assets, gl]);

  useEffect(
    () => () => {
      Object.values(mats).forEach((m) => m.dispose());
      particles.g.dispose();
      particles.m.dispose();
    },
    [mats, particles],
  );

  const refs = {
    scene: useRef<THREE.Mesh>(null),
    raw: useRef<THREE.Mesh>(null),
    pts: useRef<THREE.Points>(null),
    product: useRef<THREE.Mesh>(null),
    brand: useRef<THREE.Mesh>(null),
    headline: useRef<THREE.Mesh>(null),
    price: useRef<THREE.Mesh>(null),
    cta: useRef<THREE.Mesh>(null),
    scan: useRef<THREE.Group>(null),
    label: useRef<THREE.Mesh>(null),
  };

  const labelAspect = (assets.label.userData.aspect as number) || 4;

  useFrame((state) => {
    const b = anim.current.build;
    const sp = anim.current.spread;
    const t = state.clock.elapsedTime;
    const z = (k: number) => SCREEN_Z + 0.002 + sp * k;

    // 1. product gets relit, 2. background dissolves into particles, 3. new scene shows through
    mats.product.opacity = seg(b, 0.04, 0.22);
    mats.raw.uniforms.uProgress.value = seg(b, 0.1, 0.58);
    mats.scene.opacity = seg(b, 0.12, 0.42);
    particles.m.uniforms.uProgress.value = seg(b, 0.1, 0.58);
    particles.m.uniforms.uTime.value = t;
    particles.m.uniforms.uScale.value = scaleRef.current.scale;

    refs.scene.current!.position.z = z(0.25);
    refs.raw.current!.position.z = z(0.5);
    refs.pts.current!.position.z = z(0.5);
    refs.product.current!.position.z = z(0.85);
    refs.raw.current!.visible = b < 0.6;
    refs.pts.current!.visible = b > 0.09 && b < 0.95;

    // 4. headline, price badge and button slide in and snap into place
    const fly = (
      mesh: THREE.Mesh | null,
      mat: THREE.MeshBasicMaterial,
      k: number,
      depth: number,
      from: [number, number, number, number, number],
    ) => {
      if (!mesh) return;
      const e = easeOutBack(k, 1.4);
      const inv = 1 - e;
      mesh.position.set(from[0] * inv, AD_Y + from[1] * inv, z(depth) + from[2] * inv);
      mesh.rotation.set(0, from[3] * inv, from[4] * inv);
      mat.opacity = clamp(k * 2.4);
    };
    fly(refs.brand.current, mats.brand, seg(b, 0.5, 0.72), 1.0, [-1.4, 1.2, 1.4, 0.6, 0.2]);
    fly(refs.headline.current, mats.headline, seg(b, 0.55, 0.8), 1.15, [-2.2, 0.6, 1.8, 0.9, -0.15]);
    fly(refs.price.current, mats.price, seg(b, 0.63, 0.86), 1.4, [2.0, 0.3, 2.0, -0.8, -0.7]);
    fly(refs.cta.current, mats.cta, seg(b, 0.7, 0.93), 1.25, [0.6, -1.8, 1.6, -0.3, 0.25]);

    // scanning laser while the photo is read
    const scanK = seg(b, 0.04, 0.34);
    const scanOn = Math.sin(Math.PI * scanK);
    const sweep = (scanK * 1.6) % 1;
    if (refs.scan.current) {
      refs.scan.current.position.set(0, AD_Y + AD_PLANE_H / 2 - sweep * AD_PLANE_H, z(0.6) + 0.01);
      refs.scan.current.visible = scanOn > 0.01;
    }
    mats.scan.opacity = scanOn;
    mats.scanGlow.opacity = scanOn * 0.55;

    // detection label pops in, then out
    const lIn = easeOutBack(seg(b, 0.08, 0.18), 2);
    const lOut = seg(b, 0.44, 0.52);
    const ls = Math.max(0, lIn * (1 - lOut));
    if (refs.label.current) {
      refs.label.current.scale.setScalar(Math.max(0.001, ls));
      refs.label.current.position.set(0.32, AD_Y + 1.32 + Math.sin(t * 2) * 0.015, z(1.3) + 0.05);
      refs.label.current.visible = ls > 0.002;
    }
    mats.label.opacity = clamp(ls * 1.5);
  });

  const plane = <planeGeometry args={[AD_PLANE_W, AD_PLANE_H]} />;

  return (
    <group>
      <mesh position={[0, 0, SCREEN_Z]} material={mats.feed} renderOrder={1}>
        <planeGeometry args={[2.04, 4.34]} />
      </mesh>
      <mesh ref={refs.scene} position={[0, AD_Y, SCREEN_Z]} material={mats.scene} renderOrder={2}>
        {plane}
      </mesh>
      <mesh ref={refs.raw} position={[0, AD_Y, SCREEN_Z]} material={mats.raw} renderOrder={3}>
        {plane}
      </mesh>
      <points ref={refs.pts} geometry={particles.g} material={particles.m} position={[0, AD_Y, SCREEN_Z]} renderOrder={4} frustumCulled={false} />
      <mesh ref={refs.product} position={[0, AD_Y, SCREEN_Z]} material={mats.product} renderOrder={5}>
        {plane}
      </mesh>
      <mesh ref={refs.brand} material={mats.brand} renderOrder={6}>
        {plane}
      </mesh>
      <mesh ref={refs.headline} material={mats.headline} renderOrder={7}>
        {plane}
      </mesh>
      <mesh ref={refs.price} material={mats.price} renderOrder={8}>
        {plane}
      </mesh>
      <mesh ref={refs.cta} material={mats.cta} renderOrder={9}>
        {plane}
      </mesh>
      <group ref={refs.scan} renderOrder={10}>
        <mesh material={mats.scan} renderOrder={10}>
          <planeGeometry args={[AD_PLANE_W + 0.06, 0.018]} />
        </mesh>
        <mesh material={mats.scanGlow} renderOrder={10} scale={[AD_PLANE_W * 1.5, tier === "high" ? 0.5 : 0.35, 1]}>
          <planeGeometry args={[1, 1]} />
        </mesh>
      </group>
      <mesh ref={refs.label} material={mats.label} renderOrder={11}>
        <planeGeometry args={[0.36 * labelAspect, 0.36]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Orbiting sample ads                                                  */
/* ------------------------------------------------------------------ */

/**
 * The ring is tilted so cards pass low in front of the phone and high behind
 * it (seen through the glass), never across the ad itself. Each card has its
 * own radius so they sit at different depths.
 */
function OrbitCards({ textures, layout }: { textures: THREE.Texture[]; layout: MutableRefObject<LayoutState> }) {
  const meshes = useRef<(THREE.Mesh | null)[]>([]);
  const ring = useRef<THREE.Line>(null);
  const mats = useMemo(
    // opaque (alpha-tested) so the glass phone refracts the cards behind it
    () => textures.map((map) => new THREE.MeshBasicMaterial({ map, alphaTest: 0.5, toneMapped: false })),
    [textures],
  );
  useEffect(() => () => mats.forEach((m) => m.dispose()), [mats]);

  const DROP = 1.65; // how far below/above the phone centre the ring passes at front/back
  const ringObj = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 160; i++) {
      const a = (i / 160) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a), -Math.sin(a) * DROP, Math.sin(a)));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const m = new THREE.LineBasicMaterial({ color: new THREE.Color("#7C5CFF"), transparent: true, opacity: 0.2, toneMapped: false, depthWrite: false });
    return new THREE.Line(g, m);
  }, []);
  useEffect(
    () => () => {
      ringObj.geometry.dispose();
      (ringObj.material as THREE.Material).dispose();
    },
    [ringObj],
  );

  const depth = [1, 0.86, 1.12, 0.94, 1.06, 0.9];
  const lane = [0.12, -0.18, 0.28, -0.06, 0.2, -0.24];

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const n = textures.length;
    const reveal = easeInOutCubic(seg(t, 0.2, 1.8));
    const wide = layout.current.wide;
    const rx = (wide ? 2.6 : 2.0) * (0.55 + 0.45 * reveal);
    const rz = (wide ? 1.9 : 1.5) * (0.55 + 0.45 * reveal);
    const cardScale = wide ? 1 : 0.82;
    ring.current?.scale.set(rx, 1, rz);
    meshes.current.forEach((m, i) => {
      if (!m) return;
      const a = (i / n) * Math.PI * 2 + t * 0.085;
      const r = depth[i];
      const s = Math.sin(a);
      m.position.set(Math.cos(a) * rx * r, -s * DROP * r + lane[i] + Math.sin(t * 0.7 + i * 1.7) * 0.06, s * rz * r);
      m.rotation.set(0.05, -Math.cos(a) * 0.35, Math.sin(a + i) * 0.05);
      m.scale.setScalar(Math.max(0.001, cardScale * (0.92 + s * 0.06) * reveal));
    });
  });

  return (
    <group>
      <primitive object={ringObj} ref={ring} />
      {textures.map((_, i) => (
        <mesh key={i} ref={(m) => void (meshes.current[i] = m)} material={mats[i]}>
          <planeGeometry args={[1.12, 1.4]} />
        </mesh>
      ))}
    </group>
  );
}

/** Soft elliptical shadow under the phone; fades as the phone floats up. */
function SoftShadow({ float }: { float: RefObject<THREE.Group | null> }) {
  const mat = useMemo(
    () => new THREE.MeshBasicMaterial({ map: glowTexture(), color: "#000000", transparent: true, opacity: 0.6, depthWrite: false, toneMapped: false }),
    [],
  );
  useEffect(() => () => mat.dispose(), [mat]);
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(() => {
    const h = float.current?.position.y ?? 0;
    mat.opacity = clamp(0.62 - h * 2.2, 0.25, 0.75);
    mesh.current?.scale.set(2.7 - h * 1.5, 1.05 - h * 0.6, 1);
  });
  return (
    <mesh ref={mesh} material={mat} rotation-x={-Math.PI / 2} position={[0, -PHONE_H / 2 - 0.42, 0]} renderOrder={-1}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ */
/* Rig: scroll drives the build, cursor tilts the group                  */
/* ------------------------------------------------------------------ */

function Rig({ tier, container, anchor, scroll, pointer, onStage, onReady }: Omit<Props, "active">) {
  const assets = use(getAssets(tier === "low"));
  const layout = useAnchorLayout(container, anchor);
  const root = useRef<THREE.Group>(null);
  const tilt = useRef<THREE.Group>(null);
  const phone = useRef<THREE.Group>(null);
  const float = useRef<THREE.Group>(null);
  const anim = useRef<Anim>({ build: 0, spread: 0, stage: -1 });
  const first = useRef(true);
  const glow = useRef(layout.current.glow);

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    if (first.current) {
      first.current = false;
      anim.current.build = clamp(seg(scroll.current, 0.03, 0.85));
      onReady();
    }

    // build follows the pinned scroll, smoothed so it never jumps
    const target = clamp(seg(scroll.current, 0.03, 0.85));
    anim.current.build = THREE.MathUtils.damp(anim.current.build, target, 3.2, Math.min(dt, 0.1));
    if (Math.abs(target - anim.current.build) < 0.0005) anim.current.build = target;
    const b = anim.current.build;
    anim.current.spread = Math.sin(Math.PI * seg(b, 0.06, 0.98)) * 0.7;

    const stage = b < 0.04 ? 0 : b < 0.32 ? 1 : b < 0.52 ? 2 : b < 0.92 ? 3 : 4;
    if (stage !== anim.current.stage) {
      anim.current.stage = stage;
      onStage(stage);
    }

    const L = layout.current;
    glow.current = L.glow;
    if (root.current) {
      root.current.position.set(L.x, L.y, 0);
      root.current.scale.setScalar(L.scale);
    }
    // the whole group leans toward the cursor, at most 8°, with damping
    if (tilt.current) {
      const k = Math.min(dt, 0.1);
      tilt.current.rotation.y = THREE.MathUtils.damp(tilt.current.rotation.y, pointer.current.x * MAX_TILT, 3, k);
      tilt.current.rotation.x = THREE.MathUtils.damp(tilt.current.rotation.x, pointer.current.y * MAX_TILT, 3, k);
    }
    if (phone.current) {
      phone.current.rotation.y = -0.28 - anim.current.spread * 0.22 + b * 0.16;
      phone.current.rotation.x = 0.04;
    }
    void t;
  });

  return (
    <>
      <Backdrop glow={glow} layer={MAIN_ONLY} />
      <group ref={root}>
        <group ref={tilt}>
          <Float ref={float} speed={1.5} rotationIntensity={0.18} floatIntensity={1} floatingRange={[-0.08, 0.08]}>
            <group ref={phone}>
              <GlassPhone tier={tier} />
              <PhoneLayers assets={assets} anim={anim} tier={tier} scaleRef={layout} />
            </group>
          </Float>
          <SoftShadow float={float} />
          <OrbitCards textures={assets.cards} layout={layout} />
          {/* violet rim from behind, cyan fill from the front right */}
          <pointLight position={[-3.2, 2.6, -2.8]} color="#7C5CFF" intensity={48} distance={14} decay={2} />
          <pointLight position={[2.2, 3.4, -2.4]} color="#9D86FF" intensity={22} distance={12} decay={2} />
          <pointLight position={[3.4, -1.2, 4]} color="#22D3EE" intensity={20} distance={14} decay={2} />
        </group>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Environment: drei preset "city", with a built-in fallback             */
/* ------------------------------------------------------------------ */

function StudioLights() {
  return (
    <Environment resolution={256} frames={1}>
      <Lightformer form="rect" intensity={2.5} color="#ffffff" position={[0, 5, 5]} scale={[10, 2, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={5} color="#7C5CFF" position={[-6, 1, 3]} scale={[2, 8, 1]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={4} color="#22D3EE" position={[6, -1, 3]} scale={[2, 8, 1]} target={[0, 0, 0]} />
    </Environment>
  );
}

class EnvBoundary extends Component<{ children: ReactNode; fallback: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

function SceneEnvironment() {
  // The "city" HDR is fetched from the pmndrs asset CDN. Until it arrives, or
  // if it can't be fetched, a procedural studio environment is used instead.
  // To self-host it, download the file and use <Environment files="/hdr/city.hdr" />.
  return (
    <EnvBoundary fallback={<StudioLights />}>
      <Suspense fallback={<StudioLights />}>
        <Environment preset="city" environmentIntensity={0.85} />
      </Suspense>
    </EnvBoundary>
  );
}

/* ------------------------------------------------------------------ */
/* Shader warm-up off the main thread                                    */
/* ------------------------------------------------------------------ */

function Precompile({ onDone }: { onDone: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  useEffect(() => {
    let alive = true;
    const finish = () => alive && onDone();
    // compileAsync uses KHR_parallel_shader_compile where available, so the
    // glass and particle programs don't stall the page on the first frame
    if (typeof gl.compileAsync === "function") gl.compileAsync(scene, camera).then(finish, finish);
    else finish();
    return () => {
      alive = false;
    };
  }, [gl, scene, camera, onDone]);
  return null;
}

function Effects() {
  return (
    <EffectComposer multisampling={2} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={0.4} luminanceThreshold={0.95} luminanceSmoothing={0.2} radius={0.6} />
    </EffectComposer>
  );
}

export default function HeroScene(props: Props) {
  const { tier, active } = props;
  const [compiled, setCompiled] = useState(false);
  const onCompiled = useMemo(() => () => setCompiled(true), []);
  return (
    <Canvas
      dpr={tier === "high" ? [1, 1.5] : [1, 1.25]}
      gl={{ antialias: tier !== "high", alpha: false, stencil: false, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 10], fov: 30, near: 0.1, far: 60 }}
      frameloop={active && compiled ? "always" : "never"}
      onCreated={({ gl, camera }) => {
        gl.setClearColor("#07070B", 1);
        gl.toneMapping = THREE.ACESFilmicToneMapping;
        gl.toneMappingExposure = 1.05;
        camera.layers.enable(MAIN_ONLY);
      }}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden
    >
      <SceneEnvironment />
      <ambientLight intensity={0.25} />
      <directionalLight position={[2, 5, 6]} intensity={0.7} />
      <Suspense fallback={null}>
        <Rig {...props} />
        <Precompile onDone={onCompiled} />
        {tier === "high" && compiled && <Effects />}
      </Suspense>
    </Canvas>
  );
}
