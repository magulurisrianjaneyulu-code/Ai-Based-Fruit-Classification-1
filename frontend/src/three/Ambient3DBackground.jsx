import React, { Suspense, useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { hasWebGLSupport, WebGLErrorBoundary } from './WebGLErrorBoundary';

function DepthField({ isDark }) {
  const groupRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime();

    if (groupRef.current) {
      const targetX = state.pointer.x * 0.35;
      const targetY = state.pointer.y * 0.25;
      groupRef.current.position.x = THREE.MathUtils.lerp(groupRef.current.position.x, targetX, dt * 2.5);
      groupRef.current.position.y = THREE.MathUtils.lerp(groupRef.current.position.y, targetY, dt * 2.5);
    }

    if (ring1Ref.current) {
      ring1Ref.current.rotation.z += dt * 0.08;
      ring1Ref.current.rotation.x = Math.sin(t * 0.25) * 0.25 + 0.5;
    }

    if (ring2Ref.current) {
      ring2Ref.current.rotation.z -= dt * 0.06;
      ring2Ref.current.rotation.y = Math.cos(t * 0.2) * 0.3;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh ref={ring1Ref} position={[-2.8, 1.4, -3.5]}>
        <torusGeometry args={[2.1, 0.018, 16, 80]} />
        <meshBasicMaterial
          color="#22c55e"
          transparent
          opacity={isDark ? 0.22 : 0.16}
        />
      </mesh>
      <mesh ref={ring2Ref} position={[2.9, -1.2, -4.2]}>
        <torusGeometry args={[2.5, 0.018, 16, 80]} />
        <meshBasicMaterial
          color="#fb923c"
          transparent
          opacity={isDark ? 0.2 : 0.15}
        />
      </mesh>
      <Sparkles
        count={42}
        scale={[14, 9, 6]}
        size={2.2}
        speed={0.28}
        opacity={isDark ? 0.5 : 0.35}
        color={isDark ? '#4ade80' : '#f97316'}
      />
    </group>
  );
}

export default function Ambient3DBackground({ isDark = true }) {
  const webglAvailable = useMemo(() => hasWebGLSupport(), []);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  if (!webglAvailable || isMobile) {
    return null;
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-85"
    >
      <WebGLErrorBoundary fruitKey="apple" fallbackTitle="">
        <Canvas
          dpr={[1, 1.25]}
          camera={{ position: [0, 0, 7], fov: 45 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
        >
          <Suspense fallback={null}>
            <DepthField isDark={isDark} />
          </Suspense>
        </Canvas>
      </WebGLErrorBoundary>
    </div>
  );
}
