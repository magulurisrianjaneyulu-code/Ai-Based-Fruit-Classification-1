import React from 'react';
import { Environment, Lightformer } from '@react-three/drei';

/**
 * Procedural studio lighting environment (zero external HDR network fetches).
 * Produces realistic glossy specular highlights on fruit skins.
 */
export default function StudioEnvironment({ isDark = true }) {
  return (
    <Environment resolution={128}>
      <group rotation={[-Math.PI / 4, 0, 0]}>
        <Lightformer
          form="rect"
          intensity={isDark ? 2.2 : 2.6}
          color="#ffffff"
          scale={[8, 4, 1]}
          position={[0, 5, 4]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.0}
          color="#4ade80"
          scale={[3, 3, 1]}
          position={[-5, 2, -2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="circle"
          intensity={2.0}
          color="#fb923c"
          scale={[3, 3, 1]}
          position={[5, -1, 2]}
          target={[0, 0, 0]}
        />
        <Lightformer
          form="ring"
          intensity={1.1}
          color={isDark ? '#a7f3d0' : '#fed7aa'}
          scale={5}
          position={[0, -4, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        />
      </group>
    </Environment>
  );
}
