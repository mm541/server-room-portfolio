import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function ParticleField() {
  const pointsRef = useRef<THREE.Points>(null!)
  const count = 500 // Reduced from 2000

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3)
    const vel = new Float32Array(count * 3)
    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      pos[i3] = (Math.random() - 0.5) * 30
      pos[i3 + 1] = (Math.random() - 0.5) * 20
      pos[i3 + 2] = (Math.random() - 0.5) * 30
      vel[i3] = (Math.random() - 0.5) * 0.005
      vel[i3 + 1] = (Math.random() - 0.5) * 0.003
      vel[i3 + 2] = (Math.random() - 0.5) * 0.005
    }
    return [pos, vel]
  }, [])

  useFrame((state) => {
    if (!pointsRef.current) return
    const posArr = pointsRef.current.geometry.attributes.position.array as Float32Array
    const time = state.clock.elapsedTime

    for (let i = 0; i < count; i++) {
      const i3 = i * 3
      posArr[i3] += velocities[i3] + Math.sin(time * 0.5 + i * 0.1) * 0.002
      posArr[i3 + 1] += velocities[i3 + 1] + Math.cos(time * 0.3 + i * 0.05) * 0.001
      posArr[i3 + 2] += velocities[i3 + 2]

      if (posArr[i3] > 15) posArr[i3] = -15
      if (posArr[i3] < -15) posArr[i3] = 15
      if (posArr[i3 + 1] > 10) posArr[i3 + 1] = -10
      if (posArr[i3 + 1] < -10) posArr[i3 + 1] = 10
      if (posArr[i3 + 2] > 15) posArr[i3 + 2] = -15
      if (posArr[i3 + 2] < -15) posArr[i3 + 2] = 15
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true
  })

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
          count={count}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.04}
        color="#00e5ff"
        transparent
        opacity={0.5}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  )
}
