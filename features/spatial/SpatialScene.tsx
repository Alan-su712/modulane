"use client";

import { CameraControls, CameraControlsImpl, ContactShadows } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { useEffect, useRef } from "react";

import type { ProductSlug } from "../../lib/catalog/types";
import { SpatialProductModule } from "./SpatialProductModule";
import { spatialOverview, spatialProducts, type SpatialFocusProfile } from "./spatial-products";

type Props = {
  selected: ProductSlug | null;
  focusRevision: number;
  reduceMotion: boolean;
  onCameraState: (product: ProductSlug | "overview", target: SpatialFocusProfile["target"]) => void;
  onFocus: (slug: ProductSlug) => void;
  onOrbit: () => void;
};

function GalleryControls({ focusRevision, onCameraState, onOrbit, reduceMotion, selected }: Pick<Props, "focusRevision" | "onCameraState" | "onOrbit" | "reduceMotion" | "selected">) {
  const controls = useRef<CameraControlsImpl>(null);
  const transitionRevision = useRef(0);

  useEffect(() => {
    const control = controls.current;
    if (!control) return;
    control.smoothTime = 0.2;
    control.draggingSmoothTime = 0.12;
    control.mouseButtons.left = CameraControlsImpl.ACTION.ROTATE;
    control.mouseButtons.right = CameraControlsImpl.ACTION.NONE;
    control.mouseButtons.middle = CameraControlsImpl.ACTION.NONE;
    control.mouseButtons.wheel = CameraControlsImpl.ACTION.NONE;
    control.touches.one = CameraControlsImpl.ACTION.TOUCH_ROTATE;
    control.touches.two = CameraControlsImpl.ACTION.NONE;
  }, []);

  useEffect(() => {
    const control = controls.current;
    if (!control) return;
    const product = spatialProducts.find((item) => item.slug === selected);
    const focus = product?.focus ?? spatialOverview;
    const revision = transitionRevision.current + 1;
    transitionRevision.current = revision;
    void control.setLookAt(...focus.position, ...focus.target, !reduceMotion).then(() => {
      if (transitionRevision.current === revision) onCameraState(product?.slug ?? "overview", focus.target);
    });
  }, [focusRevision, onCameraState, reduceMotion, selected]);

  return <CameraControls makeDefault maxAzimuthAngle={0.72} maxDistance={13.5} maxPolarAngle={1.72} minAzimuthAngle={-0.72} minDistance={4.1} minPolarAngle={1.08} onControlEnd={onOrbit} ref={controls} />;
}

export function SpatialScene({ selected, focusRevision, onCameraState, onFocus, onOrbit, reduceMotion }: Props) {
  return <Canvas camera={{ fov: 38, position: spatialOverview.position }} dpr={[1, 1.5]} frameloop="demand" gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}>
    <color args={["#eeeae1"]} attach="background" />
    <fog attach="fog" args={["#eeeae1", 12, 22]} />
    <ambientLight intensity={1.25} />
    <directionalLight intensity={2.1} position={[-4, 7, 8]} />
    <directionalLight color="#d8ecea" intensity={0.5} position={[6, 3, 2]} />
    <mesh position={[0, 1.7, -3.4]}><planeGeometry args={[20, 8]} /><meshStandardMaterial color="#eeeae1" roughness={1} /></mesh>
    <mesh position={[0, -1.05, -0.65]} rotation={[-Math.PI / 2, 0, 0]}><planeGeometry args={[18, 10]} /><meshStandardMaterial color="#e7e3da" roughness={1} /></mesh>
    <ContactShadows blur={2.4} color="#454d47" far={5} frames={1} opacity={0.2} position={[0, -1.02, 0]} resolution={512} scale={[15, 6]} />
    {spatialProducts.map((product) => <SpatialProductModule key={product.slug} onFocus={onFocus} product={product} selected={selected === product.slug} />)}
    <GalleryControls focusRevision={focusRevision} onCameraState={onCameraState} onOrbit={onOrbit} reduceMotion={reduceMotion} selected={selected} />
  </Canvas>;
}
