"use client";

import { useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

/**
 * Animated voxel-water surface — generative waves + caustics in GLSL.
 */
const vert = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  varying vec3 vWorld;
  void main() {
    vUv = uv;
    vec3 p = position;
    p.y += sin(p.x * 1.4 + uTime * 1.1) * 0.035 + cos(p.z * 1.7 - uTime * 0.9) * 0.035;
    vec4 world = modelMatrix * vec4(p, 1.0);
    vWorld = world.xyz;
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const frag = /* glsl */ `
  uniform float uTime;
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  uniform vec3 uFoam;
  varying vec2 vUv;
  varying vec3 vWorld;

  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }

  float noise(vec2 p) {
    vec2 i = floor(p); vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1.0,0.0)), u.x),
               mix(hash(i + vec2(0.0,1.0)), hash(i + vec2(1.0,1.0)), u.x), u.y);
  }

  void main() {
    vec2 p = vWorld.xz * 1.35;
    float t = uTime * 0.55;
    float n = noise(p + vec2(t, t * 0.6)) * 0.5
            + noise(p * 2.1 - vec2(t * 0.8, t)) * 0.3
            + noise(p * 4.3 + vec2(t * 1.4, -t)) * 0.2;
    vec3 col = mix(uDeep, uShallow, smoothstep(0.35, 0.72, n));
    float sparkle = smoothstep(0.86, 0.95, n);
    col = mix(col, uFoam, sparkle * 0.7);
    float grid = step(0.965, fract(vWorld.x)) + step(0.965, fract(vWorld.z));
    col += grid * 0.02;
    float alpha = 0.82 + sparkle * 0.1;
    gl_FragColor = vec4(col, alpha);
  }
`;

export default function Water({
  size = 22,
  position = [0, 0, 0],
  shallow = "#5fe6dc",
  deep = "#0e5f66",
  segments = 36,
}: {
  size?: number;
  position?: [number, number, number];
  shallow?: string;
  deep?: string;
  segments?: number;
}) {
  const mat = useRef<THREE.ShaderMaterial>(null);
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallow: { value: new THREE.Color(shallow) },
      uDeep: { value: new THREE.Color(deep) },
      uFoam: { value: new THREE.Color("#bffff8") },
    }),
    [shallow, deep],
  );
  useFrame((_, delta) => {
    if (mat.current) mat.current.uniforms.uTime.value += delta;
  });
  return (
    <mesh position={position} rotation-x={-Math.PI / 2} receiveShadow>
      <planeGeometry args={[size, size, segments, segments]} />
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
