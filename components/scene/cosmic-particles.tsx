
"use client";

import { createElement, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface CosmicParticlesProps {
  starCount?: number;
  goldenParticleCount?: number;
  radius?: number;
}

function createRandom(seed: number) {
  let value = seed;

  return () => {
    value = (value * 16807) % 2147483647;
    return (value - 1) / 2147483646;
  };
}

function createArc(
  radius: number,
  start: number,
  end: number,
  segments = 120
) {
  const points: THREE.Vector3[] = [];

  for (let i = 0; i <= segments; i++) {
    const angle = start + (i / segments) * (end - start);

    points.push(
      new THREE.Vector3(
        Math.cos(angle) * radius,
        Math.sin(angle) * radius,
        0
      )
    );
  }

  return new THREE.BufferGeometry().setFromPoints(points);
}

export default function CosmicParticles({
  starCount = 1200,
  goldenParticleCount = 18,
  radius = 13,
}: CosmicParticlesProps) {
  const starsRef = useRef<THREE.Points>(null);
  const goldenRef = useRef<THREE.Points>(null);

  // ----------------------------------------------------------
  // BACKGROUND GRADIENT
  // ----------------------------------------------------------

  const backgroundMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      depthWrite: false,
      depthTest: false,
      toneMapped: false,

      vertexShader: `
        varying vec2 vUv;

        void main() {
          vUv = uv;

          gl_Position =
            projectionMatrix *
            modelViewMatrix *
            vec4(position, 1.0);
        }
      `,

      fragmentShader: `
        varying vec2 vUv;

        void main() {
          vec2 center = vec2(0.5, 0.54);

          float d = length(
            (vUv - center) * vec2(1.0, 0.9)
          );

          float gradient = smoothstep(
            0.04,
            0.78,
            d
          );

          vec3 centerColor = vec3(
            0.025,
            0.034,
            0.060
          );

          vec3 edgeColor = vec3(
            0.0025,
            0.0035,
            0.008
          );

          vec3 color = mix(
            centerColor,
            edgeColor,
            gradient
          );

          gl_FragColor = vec4(color, 1.0);
        }
      `,
    });
  }, []);

  // ----------------------------------------------------------
  // STARS
  // ----------------------------------------------------------

  const starGeometry = useMemo(() => {
    const random = createRandom(12345);

    const positions = new Float32Array(starCount * 3);
    const colors = new Float32Array(starCount * 3);
    const sizes = new Float32Array(starCount);
    const phases = new Float32Array(starCount);
    const intensities = new Float32Array(starCount);
    const frequencies = new Float32Array(starCount);

    const palette = [
      new THREE.Color("#FFFFFF"),
      new THREE.Color("#E7EEFF"),
      new THREE.Color("#C7D9FA"),
      new THREE.Color("#A9C0E9"),
      new THREE.Color("#D9E4FF"),
    ];

    for (let i = 0; i < starCount; i++) {
      positions[i * 3] =
        (random() - 0.5) * radius * 2.2;

      positions[i * 3 + 1] =
        (random() - 0.5) * radius * 1.65;

      positions[i * 3 + 2] =
        -5 - random() * 3;

      const color =
        palette[Math.floor(random() * palette.length)];

      const brightness = 0.65 + random() * 0.35;

      colors[i * 3] = color.r * brightness;
      colors[i * 3 + 1] = color.g * brightness;
      colors[i * 3 + 2] = color.b * brightness;

      const sizeRoll = random();

      if (sizeRoll > 0.985) {
        sizes[i] = 4.0 + random() * 2.0;
      } else if (sizeRoll > 0.92) {
        sizes[i] = 2.8 + random() * 1.5;
      } else if (sizeRoll > 0.68) {
        sizes[i] = 1.8 + random() * 1.2;
      } else {
        sizes[i] = 1.15 + random() * 1.1;
      }

      phases[i] = random() * Math.PI * 2;
      intensities[i] = 0.35 + random() * 0.65;
      frequencies[i] = 0.55 + random() * 1.15;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    geometry.setAttribute(
      "color",
      new THREE.BufferAttribute(colors, 3)
    );

    geometry.setAttribute(
      "size",
      new THREE.BufferAttribute(sizes, 1)
    );

    geometry.setAttribute(
      "phase",
      new THREE.BufferAttribute(phases, 1)
    );

    geometry.setAttribute(
      "intensity",
      new THREE.BufferAttribute(intensities, 1)
    );

    geometry.setAttribute(
      "frequency",
      new THREE.BufferAttribute(frequencies, 1)
    );

    return geometry;
  }, [starCount, radius]);

  // ----------------------------------------------------------
  // GOLD PARTICLES
  // ----------------------------------------------------------

  const goldenGeometry = useMemo(() => {
    const random = createRandom(98765);

    const positions = new Float32Array(
      goldenParticleCount * 3
    );

    const velocities = new Float32Array(
      goldenParticleCount
    );

    for (let i = 0; i < goldenParticleCount; i++) {
      positions[i * 3] =
        (random() - 0.5) * 9;

      positions[i * 3 + 1] =
        (random() - 0.5) * 6;

      positions[i * 3 + 2] =
        -3.5 - random() * 2;

      velocities[i] = 0.015 + random() * 0.035;
    }

    const geometry = new THREE.BufferGeometry();

    geometry.setAttribute(
      "position",
      new THREE.BufferAttribute(positions, 3)
    );

    return { geometry, velocities };
  }, [goldenParticleCount]);

  // ----------------------------------------------------------
  // STAR MATERIAL
  // ----------------------------------------------------------

  const starMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      depthTest: true,
      blending: THREE.AdditiveBlending,
      toneMapped: false,

      uniforms: {
        uTime: { value: 0 },
      },

      vertexShader: `
        attribute float size;
        attribute float phase;
        attribute float intensity;
        attribute float frequency;
        attribute vec3 color;

        uniform float uTime;

        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vColor = color;

          float wave = sin(
            uTime * frequency + phase
          );

          float slowWave = sin(
            uTime * 0.32 + phase * 1.8
          );

          float twinkle =
            0.78 +
            wave * intensity * 0.38 +
            slowWave * 0.12;

          vAlpha = max(0.25, twinkle);

          vec4 mvPosition =
            modelViewMatrix * vec4(position, 1.0);

          gl_PointSize = size * twinkle;

          gl_Position =
            projectionMatrix * mvPosition;
        }
      `,

      fragmentShader: `
        varying vec3 vColor;
        varying float vAlpha;

        void main() {
          vec2 point = gl_PointCoord - vec2(0.5);
          float d = length(point);

          // Wide, soft halo.
          float halo = exp(-d * 9.0) * 0.72;

          // Bright star core.
          float core = 1.0 - smoothstep(
            0.0,
            0.2,
            d
          );

          // Fine light rays.
          float rayX =
            exp(-abs(point.x) * 48.0) *
            exp(-abs(point.y) * 7.0);

          float rayY =
            exp(-abs(point.y) * 48.0) *
            exp(-abs(point.x) * 7.0);

          float sparkle = (rayX + rayY) * 0.18;

          float brightness =
            halo + core * 1.15 + sparkle;

          float alpha = brightness * vAlpha;

          if (alpha < 0.012) discard;

          vec3 finalColor = mix(
            vColor,
            vec3(1.0),
            core * 0.55
          );

          gl_FragColor = vec4(
            finalColor,
            alpha
          );
        }
      `,
    });
  }, []);

  // ----------------------------------------------------------
  // GOLD MATERIAL
  // ----------------------------------------------------------

  const goldenMaterial = useMemo(() => {
    return new THREE.PointsMaterial({
      color: "#C99A55",
      size: 0.025,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    });
  }, []);

  // ----------------------------------------------------------
  // ORBITAL DETAILS
  // ----------------------------------------------------------

  const orbitalRings = useMemo(() => {
    const definitions = [
      { radius: 2.75, start: 0.1, end: 2.1, opacity: 0.17 },
      { radius: 2.75, start: 3.2, end: 5.4, opacity: 0.13 },
      { radius: 3.2, start: 0.4, end: 1.8, opacity: 0.12 },
      { radius: 3.2, start: 2.7, end: 4.5, opacity: 0.1 },
      { radius: 3.75, start: 1.8, end: 3.0, opacity: 0.09 },
      { radius: 3.75, start: 4.0, end: 5.5, opacity: 0.08 },
    ];

    return definitions.map((ring, index) =>
      createElement("line" as any, {
        key: `orbit-${index}`,
        geometry: createArc(
          ring.radius,
          ring.start,
          ring.end
        ),
        material: new THREE.LineBasicMaterial({
          color: "#8294B5",
          transparent: true,
          opacity: ring.opacity,
          depthWrite: false,
          toneMapped: false,
        }),
        position: [0, 0, -2.7 - index * 0.01],
      })
    );
  }, []);

  // ----------------------------------------------------------
  // ANIMATION
  // ----------------------------------------------------------

  useFrame((state, delta) => {
    if (starsRef.current) {
      const material =
        starsRef.current.material as THREE.ShaderMaterial;

      material.uniforms.uTime.value =
        state.clock.elapsedTime;
    }

    if (goldenRef.current) {
      const attribute =
        goldenRef.current.geometry.getAttribute(
          "position"
        ) as THREE.BufferAttribute;

      const positions = attribute.array as Float32Array;

      for (let i = 0; i < goldenParticleCount; i++) {
        const index = i * 3;

        positions[index + 1] +=
          delta * goldenGeometry.velocities[i];

        if (positions[index + 1] > 3) {
          positions[index + 1] = -3;
        }
      }

      attribute.needsUpdate = true;
    }
  });

  // ----------------------------------------------------------
  // RENDER
  // ----------------------------------------------------------

  return createElement(
    "group" as any,
    null,

    // Gradient background
    createElement(
      "mesh" as any,
      {
        position: [0, 0, -9],
        renderOrder: -100,
      },
      createElement("planeGeometry" as any, {
        args: [30, 20],
      }),
      createElement("primitive" as any, {
        object: backgroundMaterial,
        attach: "material",
      })
    ),

    // Bright twinkling stars
    createElement("points" as any, {
      ref: starsRef,
      geometry: starGeometry,
      material: starMaterial,
      renderOrder: -2,
    }),

    // Fine orbital lines
    createElement(
      "group" as any,
      null,
      ...orbitalRings
    ),

    // Golden dust
    createElement("points" as any, {
      ref: goldenRef,
      geometry: goldenGeometry.geometry,
      material: goldenMaterial,
    })
  );
}
