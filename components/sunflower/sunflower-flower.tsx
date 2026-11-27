
"use client";

import {
  createElement,
  useMemo,
} from "react";

import * as THREE from "three";

import AnimatedPetal, {
  type PetalAnimationFrame,
  type PetalGeometryData,
} from "./animated-petal";

import SunflowerCenter from "./sunflower-center";
import SunflowerStem from "./sunflower-stem";

// ============================================================
// TYPES
// ============================================================

interface SunflowerPetalData {
  id: string;
  crown: "outer" | "inner";
  angle: number;
  radius: number;
  color: string;
}

interface SunflowerSeed {
  position: [number, number, number];
  size: number;
  variation: number;
}

interface SunflowerCenterData {
  radius: number;
  seeds: SunflowerSeed[];
}

interface SunflowerLeafData {
  id: string;
  geometry: {
    vertices: number[][];
    indices: number[];
  };
  position: [number, number, number];
  rotation: [number, number, number];
  scale: number;
  color: string;
}

interface SunflowerStemData {
  vertices: number[][];
  indices: number[];
  height?: number;
}

export interface SunflowerData {
  metadata: {
    name: string;
    version: number;
    petal_count: number;
    frame_count: number;
    duration: number;
  };

  geometry: {
    petal_outer: PetalGeometryData;
    petal_inner: PetalGeometryData;
    stem: SunflowerStemData;
    leaves: {
      vertices: number[][];
      indices: number[];
    };
  };

  petals: SunflowerPetalData[];

  center: SunflowerCenterData;

  animation: {
    duration: number;
    frames: {
      time: number;
      progress: number;
      stemProgress: number;
      leafProgress: number;
      centerProgress: number;
      petals: PetalAnimationFrame[];
    }[];
  };
}

interface SunflowerFlowerProps {
  data: SunflowerData;
  scale?: number;
}

// ============================================================
// SUNFLOWER FLOWER
// ============================================================

export default function SunflowerFlower({
  data,
  scale = 1,
}: SunflowerFlowerProps) {

  // ----------------------------------------------------------
  // PETAL ANIMATION FRAMES
  // ----------------------------------------------------------

  const animationFrames = useMemo(
    () => data.animation.frames,
    [data.animation.frames]
  );

  // ----------------------------------------------------------
  // BUILD PETALS
  // ----------------------------------------------------------

  const petals = useMemo(() => {
    return data.petals.map((petal, index) => {
      const geometry =
        petal.crown === "outer"
          ? data.geometry.petal_outer
          : data.geometry.petal_inner;

      const frames = animationFrames.map(
        (frame) => frame.petals[index]
      );

      return createElement(AnimatedPetal, {
        key: petal.id,

        geometryData: geometry,
        animationFrames: frames,

        index,
        angle: petal.angle,
        radius: petal.radius,
        color: petal.color,

        animationDuration: data.animation.duration,
      });
    });
  }, [
    data.petals,
    data.geometry.petal_outer,
    data.geometry.petal_inner,
    animationFrames,
    data.animation.duration,
  ]);

  // ----------------------------------------------------------
  // BUILD LEAVES
  // ----------------------------------------------------------

  const leaves = useMemo(() => {
    const geometry = data.geometry.leaves;

    return [
      {
        id: "leaf-left",
        geometry,

        position: [-0.02, -1.35, 0] as [
          number,
          number,
          number
        ],

        rotation: [0, 0, -0.92] as [
          number,
          number,
          number
        ],

        scale: 1,
        color: "#64B9A4",
      },

      {
        id: "leaf-right",
        geometry,

        position: [0.02, -2.15, 0] as [
          number,
          number,
          number
        ],

        rotation: [0, 0, 0.95] as [
          number,
          number,
          number
        ],

        scale: 0.85,
        color: "#78C6AD",
      },
    ] satisfies SunflowerLeafData[];
  }, [data.geometry.leaves]);

  // ----------------------------------------------------------
  // STEM AND LEAVES
  // ----------------------------------------------------------

  const stem = createElement(SunflowerStem, {
    stem: data.geometry.stem,
    leaves,
  });

  // ----------------------------------------------------------
  // CENTER
  // ----------------------------------------------------------

  const center = createElement(SunflowerCenter, {
    data: data.center,
  });

  // ----------------------------------------------------------
  // COMPLETE FLOWER
  // ----------------------------------------------------------

  return createElement(
    "group" as any,
    {
      scale: new THREE.Vector3(
        scale,
        scale,
        scale
      ),
    },

    // STEM AND LEAVES
    createElement(
      "group" as any,
      {
        position: [0, 0, -0.12],
      },
      stem
    ),

    // PETALS
    createElement(
      "group" as any,
      {
        position: [0, 0, 0.08],
      },
      ...petals
    ),

    // CENTER
    createElement(
      "group" as any,
      {
        position: [0, 0, 0.16],
      },
      center
    )
  );
}
