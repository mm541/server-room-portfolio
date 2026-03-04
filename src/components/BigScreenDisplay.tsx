import { useRef, useMemo, useEffect, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useGLTF } from '@react-three/drei'
import * as THREE from 'three'

const DASHBOARD_LINES = [
  '╔══════════════════════════════════════════════════╗',
  '║         SERVER ROOM DASHBOARD                    ║',
  '╠══════════════════════════════════════════════════╣',
  '║                                                  ║',
  '║  NODES: 20/20 ONLINE        UPTIME: 99.97%       ║',
  '║                                                  ║',
  '║  CPU:   ████████████░░░░ 78%                     ║',
  '║  MEM:   ██████████░░░░░░ 62%                     ║',
  '║  DISK:  ██████░░░░░░░░░░ 41%                     ║',
  '║  NET:   ██████████████░░ 93%                     ║',
  '║                                                  ║',
  '╠══════════════════════════════════════════════════╣',
  '║  ALERTS: 0 CRITICAL  |  2 WARNING  |  0 INFO    ║',
  '╠══════════════════════════════════════════════════╣',
  '║                                                  ║',
  '║  ACTIVE CONNECTIONS: 847                         ║',
  '║  BANDWIDTH: 2.4 Gbps IN / 1.8 Gbps OUT          ║',
  '║  LATENCY: 3ms avg / 12ms p99                    ║',
  '║  REQUESTS: 14,203 req/s                          ║',
  '║                                                  ║',
  '╠══════════════════════════════════════════════════╣',
  '║  RECENT EVENTS                                   ║',
  '╠══════════════════════════════════════════════════╣',
  '║  14:32  Auto-scale triggered: +2 nodes           ║',
  '║  14:28  Deploy: auth-svc v3.1.0 -> prod          ║',
  '║  14:15  Backup completed (1.8 GB snapshot)       ║',
  '║  14:01  SSL certificate renewed (*.example.com)  ║',
  '║  13:45  Health check: all services passing        ║',
  '║  13:30  Cache flush: Redis cluster                ║',
  '║  13:15  Log rotation: 24 files archived           ║',
  '║  13:00  Metrics sync: Prometheus ✓ Grafana ✓      ║',
  '║                                                  ║',
  '╚══════════════════════════════════════════════════╝',
  '',
  '$ tail -f /var/log/server.log',
  '[14:33:01] 200 GET /api/v2/status      2ms',
  '[14:33:01] 200 GET /api/v2/nodes       4ms',
  '[14:33:02] 201 POST /api/v2/deploy     3201ms',
  '[14:33:02] 200 GET /health             1ms',
  '[14:33:03] 200 GET /api/v2/metrics     8ms',
  '[14:33:03] 200 GET /api/v2/alerts      3ms',
  '[14:33:04] 200 GET /api/v2/status      2ms',
  '[14:33:05] 200 POST /api/v2/scale      1204ms',
  '[14:33:06] 200 GET /api/v2/logs        12ms',
]

function renderDashboard(canvas: HTMLCanvasElement, scrollOffset: number) {
  const ctx = canvas.getContext('2d')!
  const w = canvas.width
  const h = canvas.height

  ctx.fillStyle = '#020810'
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = 'rgba(0, 229, 255, 0.006)'
  for (let y = 0; y < h; y += 2) {
    ctx.fillRect(0, y, w, 1)
  }

  const fontSize = Math.floor(h / 28)
  ctx.font = `${fontSize}px monospace`
  const lineHeight = fontSize * 1.4
  const maxLines = Math.ceil(h / lineHeight) + 2
  const startLine = Math.floor(scrollOffset) % DASHBOARD_LINES.length

  for (let i = 0; i < maxLines; i++) {
    const idx = (startLine + i) % DASHBOARD_LINES.length
    const line = DASHBOARD_LINES[idx]
    const y = (i + 1) * lineHeight - (scrollOffset % 1) * lineHeight

    if (y < -lineHeight || y > h + lineHeight) continue

    const trimmed = line.trim()
    if (trimmed.startsWith('╔') || trimmed.startsWith('╠') || trimmed.startsWith('╚') || trimmed.startsWith('║')) {
      ctx.fillStyle = '#00e5ff'
    } else if (trimmed.startsWith('[')) {
      ctx.fillStyle = '#44cc88'
    } else if (trimmed.startsWith('$')) {
      ctx.fillStyle = '#ff6b9d'
    } else {
      ctx.fillStyle = '#6699bb'
    }

    ctx.fillText(line, fontSize * 0.8, y)
  }

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)'
  ctx.lineWidth = 2
  ctx.strokeRect(4, 4, w - 8, h - 8)
}

export default function BigScreenDisplay() {
  const meshRef = useRef<THREE.Mesh>(null!)
  const groupRef = useRef<THREE.Group>(null!)
  const { scene } = useGLTF('/models/server_room.glb')
  const [screenPos, setScreenPos] = useState<[number, number, number] | null>(null)

  const [canvas, texture] = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 2048
    c.height = 1024
    renderDashboard(c, 0)
    const t = new THREE.CanvasTexture(c)
    t.minFilter = THREE.LinearFilter
    t.magFilter = THREE.LinearFilter
    return [c, t]
  }, [])

  // Find GiantDisplay_Screen and get its raw local position within the GLB
  useEffect(() => {
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh && child.name === 'GiantDisplay_Screen') {
        // Get the world position within the GLB scene (before our group transform)
        const pos = new THREE.Vector3()
        child.getWorldPosition(pos)
        console.log(`[BIG_SCREEN] GLB-local pos: [${pos.x.toFixed(3)}, ${pos.y.toFixed(3)}, ${pos.z.toFixed(3)}]`)
        setScreenPos([pos.x, pos.y, pos.z + 0.03]) // tiny offset forward to sit in front
      }
    })
  }, [scene])

  // Floating animation matching ServerRoom
  useFrame((state) => {
    renderDashboard(canvas, state.clock.elapsedTime * 0.15)
    texture.needsUpdate = true

    if (groupRef.current) {
      groupRef.current.position.y = -1.5 + Math.sin(state.clock.elapsedTime * 0.3) * 0.05
    }
  })

  if (!screenPos) return null

  // Use the SAME group transform as ServerRoom: position [0, -1.5, 0], rotation [0, 0.3, 0]
  // The screen plane sits at the raw GLB-local position inside this group
  return (
    <group ref={groupRef} position={[0, -1.5, 0]} rotation={[0, 0.3, 0]}>
      <mesh ref={meshRef} position={screenPos}>
        <planeGeometry args={[3.8, 1.65]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  )
}
