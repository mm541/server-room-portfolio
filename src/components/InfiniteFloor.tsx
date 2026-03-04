import { useMemo } from 'react'
import * as THREE from 'three'

export default function InfiniteFloor() {
  const material = useMemo(() => {
    return new THREE.ShaderMaterial({
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      uniforms: {
        uColor: { value: new THREE.Color('#060610') }, // Original dark universe
        uLineColor: { value: new THREE.Color('#aaddff') }, // Bright cyan-white lines
      },
      vertexShader: `
        varying vec2 vUv;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vec4 worldPos = modelMatrix * vec4(position, 1.0);
          vWorldPos = worldPos.xyz;
          gl_Position = projectionMatrix * viewMatrix * worldPos;
        }
      `,
      fragmentShader: `
        uniform vec3 uColor;
        uniform vec3 uLineColor;
        varying vec2 vUv;
        varying vec3 vWorldPos;

        void main() {
          // Grid lines
          vec2 grid = abs(fract(vWorldPos.xz * 1.67) - 0.5) / fwidth(vWorldPos.xz * 1.67);
          float line = min(grid.x, grid.y);
          float gridAlpha = 1.0 - min(line, 1.0);

          // Distance-based fade (circular from center)
          float dist = length(vWorldPos.xz) / 100.0;
          float fade = 1.0 - smoothstep(0.1, 1.0, dist);

          // Mix base color with grid
          vec3 color = mix(uColor, uLineColor, gridAlpha * 0.8);

          gl_FragColor = vec4(color, fade * 0.95);
        }
      `,
    })
  }, [])

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.5, 0]} material={material}>
      <planeGeometry args={[200, 200, 1, 1]} />
    </mesh>
  )
}
