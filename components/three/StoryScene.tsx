"use client";

/**
 * "How it works" scroll story. progress (0–1) comes from the pinned section:
 *   0.00–0.25 upload   – the photo drops into a glass tray
 *   0.25–0.50 detect   – a laser sweeps it and a label pops up
 *   0.50–0.75 designs  – it splits into six ad variations fanned out in 3D
 *   0.75–1.00 post     – text layers turn editable, copies fly to social apps
 */
import { RoundedBox } from "@react-three/drei";
import { Canvas, useFrame } from "@react-three/fiber";
import { Suspense, use, useEffect, useMemo, useRef, type MutableRefObject } from "react";
import * as THREE from "three";
import { AD_COPY } from "@/lib/constants";
import { clamp, easeInOutCubic, easeOutBack, easeOutCubic, lerp, seg } from "@/lib/cn";
import { adTexture, editOverlayTexture, glowTexture, labelTexture, rawPhoto, shareIconTexture } from "@/lib/textures";

const PW = 1.6;
const PH = 2.0;
const FAN_STYLES = [1, 3, 0, 2, 5, 6];
const HERO = 2; // index in FAN_STYLES of the ad that gets edited and posted
const ICONS = ["instagram", "whatsapp", "facebook"] as const;

type Assets = Awaited<ReturnType<typeof load>>;
let assetsPromise: ReturnType<typeof load> | null = null;

function scanTexture() {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 500;
  const ctx = c.getContext("2d")!;
  ctx.strokeStyle = "rgba(34,211,238,0.35)";
  ctx.lineWidth = 1;
  for (let x = 0; x <= 400; x += 25) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 500);
    ctx.stroke();
  }
  for (let y = 0; y <= 500; y += 25) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(400, y);
    ctx.stroke();
  }
  // corner brackets around the product
  ctx.strokeStyle = "#22D3EE";
  ctx.lineWidth = 5;
  const [x0, y0, x1, y1, L] = [90, 170, 310, 400, 34];
  [
    [x0, y0, 1, 1],
    [x1, y0, -1, 1],
    [x0, y1, 1, -1],
    [x1, y1, -1, -1],
  ].forEach(([x, y, dx, dy]) => {
    ctx.beginPath();
    ctx.moveTo(x, y + dy * L);
    ctx.lineTo(x, y);
    ctx.lineTo(x + dx * L, y);
    ctx.stroke();
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

async function load() {
  const [raw, ads, label, edit, icons] = await Promise.all([
    rawPhoto("food", 1, 18),
    Promise.all(FAN_STYLES.map((s) => adTexture("food", s, 0.9, 20))),
    labelTexture(AD_COPY.food.detect),
    editOverlayTexture("food", 0, 1),
    Promise.all(ICONS.map((k) => shareIconTexture(k))),
  ]);
  return { raw, ads, label, edit, icons, scan: scanTexture(), glow: glowTexture() };
}

function easeOutBounce(x: number) {
  const n1 = 7.5625;
  const d1 = 2.75;
  if (x < 1 / d1) return n1 * x * x;
  if (x < 2 / d1) return n1 * (x -= 1.5 / d1) * x + 0.75;
  if (x < 2.5 / d1) return n1 * (x -= 2.25 / d1) * x + 0.9375;
  return n1 * (x -= 2.625 / d1) * x + 0.984375;
}

function mat(map: THREE.Texture, opts: Partial<THREE.MeshBasicMaterialParameters> = {}) {
  return new THREE.MeshBasicMaterial({ map, transparent: true, toneMapped: false, depthWrite: false, opacity: 0, ...opts });
}

function Story({
  progress,
  pointer,
  compact,
  onReady,
}: {
  progress: MutableRefObject<number>;
  pointer: MutableRefObject<{ x: number; y: number }>;
  compact: boolean;
  onReady?: () => void;
}) {
  const readySent = useRef(false);
  const assets: Assets = use((assetsPromise ??= load()));
  const root = useRef<THREE.Group>(null);
  const photo = useRef<THREE.Group>(null);
  const tray = useRef<THREE.Group>(null);
  const ripple = useRef<THREE.Mesh>(null);
  const laser = useRef<THREE.Group>(null);
  const label = useRef<THREE.Mesh>(null);
  const cards = useRef<(THREE.Group | null)[]>([]);
  const flyers = useRef<(THREE.Mesh | null)[]>([]);
  const icons = useRef<(THREE.Group | null)[]>([]);
  const smooth = useRef(0);

  const m = useMemo(() => {
    const laserColor = new THREE.Color(0.2, 2.4, 3.0);
    return {
      raw: mat(assets.raw, { opacity: 1 }),
      scan: mat(assets.scan, { blending: THREE.AdditiveBlending }),
      tray: new THREE.MeshPhysicalMaterial({
        color: "#a9a6ff",
        transparent: true,
        opacity: 0,
        roughness: 0.15,
        metalness: 0.1,
        clearcoat: 1,
        depthWrite: false,
      }),
      trayEdge: new THREE.MeshBasicMaterial({ color: new THREE.Color("#7C5CFF"), transparent: true, opacity: 0, toneMapped: false, depthWrite: false, wireframe: false }),
      ripple: new THREE.MeshBasicMaterial({ color: new THREE.Color("#22D3EE"), transparent: true, opacity: 0, toneMapped: false, depthWrite: false, side: THREE.DoubleSide }),
      laser: new THREE.MeshBasicMaterial({ color: laserColor, transparent: true, opacity: 0, toneMapped: false, depthWrite: false }),
      laserGlow: mat(assets.glow, { color: new THREE.Color("#22D3EE"), blending: THREE.AdditiveBlending }),
      label: mat(assets.label),
      ads: assets.ads.map((t) => mat(t)),
      edit: mat(assets.edit),
      flyers: ICONS.map(() => mat(assets.ads[HERO])),
      icons: assets.icons.map((t) => mat(t)),
      iconGlow: ICONS.map(() => mat(assets.glow, { color: new THREE.Color("#7C5CFF"), blending: THREE.AdditiveBlending })),
    };
  }, [assets]);

  useEffect(
    () => () => {
      Object.values(m).forEach((v) => (Array.isArray(v) ? v.forEach((x) => x.dispose()) : v.dispose()));
    },
    [m],
  );

  const labelAspect = (assets.label.userData.aspect as number) || 4;

  useFrame((state, dt) => {
    if (!readySent.current) {
      readySent.current = true;
      // snap to the current scroll position on the first frame
      smooth.current = progress.current;
      requestAnimationFrame(() => onReady?.());
    }
    smooth.current = THREE.MathUtils.damp(smooth.current, progress.current, 6, dt);
    const p = smooth.current;
    const t = state.clock.elapsedTime;

    if (root.current) {
      root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, pointer.current.x * 0.12 - 0.08, 3, dt);
      root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, -pointer.current.y * 0.06, 3, dt);
      root.current.position.y = Math.sin(t * 0.7) * 0.04;
      root.current.scale.setScalar(compact ? 0.86 : 1);
    }

    // Step 1: drop into tray
    const drop = seg(p, 0.02, 0.16);
    const trayIn = seg(p, 0.0, 0.08) * (1 - seg(p, 0.5, 0.56));
    if (tray.current) tray.current.visible = trayIn > 0.01;
    m.tray.opacity = 0.16 * trayIn;
    m.trayEdge.opacity = 0.55 * trayIn;
    const photoOut = seg(p, 0.5, 0.57);
    if (photo.current) {
      photo.current.position.set(0, lerp(3.4, 0, easeOutBounce(drop)), 0.08);
      photo.current.rotation.z = (1 - easeOutCubic(drop)) * 0.25;
      photo.current.scale.setScalar(1 - photoOut * 0.08);
      photo.current.visible = photoOut < 1;
    }
    m.raw.opacity = clamp(drop * 4) * (1 - photoOut);
    const rip = seg(p, 0.13, 0.24);
    if (ripple.current) {
      ripple.current.scale.setScalar(0.6 + rip * 1.6);
      ripple.current.visible = rip > 0 && rip < 1;
    }
    m.ripple.opacity = Math.sin(Math.PI * rip) * 0.7;

    // Step 2: scan and label
    const scanK = seg(p, 0.26, 0.47);
    const scanOn = Math.sin(Math.PI * scanK) * (1 - photoOut);
    m.scan.opacity = scanOn * 0.9;
    m.laser.opacity = scanOn;
    m.laserGlow.opacity = scanOn * 0.6;
    if (laser.current) {
      laser.current.position.set(0, PH / 2 - ((scanK * 2) % 1) * PH, 0.03);
      laser.current.visible = scanOn > 0.01;
    }
    const lab = easeOutBack(seg(p, 0.3, 0.37), 2) * (1 - seg(p, 0.5, 0.55));
    if (label.current) {
      label.current.scale.setScalar(Math.max(0.001, lab));
      label.current.position.set(0.55, PH / 2 + 0.22 + Math.sin(t * 2) * 0.02, 0.25);
    }
    m.label.opacity = clamp(lab * 1.4);

    // Step 3: fan out six variations
    const fan = easeInOutCubic(seg(p, 0.52, 0.7));
    const fanIn = seg(p, 0.5, 0.56);
    // Step 4: pick one, edit, post
    const pick = easeInOutCubic(seg(p, 0.75, 0.83));
    const others = seg(p, 0.75, 0.8);
    const R = 3.4;
    cards.current.forEach((g, i) => {
      if (!g) return;
      const k = i - (FAN_STYLES.length - 1) / 2;
      const th = k * 0.24;
      const fx = Math.sin(th) * R;
      const fz = Math.cos(th) * R - R + (i === HERO ? 0.2 : 0);
      const fy = -Math.abs(k) * 0.08 + Math.sin(t * 0.9 + i) * 0.03 * fan;
      const fs = 0.5;
      let x = lerp(0, fx, fan);
      let y = lerp(0, fy, fan);
      let z = lerp(0.1 + i * 0.01, fz, fan);
      let s = lerp(1, fs, fan);
      let ry = lerp(0, -th * 0.9, fan);
      let op = fanIn;
      if (i === HERO) {
        x = lerp(x, compact ? -0.32 : -0.5, pick);
        y = lerp(y, 0, pick);
        z = lerp(z, 0.4, pick);
        s = lerp(s, compact ? 0.78 : 0.86, pick);
        ry = lerp(ry, 0.12, pick);
      } else {
        op *= 1 - others;
        z -= others * 1.2;
      }
      g.position.set(x, y, z);
      g.rotation.set(0, ry, 0);
      g.scale.setScalar(s);
      g.visible = op > 0.01;
      m.ads[i].opacity = op;
    });

    m.edit.opacity = seg(p, 0.81, 0.85) * (0.6 + 0.4 * Math.abs(Math.sin(t * 2.4)));

    // share icons pop in, copies fly to them
    icons.current.forEach((g, i) => {
      if (!g) return;
      const k = easeOutBack(seg(p, 0.82 + i * 0.02, 0.88 + i * 0.02), 2);
      const hit = seg(p, 0.92 + i * 0.02, 0.96 + i * 0.02);
      g.position.set(compact ? 1.25 : 1.55, (1 - i) * (compact ? 0.92 : 1.05), 0.3);
      g.scale.setScalar(Math.max(0.001, k * (1 + Math.sin(Math.PI * hit) * 0.18)));
      m.icons[i].opacity = clamp(k);
      m.iconGlow[i].opacity = Math.sin(Math.PI * hit) * 0.9 + k * 0.15;
    });
    flyers.current.forEach((f, i) => {
      if (!f) return;
      const k = seg(p, 0.86 + i * 0.02, 0.95 + i * 0.02);
      const e = easeInOutCubic(k);
      const sx = compact ? -0.32 : -0.5;
      const tx = compact ? 1.25 : 1.55;
      const ty = (1 - i) * (compact ? 0.92 : 1.05);
      f.position.set(lerp(sx, tx, e), lerp(0, ty, e) + Math.sin(Math.PI * e) * 0.5, 0.5 + Math.sin(Math.PI * e) * 0.6);
      f.rotation.z = (1 - e) * 0.2 - e * 0.1;
      f.scale.setScalar(lerp(0.86, 0.12, e));
      f.visible = k > 0 && k < 1;
      m.flyers[i].opacity = Math.min(1, k * 6) * (1 - seg(k, 0.85, 1));
    });
  });

  return (
    <group ref={root}>
      {/* glass tray */}
      <group ref={tray} position={[0, -0.05, -0.04]} rotation={[-0.12, 0, 0]}>
        <RoundedBox args={[PW + 0.5, PH + 0.5, 0.08]} radius={0.12} smoothness={4} material={m.tray} />
        <mesh position={[0, -(PH + 0.5) / 2 + 0.02, 0.05]} material={m.trayEdge}>
          <boxGeometry args={[PW + 0.3, 0.02, 0.02]} />
        </mesh>
        <mesh ref={ripple} position={[0, 0, 0.06]} material={m.ripple}>
          <ringGeometry args={[0.98, 1.0, 96]} />
        </mesh>
      </group>

      {/* raw photo with scan overlay and laser */}
      <group ref={photo}>
        <mesh material={m.raw} renderOrder={2}>
          <planeGeometry args={[PW, PH]} />
        </mesh>
        <mesh material={m.scan} position={[0, 0, 0.01]} renderOrder={3}>
          <planeGeometry args={[PW, PH]} />
        </mesh>
        <group ref={laser}>
          <mesh material={m.laser} renderOrder={4}>
            <planeGeometry args={[PW + 0.08, 0.016]} />
          </mesh>
          <mesh material={m.laserGlow} scale={[PW * 1.6, 0.42, 1]} renderOrder={4}>
            <planeGeometry args={[1, 1]} />
          </mesh>
        </group>
      </group>
      <mesh ref={label} material={m.label} renderOrder={6}>
        <planeGeometry args={[0.34 * labelAspect, 0.34]} />
      </mesh>

      {/* ad variations */}
      {FAN_STYLES.map((_, i) => (
        <group key={i} ref={(g) => void (cards.current[i] = g)}>
          <mesh material={m.ads[i]} renderOrder={5 + (i === HERO ? 2 : 0)}>
            <planeGeometry args={[PW, PH]} />
          </mesh>
          {i === HERO && (
            <mesh material={m.edit} position={[0, 0, 0.01]} renderOrder={8}>
              <planeGeometry args={[PW, PH]} />
            </mesh>
          )}
        </group>
      ))}

      {/* share targets */}
      {ICONS.map((k, i) => (
        <group key={k} ref={(g) => void (icons.current[i] = g)}>
          <mesh material={m.iconGlow[i]} scale={1.4} renderOrder={9}>
            <planeGeometry args={[1, 1]} />
          </mesh>
          <mesh material={m.icons[i]} renderOrder={10}>
            <planeGeometry args={[0.5, 0.5]} />
          </mesh>
        </group>
      ))}
      {ICONS.map((k, i) => (
        <mesh key={k} ref={(f) => void (flyers.current[i] = f)} material={m.flyers[i]} renderOrder={11}>
          <planeGeometry args={[PW, PH]} />
        </mesh>
      ))}
    </group>
  );
}

export default function StoryScene({
  progress,
  pointer,
  active,
  tier,
  compact,
  onReady,
}: {
  progress: MutableRefObject<number>;
  pointer: MutableRefObject<{ x: number; y: number }>;
  active: boolean;
  tier: "high" | "low";
  compact: boolean;
  onReady?: () => void;
}) {
  return (
    <Canvas
      flat
      dpr={tier === "high" ? [1, 1.75] : [1, 1.3]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0.2, 8], fov: 35 }}
      frameloop={active ? "always" : "never"}
      style={{ position: "absolute", inset: 0, pointerEvents: "none" }}
      aria-hidden
    >
      <ambientLight intensity={0.8} />
      <directionalLight position={[2, 4, 5]} intensity={1.4} />
      <pointLight position={[-3, 2, 3]} intensity={12} color="#7C5CFF" />
      <pointLight position={[3, -2, 3]} intensity={10} color="#22D3EE" />
      <Suspense fallback={null}>
        <Story progress={progress} pointer={pointer} compact={compact} onReady={onReady} />
      </Suspense>
    </Canvas>
  );
}
