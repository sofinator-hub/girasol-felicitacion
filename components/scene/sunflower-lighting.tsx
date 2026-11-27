
"use client";

import { createElement } from "react";
import * as THREE from "three";

interface SunflowerLightingProps {
  intensity?: number;
}

export default function SunflowerLighting({
  intensity = 1,
}: SunflowerLightingProps) {
  return createElement(
    "group" as any,
    null,

    // --------------------------------------------------------
    // AMBIENT LIGHT
    // General illumination
    // --------------------------------------------------------

    createElement("ambientLight" as any, {
      color: "#AFC9F5",
      intensity: 0.42 * intensity,
    }),

    // --------------------------------------------------------
    // HEMISPHERE LIGHT
    // Blue sky + warm ground
    // --------------------------------------------------------

    createElement("hemisphereLight" as any, {
      color: "#9CBFFF",
      groundColor: "#30213C",
      intensity: 0.65 * intensity,
    }),

    // --------------------------------------------------------
    // MAIN GOLDEN LIGHT
    // --------------------------------------------------------

    createElement("pointLight" as any, {
      position: [0, 1.5, 3],
      color: "#FFD17A",
      intensity: 3.2 * intensity,
      distance: 9,
      decay: 2,
    }),

    // --------------------------------------------------------
    // TOP LIGHT
    // --------------------------------------------------------

    createElement("directionalLight" as any, {
      position: [2, 5, 4],
      color: "#FFF0C2",
      intensity: 1.8 * intensity,
      castShadow: true,
      shadowMapSize: [1024, 1024],
    }),

    // --------------------------------------------------------
    // BLUE RIM LIGHT
    // Creates cool reflections on the glass
    // --------------------------------------------------------

    createElement("pointLight" as any, {
      position: [-4, 1, -2],
      color: "#477FCB",
      intensity: 2.4 * intensity,
      distance: 10,
      decay: 2,
    }),

    // --------------------------------------------------------
    // GOLDEN SIDE LIGHT
    // --------------------------------------------------------

    createElement("pointLight" as any, {
      position: [3, -1, 2],
      color: "#FFB84D",
      intensity: 1.7 * intensity,
      distance: 7,
      decay: 2,
    }),

    // --------------------------------------------------------
    // BACK LIGHT
    // --------------------------------------------------------

    createElement("directionalLight" as any, {
      position: [0, 2, -5],
      color: "#6B8FCB",
      intensity: 1.25 * intensity,
    }),

    // --------------------------------------------------------
    // CENTER ACCENT LIGHT
    // --------------------------------------------------------

    createElement("pointLight" as any, {
      position: [0, 0, 0.5],
      color: "#4291c3",
      intensity: 0.9 * intensity,
      distance: 3,
      decay: 2,
    })
  );
}
