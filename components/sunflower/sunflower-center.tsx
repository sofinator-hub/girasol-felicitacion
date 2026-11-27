
"use client";

import {
  createElement,
  useMemo,
  useRef,
} from "react";

import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

import { useAnimationTimeline } from "../scene/animation-timeline";

interface SunflowerSeed {
  position: [number, number, number];
  size: number;
  variation: number;
}

interface SunflowerCenterData {
  radius: number;
  seeds: SunflowerSeed[];
}

interface SunflowerCenterProps {
  data: SunflowerCenterData;
}

const CENTER_START = 7.25;
const SEEDS_START = 7.55;
const SEEDS_DURATION = 1.15;

function smoothProgress(value: number) {
  const t = THREE.MathUtils.clamp(value, 0, 1);
  return t * t * (3 - 2 * t);
}

export default function SunflowerCenter({
  data,
}: SunflowerCenterProps) {
  const diskRef = useRef<THREE.Group>(null);
  const seedsRef = useRef<THREE.InstancedMesh>(null);

  const timeline = useAnimationTimeline();

  const dummy = useMemo(
    () => new THREE.Object3D(),
    []
  );

  // ----------------------------------------------------------
  // SEED GEOMETRY
  // ----------------------------------------------------------

  const seedGeometry = useMemo(() => {
    const geometry = new THREE.IcosahedronGeometry(1, 1);
    geometry.scale(0.78, 1.35, 0.68);
    return geometry;
  }, []);

  // ----------------------------------------------------------
  // SEED MATERIAL
  // ----------------------------------------------------------

  const seedMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: "#100D0B",
      metalness: 0.42,
      roughness: 0.34,
      clearcoat: 0.9,
      clearcoatRoughness: 0.2,
      flatShading: true,
    });
  }, []);

  // ----------------------------------------------------------
  // BLACK CENTER MATERIAL
  // ----------------------------------------------------------

  const diskMaterial = useMemo(() => {
    return new THREE.MeshPhysicalMaterial({
      color: "#080706",
      metalness: 0.16,
      roughness: 0.76,
      clearcoat: 0.25,
      side: THREE.DoubleSide,
    });
  }, []);

  // ----------------------------------------------------------
  // GOLD DETAIL MATERIAL
  // ----------------------------------------------------------

  const goldMaterial = useMemo(() => {
    return new THREE.MeshStandardMaterial({
      color: "#B88A43",
      metalness: 0.75,
      roughness: 0.32,
      side: THREE.DoubleSide,
    });
  }, []);

  // ----------------------------------------------------------
  // SEED POSITIONS
  // ----------------------------------------------------------

  const seedPositions = useMemo(() => {
    return data.seeds.map((seed, index) => ({
      x: seed.position[0],
      y: seed.position[1],
      z: seed.position[2] + 0.055,
      size: seed.size,
      variation: seed.variation,
      index,
    }));
  }, [data.seeds]);

  // ----------------------------------------------------------
  // ANIMATION
  // ----------------------------------------------------------

  useFrame(() => {
    const clock = timeline.current;

    const disk = diskRef.current;
    const seeds = seedsRef.current;

    if (!disk || !seeds) return;

    if (!clock.active) {
      disk.visible = false;
      seeds.visible = false;
      return;
    }

    const elapsed = clock.elapsed;

    // Disk grows at the end of the flower formation.
    const diskProgress = smoothProgress(
      (elapsed - CENTER_START) / 0.45
    );

    disk.visible = diskProgress > 0.002;

    disk.scale.setScalar(
      Math.max(0.001, diskProgress)
    );

    // Seeds emerge progressively.
    const seedProgress = smoothProgress(
      (elapsed - SEEDS_START) / SEEDS_DURATION
    );

    seeds.visible = seedProgress > 0.002;

    const count = seedPositions.length;

    for (let i = 0; i < count; i++) {
      const seed = seedPositions[i];

      const individualProgress = THREE.MathUtils.clamp(
        seedProgress * count - i,
        0,
        1
      );

      const growth = smoothProgress(individualProgress);
      const scale = seed.size * 1.65 * growth;

      dummy.position.set(
        seed.x,
        seed.y,
        seed.z
      );

      dummy.rotation.set(
        seed.variation * 0.25,
        seed.variation * 0.45,
        seed.variation * Math.PI
      );

      dummy.scale.set(
        scale * 0.85,
        scale * 1.35,
        scale * 0.8
      );

      dummy.updateMatrix();

      seeds.setMatrixAt(i, dummy.matrix);
    }

    seeds.instanceMatrix.needsUpdate = true;
  });

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return createElement(
    "group" as any,
    null,

    // BLACK DISK
    createElement(
      "group" as any,
      {
        ref: diskRef,
        visible: false,
        scale: [0.001, 0.001, 0.001],
      },

      createElement(
        "mesh" as any,
        {
          material: diskMaterial,
          rotation: [Math.PI / 2, 0, 0],
        },
        createElement(
          "cylinderGeometry" as any,
          {
            args: [
              data.radius,
              data.radius,
              0.09,
              64,
            ],
          }
        )
      ),

      // Outer gold border.
      createElement(
        "mesh" as any,
        {
          material: goldMaterial,
          position: [0, 0, 0.052],
        },
        createElement(
          "ringGeometry" as any,
          {
            args: [
              data.radius * 0.91,
              data.radius * 0.98,
              96,
            ],
          }
        )
      ),

      // Subtle inner detail.
      createElement(
        "mesh" as any,
        {
          material: goldMaterial,
          position: [0, 0, 0.053],
        },
        createElement(
          "ringGeometry" as any,
          {
            args: [
              data.radius * 0.78,
              data.radius * 0.80,
              96,
            ],
          }
        )
      )
    ),

    // SEEDS
    createElement(
      "instancedMesh" as any,
      {
        ref: seedsRef,
        args: [
          seedGeometry,
          seedMaterial,
          data.seeds.length,
        ],
        visible: false,
        frustumCulled: false,
      }
    )
  );
}
