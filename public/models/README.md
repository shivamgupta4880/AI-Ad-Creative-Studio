# 3D model slot

Drop a Draco-compressed phone model here as `phone.glb`, then in
`components/three/HeroScene.tsx` replace `<PhoneBody />` with:

```tsx
const { scene } = useGLTF("/models/phone.glb", true); // true = Draco decoder from the drei CDN
return <primitive object={scene} />;
```

Compress with: `npx gltf-pipeline -i phone.glb -o phone.glb -d`
Keep the screen facing +Z with its surface at z = 0.131 (scene units), sized 2.04 × 4.34.
