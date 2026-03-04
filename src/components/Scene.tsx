import { Suspense } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import ServerRoom from './ServerRoom'
import ParticleField from './ParticleField'
import InfiniteFloor from './InfiniteFloor'
import Effects from './Effects'

function SceneContent() {
  return (
    <>
      {/* Lighting — Crisp Day Theme without Washout */}
      <ambientLight intensity={1.5} color="#eef2f5" />
      <directionalLight
        position={[10, 20, 10]}
        intensity={1.0}
        color="#ffffff"
        castShadow
        shadow-mapSize-width={512}
        shadow-mapSize-height={512}
        shadow-bias={-0.0001}
      />
      <pointLight position={[-3, 3, 2]} intensity={0.8} color="#00e5ff" distance={15} decay={2} />
      <pointLight position={[3, 2, -2]} intensity={0.6} color="#2979ff" distance={12} decay={2} />
      {/* Server Room Model */}
      <ServerRoom scale={1} position={[0, -1.5, 0]} rotation={[0, 0.3, 0]} />

      {/* Extra Three.js elements */}
      <ParticleField />
      <InfiniteFloor />

      {/* Environment — Removed preset to avoid overpowering global illumination */}

      {/* Background — Deep Space / Server Room Theme */}
      <color attach="background" args={['#060610']} />
      <fog attach="fog" args={['#060610', 15, 120]} />

      {/* Post-processing */}
      <Effects />

      {/* Controls */}
      <OrbitControls
        enablePan={false}
        enableZoom={true}
        minDistance={1.5}
        maxDistance={15}
        autoRotate={false}

        maxPolarAngle={Math.PI / 2 + 0.2}
        minPolarAngle={0.2}
        dampingFactor={0.05}
        enableDamping
      />
    </>
  )
}

export default function Scene() {
  return (
    <div className="canvas-container">
      <Canvas
        camera={{ position: [0, 1.2, 5], fov: 45, near: 0.1, far: 100 }}
        shadows
        gl={{
          antialias: true,
          alpha: false,
          powerPreference: 'high-performance',
          toneMapping: 3,
          toneMappingExposure: 0.9,
        }}
      >
        <Suspense fallback={null}>
          <SceneContent />
        </Suspense>
      </Canvas>
    </div>
  )
}
