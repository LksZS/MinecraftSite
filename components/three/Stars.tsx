"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { hash3 } from "@/lib/utils";

/** Deep-space star field for The End and hero backgrounds. */
export default function Stars({
  count = 1400,
  radius = 90,
  color = "#dfe8ff",
  twinkle = true,
}: {
  count?: number;
  radius?: number;
  color?: string;
  twinkle?: boolean;
}) {
  const ref = useRef<THREE.Points>(null);
  const { geometry, material } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = hash3(i, 1, 2) * Math.PI * 2;
      const phi = Math.acos(2 * hash3(i, 3, 4) - 1);
      const r = radius * (0.6 + hash3(i, 5, 6) * 0.4);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi);
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);
      phase[i] = hash3(i, 7, 8) * 10;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    const m = new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uColor: { value: new THREE.Color(color) },
        uTwinkle: { value: twinkle ? 1 : 0 },
      },
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      vertexShader: /* glsl */ `
        uniform float uTime;
        uniform float uTwinkle;
        attribute float aPhase;
        varying float vA;
        void main() {
          vec4 mv = modelViewMatrix * vec4(position, 1.0);
          gl_Position = projectionMatrix * mv;
          gl_PointSize = 1.6 + sin(aPhase) * 0.7;
          vA = 0.4 + 0.6 * abs(sin(aPhase + uTime * 0.35 * uTwinkle));
        }
      `,
      fragmentShader: /* glsl */ `
        uniform vec3 uColor;
        varying float vA;
        void main() {
          float d = length(gl_PointCoord - 0.5);
          if (d > 0.5) discard;
          gl_FragColor = vec4(uColor, smoothstep(0.5, 0.0, d) * vA);
        }
      `,
    });
    return { geometry: g, material: m };
  }, [count, radius, color, twinkle]);

  useFrame((_, delta) => {
    material.uniforms.uTime.value += delta;
    if (ref.current) ref.current.rotation.y += delta * 0.008;
  });

  return <points ref={ref} geometry={geometry} material={material} frustumCulled={false} />;
}
