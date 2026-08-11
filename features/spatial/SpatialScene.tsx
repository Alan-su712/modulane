"use client";

import { OrbitControls } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useState } from "react";
import { Vector3 } from "three";

import type { ProductSlug } from "../../lib/catalog/types";
import { spatialProducts } from "./spatial-products";

type Props = { selected: ProductSlug | null; onSelect: (slug: ProductSlug) => void };

function CameraFocus({ selected }: Pick<Props, "selected">) {
  const { camera, invalidate } = useThree();
  const target = useMemo(() => new Vector3(), []);
  const position = useMemo(() => new Vector3(), []);

  useEffect(() => {
    const product = spatialProducts.find((item) => item.slug === selected);
    target.set(product?.position[0] ?? 0, product?.position[1] ?? 0, product ? 0.4 : 0);
    position.set(product ? product.position[0] * 0.52 : 0, product ? product.position[1] * 0.4 : 0, product ? 6.7 : 8.8);
    invalidate();
  }, [invalidate, position, selected, target]);

  useFrame(() => {
    if (camera.position.distanceTo(position) < 0.01) return;
    camera.position.lerp(position, 0.12);
    camera.lookAt(target);
    invalidate();
  });

  return null;
}

function ProductModule({ product, selected, onSelect }: { product: typeof spatialProducts[number]; selected: boolean; onSelect: (slug: ProductSlug) => void }) {
  const [hovered, setHovered] = useState(false);
  const scale = selected ? 1.08 : hovered ? 1.035 : 1;
  return (
    <group position={product.position} scale={scale} onClick={() => onSelect(product.slug)} onPointerOut={() => setHovered(false)} onPointerOver={() => setHovered(true)}>
      <mesh position={[0, 0, -0.13]}><boxGeometry args={[2.42, 1.5, 0.18]} /><meshStandardMaterial color="#20251f" roughness={0.82} /></mesh>
      <mesh position={[0, 0, 0]}><boxGeometry args={[2.26, 1.34, 0.1]} /><meshStandardMaterial color="#fffefa" roughness={0.92} /></mesh>
      <mesh position={[-0.83, 0.35, 0.08]}><boxGeometry args={[0.56, 0.34, 0.08]} /><meshStandardMaterial color={product.accent} roughness={0.7} /></mesh>
      <mesh position={[0.32, 0.35, 0.08]}><boxGeometry args={[0.9, 0.08, 0.08]} /><meshStandardMaterial color="#d8d7ce" roughness={0.75} /></mesh>
      <mesh position={[0, -0.23, 0.08]}><boxGeometry args={[1.65, 0.06, 0.08]} /><meshStandardMaterial color={product.accent} roughness={0.7} /></mesh>
      <mesh position={[0.55, -0.48, 0.08]}><boxGeometry args={[1.1, 0.05, 0.08]} /><meshStandardMaterial color="#d8d7ce" roughness={0.75} /></mesh>
    </group>
  );
}

export function SpatialScene({ selected, onSelect }: Props) {
  return <Canvas camera={{ fov: 36, position: [0, 0, 8.8] }} dpr={[1, 1.5]} frameloop="demand" gl={{ antialias: true, powerPreference: "low-power" }}>
    <color args={["#f6f4ee"]} />
    <ambientLight intensity={1.65} />
    <directionalLight intensity={1.15} position={[3, 5, 6]} />
    <CameraFocus selected={selected} />
    {spatialProducts.map((product) => <ProductModule key={product.slug} onSelect={onSelect} product={product} selected={selected === product.slug} />)}
    <OrbitControls enablePan={false} enableZoom={false} maxAzimuthAngle={0.52} maxPolarAngle={1.9} minAzimuthAngle={-0.52} minPolarAngle={1.22} />
  </Canvas>;
}
