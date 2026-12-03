"use client";

import { useFrame } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { backdropFragment } from "./shaders";

/**
 * Full-screen quad with soft radial glows and the faint 64 px hero grid, so the
 * canvas matches the CSS poster behind it. Glow centres are in 0–1 screen UVs.
 */
export function Backdrop({
  glow,
  layer = 0,
  grid = true,
}: {
  glow: { current: { a: [number, number]; b: [number, number]; c: [number, number] } };
  layer?: number;
  grid?: boolean;
}) {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() { vUv = uv; gl_Position = vec4(position.xy * 2.0, 0.9999, 1.0); }
        `,
        fragmentShader: backdropFragment,
        uniforms: {
          uA: { value: new THREE.Vector2(0.7, 0.6) },
          uB: { value: new THREE.Vector2(0.3, 0.2) },
          uC: { value: new THREE.Vector2(0.8, 0.2) },
          uAspect: { value: 1 },
          uTime: { value: 0 },
          uRes: { value: new THREE.Vector2(1, 1) },
          uGrid: { value: grid ? 1 : 0 },
        },
        depthWrite: false,
        depthTest: false,
      }),
    [grid],
  );

  useFrame((state) => {
    const u = mat.uniforms;
    u.uTime.value = state.clock.elapsedTime;
    u.uAspect.value = state.size.width / Math.max(1, state.size.height);
    (u.uRes.value as THREE.Vector2).set(state.size.width, state.size.height);
    (u.uA.value as THREE.Vector2).set(...glow.current.a);
    (u.uB.value as THREE.Vector2).set(...glow.current.b);
    (u.uC.value as THREE.Vector2).set(...glow.current.c);
  });

  return (
    <mesh frustumCulled={false} renderOrder={-10} material={mat} layers={layer}>
      <planeGeometry args={[1, 1]} />
    </mesh>
  );
}
