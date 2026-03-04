import { Text } from '@react-three/drei'
import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

interface HolographicTextProps {
  text: string
  position?: [number, number, number]
  fontSize?: number
  color?: string
}

export default function HolographicText({
  text,
  position = [0, 3, 0],
  fontSize = 0.5,
  color = '#00e5ff',
}: HolographicTextProps) {
  const textRef = useRef<THREE.Mesh>(null!)

  useFrame((state) => {
    if (textRef.current) {
      textRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.5) * 0.1
      const mat = textRef.current.material as THREE.MeshBasicMaterial
      if (mat) {
        mat.opacity = 0.6 + Math.sin(state.clock.elapsedTime * 2) * 0.15
      }
    }
  })

  return (
    <Text
      ref={textRef}
      position={position}
      fontSize={fontSize}
      color={color}
      anchorX="center"
      anchorY="middle"
      font="https://fonts.gstatic.com/s/orbitron/v29/yMJMMIlzdpvBhQQL_SC3X9yhF25-T1nyGy6BoWgz.woff2"
      letterSpacing={0.1}
      material-transparent={true}
      material-opacity={0.7}
      material-blending={THREE.AdditiveBlending}
      material-depthWrite={false}
    >
      {text}
    </Text>
  )
}
