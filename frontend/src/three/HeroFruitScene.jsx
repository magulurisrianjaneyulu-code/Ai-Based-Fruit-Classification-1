import React, { Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ContactShadows, OrbitControls, Sparkles } from '@react-three/drei';
import { FloatingFruitModel, FRUIT_CATALOG } from './FruitModels';
import StudioEnvironment from './StudioEnvironment';
import { hasWebGLSupport, WebGLErrorBoundary, WebGLFallback } from './WebGLErrorBoundary';

function OrbitingFruitCluster({ selectedKey, onSelectFruit }) {
  const clusterRef = useRef(null);

  useFrame((state) => {
    if (!clusterRef.current) return;
    const t = state.clock.getElapsedTime();
    clusterRef.current.rotation.y = Math.sin(t * 0.25) * 0.16;
  });

  const satellites = useMemo(() => {
    const others = FRUIT_CATALOG.filter((f) => f.key !== selectedKey);
    return others.map((fruit, idx) => {
      const angle = (idx / others.length) * Math.PI * 2;
      const radius = 2.75;
      return {
        ...fruit,
        position: [
          Math.cos(angle) * radius,
          Math.sin(idx * 1.4) * 0.65,
          Math.sin(angle) * radius - 0.3,
        ],
        phaseOffset: idx * 0.9,
      };
    });
  }, [selectedKey]);

  return (
    <group ref={clusterRef}>
      <FloatingFruitModel
        fruitKey={selectedKey}
        position={[0, 0.15, 0.2]}
        scale={1.25}
        rotationSpeed={0.95}
        floatAmplitude={0.14}
      />
      {satellites.map((item) => (
        <group
          key={item.key}
          onClick={(e) => {
            e.stopPropagation();
            onSelectFruit?.(item.key);
          }}
        >
          <FloatingFruitModel
            fruitKey={item.key}
            position={item.position}
            scale={0.46}
            rotationSpeed={0.7}
            floatAmplitude={0.18}
            phaseOffset={item.phaseOffset}
          />
        </group>
      ))}
    </group>
  );
}

export default function HeroFruitScene({ isDark = true }) {
  const [selectedKey, setSelectedKey] = useState('apple');
  const webglAvailable = useMemo(() => hasWebGLSupport(), []);
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  if (!webglAvailable) {
    return <WebGLFallback fruitKey={selectedKey} title="FruitAI 3D Showcase" />;
  }

  const activeFruit = FRUIT_CATALOG.find((f) => f.key === selectedKey) || FRUIT_CATALOG[0];

  return (
    <div className="relative h-full w-full select-none">
      <WebGLErrorBoundary fruitKey={selectedKey} fallbackTitle="FruitAI 3D Showcase">
        <Canvas
          shadows={!isMobile}
          dpr={isMobile ? [1, 1.25] : [1, 1.75]}
          camera={{ position: [0, 0.9, 6.2], fov: 44 }}
          gl={{ antialias: true, powerPreference: 'high-performance' }}
        >
          <ambientLight intensity={isDark ? 0.75 : 0.95} />
          <directionalLight
            position={[5, 8, 5]}
            intensity={1.7}
            castShadow={!isMobile}
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-5, 3, -3]} intensity={1.1} color="#22c55e" />
          <pointLight position={[4, -2, 4]} intensity={1.1} color="#fb923c" />

          <Suspense fallback={null}>
            <StudioEnvironment isDark={isDark} />
            <OrbitingFruitCluster
              selectedKey={selectedKey}
              onSelectFruit={(key) => setSelectedKey(key)}
            />
            <mesh position={[0, -1.65, 0]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[1.25, 1.38, 64]} />
              <meshBasicMaterial
                color={activeFruit.accent}
                transparent
                opacity={isDark ? 0.38 : 0.25}
              />
            </mesh>
            <Sparkles
              count={isMobile ? 28 : 55}
              scale={8}
              size={2.4}
              speed={0.45}
              opacity={0.75}
              color={isDark ? '#4ade80' : '#f97316'}
            />
            {!isMobile && (
              <ContactShadows
                position={[0, -1.95, 0]}
                opacity={isDark ? 0.45 : 0.25}
                scale={9}
                blur={2.4}
                far={4}
              />
            )}
          </Suspense>

          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.05}
            autoRotate
            autoRotateSpeed={0.55}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={(Math.PI * 2) / 3}
          />
        </Canvas>
      </WebGLErrorBoundary>

      <div className="pointer-events-none absolute bottom-3 left-3 right-3 flex flex-wrap items-center justify-between gap-2">
        <div className="glass-card pointer-events-auto rounded-xl px-3 py-1.5 text-xs">
          <span className="font-semibold text-emerald-500">{activeFruit.name}</span>
          <span className="mx-1.5 text-slate-400">•</span>
          <span className="text-slate-600 dark:text-slate-300">Drag to rotate · Click any fruit</span>
        </div>
        <div className="pointer-events-auto flex flex-wrap gap-1">
          {FRUIT_CATALOG.map((fruit) => (
            <button
              key={fruit.key}
              type="button"
              onClick={() => setSelectedKey(fruit.key)}
              className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                selectedKey === fruit.key
                  ? 'bg-gradient-to-r from-emerald-500 to-orange-500 text-white shadow'
                  : 'glass-card text-slate-700 hover:border-emerald-400/50 dark:text-slate-200'
              }`}
            >
              {fruit.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
