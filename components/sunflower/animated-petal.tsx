
"use client";

import {
  createElement,
  useMemo,
  useRef,
} from "react";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { useAnimationTimeline } from "../scene/animation-timeline";

// ============================================================
// TYPES
// ============================================================

export interface PetalGeometryData {
  vertices: number[][];
  uvs: number[][];
  indices: number[];
}

export interface PetalAnimationFrame {
  fold: number;
  scale: number;
  progress: number;
}

interface AnimatedPetalProps {
  geometryData: PetalGeometryData;
  animationFrames: PetalAnimationFrame[];

  index: number;
  angle: number;
  radius: number;
  color: string;

  animationDuration?: number;
  trigger?: number;
}

// ============================================================
// HELPERS
// ============================================================

function interpolate(
  frames: PetalAnimationFrame[],
  elapsed: number
) {
  const framePosition = THREE.MathUtils.clamp(
    elapsed * 24,
    0,
    frames.length - 1
  );

  const frameIndex = Math.floor(framePosition);

  const nextIndex = Math.min(
    frameIndex + 1,
    frames.length - 1
  );

  const amount = framePosition - frameIndex;

  const current = frames[frameIndex];
  const next = frames[nextIndex];

  return {
    progress: THREE.MathUtils.lerp(
      current.progress,
      next.progress,
      amount
    ),

    scale: THREE.MathUtils.lerp(
      current.scale,
      next.scale,
      amount
    ),

    fold: THREE.MathUtils.lerp(
      current.fold,
      next.fold,
      amount
    ),
  };
}

// ============================================================
// ANIMATED PETAL
// ============================================================

export default function AnimatedPetal({
  geometryData,
  animationFrames,
  angle,
  radius,
  color,
}: AnimatedPetalProps) {
  const groupRef = useRef<THREE.Group>(null);
  const meshRef = useRef<THREE.Mesh>(null);

  const timeline = useAnimationTimeline();

  // ==========================================================
  // CRYSTAL GEOMETRY
  // ==========================================================

  const geometry = useMemo(() => {
    const result = new THREE.BufferGeometry();

    const positions = new Float32Array(
      geometryData.vertices.flat()
    );

    const uvs = new Float32Array(
      geometryData.uvs.flat()
    );

    result.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    result.setAttribute(
      "uv",
      new THREE.BufferAttribute(uvs, 2)
    );

    result.setIndex(geometryData.indices);

    // Independent triangle vertices allow flat normals.
    result.computeVertexNormals();
    result.computeBoundingBox();
    result.computeBoundingSphere();

    return result;
  }, [geometryData]);

  // ==========================================================
  // CRYSTAL MATERIAL
  // ==========================================================

  const material = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(color),

      // Crystal appearance.
      metalness: 0.12,
      roughness: 0.27,

      // Moderate transmission keeps the petals visible.
      transmission: 0.38,
      thickness: 0.85,
      ior: 1.48,

      attenuationColor: new THREE.Color("#E9A83F"),
      attenuationDistance: 1.8,

      // Visible polygon planes.
      flatShading: true,

      // Glass highlights.
      clearcoat: 1,
      clearcoatRoughness: 0.16,

      // Preserve both sides of the petal.
      side: THREE.DoubleSide,

      // Avoid transparent sorting artifacts.
      transparent: false,
      depthWrite: true,
    });
  }, [color]);

  // ==========================================================
  // GLOBAL ANIMATION
  // ==========================================================

  useFrame(() => {
    const group = groupRef.current;

    if (!group) return;

    const clock = timeline.current;

    // --------------------------------------------------------
    // INITIAL STATE
    // --------------------------------------------------------

    if (!clock.active) {
      group.visible = false;
      group.scale.setScalar(0.001);
      return;
    }

    // --------------------------------------------------------
    // FRAME INTERPOLATION
    // --------------------------------------------------------

    const frame = interpolate(
      animationFrames,
      clock.elapsed
    );

    // --------------------------------------------------------
    // PETAL REVEAL
    // --------------------------------------------------------

    group.visible = frame.progress > 0.002;

    group.scale.setScalar(
      Math.max(0.001, frame.scale)
    );

    // --------------------------------------------------------
    // PETAL OPENING
    // --------------------------------------------------------

    group.rotation.x = frame.fold;
  });

  // ==========================================================
  // RENDER
  // ==========================================================

  return createElement(
    "group" as any,
    {
      ref: groupRef,

      position: [
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0,
      ],

      rotation: [
        0,
        0,
        angle - Math.PI / 2,
      ],

      visible: false,
    },

    createElement(
      "mesh" as any,
      {
        ref: meshRef,
        geometry,
        material,
        castShadow: true,
        receiveShadow: true,
      }
    )
  );
}
