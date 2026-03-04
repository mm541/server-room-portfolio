import { useRef, useEffect, useMemo, useState } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

// Code snippets for small screens
const CODE_LINES = [
  'import express from "express";',
  'import { createServer } from "http";',
  'import { WebSocketServer } from "ws";',
  '',
  'const app = express();',
  'const server = createServer(app);',
  'const wss = new WebSocketServer({ server });',
  '',
  'interface ServerNode {',
  '  id: string;',
  '  status: "active" | "idle";',
  '  cpu: number;',
  '  memory: number;',
  '}',
  '',
  'const nodes: Map<string, ServerNode> = new Map();',
  '',
  'function initCluster(count: number) {',
  '  for (let i = 0; i < count; i++) {',
  '    const node: ServerNode = {',
  '      id: `node-${i.toString(16)}`,',
  '      status: "active",',
  '      cpu: Math.random() * 100,',
  '      memory: Math.random() * 64,',
  '    };',
  '    nodes.set(node.id, node);',
  '  }',
  '}',
  '',
  'wss.on("connection", (ws) => {',
  '  ws.on("message", (data) => {',
  '    handleMessage(ws, JSON.parse(data));',
  '  });',
  '});',
  '',
  'server.listen(3000, () => {',
  '  console.log("[SERVER] :3000");',
  '  initCluster(16);',
  '});',
]

const TERMINAL_LINES = [
  '$ node server.js',
  '[SERVER] Running on :3000',
  '[INIT] node-0 ............ OK',
  '[INIT] node-1 ............ OK',
  '[INIT] node-2 ............ OK',
  '[CLUSTER] 16 nodes online',
  '[STATUS] CPU: 42.3% MEM: 78.1%',
  '[DEPLOY] service-api v2.4.1',
  '  Building container...',
  '  Pushing to registry...',
  '[DEPLOY] Complete (3.2s)',
  '[HEALTH] All nodes healthy',
  '[METRICS] req/s: 14,203',
  '[METRICS] p99: 12ms',
  '$ docker ps',
  'CONTAINER  STATUS   CPU   MEM',
  'api-gw     Up 2d    3.2%  256MB',
  'auth-svc   Up 2d    1.1%  128MB',
  'data-proc  Up 1d    12.4% 512MB',
  '[LOG] 200 GET /api/status 2ms',
  '[LOG] 201 POST /api/deploy 3s',
  '[BACKUP] Starting snapshot...',
  '[BACKUP] Complete (1.8GB)',
]

const DASHBOARD_LINES = [
  '╔══════════════════════════════════════════════════╗',
  '║         SERVER ROOM DASHBOARD                    ║',
  '╠══════════════════════════════════════════════════╣',
  '║  NODES: 20/20 ONLINE        UPTIME: 99.97%       ║',
  '║  CPU:   ████████████░░░░ 78%                     ║',
  '║  MEM:   ██████████░░░░░░ 62%                     ║',
  '║  DISK:  ██████░░░░░░░░░░ 41%                     ║',
  '║  NET:   ██████████████░░ 93%                     ║',
  '╠══════════════════════════════════════════════════╣',
  '║  ALERTS: 0 CRITICAL  |  2 WARNING  |  0 INFO    ║',
  '╠══════════════════════════════════════════════════╣',
  '║  ACTIVE CONNECTIONS: 847                         ║',
  '║  BANDWIDTH: 2.4 Gbps IN / 1.8 Gbps OUT          ║',
  '║  LATENCY: 3ms avg / 12ms p99                    ║',
  '║  REQUESTS: 14,203 req/s                          ║',
  '╠══════════════════════════════════════════════════╣',
  '║  RECENT EVENTS                                   ║',
  '╠══════════════════════════════════════════════════╣',
  '║  14:32  Auto-scale triggered: +2 nodes           ║',
  '║  14:28  Deploy: auth-svc v3.1.0 -> prod          ║',
  '║  14:15  Backup completed (1.8 GB snapshot)       ║',
  '║  14:01  SSL certificate renewed                  ║',
  '║  13:45  Health check: all services passing        ║',
  '║  13:30  Cache flush: Redis cluster                ║',
  '╚══════════════════════════════════════════════════╝',
  '',
  '$ tail -f /var/log/server.log',
  '[14:33:01] 200 GET /api/v2/status      2ms',
  '[14:33:02] 201 POST /api/v2/deploy     3201ms',
  '[14:33:03] 200 GET /api/v2/metrics     8ms',
  '[14:33:05] 200 POST /api/v2/scale      1204ms',
]

type ScreenConfig = { lines: string[]; bg: string; text: string; keyword: string; speed: number; w: number; h: number; emissiveIntensity: number }

const SCREEN_CONFIG: Record<string, ScreenConfig> = {
  'WScr_0': { lines: CODE_LINES, bg: '#0a1628', text: '#88ccff', keyword: '#ff7eb6', speed: 0.4, w: 512, h: 320, emissiveIntensity: 0.5 },
  'WScr_1': { lines: TERMINAL_LINES, bg: '#0a1a0a', text: '#66ff88', keyword: '#ffdd57', speed: 0.5, w: 512, h: 320, emissiveIntensity: 0.5 },
  'WScr_2': { lines: CODE_LINES, bg: '#1e1e2e', text: '#cdd6f4', keyword: '#f38ba8', speed: 0.35, w: 512, h: 320, emissiveIntensity: 0.5 },
  'WScr_3': { lines: TERMINAL_LINES, bg: '#1a1008', text: '#ffcc88', keyword: '#ff9944', speed: 0.45, w: 512, h: 320, emissiveIntensity: 0.5 },
  'Prop_TabletScreen': { lines: TERMINAL_LINES, bg: '#0d1117', text: '#58a6ff', keyword: '#ff7b72', speed: 0.3, w: 512, h: 512, emissiveIntensity: 0.6 },
}

const BIG_SCREEN_CONFIG: ScreenConfig = {
  // Use a widescreen ratio matching the physical 3.8 x 1.62 bounds (approx 2.34:1)
  lines: DASHBOARD_LINES, bg: '#020810', text: '#00e5ff', keyword: '#ff6b9d', speed: 0.15, w: 2048, h: 870, emissiveIntensity: 1.0
}

function renderCodeCanvas(
  canvas: HTMLCanvasElement,
  lines: string[],
  scrollOffset: number,
  config: { bg: string; text: string; keyword: string }
) {
  const ctx = canvas.getContext('2d')!
  const w = canvas.width
  const h = canvas.height

  ctx.fillStyle = config.bg
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = 'rgba(255,255,255,0.008)'
  for (let y = 0; y < h; y += 3) {
    ctx.fillRect(0, y, w, 1)
  }

  const fontSize = Math.floor(h / 18)
  ctx.font = `${fontSize}px monospace`
  const lineHeight = fontSize * 1.5
  const maxLines = Math.ceil(h / lineHeight) + 2
  const startLine = Math.floor(scrollOffset) % lines.length

  for (let i = 0; i < maxLines; i++) {
    const idx = (startLine + i) % lines.length
    const line = lines[idx]
    const y = (i + 1) * lineHeight - (scrollOffset % 1) * lineHeight

    if (y < -lineHeight || y > h + lineHeight) continue

    const trimmed = line.trim()
    if (trimmed.startsWith('[') || trimmed.startsWith('$')) {
      ctx.fillStyle = config.keyword
    } else if (/^(import|export|const|let|function|async|interface|for|if|switch|case|break|return)/.test(trimmed)) {
      ctx.fillStyle = config.keyword
    } else {
      ctx.fillStyle = config.text
    }

    ctx.fillText(line, fontSize * 0.5, y)
  }

  const grad = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.3, w / 2, h / 2, Math.max(w, h) * 0.7)
  grad.addColorStop(0, 'rgba(0,0,0,0)')
  grad.addColorStop(1, 'rgba(0,0,0,0.3)')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, w, h)
}

function renderDashboard(
  canvas: HTMLCanvasElement,
  lines: string[],
  scrollOffset: number,
  config: { bg: string; text: string; keyword: string }
) {
  const ctx = canvas.getContext('2d')!
  const w = canvas.width
  const h = canvas.height

  ctx.fillStyle = config.bg
  ctx.fillRect(0, 0, w, h)

  ctx.fillStyle = 'rgba(0, 229, 255, 0.006)'
  for (let y = 0; y < h; y += 2) {
    ctx.fillRect(0, y, w, 1)
  }

  const fontSize = Math.floor(h / 28) // Smaller font for wider dashboard
  ctx.font = `${fontSize}px monospace`
  const lineHeight = fontSize * 1.4
  const maxLines = Math.ceil(h / lineHeight) + 2
  const startLine = Math.floor(scrollOffset) % lines.length

  for (let i = 0; i < maxLines; i++) {
    const idx = (startLine + i) % lines.length
    const line = lines[idx]
    const y = (i + 1) * lineHeight - (scrollOffset % 1) * lineHeight

    if (y < -lineHeight || y > h + lineHeight) continue

    const trimmed = line.trim()
    if (trimmed.startsWith('╔') || trimmed.startsWith('╠') || trimmed.startsWith('╚') || trimmed.startsWith('║')) {
      ctx.fillStyle = config.text
    } else if (trimmed.startsWith('[')) {
      ctx.fillStyle = '#44cc88'
    } else if (trimmed.startsWith('$')) {
      ctx.fillStyle = config.keyword
    } else {
      ctx.fillStyle = '#6699bb'
    }

    ctx.fillText(line, fontSize * 0.8, y)
  }

  ctx.strokeStyle = 'rgba(0, 229, 255, 0.3)'
  ctx.lineWidth = 2
  ctx.strokeRect(4, 4, w - 8, h - 8)
}

interface ServerRoomProps {
  scale?: number
  position?: [number, number, number]
  rotation?: [number, number, number]
}

export default function ServerRoom({
  scale = 1,
  position = [0, -1, 0],
  rotation = [0, 0, 0],
}: ServerRoomProps) {
  const groupRef = useRef<THREE.Group>(null!)
  const clonesGroupRef = useRef<THREE.Group>(null!)
  const { scene } = useGLTF('/models/server_room.glb')
  const screensRef = useRef<{ canvas: HTMLCanvasElement; texture: THREE.CanvasTexture; config: ScreenConfig }[]>([])

  // Big screen state: mathematically perfect local position and exact physical render size
  const [bigScreenPos, setBigScreenPos] = useState<[number, number, number] | null>(null)
  const [bigScreenSize, setBigScreenSize] = useState<[number, number] | null>(null)

  const screenNames = useMemo(() => Object.keys(SCREEN_CONFIG), [])

  // Big screen canvas + texture (created once)
  const bigScreenData = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = BIG_SCREEN_CONFIG.w
    canvas.height = BIG_SCREEN_CONFIG.h
    renderDashboard(canvas, BIG_SCREEN_CONFIG.lines, 0, BIG_SCREEN_CONFIG)
    const texture = new THREE.CanvasTexture(canvas)
    texture.minFilter = THREE.LinearFilter
    texture.magFilter = THREE.LinearFilter
    return { canvas, texture }
  }, [])

  useEffect(() => {
    screensRef.current = []
    
    // Ensure all world matrices are calculated so Box3.setFromObject is accurate
    scene.updateMatrixWorld(true)

    const rack0 = scene.getObjectByName('RackL_0')
    const rack5 = scene.getObjectByName('RackL_5')
    if (rack0 && rack5) {
      console.log("[RACK_POS]", rack0.position.z, rack5.position.z)
    }

    scene.traverse((child) => {
      if (!(child instanceof THREE.Mesh)) return

      // Handle big screen by replacing it with a generated plane
      if (child.name === 'GiantDisplay_Screen') {
        child.visible = false // Hide original so it doesn't z-fight with our rendered canvas
        
        // The GLTF mesh geometry has extraneous [0,0,0] vertices.
        // We must calculate the bounding box using ONLY the indexed faces to get the true center.
        const positionAttribute = child.geometry.getAttribute('position')
        const indexAttribute = child.geometry.getIndex()
        
        const box = new THREE.Box3()
        if (indexAttribute) {
          for (let i = 0; i < indexAttribute.count; i++) {
            const vertexIndex = indexAttribute.getX(i)
            const x = positionAttribute.getX(vertexIndex)
            const y = positionAttribute.getY(vertexIndex)
            const z = positionAttribute.getZ(vertexIndex)
            box.expandByPoint(new THREE.Vector3(x, y, z))
          }
        } else {
          child.geometry.computeBoundingBox()
          box.copy(child.geometry.boundingBox!)
        }
        
        const center = new THREE.Vector3()
        box.getCenter(center)
        
        // Size from the local geometry bounding box
        const size = new THREE.Vector3()
        box.getSize(size)
        
        // We must apply the object's global scale factor to the raw local bounding box size
        // because the plane we are creating will NOT inherit this child's scale (it sits at the root)
        const worldScale = new THREE.Vector3()
        child.getWorldScale(worldScale)
        
        setBigScreenSize([size.x * worldScale.x, size.y * worldScale.y])
        
        // Transform the local center into world space, then back into the root `scene` local space
        child.localToWorld(center)
        scene.worldToLocal(center)
        
        // Set state to render our plane at this precise location
        // We push it exactly 0.06 units forward on the Z axis relative to its un-rotated local frame to sit IN FRONT of the black screen backing.
        const localZDir = new THREE.Vector3(0, 0, 1).transformDirection(child.matrixWorld)
        const sceneZDir = new THREE.Vector3().copy(localZDir).applyQuaternion(scene.quaternion.clone().invert())
        
        const offsetCenter = center.add(sceneZDir.multiplyScalar(0.06))

        setBigScreenPos([offsetCenter.x, offsetCenter.y, offsetCenter.z])
        return
      }

      // Handle small screens
      if (!screenNames.includes(child.name)) return

      const config = SCREEN_CONFIG[child.name]

      const canvas = document.createElement('canvas')
      canvas.width = config.w
      canvas.height = config.h
      renderCodeCanvas(canvas, config.lines, 0, config)

      const texture = new THREE.CanvasTexture(canvas)
      texture.minFilter = THREE.LinearFilter
      texture.magFilter = THREE.LinearFilter
      texture.colorSpace = THREE.SRGBColorSpace

      const newMat = new THREE.MeshStandardMaterial({
        map: texture,
        emissive: new THREE.Color(config.text),
        emissiveIntensity: config.emissiveIntensity,
        emissiveMap: texture,
        toneMapped: false,
      })
      child.material = newMat

      screensRef.current.push({ canvas, texture, config })
    })

    // Hide the physical floor meshes from the GLB so they don't bleed through our awesome InfiniteFloor
    scene.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        if (child.name.startsWith('Floor') || child.name.startsWith('Tile_') || child.name.startsWith('HFloorStrip')) {
          child.visible = false
        }
        
        // Make keyboard and mouse black
        if (child.name.toLowerCase().includes('keyboard') || child.name.toLowerCase().includes('mouse')) {
          if (child.material) {
            child.material = child.material.clone()
            child.material.color = new THREE.Color('#111111') // Dark base color
            child.material.emissive = new THREE.Color('#000000') // No emission
            child.material.emissiveIntensity = 0
            child.material.roughness = 0.8 // Matte finish
          }
        }
      }
    })

    // ------------------------------------------------------------------
    // OPTIMIZED PLATFORM REPLICATION
    // ------------------------------------------------------------------
    if (clonesGroupRef.current) {
      clonesGroupRef.current.clear()

      // Build a clean group containing only platform elements to calculate bounding box
      const basePlatform = new THREE.Group()
      const meshesToInstance: THREE.Mesh[] = []

      scene.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          const n = child.name
          if (n.startsWith('RackL') || n.startsWith('RackR') || 
              n.startsWith('Tile_') || n.startsWith('Floor') || 
              n.startsWith('HFloorStrip') || n.startsWith('LED_Rack') || 
              n.startsWith('PDU_') || n.startsWith('Vent_')) {
            basePlatform.add(child.clone())
            meshesToInstance.push(child)
          }
        }
      })

      // Calculate precise offsets using the bounding box of the platform elements
      const platformBox = new THREE.Box3().setFromObject(basePlatform)
      const size = platformBox.getSize(new THREE.Vector3())
      console.log(`[BBOX] Platform Size: X=${size.x}, Y=${size.y}, Z=${size.z}`)
      
      const xOffset = size.x
      const zOffset = size.z

      // Create a massive floor grid (left/right and backwards) 
      // Since we use InstancedMesh, we can afford a large grid, but too large causes excessive vertex processing.
      // Reduced from (-2..2, -3..4) => 40 instances to (-1..1, -2..2) => 15 instances to fix extreme lag.
      const grid: {x: number, z: number}[] = []
      
      for (let x = -1; x <= 1; x++) {
        for (let z = -2; z <= 2; z++) {
          if (x === 0 && z === 0) continue // Skip the origin, it's rendered by the original scene
          grid.push({ x, z })
        }
      }

      // Clear previous instances to prevent memory leaks on re-renders / HMR
      if (clonesGroupRef.current) {
        clonesGroupRef.current.clear()
      }

      const dummy = new THREE.Object3D()

      meshesToInstance.forEach((mesh) => {
        // Skip creating instanced meshes for the ugly physical floor 
        // We still kept them in `basePlatform` so the replication spacing/bounding box is mathematically perfect.
        const isFloor = mesh.name.startsWith('Floor') || mesh.name.startsWith('Tile_') || mesh.name.startsWith('HFloorStrip')
        if (isFloor) return
        
        // Create an InstancedMesh for each unique geometry+material
        const instancedMesh = new THREE.InstancedMesh(
          mesh.geometry, 
          mesh.material, 
          grid.length
        )

        grid.forEach((pos, i) => {
          // Keep original transform relative to scene
          dummy.position.copy(mesh.position)
          dummy.rotation.copy(mesh.rotation)
          dummy.scale.copy(mesh.scale)

          // Add our grid offsets
          dummy.position.x += pos.x * xOffset
          dummy.position.z += pos.z * zOffset
          
          dummy.updateMatrix()
          instancedMesh.setMatrixAt(i, dummy.matrix)
        })

        instancedMesh.instanceMatrix.needsUpdate = true
        clonesGroupRef.current!.add(instancedMesh)
      })
    }
  }, [scene, screenNames])

  // Animate all screens
  useFrame((state) => {
    if (groupRef.current) {
      groupRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 0.3) * 0.05
    }

    const time = state.clock.elapsedTime

    // Animate small screens
    screensRef.current.forEach((screen) => {
      renderCodeCanvas(screen.canvas, screen.config.lines, time * screen.config.speed, screen.config)
      screen.texture.needsUpdate = true
    })

    // Animate big screen
    renderDashboard(bigScreenData.canvas, BIG_SCREEN_CONFIG.lines, time * BIG_SCREEN_CONFIG.speed, BIG_SCREEN_CONFIG)
    bigScreenData.texture.needsUpdate = true
  })

  return (
    <group ref={groupRef} position={position} rotation={rotation} scale={scale}>
      <primitive object={scene} />
      <group ref={clonesGroupRef} />

      {/* Big screen as a simple plane child perfectly aligned to the hidden screen frame */}
      {bigScreenPos && bigScreenSize && (
        <mesh position={bigScreenPos}>
          <planeGeometry args={[bigScreenSize[0], bigScreenSize[1]]} />
          <meshBasicMaterial map={bigScreenData.texture} toneMapped={false} transparent opacity={0.95} side={THREE.DoubleSide} />
        </mesh>
      )}

      {/* Neon Light Poles Flanking the Big Screen */}
      {/* Left Screen Pole */}
      <group position={[-3.0, 1.8, -3.5]}>
        {/* Core */}
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 5, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Glow */}
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 5.1, 8]} />
          <meshStandardMaterial color="#00e5ff" emissive="#00e5ff" emissiveIntensity={3} transparent opacity={0.8} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      
      {/* Right Screen Pole */}
      <group position={[3.0, 1.8, -3.5]}>
        {/* Core */}
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 5, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        {/* Glow */}
        <mesh position={[0, 2.5, 0]}>
          <cylinderGeometry args={[0.08, 0.08, 5.1, 8]} />
          <meshStandardMaterial color="#2979ff" emissive="#2979ff" emissiveIntensity={3} transparent opacity={0.8} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>

    </group>
  )
}

useGLTF.preload('/models/server_room.glb')
