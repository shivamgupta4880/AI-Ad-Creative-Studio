"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { glowTexture } from "@/lib/textures";
import { orbFragment, orbVertex } from "./shaders";

function Orb({ lite }: { lite: boolean }) {
  const mesh = useRef<THREE.Mesh>(null);
  const shell = useRef<THREE.Points>(null);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: orbVertex,
        fragmentShader: orbFragment,
        uniforms: { uTime: { value: 0 }, uAmp: { value: 0.16 } },
      }),
    [],
  );

  const field = useMemo(() => {
    const n = lite ? 900 : 2200;
    const pos = new Float32Array(n * 3);
    const col = new Float32Array(n * 3);
    const a = new THREE.Color("#7C5CFF");
    const b = new THREE.Color("#22D3EE");
    const c = new THREE.Color("#FF9F1C");
    for (let i = 0; i < n; i++) {
      const r = 1.9 + Math.pow(Math.random(), 1.6) * 2.6;
      const th = Math.random() * Math.PI * 2;
      const ph = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
      pos[i * 3 + 1] = r * Math.cos(ph) * 0.7;
      pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
      const pick = Math.random();
      const cc = pick < 0.06 ? c : a.clone().lerp(b, Math.random());
      col[i * 3] = cc.r;
      col[i * 3 + 1] = cc.g;
      col[i * 3 + 2] = cc.b;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("color", new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({
      size: 0.035,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      sizeAttenuation: true,
      map: glowTexture(),
      toneMapped: false,
    });
    return { g, m };
  }, [lite]);

  const halo = useMemo(
    () =>
      new THREE.SpriteMaterial({
        map: glowTexture(),
        color: new THREE.Color("#5B3FFF"),
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  useEffect(
    () => () => {
      material.dispose();
      field.g.dispose();
      field.m.dispose();
      halo.dispose();
    },
    [material, field, halo],
  );

  useFrame((state, dt) => {
    const t = state.clock.elapsedTime;
    material.uniforms.uTime.value = t;
    if (mesh.current) {
      mesh.current.rotation.y += dt * 0.12;
      mesh.current.rotation.x = Math.sin(t * 0.2) * 0.2;
    }
    if (shell.current) {
      shell.current.rotation.y -= dt * 0.03;
      shell.current.rotation.z = Math.sin(t * 0.1) * 0.1;
    }
    const px = state.pointer.x;
    const py = state.pointer.y;
    state.camera.position.x = THREE.MathUtils.damp(state.camera.position.x, px * 0.4, 2, dt);
    state.camera.position.y = THREE.MathUtils.damp(state.camera.position.y, py * 0.3, 2, dt);
    state.camera.lookAt(0, 0, 0);
  });

  return (
    <>
      <sprite material={halo} scale={7.5} position={[0, 0, -1]} />
      <mesh ref={mesh} material={material}>
        <icosahedronGeometry args={[1.45, lite ? 24 : 64]} />
      </mesh>
      <points ref={shell} geometry={field.g} material={field.m} />
    </>
  );
}

export default function OrbScene({ active, lite, onReady }: { active: boolean; lite: boolean; onReady?: () => void }) {
  return (
    <Canvas
      dpr={lite ? [1, 1.25] : [1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      camera={{ position: [0, 0, 6.2], fov: 40 }}
      frameloop={active ? "always" : "never"}
      onCreated={() => requestAnimationFrame(() => onReady?.())}
      style={{ position: "absolute", inset: 0 }}
      aria-hidden
    >
      <Orb lite={lite} />
    </Canvas>
  );
}
