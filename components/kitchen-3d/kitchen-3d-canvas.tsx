"use client";

import React, { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import {
  CabinetFinishOption,
  CountertopOption,
  KitchenLayoutId,
  KitchenSizePreset,
  MODE_BUDGETS,
} from "@/lib/kitchen-3d/config";

interface Kitchen3DCanvasProps {
  mode: "A" | "B";
  layout: KitchenLayoutId;
  finish: CabinetFinishOption;
  countertop: CountertopOption;
  sizePreset: KitchenSizePreset;
  paused: boolean;
  onRuntimeFpsSample?: (fps: number) => void;
  onContextLost: () => void;
}

/**
 * Forces explicit disposal of all Three.js geometries, materials, and WebGL renderer context
 * when unmounting so 20+ open/close cycles leave zero memory growth.
 */
function SceneLifecycleGuard({
  onContextLost,
  depsKey,
}: {
  onContextLost: () => void;
  depsKey: string;
}) {
  const { gl, scene, invalidate } = useThree();

  // Trigger single frame render on option changes under frameloop="demand"
  useEffect(() => {
    invalidate();
  }, [depsKey, invalidate]);

  // Attach WebGL context loss fallback listener
  useEffect(() => {
    const canvas = gl.domElement;
    const handleLost = (e: Event) => {
      e.preventDefault();
      onContextLost();
    };
    canvas.addEventListener("webglcontextlost", handleLost);
    return () => {
      canvas.removeEventListener("webglcontextlost", handleLost);
    };
  }, [gl, onContextLost]);

  // Dispose every Three.js resource cleanly on unmount
  useEffect(() => {
    return () => {
      scene.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m) => m.dispose());
          } else if (obj.material) {
            obj.material.dispose();
          }
        }
      });
      gl.dispose();
    };
  }, [scene, gl]);

  return null;
}

/**
 * Rolling FPS monitor active ONLY while rendering (ignores idle gaps from frameloop="demand").
 */
function ActiveFpsMonitor({ onSample }: { onSample?: (fps: number) => void }) {
  const sampleBuffer = useRef<number[]>([]);
  const lastSampleTs = useRef<number>(0);

  useFrame((_, delta) => {
    if (!onSample) return;
    // Ignore large gaps caused by frameloop="demand" waking from idle
    if (delta <= 0 || delta > 0.14) return;

    const instFps = 1 / delta;
    sampleBuffer.current.push(instFps);

    const now = performance.now();
    if (sampleBuffer.current.length >= 24 && now - lastSampleTs.current > 2000) {
      const avg = sampleBuffer.current.reduce((a, b) => a + b, 0) / sampleBuffer.current.length;
      sampleBuffer.current = [];
      lastSampleTs.current = now;
      onSample(Math.round(avg));
    }
  });

  return null;
}

/**
 * Low-poly procedural architectural placeholders representing Kavi modular kitchen blocks.
 * Respects triangle budgets: ~120 triangles total (far below Mode B 15k cap).
 */
function ModularKitchenPrimitives({
  layout,
  finish,
  countertop,
  sizePreset,
  enableShadows,
}: {
  layout: KitchenLayoutId;
  finish: CabinetFinishOption;
  countertop: CountertopOption;
  sizePreset: KitchenSizePreset;
  enableShadows: boolean;
}) {
  const scaleFactor = sizePreset === "compact" ? 0.85 : sizePreset === "large" ? 1.15 : 1.0;

  return (
    <group scale={[scaleFactor, 1, scaleFactor]} position={[0, -0.9, 0]}>
      {/* Room Floor Backdrop */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0.6]} receiveShadow={enableShadows}>
        <planeGeometry args={[5.5, 4.5]} />
        <meshStandardMaterial color="#EBE4D9" roughness={0.85} />
      </mesh>

      {/* Back Wall */}
      <mesh position={[0, 1.35, -1.35]} receiveShadow={enableShadows}>
        <boxGeometry args={[4.4, 2.7, 0.08]} />
        <meshStandardMaterial color="#F8F5F0" roughness={0.9} />
      </mesh>

      {/* Left Side Wall (L-Shape, U-Shape, Island) */}
      {(layout === "l-shape" || layout === "u-shape" || layout === "island") && (
        <mesh position={[-2.16, 1.35, 0.0]} receiveShadow={enableShadows}>
          <boxGeometry args={[0.08, 2.7, 2.7]} />
          <meshStandardMaterial color="#F3EFE8" roughness={0.9} />
        </mesh>
      )}

      {/* Right Side Wall (U-Shape) */}
      {layout === "u-shape" && (
        <mesh position={[2.16, 1.35, 0.0]} receiveShadow={enableShadows}>
          <boxGeometry args={[0.08, 2.7, 2.7]} />
          <meshStandardMaterial color="#F3EFE8" roughness={0.9} />
        </mesh>
      )}

      {/* ---------------- BACK COUNTER RUN ---------------- */}
      {/* Base Plinth */}
      <mesh position={[0, 0.05, -0.98]}>
        <boxGeometry args={[3.4, 0.1, 0.56]} />
        <meshStandardMaterial color="#24201E" roughness={0.8} />
      </mesh>
      {/* Base Cabinets */}
      <mesh position={[0, 0.45, -0.96]} castShadow={enableShadows} receiveShadow={enableShadows}>
        <boxGeometry args={[3.44, 0.72, 0.62]} />
        <meshStandardMaterial
          color={finish.hex}
          roughness={finish.roughness}
          metalness={finish.metalness}
        />
      </mesh>
      {/* Brass / Trim Accent Line */}
      <mesh position={[0, 0.79, -0.64]}>
        <boxGeometry args={[3.44, 0.025, 0.015]} />
        <meshStandardMaterial color={finish.trimHex} roughness={0.3} metalness={0.6} />
      </mesh>
      {/* Back Countertop Slab */}
      <mesh position={[0, 0.84, -0.95]} castShadow={enableShadows} receiveShadow={enableShadows}>
        <boxGeometry args={[3.5, 0.06, 0.66]} />
        <meshStandardMaterial
          color={countertop.hex}
          roughness={countertop.roughness}
          metalness={countertop.metalness}
        />
      </mesh>

      {/* Hob Placeholder (center) */}
      <mesh position={[0, 0.88, -0.95]}>
        <boxGeometry args={[0.68, 0.02, 0.44]} />
        <meshStandardMaterial color="#18181B" roughness={0.2} metalness={0.5} />
      </mesh>

      {/* Chimney Hood Placeholder */}
      <mesh position={[0, 1.62, -1.04]} castShadow={enableShadows}>
        <boxGeometry args={[0.72, 0.16, 0.44]} />
        <meshStandardMaterial color="#27272A" roughness={0.35} metalness={0.4} />
      </mesh>
      <mesh position={[0, 2.08, -1.18]}>
        <boxGeometry args={[0.24, 0.8, 0.2]} />
        <meshStandardMaterial color="#3F3F46" roughness={0.4} metalness={0.4} />
      </mesh>

      {/* Upper Wall Cabinets (Left & Right of Chimney) */}
      <mesh position={[-1.08, 1.85, -1.1]} castShadow={enableShadows}>
        <boxGeometry args={[1.22, 0.72, 0.34]} />
        <meshStandardMaterial
          color={finish.hex}
          roughness={finish.roughness}
          metalness={finish.metalness}
        />
      </mesh>
      <mesh position={[1.08, 1.85, -1.1]} castShadow={enableShadows}>
        <boxGeometry args={[1.22, 0.72, 0.34]} />
        <meshStandardMaterial
          color={finish.hex}
          roughness={finish.roughness}
          metalness={finish.metalness}
        />
      </mesh>

      {/* Overhead Loft Cabinets (Floor-to-Ceiling Kavi Standard) */}
      <mesh position={[0, 2.45, -1.05]} castShadow={enableShadows}>
        <boxGeometry args={[3.44, 0.36, 0.44]} />
        <meshStandardMaterial
          color={finish.hex}
          roughness={finish.roughness}
          metalness={finish.metalness}
        />
      </mesh>

      {/* ---------------- LEFT RETURN WING (L-Shape / U-Shape / Island) ---------------- */}
      {(layout === "l-shape" || layout === "u-shape" || layout === "island") && (
        <group>
          <mesh
            position={[-1.4, 0.45, 0.25]}
            castShadow={enableShadows}
            receiveShadow={enableShadows}
          >
            <boxGeometry args={[0.62, 0.72, 1.85]} />
            <meshStandardMaterial
              color={finish.hex}
              roughness={finish.roughness}
              metalness={finish.metalness}
            />
          </mesh>
          <mesh
            position={[-1.4, 0.84, 0.25]}
            castShadow={enableShadows}
            receiveShadow={enableShadows}
          >
            <boxGeometry args={[0.66, 0.06, 1.9]} />
            <meshStandardMaterial
              color={countertop.hex}
              roughness={countertop.roughness}
              metalness={countertop.metalness}
            />
          </mesh>
          {/* Steel Sink Module Placeholder on Left Wing */}
          <mesh position={[-1.4, 0.875, 0.25]}>
            <boxGeometry args={[0.42, 0.015, 0.56]} />
            <meshStandardMaterial color="#A1A1AA" roughness={0.25} metalness={0.8} />
          </mesh>
        </group>
      )}

      {/* ---------------- RIGHT RETURN WING (U-Shape) ---------------- */}
      {layout === "u-shape" && (
        <group>
          <mesh
            position={[1.4, 0.45, 0.25]}
            castShadow={enableShadows}
            receiveShadow={enableShadows}
          >
            <boxGeometry args={[0.62, 0.72, 1.85]} />
            <meshStandardMaterial
              color={finish.hex}
              roughness={finish.roughness}
              metalness={finish.metalness}
            />
          </mesh>
          <mesh
            position={[1.4, 0.84, 0.25]}
            castShadow={enableShadows}
            receiveShadow={enableShadows}
          >
            <boxGeometry args={[0.66, 0.06, 1.9]} />
            <meshStandardMaterial
              color={countertop.hex}
              roughness={countertop.roughness}
              metalness={countertop.metalness}
            />
          </mesh>
        </group>
      )}

      {/* ---------------- CENTER BREAKFAST ISLAND ---------------- */}
      {layout === "island" && (
        <group>
          <mesh
            position={[0.4, 0.45, 0.55]}
            castShadow={enableShadows}
            receiveShadow={enableShadows}
          >
            <boxGeometry args={[1.55, 0.72, 0.72]} />
            <meshStandardMaterial
              color={finish.hex}
              roughness={finish.roughness}
              metalness={finish.metalness}
            />
          </mesh>
          <mesh
            position={[0.4, 0.84, 0.55]}
            castShadow={enableShadows}
            receiveShadow={enableShadows}
          >
            <boxGeometry args={[1.65, 0.06, 0.82]} />
            <meshStandardMaterial
              color={countertop.hex}
              roughness={countertop.roughness}
              metalness={countertop.metalness}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}

export function Kitchen3DCanvas({
  mode,
  layout,
  finish,
  countertop,
  sizePreset,
  paused,
  onRuntimeFpsSample,
  onContextLost,
}: Kitchen3DCanvasProps) {
  const [contextError, setContextError] = useState(false);
  const spec = MODE_BUDGETS[mode];
  const depsKey = `${mode}_${layout}_${finish.id}_${countertop.id}_${sizePreset}`;

  if (contextError) {
    return null;
  }

  return (
    <div className="w-full h-full relative">
      <Canvas
        frameloop={paused ? "never" : "demand"}
        shadows={spec.shadows ? "soft" : false}
        dpr={[1, spec.dprCap]}
        camera={{ position: [2.8, 2.1, 3.6], fov: 42, near: 0.1, far: 30 }}
        gl={{
          antialias: mode === "A",
          powerPreference: mode === "A" ? "high-performance" : "low-power",
        }}
      >
        <color attach="background" args={["#F5F0EA"]} />

        {/* Adaptive Lighting */}
        <ambientLight intensity={mode === "A" ? 0.55 : 0.75} />
        <directionalLight
          position={[4, 6, 4]}
          intensity={mode === "A" ? 1.2 : 0.9}
          castShadow={spec.shadows}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
        />
        {mode === "A" && <hemisphereLight args={["#FFFDF9", "#78716C", 0.4]} />}

        <ModularKitchenPrimitives
          layout={layout}
          finish={finish}
          countertop={countertop}
          sizePreset={sizePreset}
          enableShadows={spec.shadows}
        />

        <OrbitControls
          enablePan={false}
          minDistance={2.2}
          maxDistance={6.0}
          minPolarAngle={Math.PI / 6}
          maxPolarAngle={Math.PI / 2 - 0.05}
        />

        <SceneLifecycleGuard
          depsKey={depsKey}
          onContextLost={() => {
            setContextError(true);
            onContextLost();
          }}
        />

        {!paused && <ActiveFpsMonitor onSample={onRuntimeFpsSample} />}
      </Canvas>
    </div>
  );
}
