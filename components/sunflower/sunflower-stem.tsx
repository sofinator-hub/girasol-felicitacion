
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

interface GeometryData {
  vertices: number[][];
  indices: number[];
}

interface SunflowerStemData extends GeometryData {
  height?: number;
}

interface SunflowerLeafData {
  id: string;
  geometry: GeometryData;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
}

interface SunflowerStemProps {
  stem: SunflowerStemData;
  leaves: SunflowerLeafData[];
  trigger?: number;
}

// ============================================================
// TIMELINE
// ============================================================

const STEM_DURATION = 1.65;
const LEAVES_START = 1.15;
const LEAVES_DURATION = 1.05;

function smoothProgress(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

// ============================================================
// GEOMETRY
// ============================================================

function createGeometry(data: GeometryData) {
  const geometry = new THREE.BufferGeometry();

  geometry.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(
      data.vertices.flat(),
      3
    )
  );

  geometry.setIndex(data.indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();

  return geometry;
}

// ============================================================
// SUNFLOWER STEM
// ============================================================

export default function SunflowerStem({
  stem,
  leaves,
}: SunflowerStemProps) {
  const stemRef = useRef<THREE.Group>(null);
  const leavesRef = useRef<(THREE.Group | null)[]>([]);

  const timeline = useAnimationTimeline();

  const stemHeight = stem.height ?? 3.45;

  // ----------------------------------------------------------
  // STEM GEOMETRY
  // ----------------------------------------------------------

  const stemGeometry = useMemo(
    () => createGeometry(stem),
    [stem]
  );

  // ----------------------------------------------------------
  // STEM MATERIAL
  // ----------------------------------------------------------

  const stemMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: "#64B9A4",
      metalness: 0.08,
      roughness: 0.2,
      transmission: 0.55,
      thickness: 0.45,
      ior: 1.45,
      transparent: true,
      opacity: 0.96,
      clearcoat: 1,
      clearcoatRoughness: 0.12,
      side: THREE.DoubleSide,
    });
  }, []);

  // ----------------------------------------------------------
  // LEAF GEOMETRIES
  // ----------------------------------------------------------

  const leafGeometries = useMemo(
    () => leaves.map((leaf) => createGeometry(leaf.geometry)),
    [leaves]
  );

  // ----------------------------------------------------------
  // LEAF MATERIALS
  // ----------------------------------------------------------

  const leafMaterials = useMemo(() => {
    return leaves.map((leaf) => {
      return new THREE.MeshPhysicalMaterial({
        color: leaf.color,
        metalness: 0.05,
        roughness: 0.22,
        transmission: 0.48,
        thickness: 0.4,
        ior: 1.43,
        transparent: true,
        opacity: 0.95,
        clearcoat: 1,
        clearcoatRoughness: 0.16,
        side: THREE.DoubleSide,
      });
    });
  }, [leaves]);

  // ----------------------------------------------------------
  // LEAF VEINS
  // ----------------------------------------------------------

  const leafVeins = useMemo(() => {
    return leaves.map(() => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0.015),
        new THREE.Vector3(0.025, 0.4, 0.045),
        new THREE.Vector3(0.04, 0.8, 0.035),
        new THREE.Vector3(0.06, 1.15, 0.01),
      ]);

      return new THREE.TubeGeometry(
        curve,
        24,
        0.008,
        5,
        false
      );
    });
  }, [leaves]);

  const veinMaterials = useMemo(() => {
    return leaves.map(() => {
      return new THREE.MeshBasicMaterial({
        color: "#B5E9D7",
        transparent: true,
        opacity: 0.8,
      });
    });
  }, [leaves]);

  // ----------------------------------------------------------
  // SHARED TIMELINE
  // ----------------------------------------------------------

  useFrame(() => {
    const clock = timeline.current;
    const stemGroup = stemRef.current;

    if (!stemGroup) return;

    if (!clock.active) {
      stemGroup.scale.y = 0.001;
      stemGroup.position.y = -stemHeight;

      leavesRef.current.forEach((leaf) => {
        if (!leaf) return;
        leaf.visible = false;
        leaf.scale.setScalar(0.001);
      });

      return;
    }

    const elapsed = clock.elapsed;

    // --------------------------------------------------------
    // STEM GROWS FROM BASE TO TOP
    // --------------------------------------------------------

    const stemProgress = smoothProgress(
      elapsed / STEM_DURATION
    );

    stemGroup.scale.y = Math.max(
      0.001,
      stemProgress
    );

    // The bottom remains anchored at the same position.
    stemGroup.position.y =
      -stemHeight * (1 - stemProgress);

    // --------------------------------------------------------
    // LEAVES APPEAR AFTER THE STEM STARTS GROWING
    // --------------------------------------------------------

    const leafProgress = smoothProgress(
      (elapsed - LEAVES_START) / LEAVES_DURATION
    );

    leavesRef.current.forEach((leaf) => {
      if (!leaf) return;

      leaf.visible = leafProgress > 0.002;

      const growth = Math.max(
        0.001,
        leafProgress
      );

      leaf.scale.set(
        growth,
        growth,
        growth
      );
    });
  });

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return createElement(
    "group" as any,

    // STEM
    createElement(
      "group" as any,
      {
        ref: stemRef,
        position: [0, -stemHeight, 0],
        scale: [1, 0.001, 1],
      },

      createElement(
        "mesh" as any,
        {
          geometry: stemGeometry,
          material: stemMaterial,
          castShadow: true,
          receiveShadow: true,
        }
      )
    ),

    // LEAVES
    ...leaves.map((leaf, index) => {
      return createElement(
        "group" as any,
        {
          key: leaf.id,

          ref: (element: THREE.Group | null) => {
            leavesRef.current[index] = element;
          },

          position: leaf.position,
          rotation: leaf.rotation,
          scale: [0.001, 0.001, 0.001],
          visible: false,
        },

        createElement(
          "mesh" as any,
          {
            geometry: leafGeometries[index],
            material: leafMaterials[index],
            castShadow: true,
            receiveShadow: true,
          }
        ),

        createElement(
          "mesh" as any,
          {
            geometry: leafVeins[index],
            material: veinMaterials[index],
          }
        )
      );
    })
  );
}
