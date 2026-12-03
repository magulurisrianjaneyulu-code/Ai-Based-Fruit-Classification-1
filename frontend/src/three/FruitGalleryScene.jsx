import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Sparkles } from '@react-three/drei';
import { RotateCcw } from 'lucide-react';
import { FRUIT_CATALOG, FruitMeshByKey } from './FruitModels';
import StudioEnvironment from './StudioEnvironment';
import { hasWebGLSupport, WebGLErrorBoundary, WebGLFallback } from './WebGLErrorBoundary';

function TransitioningFruit({ fruitKey }) {
  const groupRef = useRef(null);
  const scaleRef = useRef(0.2);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    scaleRef.current += (1.32 - scaleRef.current) * Math.min(1, delta * 6);
    groupRef.current.scale.setScalar(scaleRef.current);
    groupRef.current.rotation.y += delta * 0.55;
    groupRef.current.position.y = Math.sin(state.clock.getElapsedTime() * 1.6) * 0.12;
  });

  return (
    <group key={fruitKey} ref={groupRef}>
      <FruitMeshByKey fruitKey={fruitKey} />
    </group>
  );
}

export default function FruitGalleryScene({ isDark = true }) {
  const [selectedKey, setSelectedKey] = useState('mango');
  const [resetTick, setResetTick] = useState(0);
  const webglAvailable = useMemo(() => hasWebGLSupport(), []);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  const activeFruit = FRUIT_CATALOG.find((item) => item.key === selectedKey) || FRUIT_CATALOG[0];

  return (
    <div className="grid gap-6 lg:grid-cols-12 lg:items-center">
      <div className="lg:col-span-7">
        <div className="glass-card relative h-[360px] w-full overflow-hidden rounded-3xl sm:h-[420px]">
          {!webglAvailable ? (
            <WebGLFallback fruitKey={selectedKey} title={`${activeFruit.name} 3D Preview`} />
          ) : (
            <WebGLErrorBoundary fruitKey={selectedKey} fallbackTitle={`${activeFruit.name} 3D Preview`}>
              <Canvas
                key={resetTick}
                shadows={!isMobile}
                dpr={isMobile ? [1, 1.25] : [1, 1.75]}
                camera={{ position: [0, 0.7, 4.1], fov: 42 }}
                gl={{ antialias: true }}
              >
                <ambientLight intensity={isDark ? 0.7 : 0.95} />
                <directionalLight position={[4, 7, 5]} intensity={1.8} castShadow={!isMobile} />
                <pointLight position={[-4, 2, -3]} intensity={1.1} color="#22c55e" />
                <pointLight position={[3, -2, 3]} intensity={1.0} color="#fb923c" />

                <Suspense fallback={null}>
                  <StudioEnvironment isDark={isDark} />
                  <TransitioningFruit fruitKey={selectedKey} />
                  <mesh position={[0, -1.42, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                    <ringGeometry args={[1.1, 1.22, 64]} />
                    <meshBasicMaterial
                      color={activeFruit.accent}
                      transparent
                      opacity={isDark ? 0.35 : 0.22}
                    />
                  </mesh>
                  <Sparkles
                    count={isMobile ? 20 : 45}
                    scale={5}
                    size={2.2}
                    speed={0.4}
                    color={activeFruit.accent}
                  />
                  {!isMobile && (
                    <ContactShadows
                      position={[0, -1.55, 0]}
                      opacity={isDark ? 0.45 : 0.25}
                      scale={6}
                      blur={2.2}
                      far={3}
                    />
                  )}
                </Suspense>

                <OrbitControls
                  enablePan={false}
                  minDistance={2.8}
                  maxDistance={6.2}
                  enableDamping
                  dampingFactor={0.07}
                />
              </Canvas>
            </WebGLErrorBoundary>
          )}

          <button
            type="button"
            onClick={() => setResetTick((v) => v + 1)}
            title="Reset 3D camera"
            className="glass-card absolute right-3 top-3 flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium text-slate-700 transition hover:border-emerald-400/50 dark:text-slate-200"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset View
          </button>

          <div className="pointer-events-none absolute bottom-3 left-3 rounded-xl bg-black/35 px-3 py-1.5 text-xs text-white backdrop-blur-md">
            Drag or touch to rotate · Scroll/pinch to zoom
          </div>
        </div>
      </div>

      <div className="space-y-4 lg:col-span-5">
        <div className="glass-card rounded-2xl p-5">
          <span className="inline-flex items-center rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-500">
            Interactive 3D Fruit Gallery
          </span>
          <h3 className="mt-3 font-display text-2xl font-bold text-slate-900 dark:text-white">
            {activeFruit.name}
          </h3>
          <p className="text-xs font-medium uppercase tracking-wider text-orange-500">
            {activeFruit.category}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">{activeFruit.tagline}</p>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-2">
          {FRUIT_CATALOG.map((fruit) => {
            const active = fruit.key === selectedKey;
            return (
              <button
                key={fruit.key}
                type="button"
                onClick={() => setSelectedKey(fruit.key)}
                className={`flex items-center justify-between rounded-2xl border px-3.5 py-3 text-left transition ${
                  active
                    ? 'border-emerald-500/70 bg-gradient-to-r from-emerald-500/20 to-orange-500/15 shadow-glow-green'
                    : 'glass-card hover:border-emerald-400/40'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-white">
                    {fruit.name}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {fruit.category}
                  </div>
                </div>
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: fruit.accent }}
                />
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
