import React, { Suspense, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Sparkles } from '@react-three/drei';
import { FloatingFruitModel, matchFruitModelKey } from './FruitModels';
import StudioEnvironment from './StudioEnvironment';
import { hasWebGLSupport, WebGLErrorBoundary, WebGLFallback } from './WebGLErrorBoundary';

export default function ResultFruitCanvas({ fruitName, isDark = true }) {
  const fruitKey = useMemo(() => matchFruitModelKey(fruitName), [fruitName]);
  const webglAvailable = useMemo(() => hasWebGLSupport(), []);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  if (!webglAvailable) {
    return <WebGLFallback fruitKey={fruitKey} title={`${fruitName || 'Fruit'} 3D Model`} />;
  }

  return (
    <div className="relative h-64 w-full overflow-hidden rounded-2xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/10 via-transparent to-orange-500/10 sm:h-72">
      <WebGLErrorBoundary fruitKey={fruitKey} fallbackTitle={`${fruitName || 'Fruit'} 3D Model`}>
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 0.5, 3.8], fov: 42 }}
          gl={{ antialias: true }}
        >
          <ambientLight intensity={isDark ? 0.75 : 0.95} />
          <directionalLight position={[4, 6, 5]} intensity={1.7} />
          <pointLight position={[-3, 2, -2]} intensity={1} color="#22c55e" />
          <pointLight position={[3, -2, 3]} intensity={1} color="#fb923c" />

          <Suspense fallback={null}>
            <StudioEnvironment isDark={isDark} />
            <FloatingFruitModel fruitKey={fruitKey} scale={1.25} rotationSpeed={0.85} />
            <Sparkles count={28} scale={4.2} size={2} speed={0.4} color="#4ade80" />
          </Suspense>

          <OrbitControls
            enablePan={false}
            enableZoom={false}
            enableDamping
            dampingFactor={0.05}
            autoRotate
            autoRotateSpeed={0.6}
          />
        </Canvas>
      </WebGLErrorBoundary>
      <div className="pointer-events-none absolute bottom-2 left-2 rounded-lg bg-black/40 px-2.5 py-1 text-[11px] text-white backdrop-blur-sm">
        Interactive 3D Model · Drag to inspect
      </div>
    </div>
  );
}
