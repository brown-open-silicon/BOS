"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls, useGLTF } from "@react-three/drei";
import * as THREE from "three";
import type { PillarKey } from "./bloc-data";

/** a face of the cube: one of the four pillars, or the brown bear on the base */
export type CubeHit = PillarKey | "bear";

// faces of /BLOC.glb, by material: red B on +x, blue L on -z, green O on -x, purple C on +z
const BY_MATERIAL: Record<string, PillarKey> = {
  Material: "build",
  "Material.002": "learn",
  "Material.003": "open",
  "Material.004": "connect",
};

// the base (brown, with the bear drawn on it) links out to brown engineering
const BEAR = new Set(["Material.005", "Material.006", "Material.009", "Material.010"]);

/** the black core has no letter of its own: pick the face that was hit */
function pillarAt(e: ThreeEvent<PointerEvent | MouseEvent>): CubeHit | null {
  const mesh = e.object as THREE.Mesh;
  const name = (mesh.material as THREE.Material).name;
  if (BY_MATERIAL[name]) return BY_MATERIAL[name];
  if (BEAR.has(name)) return "bear";
  const p = mesh.worldToLocal(e.point.clone());
  const [ax, ay, az] = [Math.abs(p.x), Math.abs(p.y), Math.abs(p.z)];
  if (ay >= ax && ay >= az) return p.y < 0 ? "bear" : null;
  if (ax >= az) return p.x > 0 ? "build" : "open";
  return p.z > 0 ? "connect" : "learn";
}

function Model({
  hovered,
  onHover,
  onSelect,
  onLoaded,
}: {
  hovered: CubeHit | null;
  onHover: (k: CubeHit | null) => void;
  onSelect: (k: CubeHit) => void;
  onLoaded: () => void;
}) {
  const gltf = useGLTF("/BLOC.glb");
  useEffect(onLoaded, [onLoaded]);

  // own copies of the materials so hover glow doesn't leak into the cached model
  const { scene, mats } = useMemo(() => {
    const scene = gltf.scene.clone(true);
    const mats: { mat: THREE.MeshStandardMaterial; pillar: PillarKey }[] = [];
    scene.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = (mesh.material as THREE.MeshStandardMaterial).clone();
      mesh.material = mat;
      const pillar = BY_MATERIAL[mat.name];
      if (pillar) mats.push({ mat, pillar });
    });
    return { scene, mats };
  }, [gltf.scene]);

  useEffect(() => {
    for (const { mat, pillar } of mats) {
      mat.emissive = new THREE.Color(pillar === hovered ? mat.color : "#000000");
      mat.emissiveIntensity = pillar === hovered ? 0.45 : 0;
    }
  }, [hovered, mats]);

  return (
    <primitive
      object={scene}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation();
        // a finger dragging to turn the cube isn't hovering; phones never send the matching "out"
        if (e.pointerType !== "mouse") return;
        onHover(pillarAt(e));
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        if (e.delta > 6) return; // that was a drag, not a click
        const k = pillarAt(e);
        if (k) onSelect(k);
      }}
    />
  );
}

const BASE_DISTANCE = Math.hypot(13, 8, 13);

/**
 * back the camera off on narrow screens so the whole cube fits the frame.
 * only the distance changes, never the direction, so a turn the visitor made is kept; and it only
 * reacts to width and height (the canvas's size also carries its page position, which changes on every scroll)
 */
function FitCamera() {
  const camera = useThree((st) => st.camera);
  const width = useThree((st) => st.size.width);
  const height = useThree((st) => st.size.height);
  useEffect(() => {
    if (!width || !height) return;
    const aspect = width / height;
    const k = aspect < 1.1 ? 1.1 / aspect : 1;
    camera.position.setLength(BASE_DISTANCE * k);
    camera.updateProjectionMatrix();
  }, [camera, width, height]);
  return null;
}

export default function BlocCube({
  hovered,
  onHover,
  onSelect,
  onLoaded,
  paused,
}: {
  hovered: CubeHit | null;
  onHover: (k: CubeHit | null) => void;
  onSelect: (k: CubeHit) => void;
  onLoaded: () => void;
  paused: boolean;
}) {
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    document.body.style.cursor = hovered ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  return (
    <Canvas
      camera={{ position: [13, 8, 13], fov: 36 }}
      dpr={[1, 2]}
      className={dragging ? "cursor-grabbing" : "cursor-grab"}
      onPointerDown={() => setDragging(true)}
      onPointerUp={() => setDragging(false)}
      onPointerCancel={() => setDragging(false)}
      onPointerLeave={() => {
        // the model's own "out" event can be swallowed while orbit-dragging, so leaving the frame always clears it
        setDragging(false);
        onHover(null);
      }}
    >
      <ambientLight intensity={0.9} />
      <directionalLight position={[10, 12, 8]} intensity={2.4} />
      <directionalLight position={[-8, -6, -10]} intensity={1.2} />
      <pointLight position={[0, 10, 0]} intensity={1} />
      <FitCamera />
      <Suspense fallback={null}>
        <Model hovered={hovered} onHover={onHover} onSelect={onSelect} onLoaded={onLoaded} />
      </Suspense>
      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate={!paused && !hovered && !dragging}
        autoRotateSpeed={1.6}
        rotateSpeed={0.8}
      />
    </Canvas>
  );
}

useGLTF.preload("/BLOC.glb");
