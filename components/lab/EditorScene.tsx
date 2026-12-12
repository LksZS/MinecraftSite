"use client";

import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import { Canvas, useThree, type ThreeEvent } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { BuildMesh } from "@/lib/voxel/Build";
import { useLabStore, type VoxelMap, type VoxelPlan } from "@/lib/store/lab";
import type { BlockType } from "@/lib/data/blocks";

import { cachedBlockMaterials } from "@/lib/voxel/textures";
import { buildBounds } from "@/lib/voxel/bounds";

/**
 * BLOCK LAB — 3D editor.
 * Raycast the ground plane to place a block at the active layer; raycast the
 * existing build's faces to stack or remove. OrbitControls handles the
 * camera; the ghost preview shows exactly what will land.
 */

export type CameraPreset = "iso" | "front" | "top";

export interface EditorHandle {
  resetCamera: (preset?: CameraPreset) => void;
  capture: () => string | null;
}

/** Presets are directions, not fixed positions — the distance adapts to the
 * current build so a 3-block starter and a 26-block castle both frame well. */
const PRESET_DIRS: Record<CameraPreset, [number, number, number]> = {
  iso: [0.72, 0.48, 0.72],
  front: [0, 0.16, 1],
  top: [0.0001, 1, 0.0001],
};

function frameDistance(cam: THREE.Camera, radius: number, pad = 1.1) {
  const vfov = THREE.MathUtils.degToRad((cam as THREE.PerspectiveCamera).fov ?? 40);
  return (radius / Math.sin(vfov / 2)) * pad;
}

function voxelBlocks(voxels: VoxelMap) {
  return Object.keys(voxels).map((k) => {
    const [x, y, z] = k.split(",").map(Number);
    return { x, y, z, type: voxels[k] };
  });
}

function BuildLayer({
  voxels,
  mode,
  onHover,
}: {
  voxels: VoxelMap;
  mode: "build" | "erase" | "orbit";
  onHover: (p: { x: number; y: number; z: number } | null) => void;
}) {
  const blocks = useMemo(() => voxelBlocks(voxels), [voxels]);
  const addBlock = useLabStore((s) => s.addBlock);
  const removeBlock = useLabStore((s) => s.removeBlock);
  const selected = useLabStore((s) => s.selected);

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    if (mode === "orbit" || !e.face) return;
    e.stopPropagation();
    if (e.delta > 5) return;
    const bx = Math.floor(e.point.x - e.face.normal.x * 0.01);
    const by = Math.floor(e.point.y - e.face.normal.y * 0.01);
    const bz = Math.floor(e.point.z - e.face.normal.z * 0.01);
    if (mode === "erase") {
      removeBlock(bx, by, bz);
    } else {
      addBlock(bx + e.face.normal.x, by + e.face.normal.y, bz + e.face.normal.z, selected);
    }
  };

  return (
    <group
      onClick={handleClick}
      onPointerMove={(e) => {
        e.stopPropagation();
        if (mode === "build" && e.face) {
          onHover({
            x: Math.floor(e.point.x + e.face.normal.x * 0.5),
            y: Math.floor(e.point.y + e.face.normal.y * 0.5),
            z: Math.floor(e.point.z + e.face.normal.z * 0.5),
          });
        }
      }}
      onPointerOut={() => onHover(null)}
    >
      <BuildMesh blocks={blocks} castShadow receiveShadow />
    </group>
  );
}

function GroundPlane({
  layer,
  mode,
}: {
  layer: number;
  mode: "build" | "erase" | "orbit";
}) {
  const addBlock = useLabStore((s) => s.addBlock);
  const selected = useLabStore((s) => s.selected);
  const [hover, setHover] = useState<{ x: number; z: number } | null>(null);

  return (
    <group position={[0, layer, 0]}>
      <gridHelper args={[40, 40, "#2c3a2f", "#1d2821"]} position={[0, -0.49, 0]} />
      {mode !== "orbit" && (
        <mesh
          position={[0, -0.495, 0]}
          rotation-x={-Math.PI / 2}
          onPointerMove={(e) => {
            e.stopPropagation();
            setHover({ x: Math.floor(e.point.x), z: Math.floor(e.point.z) });
          }}
          onPointerOut={() => setHover(null)}
          onClick={(e) => {
            if (mode !== "build") return;
            e.stopPropagation();
            addBlock(Math.floor(e.point.x), layer, Math.floor(e.point.z), selected);
          }}
        >
          <planeGeometry args={[40, 40]} />
          <meshBasicMaterial color="#7AC943" transparent opacity={0.045} depthWrite={false} />
        </mesh>
      )}
      {mode === "build" && hover && (
        <GhostCell x={hover.x} y={layer} z={hover.z} type={selected} />
      )}
    </group>
  );
}

function GhostBlock({ pos, type }: { pos: { x: number; y: number; z: number }; type: BlockType }) {
  const mats = useMemo(() => {
    const src = cachedBlockMaterials(type);
    return src.map((m) => {
      const c = (m as THREE.MeshStandardMaterial).clone();
      c.transparent = true;
      c.opacity = 0.38;
      c.depthWrite = false;
      c.emissive = new THREE.Color("#7AC943");
      c.emissiveIntensity = 0.3;
      return c;
    });
  }, [type]);
  return (
    <mesh position={[pos.x, pos.y, pos.z]} material={mats}>
      <boxGeometry args={[1, 1, 1]} />
    </mesh>
  );
}

function GhostCell({ x, y, z, type }: { x: number; y: number; z: number; type: BlockType }) {
  return (
    <>
      <GhostBlock pos={{ x, y, z }} type={type} />
      <lineSegments position={[x, y, z]}>
        <edgesGeometry args={[new THREE.BoxGeometry(1.002, 1.002, 1.002)]} />
        <lineBasicMaterial color="#7AC943" transparent opacity={0.9} />
      </lineSegments>
    </>
  );
}

function HoverOutline({ pos }: { pos: { x: number; y: number; z: number } | null }) {
  if (!pos) return null;
  return (
    <lineSegments position={[pos.x, pos.y, pos.z]}>
      <edgesGeometry args={[new THREE.BoxGeometry(1.01, 1.01, 1.01)]} />
      <lineBasicMaterial color="#FF6B35" transparent opacity={0.9} />
    </lineSegments>
  );
}

function Controls({ onReady }: { onReady: (c: OrbitControlsImpl) => void }) {
  const ref = useRef<OrbitControlsImpl>(null);
  useEffect(() => {
    if (ref.current) onReady(ref.current);
  }, [onReady]);
  return (
    <OrbitControls
      ref={ref}
      makeDefault
      enablePan
      enableDamping
      dampingFactor={0.09}
      minDistance={5}
      maxDistance={64}
      maxPolarAngle={Math.PI / 2.03}
      target={[0, 1.2, 0]}
    />
  );
}

function SceneCapture({ onReady }: { onReady: (fn: () => string | null) => void }) {
  const { gl, scene, camera } = useThree();
  useEffect(() => {
    onReady(() => {
      try {
        gl.render(scene, camera);
        return gl.domElement.toDataURL("image/png");
      } catch {
        return null;
      }
    });
  }, [gl, scene, camera, onReady]);
  return null;
}

function LabWorld({
  mode,
  layer,
  editorRef,
  onCapture,
}: {
  mode: "build" | "erase" | "orbit";
  layer: number;
  editorRef: React.RefObject<EditorHandle | null>;
  onCapture: (fn: () => string | null) => void;
}) {
  const voxels = useLabStore((s) => s.voxels);
  const selected = useLabStore((s) => s.selected);
  const [hoverBlock, setHoverBlock] = useState<{ x: number; y: number; z: number } | null>(null);
  const controls = useRef<OrbitControlsImpl | null>(null);
  const camera = useThree((s) => s.camera);

  const resetCamera = useCallback(
    (p: CameraPreset = "iso") => {
      const bounds = buildBounds(useLabStore.getState().voxels);
      const center = bounds
        ? new THREE.Vector3(bounds.cx, bounds.cy, bounds.cz)
        : new THREE.Vector3(0, 1, 0);
      const radius = bounds
        ? Math.sqrt(bounds.w ** 2 + bounds.h ** 2 + bounds.d ** 2) / 2
        : 7;
      const dir = new THREE.Vector3(...PRESET_DIRS[p]).normalize();
      camera.position.copy(center).addScaledVector(dir, Math.max(frameDistance(camera, radius, p === "top" ? 0.82 : 1.1), 9));
      camera.lookAt(center);
      if (controls.current) {
        controls.current.target.copy(center);
        controls.current.update();
      }
    },
    [camera],
  );

  // Frame a freshly generated plan so the whole structure fits the viewport.
  const plan = useLabStore((s) => s.plan);
  const framedPlan = useRef<VoxelPlan | null>(null);
  useEffect(() => {
    if (!plan || framedPlan.current === plan) return;
    framedPlan.current = plan;
    // read the freshest voxels from the store: the plan is set in the same
    // tick the blocks land, so memoised bounds can still be one frame behind
    const bounds = buildBounds(useLabStore.getState().voxels);
    if (!bounds) return;
    const center = new THREE.Vector3(bounds.cx, bounds.cy, bounds.cz);
    // fit the build's bounding sphere to the vertical field of view
    const radius = Math.sqrt(bounds.w ** 2 + bounds.h ** 2 + bounds.d ** 2) / 2;
    const dir = new THREE.Vector3(...PRESET_DIRS.iso).normalize();
    camera.position.copy(center).addScaledVector(dir, frameDistance(camera, radius));
    camera.lookAt(center);
    if (controls.current) {
      controls.current.target.copy(center);
      controls.current.update();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [plan]);

  useImperativeHandle(editorRef, () => ({
    resetCamera,
    capture: () => null,
  }));

  return (
    <>
      <color attach="background" args={["#0d1410"]} />
      <fog attach="fog" args={["#0d1410", 34, 74]} />
      <ambientLight intensity={0.6} />
      <directionalLight
        position={[10, 16, 8]}
        intensity={2.4}
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-24}
        shadow-camera-right={24}
        shadow-camera-top={24}
        shadow-camera-bottom={-24}
        shadow-bias={-0.0004}
      />
      <directionalLight position={[-10, 8, -8]} intensity={0.55} color="#43D9D0" />
      <pointLight position={[0, 12, 0]} intensity={10} color="#7ac943" distance={30} />

      <BuildLayer voxels={voxels} mode={mode} onHover={setHoverBlock} />
      {hoverBlock && mode === "erase" && <HoverOutline pos={hoverBlock} />}
      {hoverBlock && mode === "build" && <GhostBlock pos={hoverBlock} type={selected} />}
      <GroundPlane layer={layer} mode={mode} />
      <Controls onReady={(c) => (controls.current = c)} />
      <SceneCapture onReady={onCapture} />

      <mesh rotation-x={-Math.PI / 2} position={[0, -6.6, 0]} receiveShadow>
        <planeGeometry args={[90, 90]} />
        <meshStandardMaterial color="#0a0f0c" roughness={1} />
      </mesh>
    </>
  );
}

const EditorScene = forwardRef<
  EditorHandle,
  {
    preset: CameraPreset;
    layer: number;
    mode: "build" | "erase" | "orbit";
    onCapture: (fn: () => string | null) => void;
  }
>(function EditorScene({ preset, layer, mode, onCapture }, ref) {
  const innerRef = useRef<EditorHandle | null>(null);
  const captureRef = useRef<(() => string | null) | null>(null);
  useImperativeHandle(ref, () => ({
    resetCamera: (p?: CameraPreset) => innerRef.current?.resetCamera(p),
    capture: () => (captureRef.current ? captureRef.current() : null),
  }));

  return (
    <Canvas
      shadows
      dpr={[1, 1.75]}
      camera={{ position: [14, 12, 14], fov: 40, near: 0.1, far: 200 }}
      gl={{ antialias: true, preserveDrawingBuffer: true, alpha: false }}
      style={{ touchAction: "none" }}
    >
      <LabWorld mode={mode} layer={layer} editorRef={innerRef} onCapture={(fn) => (captureRef.current = fn)} />
    </Canvas>
  );
});

export default EditorScene;
