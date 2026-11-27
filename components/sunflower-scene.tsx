
"use client";

import {
  createElement,
  useCallback,
  useEffect,
  useState,
  type ComponentProps,
} from "react";

import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

import SunflowerFlower from "./sunflower/sunflower-flower";
import CosmicParticles from "./scene/cosmic-particles";
import SunflowerLighting from "./scene/sunflower-lighting";

import {
  AnimationTimelineProvider,
} from "./scene/animation-timeline";

type SunflowerData = ComponentProps<
  typeof SunflowerFlower
>["data"];

// ============================================================
// CLICK TARGET
// ============================================================

interface ClickTargetProps {
  onClick: () => void;
}

function ClickTarget({ onClick }: ClickTargetProps) {
  return createElement(
    "mesh" as any,
    {
      position: [0, 0, -3],

      onClick: (event: {
        stopPropagation: () => void;
      }) => {
        event.stopPropagation();
        onClick();
      },
    },

    createElement("planeGeometry" as any, {
      args: [30, 30],
    }),

    createElement("meshBasicMaterial" as any, {
      transparent: true,
      opacity: 0,
      colorWrite: false,
      depthWrite: false,
      side: THREE.DoubleSide,
    })
  );
}

// ============================================================
// MAIN SCENE
// ============================================================

export default function SunflowerScene() {
  const [data, setData] = useState<SunflowerData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Cada cambio reinicia la animación completa.
  const [trigger, setTrigger] = useState(0);

  // ----------------------------------------------------------
  // LOAD JSON
  // ----------------------------------------------------------

  useEffect(() => {
    const controller = new AbortController();

    async function loadSunflower() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          "/sunflower-animation.json",
          {
            signal: controller.signal,
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            `No se pudo cargar la geometría: ${response.status}`
          );
        }

        const result =
          (await response.json()) as SunflowerData;

        if (
          !result.petals?.length ||
          !result.animation?.frames?.length ||
          !result.center?.seeds?.length
        ) {
          throw new Error(
            "El JSON del girasol está incompleto."
          );
        }

        setData(result);
      } catch (err) {
        if (
          err instanceof Error &&
          err.name === "AbortError"
        ) {
          return;
        }

        setError(
          err instanceof Error
            ? err.message
            : "Error al cargar el girasol."
        );
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadSunflower();

    return () => controller.abort();
  }, []);

  // ----------------------------------------------------------
  // RESTART ANIMATION
  // ----------------------------------------------------------

  const handleClick = useCallback(() => {
    setTrigger((current) => current + 1);
  }, []);

  // ----------------------------------------------------------
  // LOADING
  // ----------------------------------------------------------

  if (loading) {
    return createElement(
      "div",
      {
        className:
          "absolute inset-0 flex items-center justify-center bg-[#080D20]",
      },
      createElement("div", {
        className:
          "h-8 w-8 animate-spin rounded-full border border-amber-200/20 border-t-amber-200",
      })
    );
  }

  // ----------------------------------------------------------
  // ERROR
  // ----------------------------------------------------------

  if (!data || error) {
    return createElement(
      "div",
      {
        className:
          "absolute inset-0 flex items-center justify-center bg-[#080D20] px-6 text-center",
      },
      createElement(
        "p",
        {
          className: "text-sm text-amber-200",
        },
        error ?? "No se pudo cargar el girasol."
      )
    );
  }

  // ----------------------------------------------------------
  // CANVAS
  // ----------------------------------------------------------

  return createElement(
    "div",
    {
      className: "absolute inset-0 h-full w-full",
    },

    createElement(
      Canvas,
      {
        camera: {
          position: [0, 0, 9],
          fov: 42,
          near: 0.1,
          far: 100,
        },

        dpr: [1, 1.5],

        shadows: true,

        gl: {
          antialias: true,
          alpha: false,
          powerPreference: "high-performance",
        },

        onCreated: ({ gl, scene }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.2;
          gl.outputColorSpace = THREE.SRGBColorSpace;

          // El fondo se construye en CosmicParticles.
          // Evitamos tapar su degradado con un color sólido.
          scene.background = null;
          scene.fog = null;
        },
      },

      // --------------------------------------------------------
      // MASTER TIMELINE
      // --------------------------------------------------------

      createElement(
        AnimationTimelineProvider,
        {
          trigger,
        },

        // ------------------------------------------------------
        // BACKGROUND
        // ------------------------------------------------------

        createElement(CosmicParticles, {
          starCount: 1200,
          goldenParticleCount: 18,
          radius: 13,
        }),

        // ------------------------------------------------------
        // LIGHTING
        // ------------------------------------------------------

        createElement(SunflowerLighting, {
          intensity: 0.85,
        }),

        // ------------------------------------------------------
        // FLOWER
        // ------------------------------------------------------

        createElement(
          "group" as any,
          {
            onClick: (event: {
              stopPropagation: () => void;
            }) => {
              event.stopPropagation();
              handleClick();
            },
          },

          createElement(SunflowerFlower, {
            data,
            scale: 1,
          })
        ),

        // ------------------------------------------------------
        // BACKGROUND CLICK
        // ------------------------------------------------------

        createElement(ClickTarget, {
          onClick: handleClick,
        })
      )
    )
  );
}
