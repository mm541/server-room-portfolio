import { useRef, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

export default function FloatingGrid() {
  const meshRef = useRef<THREE.Mesh>(null!)

  const shaderMaterial = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uColor1: { value: new THREE.Color('#00e5ff') },
        uColor2: { value: new THREE.Color('#2979ff') },
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform float uTime;
        uniform vec3 uColor1;
        uniform vec3 uColor2;
        varying vec2 vUv;
        
        void main() {
          vec2 grid = abs(fract(vUv * 20.0 - 0.5) - 0.5) / fwidth(vUv * 20.0);
          float line = min(grid.x, grid.y);
          float gridAlpha = 1.0 - min(line, 1.0);
          
          // Scanline effect
          float scanline = smoothstep(0.0, 0.1, 
            sin((vUv.y - uTime * 0.08) * 40.0) * 0.5 + 0.5
          ) * 0.3;
          
          // Radial fade
          float dist = length(vUv - 0.5) * 2.0;
          float fade = 1.0 - smoothstep(0.3, 1.0, dist);
          
          vec3 color = mix(uColor1, uColor2, dist);
          float alpha = (gridAlpha * 0.15 + scanline) * fade;
          
          gl_FragColor = vec4(color, alpha);
        }
      `,
    })
  }, [])

  useFrame((state) => {
    shaderMaterial.uniforms.uTime.value = state.clock.elapsedTime
  })

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.5, 0]} material={shaderMaterial}>
      <planeGeometry args={[30, 30, 1, 1]} />
    </mesh>
  )
}
