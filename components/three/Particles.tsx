"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { hash3 } from "@/lib/utils";

export interface ParticlesProps {
  count?: number;
  color?: string;
  area?: [number, number, number];
  size?: number;
  drift?: "up" | "down" | "wind" | "swirl";
  opacity?: number;
  speed?: number;
  origin?: [number, number, number];
}

/**
 * GPU-animated point particles. Motion is computed in the vertex shader from
 * a per-particle phase — zero per-frame CPU cost.
 */
export default function Particles({
  count = 320,
  color = "#a5e86b",
  area = [26, 14, 26],
  size = 0.06,
  drift = "wind",
  opacity = 0.7,
  speed = 1,
  origin = [0, 0, 0],
}: ParticlesProps) {
  const ref = useRef<THREE.Points>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uSize: { value: size },
      uColor: { value: new THREE.Color(color) },
      uArea: { value: new THREE.Vector3(...area) },
      uOrigin: { value: new THREE.Vector3(...origin) },
      uDrift: { value: drift === "up" ? 0 : drift === "down" ? 1 : drift === "swirl" ? 2 : 3 },
      uSpeed: { value: speed },
      uPixelRatio: { value: typeof window !== "undefined" ? Math.min(window.devicePixelRatio, 2) : 1 },
      uOpacity: { value: opacity },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [color, size, drift, speed, opacity],
  );

  const geometry = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const phase = new Float32Array(count);
    const scale = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (hash3(i, 1, 2) - 0.5) * area[0];
      pos[i * 3 + 1] = (hash3(i, 2, 3) - 0.5) * area[1];
      pos[i * 3 + 2] = (hash3(i, 3, 4) - 0.5) * area[2];
      phase[i] = hash3(i, 5, 6) * Math.PI * 2;
      scale[i] = 0.4 + hash3(i, 7, 8) * 1.6;
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    g.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    g.setAttribute("aScale", new THREE.BufferAttribute(scale, 1));
    return g;
  }, [count, area]);

  useFrame((_, delta) => {
    if (ref.current) {
      const m = ref.current.material as THREE.ShaderMaterial;
      m.uniforms.uTime.value += delta;
    }
  });

  return (
    <points ref={ref} geometry={geometry} frustumCulled={false}>
      <shaderMaterial
        uniforms={uniforms}
        transparent
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        vertexShader={/* glsl */ `
          uniform float uTime;
          uniform float uSize;
          uniform vec3 uArea;
          uniform vec3 uOrigin;
          uniform float uDrift;
          uniform float uSpeed;
          uniform float uPixelRatio;
          attribute float aPhase;
          attribute float aScale;
          varying float vAlpha;
          void main() {
            vec3 p = position + uOrigin;
            float t = uTime * uSpeed;
            if (uDrift < 0.5) {
              p.y = mod(p.y + t * (0.4 + aScale * 0.25) + uArea.y * 0.5, uArea.y) - uArea.y * 0.5;
              p.x += sin(t * 0.6 + aPhase) * 0.35;
            } else if (uDrift < 1.5) {
              p.y = -mod(-p.y + t * (0.3 + aScale * 0.2) + uArea.y * 0.5, uArea.y) + uArea.y * 0.5;
              p.z += cos(t * 0.5 + aPhase) * 0.3;
            } else if (uDrift < 2.5) {
              float a = aPhase + t * 0.35;
              float r = length(p.xz) + sin(t + aPhase) * 0.4;
              p.x = cos(a) * r;
              p.z = sin(a) * r;
              p.y += sin(t * 0.7 + aPhase) * 0.3;
            } else {
              p.x = mod(p.x + t * (0.8 + aScale * 0.4) + uArea.x * 0.5, uArea.x) - uArea.x * 0.5;
              p.z += sin(t * 0.5 + aPhase) * 0.6;
              p.y += cos(t * 0.4 + aPhase) * 0.4;
            }
            vec4 mv = modelViewMatrix * vec4(p, 1.0);
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * aScale * uPixelRatio * (14.0 / -mv.z);
            float fade = smoothstep(0.0, 0.35, 1.0 - abs(p.y - uOrigin.y) / (uArea.y * 0.7));
            vAlpha = clamp(fade, 0.0, 1.0);
          }
        `}
        fragmentShader={/* glsl */ `
          uniform vec3 uColor;
          uniform float uOpacity;
          varying float vAlpha;
          void main() {
            vec2 c = gl_PointCoord - 0.5;
            float d = length(c);
            if (d > 0.5) discard;
            float a = smoothstep(0.5, 0.05, d) * vAlpha * uOpacity;
            gl_FragColor = vec4(uColor, a);
          }
        `}
      />
    </points>
  );
}
