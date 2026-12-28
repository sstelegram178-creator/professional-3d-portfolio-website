'use client'

import { Environment, Lightformer } from '@react-three/drei'
import { Canvas } from '@react-three/fiber'
import { NeutralToneMapping } from 'three'
import { Pins } from './pins'

export default function SceneCanvas({ detailed, reducedMotion }: { detailed: boolean; reducedMotion: boolean }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 12], fov: 35, near: 1, far: 40 }}
      dpr={[1, detailed ? 1.75 : 1.5]}
      shadows={detailed ? 'percentage' : false}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance', toneMapping: NeutralToneMapping }}
      style={{ pointerEvents: 'none' }}
    >
      <ambientLight intensity={0.35} />
      <directionalLight
        position={[-5, 7, 9]}
        intensity={2.6}
        castShadow={detailed}
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-7}
        shadow-camera-right={7}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-far={30}
        shadow-bias={-0.0008}
        shadow-normalBias={0.02}
      />
      <Environment resolution={128} frames={1}>
        <Lightformer form="rect" intensity={2.4} position={[-5, 4, 6]} scale={[7, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.1} position={[7, 0, 3]} scale={[3, 9, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.6} position={[0, 8, -3]} scale={[12, 3, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.5} position={[0, -6, 4]} scale={[12, 3, 1]} target={[0, 0, 0]} />
      </Environment>
      <Pins detailed={detailed} reducedMotion={reducedMotion} />
    </Canvas>
  )
}
