import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const FRUIT_CATALOG = [
  {
    key: 'apple',
    name: 'Apple',
    category: 'Pome Fruit',
    accent: '#ef4444',
    tagline: 'Crisp ruby pome with glossy skin and curved stem',
  },
  {
    key: 'banana',
    name: 'Banana',
    category: 'Elongated Berry',
    accent: '#eab308',
    tagline: 'Curved golden tropical berry rich in potassium',
  },
  {
    key: 'mango',
    name: 'Mango',
    category: 'Tropical Drupe',
    accent: '#f97316',
    tagline: 'Sun-blushed golden-orange stone fruit',
  },
  {
    key: 'orange',
    name: 'Orange',
    category: 'Citrus Hesperidium',
    accent: '#fb923c',
    tagline: 'Textured citrus peel bursting with Vitamin C',
  },
  {
    key: 'grapes',
    name: 'Grapes',
    category: 'Berry Cluster',
    accent: '#8b5cf6',
    tagline: 'Lustrous vineyard cluster with velvety bloom',
  },
  {
    key: 'pineapple',
    name: 'Pineapple',
    category: 'Multiple Fruit',
    accent: '#f59e0b',
    tagline: 'Diamond-patterned golden body with spiky crown',
  },
  {
    key: 'strawberry',
    name: 'Strawberry',
    category: 'Aggregate Accessory',
    accent: '#f43f5e',
    tagline: 'Ruby heart-shaped berry dotted with golden achenes',
  },
];

export function matchFruitModelKey(fruitName) {
  if (!fruitName || typeof fruitName !== 'string') return 'apple';
  const normalized = fruitName.toLowerCase();
  if (normalized.includes('apple')) return 'apple';
  if (normalized.includes('banana') || normalized.includes('plantain')) return 'banana';
  if (normalized.includes('mango')) return 'mango';
  if (
    normalized.includes('orange') ||
    normalized.includes('tangerine') ||
    normalized.includes('mandarin') ||
    normalized.includes('citrus') ||
    normalized.includes('clementine')
  ) {
    return 'orange';
  }
  if (normalized.includes('grape')) return 'grapes';
  if (normalized.includes('pineapple')) return 'pineapple';
  if (normalized.includes('strawberr')) return 'strawberry';
  return 'generic';
}

function createCitrusBumpTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#808080';
  ctx.fillRect(0, 0, 256, 256);

  for (let i = 0; i < 1800; i++) {
    const x = Math.random() * 256;
    const y = Math.random() * 256;
    const r = 1 + Math.random() * 1.8;
    ctx.fillStyle = i % 2 === 0 ? '#505050' : '#a8a8a8';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2);
  return tex;
}

function createPineappleTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, '#eab308');
  grad.addColorStop(0.6, '#d97706');
  grad.addColorStop(1, '#b45309');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);

  const step = 32;
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  for (let y = -256; y < 512; y += step) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y + 256);
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(256, y);
    ctx.lineTo(0, y + 256);
    ctx.stroke();
  }

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const cx = col * 32 + (row % 2 ? 16 : 0);
      const cy = row * 32;
      ctx.fillStyle = '#fbbf24';
      ctx.beginPath();
      ctx.arc(cx, cy, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

function createMangoTexture() {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 256, 256);
  grad.addColorStop(0, '#ef4444');
  grad.addColorStop(0.45, '#f97316');
  grad.addColorStop(0.8, '#facc15');
  grad.addColorStop(1, '#84cc16');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  return tex;
}

export function AppleMesh() {
  const { bodyGeometry, stemGeometry, leafGeometry } = useMemo(() => {
    const points = [];
    const steps = 40;
    for (let i = 0; i <= steps; i++) {
      const t = (i / steps) * Math.PI;
      const rBase = Math.sin(t) * 0.92;
      const dimpleTop = Math.exp(-Math.pow(t - 0.15, 2) * 18) * 0.25;
      const dimpleBottom = Math.exp(-Math.pow(t - Math.PI + 0.15, 2) * 20) * 0.18;
      const y = Math.cos(t) * 0.88 - dimpleTop + dimpleBottom;
      const x = Math.max(0.001, rBase * (1 + 0.12 * Math.sin(t * 2)));
      points.push(new THREE.Vector2(x, y));
    }
    const body = new THREE.LatheGeometry(points, 48);
    body.computeVertexNormals();

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.72, 0),
      new THREE.Vector3(0.04, 0.95, 0.02),
      new THREE.Vector3(0.11, 1.16, 0.05),
    ]);
    const stem = new THREE.TubeGeometry(curve, 16, 0.042, 10, false);

    const leafShape = new THREE.Shape();
    leafShape.moveTo(0, 0);
    leafShape.quadraticCurveTo(0.24, 0.18, 0.48, 0.02);
    leafShape.quadraticCurveTo(0.24, -0.15, 0, 0);
    const leaf = new THREE.ExtrudeGeometry(leafShape, {
      depth: 0.015,
      bevelEnabled: true,
      bevelThickness: 0.008,
      bevelSize: 0.008,
      bevelSegments: 2,
    });

    return { bodyGeometry: body, stemGeometry: stem, leafGeometry: leaf };
  }, []);

  return (
    <group>
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#dc2626"
          roughness={0.22}
          metalness={0.04}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
        />
      </mesh>
      <mesh geometry={stemGeometry} castShadow>
        <meshStandardMaterial color="#5c3a21" roughness={0.85} />
      </mesh>
      <mesh
        geometry={leafGeometry}
        position={[0.05, 0.98, 0.02]}
        rotation={[0.4, 0.3, 0.35]}
        castShadow
      >
        <meshStandardMaterial color="#22c55e" roughness={0.45} />
      </mesh>
    </group>
  );
}

export function BananaMesh() {
  const { bodyGeometry, topTipGeo, bottomTipGeo } = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.75, -0.58, 0),
      new THREE.Vector3(-0.35, -0.18, 0.05),
      new THREE.Vector3(0.15, 0.25, 0.04),
      new THREE.Vector3(0.62, 0.65, -0.02),
      new THREE.Vector3(0.84, 0.88, -0.04),
    ]);

    const radialSegments = 16;
    const tubularSegments = 48;
    const geo = new THREE.TubeGeometry(curve, tubularSegments, 0.24, radialSegments, false);
    const pos = geo.attributes.position;
    const center = new THREE.Vector3();

    for (let i = 0; i <= tubularSegments; i++) {
      const t = i / tubularSegments;
      curve.getPointAt(t, center);
      const profile = Math.sin(Math.pow(t, 0.78) * Math.PI);
      const scale = 0.22 + 0.88 * profile;

      for (let j = 0; j <= radialSegments; j++) {
        const idx = i * (radialSegments + 1) + j;
        const vx = pos.getX(idx) - center.x;
        const vy = pos.getY(idx) - center.y;
        const vz = pos.getZ(idx) - center.z;
        const angle = (j / radialSegments) * Math.PI * 2;
        const ridge = 1 + 0.06 * Math.cos(angle * 5);
        pos.setXYZ(
          idx,
          center.x + vx * scale * ridge,
          center.y + vy * scale * ridge,
          center.z + vz * scale * ridge
        );
      }
    }
    geo.computeVertexNormals();

    return {
      bodyGeometry: geo,
      topTipGeo: new THREE.CylinderGeometry(0.05, 0.075, 0.16, 12),
      bottomTipGeo: new THREE.ConeGeometry(0.06, 0.12, 12),
    };
  }, []);

  return (
    <group rotation={[0, 0, -0.15]}>
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#facc15"
          roughness={0.35}
          metalness={0.02}
          clearcoat={0.25}
          clearcoatRoughness={0.4}
        />
      </mesh>
      <mesh geometry={topTipGeo} position={[0.88, 0.94, -0.04]} rotation={[0, 0, -0.65]} castShadow>
        <meshStandardMaterial color="#654321" roughness={0.85} />
      </mesh>
      <mesh geometry={bottomTipGeo} position={[-0.78, -0.62, 0]} rotation={[0, 0, 2.3]} castShadow>
        <meshStandardMaterial color="#422006" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function MangoMesh() {
  const { bodyGeometry, mangoTex } = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.86, 48, 48);
    const pos = geo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i);
      let y = pos.getY(i);
      let z = pos.getZ(i);

      // Elongate vertically and taper near bottom with subtle mango curve
      y *= 1.24;
      const taper = 1 - 0.16 * (1 - (y + 1) / 2);
      x *= 0.88 * taper;
      z *= 0.74 * taper;
      if (y < 0) {
        x += Math.sin((-y / 1.1) * Math.PI * 0.5) * 0.14;
      }
      pos.setXYZ(i, x, y, z);
    }
    geo.computeVertexNormals();
    return { bodyGeometry: geo, mangoTex: createMangoTexture() };
  }, []);

  return (
    <group rotation={[0.1, 0.2, -0.12]}>
      <mesh geometry={bodyGeometry} castShadow receiveShadow>
        <meshPhysicalMaterial
          map={mangoTex}
          roughness={0.28}
          clearcoat={0.55}
          clearcoatRoughness={0.22}
        />
      </mesh>
      <mesh position={[0, 1.08, 0]} castShadow>
        <cylinderGeometry args={[0.035, 0.05, 0.16, 12]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.85} />
      </mesh>
      <mesh position={[0.2, 1.06, 0.04]} rotation={[0.3, 0.2, -0.45]} castShadow>
        <boxGeometry args={[0.45, 0.02, 0.14]} />
        <meshStandardMaterial color="#16a34a" roughness={0.5} />
      </mesh>
    </group>
  );
}

export function OrangeMesh() {
  const bumpMap = useMemo(() => createCitrusBumpTexture(), []);

  return (
    <group>
      <mesh scale={[1, 0.94, 1]} castShadow receiveShadow>
        <sphereGeometry args={[0.92, 48, 48]} />
        <meshPhysicalMaterial
          color="#f97316"
          bumpMap={bumpMap}
          bumpScale={0.028}
          roughness={0.42}
          clearcoat={0.35}
          clearcoatRoughness={0.35}
        />
      </mesh>
      {/* Green citrus calyx star */}
      <group position={[0, 0.86, 0]}>
        <mesh>
          <cylinderGeometry args={[0.09, 0.12, 0.05, 6]} />
          <meshStandardMaterial color="#15803d" roughness={0.7} />
        </mesh>
        <mesh position={[0.18, 0.05, 0]} rotation={[0.2, 0, 0.3]}>
          <sphereGeometry args={[0.2, 16, 12]} />
          <meshStandardMaterial color="#22c55e" roughness={0.5} />
        </mesh>
      </group>
    </group>
  );
}

export function GrapesMesh() {
  const grapePositions = useMemo(() => {
    const coords = [];
    const layers = [
      { y: 0.65, radius: 0.34, count: 7 },
      { y: 0.36, radius: 0.38, count: 8 },
      { y: 0.06, radius: 0.3, count: 6 },
      { y: -0.24, radius: 0.22, count: 5 },
      { y: -0.52, radius: 0.12, count: 3 },
      { y: -0.76, radius: 0.0, count: 1 },
    ];
    layers.forEach((layer, layerIdx) => {
      if (layer.count === 1) {
        coords.push([0, layer.y, 0]);
        return;
      }
      for (let i = 0; i < layer.count; i++) {
        const angle = (i / layer.count) * Math.PI * 2 + layerIdx * 0.45;
        coords.push([
          Math.cos(angle) * layer.radius,
          layer.y + (i % 2 === 0 ? 0.03 : -0.03),
          Math.sin(angle) * layer.radius,
        ]);
      }
    });
    return coords;
  }, []);

  return (
    <group>
      {grapePositions.map((pos, idx) => (
        <mesh key={idx} position={pos} castShadow receiveShadow>
          <sphereGeometry args={[0.2, 24, 24]} />
          <meshPhysicalMaterial
            color={idx % 3 === 0 ? '#6d28d9' : '#7c3aed'}
            roughness={0.28}
            clearcoat={0.6}
            clearcoatRoughness={0.25}
          />
        </mesh>
      ))}
      {/* Woody stem & leaf */}
      <mesh position={[0, 0.96, 0]} rotation={[0.1, 0, 0.15]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 0.42, 10]} />
        <meshStandardMaterial color="#654321" roughness={0.9} />
      </mesh>
      <mesh position={[0.28, 0.92, 0.08]} rotation={[0.5, 0.2, -0.3]} castShadow>
        <cylinderGeometry args={[0.26, 0.18, 0.03, 6]} />
        <meshStandardMaterial color="#16a34a" roughness={0.55} />
      </mesh>
    </group>
  );
}

export function PineappleMesh() {
  const { bodyGeo, pineTex, leaves } = useMemo(() => {
    const geo = new THREE.SphereGeometry(0.72, 36, 36);
    geo.scale(0.86, 1.25, 0.86);

    const leafSpecs = [];
    for (let ring = 0; ring < 3; ring++) {
      const count = 6 + ring * 2;
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2 + ring * 0.4;
        const tilt = 0.22 + ring * 0.26;
        const height = 0.68 - ring * 0.12;
        leafSpecs.push({ angle, tilt, height, scale: 1 - ring * 0.12 });
      }
    }
    return { bodyGeo: geo, pineTex: createPineappleTexture(), leaves: leafSpecs };
  }, []);

  return (
    <group position={[0, -0.18, 0]}>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshStandardMaterial
          map={pineTex}
          bumpMap={pineTex}
          bumpScale={0.045}
          roughness={0.52}
        />
      </mesh>
      <group position={[0, 0.82, 0]}>
        {leaves.map((leaf, idx) => (
          <group key={idx} rotation={[0, leaf.angle, 0]}>
            <mesh
              position={[0.14 * leaf.tilt, leaf.height * 0.4, 0]}
              rotation={[0, 0, -leaf.tilt]}
              castShadow
            >
              <coneGeometry args={[0.11 * leaf.scale, leaf.height, 4]} />
              <meshStandardMaterial color={idx % 2 === 0 ? '#16a34a' : '#22c55e'} roughness={0.5} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}

export function StrawberryMesh() {
  const { bodyGeo, seeds } = useMemo(() => {
    const points = [];
    const steps = 36;
    for (let i = 0; i <= steps; i++) {
      const t = i / steps; // 0 bottom tip -> 1 top shoulder
      const y = -0.95 + t * 1.75;
      const radius = Math.pow(Math.sin(t * Math.PI * 0.88), 0.72) * 0.86 * (0.28 + 0.78 * t);
      points.push(new THREE.Vector2(Math.max(0.002, radius), y));
    }
    const geo = new THREE.LatheGeometry(points, 40);
    geo.computeVertexNormals();

    const seedCoords = [];
    const rows = 8;
    for (let r = 1; r < rows; r++) {
      const t = r / rows;
      const y = -0.95 + t * 1.6;
      const rad = Math.pow(Math.sin(t * Math.PI * 0.88), 0.72) * 0.86 * (0.28 + 0.78 * t);
      const count = Math.max(5, Math.round(rad * 16));
      for (let c = 0; c < count; c++) {
        const angle = (c / count) * Math.PI * 2 + r * 0.4;
        seedCoords.push([Math.cos(angle) * (rad + 0.012), y, Math.sin(angle) * (rad + 0.012)]);
      }
    }

    return { bodyGeo: geo, seeds: seedCoords };
  }, []);

  return (
    <group>
      <mesh geometry={bodyGeo} castShadow receiveShadow>
        <meshPhysicalMaterial
          color="#e11d48"
          roughness={0.28}
          clearcoat={0.65}
          clearcoatRoughness={0.22}
        />
      </mesh>
      {seeds.map((pos, idx) => (
        <mesh key={idx} position={pos}>
          <sphereGeometry args={[0.022, 6, 6]} />
          <meshStandardMaterial color="#fde047" roughness={0.4} />
        </mesh>
      ))}
      {/* Green leafy calyx */}
      <group position={[0, 0.78, 0]}>
        {[0, 1, 2, 3, 4, 5, 6].map((idx) => {
          const angle = (idx / 7) * Math.PI * 2;
          return (
            <mesh
              key={idx}
              position={[Math.cos(angle) * 0.24, 0.02, Math.sin(angle) * 0.24]}
              rotation={[0.25 * Math.sin(angle), -angle, -0.35]}
              castShadow
            >
              <coneGeometry args={[0.12, 0.42, 4]} />
              <meshStandardMaterial color="#16a34a" roughness={0.55} />
            </mesh>
          );
        })}
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.04, 0.055, 0.24, 10]} />
          <meshStandardMaterial color="#15803d" roughness={0.75} />
        </mesh>
      </group>
    </group>
  );
}

export function GenericFruitOrb() {
  return (
    <group>
      <mesh castShadow receiveShadow>
        <icosahedronGeometry args={[0.82, 3]} />
        <meshPhysicalMaterial
          color="#10b981"
          roughness={0.22}
          clearcoat={0.8}
          metalness={0.1}
        />
      </mesh>
      <mesh rotation={[Math.PI / 3, 0.4, 0]}>
        <torusGeometry args={[1.15, 0.03, 16, 64]} />
        <meshStandardMaterial color="#fb923c" emissive="#f97316" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

export function FruitMeshByKey({ fruitKey = 'apple' }) {
  switch (fruitKey) {
    case 'apple':
      return <AppleMesh />;
    case 'banana':
      return <BananaMesh />;
    case 'mango':
      return <MangoMesh />;
    case 'orange':
      return <OrangeMesh />;
    case 'grapes':
      return <GrapesMesh />;
    case 'pineapple':
      return <PineappleMesh />;
    case 'strawberry':
      return <StrawberryMesh />;
    default:
      return <GenericFruitOrb />;
  }
}

export function FloatingFruitModel({
  fruitKey = 'apple',
  position = [0, 0, 0],
  scale = 1,
  rotationSpeed = 0.5,
  floatAmplitude = 0.16,
  floatSpeed = 1.4,
  phaseOffset = 0,
}) {
  const groupRef = useRef(null);
  const currentScale = useRef(0.75);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.getElapsedTime() + phaseOffset;

    currentScale.current = THREE.MathUtils.lerp(currentScale.current, scale, dt * 6);
    groupRef.current.scale.setScalar(currentScale.current);
    groupRef.current.rotation.y += rotationSpeed * dt * 0.72;
    groupRef.current.position.y = position[1] + Math.sin(t * floatSpeed) * floatAmplitude;
    groupRef.current.rotation.z = Math.sin(t * 0.7) * 0.06;
    groupRef.current.rotation.x = Math.cos(t * 0.5) * 0.04;
  });

  return (
    <group ref={groupRef} position={position}>
      <FruitMeshByKey fruitKey={fruitKey} />
    </group>
  );
}
