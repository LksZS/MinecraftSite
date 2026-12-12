"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

const vert = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const frag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uColor;
  uniform vec3 uFoam;
  varying vec2 vUv;
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), u.x), mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
  }
  void main() {
    vec2 p = vec2(vUv.x * 4.0, vUv.y * 8.0 - uTime * 2.4);
    float n = noise(p) * 0.6 + noise(p * 2.5) * 0.4;
    vec3 col = mix(uColor, uFoam, smoothstep(0.55, 0.85, n));
    float edge = smoothstep(0.0, 0.15, vUv.x) * smoothstep(1.0, 0.85, vUv.x);
    float fade = smoothstep(0.0, 0.28, vUv.y);
    gl_FragColor = vec4(col, (0.55 + n * 0.4) * edge * fade);
  }
`;

export default function Waterfall({
  position = [0, 0, 0],
  width = 2.2,
  height = 8,
  rotation = 0,
  color = "#6fe8de",
}: {
  position?: [number, number, number];
  width?: number;
  height?: number;
  rotation?: number;
  color?: string;
}) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(color) },
      uFoam: { value: new THREE.Color("#eafffb") },
    }),
    [color],
  );
  useFrame((_, delta) => {
    if (mat.current) mat.current.uniforms.uTime.value += delta;
  });
  return (
    <mesh position={position} rotation={[0, rotation, 0]}>
      <planeGeometry args={[width, height, 1, 1]} />
      <shaderMaterial
        ref={mat}
        uniforms={uniforms}
        vertexShader={vert}
        fragmentShader={frag}
        transparent
        depthWrite={false}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
