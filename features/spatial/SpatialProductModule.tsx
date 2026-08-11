"use client";

import type { ThreeEvent } from "@react-three/fiber";
import { useRef, useState } from "react";

import type { ProductSlug } from "../../lib/catalog/types";
import { isSpatialClick } from "./spatial-interaction";
import type { SpatialProduct } from "./spatial-products";

type Tuple3 = [number, number, number];

function Block({ color, position, size, depth = 0.045 }: { color: string; position: Tuple3; size: [number, number]; depth?: number }) {
  return <mesh position={position}><boxGeometry args={[size[0], size[1], depth]} /><meshStandardMaterial color={color} roughness={0.82} /></mesh>;
}

function LaunchInterface({ accent, z }: { accent: string; z: number }) {
  return <group><Block color="#d9ddd5" position={[-0.48, 0.38, z]} size={[0.85, 0.08]} /><Block color="#c9cec6" position={[-0.6, 0.22, z]} size={[0.62, 0.065]} /><Block color={accent} position={[-0.68, -0.03, z]} size={[0.46, 0.16]} /><Block color="#e2e3dd" position={[0.48, 0.12, z]} size={[0.62, 0.72]} /><Block color={accent} position={[0.48, 0.34, z + 0.03]} size={[0.44, 0.11]} /><Block color="#c8cdc5" position={[0.48, 0.08, z + 0.03]} size={[0.38, 0.055]} /><Block color="#d7dad3" position={[0.48, -0.08, z + 0.03]} size={[0.48, 0.055]} /></group>;
}

function MetricsInterface({ accent, z }: { accent: string; z: number }) {
  const bars = [0.16, 0.29, 0.22, 0.42, 0.3, 0.52];
  return <group><Block color="#e0e2dc" position={[-0.7, 0.43, z]} size={[0.58, 0.32]} /><Block color="#d8ddd7" position={[0, 0.43, z]} size={[0.58, 0.32]} /><Block color="#e0e2dc" position={[0.7, 0.43, z]} size={[0.58, 0.32]} />{bars.map((height, index) => <Block color={index > 3 ? accent : "#9bb8a4"} key={index} position={[-0.72 + index * 0.29, -0.26 + height / 2, z]} size={[0.12, height]} />)}<Block color="#c9cec7" position={[0, -0.48, z]} size={[1.65, 0.05]} /></group>;
}

function AiInterface({ accent, z }: { accent: string; z: number }) {
  return <group><Block color="#e1e2dc" position={[-0.55, 0, z]} size={[0.92, 1.04]} /><Block color="#d6dfdc" position={[0.55, 0, z]} size={[0.92, 1.04]} /><Block color="#c3c9c2" position={[-0.55, 0.3, z + 0.03]} size={[0.62, 0.055]} /><Block color="#c3c9c2" position={[-0.62, 0.15, z + 0.03]} size={[0.48, 0.055]} /><Block color={accent} position={[-0.76, -0.3, z + 0.03]} size={[0.24, 0.13]} /><Block color="#9ab7b7" position={[0.55, 0.28, z + 0.03]} size={[0.66, 0.075]} /><Block color="#bdcac7" position={[0.55, 0.08, z + 0.03]} size={[0.68, 0.055]} /><Block color="#bdcac7" position={[0.48, -0.08, z + 0.03]} size={[0.54, 0.055]} /><Block color={accent} position={[0.78, -0.34, z + 0.03]} size={[0.12, 0.12]} /></group>;
}

function DeveloperInterface({ accent, z }: { accent: string; z: number }) {
  const widths = [0.76, 1.08, 0.58, 0.92, 0.7, 1.15];
  return <group><Block color="#202722" position={[0, 0, z]} size={[2.05, 1.08]} /><Block color="#344139" position={[-0.83, 0, z + 0.03]} size={[0.28, 1.08]} />{widths.map((width, index) => <Block color={index === 1 || index === 4 ? accent : "#8d9b92"} key={index} position={[0.05 + width / 5, 0.37 - index * 0.145, z + 0.04]} size={[width, 0.045]} />)}</group>;
}

function FintechInterface({ accent, z }: { accent: string; z: number }) {
  return <group><Block color="#dfe2dc" position={[-0.53, 0.27, z]} size={[0.92, 0.5]} /><Block color={accent} position={[-0.67, 0.36, z + 0.03]} size={[0.5, 0.1]} /><Block color="#c7cdc7" position={[-0.63, 0.15, z + 0.03]} size={[0.58, 0.05]} /><Block color="#d7ddd8" position={[0.56, 0.27, z]} size={[0.9, 0.5]} />{[0.16, 0.32, 0.24, 0.42].map((height, index) => <Block color={index === 3 ? accent : "#93b2ae"} key={index} position={[0.28 + index * 0.19, 0.03 + height / 2, z + 0.03]} size={[0.1, height]} />)}{[-0.22, -0.42].map((y, index) => <group key={y}><Block color="#d5d9d3" position={[-0.35, y, z]} size={[1.18, 0.11]} /><Block color={index ? accent : "#9da8a0"} position={[0.66, y, z + 0.02]} size={[0.34, 0.08]} /></group>)}</group>;
}

function AdminInterface({ accent, z }: { accent: string; z: number }) {
  return <group><Block color="#253029" position={[-0.78, 0, z]} size={[0.43, 1.08]} />{[0.34, 0.11, -0.12, -0.35].map((y, index) => <Block color={index === 1 ? accent : "#6f7d73"} key={y} position={[-0.78, y, z + 0.03]} size={[0.24, 0.055]} />)}{[0.35, 0.08, -0.19, -0.46].map((y, index) => <group key={y}><Block color="#d8ddd6" position={[0.2, y, z]} size={[1.32, 0.16]} /><Block color={index === 0 || index === 3 ? accent : "#aab3ab"} position={[0.68, y, z + 0.03]} size={[0.24, 0.08]} /></group>)}</group>;
}

function EmbeddedInterface({ product, z }: { product: SpatialProduct; z: number }) {
  if (product.moduleType === "launch") return <LaunchInterface accent={product.accent} z={z} />;
  if (product.moduleType === "metrics") return <MetricsInterface accent={product.accent} z={z} />;
  if (product.moduleType === "ai") return <AiInterface accent={product.accent} z={z} />;
  if (product.moduleType === "developer") return <DeveloperInterface accent={product.accent} z={z} />;
  if (product.moduleType === "fintech") return <FintechInterface accent={product.accent} z={z} />;
  return <AdminInterface accent={product.accent} z={z} />;
}

export function SpatialProductModule({ product, selected, onFocus }: { product: SpatialProduct; selected: boolean; onFocus: (slug: ProductSlug) => void }) {
  const [hovered, setHovered] = useState(false);
  const pointerStart = useRef<{ x: number; y: number; id: number } | null>(null);
  const dragged = useRef(false);
  const [width, height, depth] = product.size;
  const front = depth / 2 + 0.055;
  const scale = selected ? 1.055 : hovered ? 1.025 : 1;

  const onPointerDown = (event: ThreeEvent<PointerEvent>) => {
    pointerStart.current = { x: event.clientX, y: event.clientY, id: event.pointerId };
    (event.target as Element).setPointerCapture?.(event.pointerId);
    dragged.current = false;
    document.body.style.cursor = "grabbing";
  };
  const onPointerMove = (event: ThreeEvent<PointerEvent>) => {
    const start = pointerStart.current;
    if (start?.id === event.pointerId && !isSpatialClick(start, { x: event.clientX, y: event.clientY })) dragged.current = true;
  };
  const onPointerUp = (event: ThreeEvent<PointerEvent>) => {
    const start = pointerStart.current;
    pointerStart.current = null;
    (event.target as Element).releasePointerCapture?.(event.pointerId);
    document.body.style.cursor = hovered ? "grab" : "default";
    if (!start || dragged.current || !isSpatialClick(start, { x: event.clientX, y: event.clientY })) return;
    event.stopPropagation();
    onFocus(product.slug);
  };

  return <group onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerOut={() => { setHovered(false); document.body.style.cursor = "default"; }} onPointerOver={() => { setHovered(true); document.body.style.cursor = "grab"; }} onPointerUp={onPointerUp} position={product.position} rotation={product.rotation} scale={scale}>
    <mesh position={[0, -height / 2 - 0.15, -0.04]}><boxGeometry args={[width * 0.62, 0.16, depth * 1.8]} /><meshStandardMaterial color="#303832" roughness={0.88} /></mesh>
    <mesh position={[0, 0, -0.02]}><boxGeometry args={[width + 0.14, height + 0.14, depth]} /><meshStandardMaterial color="#222a25" roughness={0.78} /></mesh>
    <mesh position={[0, 0, depth / 2 + 0.01]}><boxGeometry args={[width, height, 0.075]} /><meshStandardMaterial color="#f7f5ef" roughness={0.94} /></mesh>
    <Block color={product.accent} position={[-width * 0.38, height * 0.38, front]} size={[width * 0.16, 0.07]} />
    <EmbeddedInterface product={product} z={front} />
    {selected && <mesh position={[0, -height / 2 - 0.245, 0.01]}><boxGeometry args={[width * 0.72, 0.035, depth * 1.9]} /><meshStandardMaterial color={product.accent} emissive={product.accent} emissiveIntensity={0.15} /></mesh>}
  </group>;
}
