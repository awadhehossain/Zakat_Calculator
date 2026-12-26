import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Suspense, use, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { DoubleSide, Group, MathUtils, NoToneMapping, PerspectiveCamera, PMREMGenerator } from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import type { Phase } from '../../../store/giving'
import type { Mode } from '../../../store/settings'
import { Giving } from './Giving'
import { BOX, MAN, placeCamera, SLOTS, TURN } from './layout'
import { DrawnMan, ModelMan } from './Man'
import { Pile, type PileItem } from './Pile'
import { rugTexture, shadowTexture, takaTexture } from './textures'

const LIGHT = {
  light: { sky: '#fff7e8', ground: '#d2b48c', fill: 1.15, sun: '#ffeccc', sunPower: 1.75, room: 0.2 },
  dark: { sky: '#b9c4ff', ground: '#5a4a7c', fill: 1.05, sun: '#e4eaff', sunPower: 1.45, room: 0.2 },
} as const

function Setup({ mode, onReady }: { mode: Mode; onReady: () => void }) {
  const { gl, scene, camera, size, invalidate } = useThree()
  const frames = useRef(0)

  useEffect(() => {
    placeCamera(camera as PerspectiveCamera)
    invalidate()
  }, [camera, size, invalidate])

  // Soft reflections for the gold and silver, made on the device without any download
  useEffect(() => {
    const maker = new PMREMGenerator(gl)
    const room = maker.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = room.texture
    invalidate()
    return () => {
      scene.environment = null
      room.dispose()
      maker.dispose()
    }
  }, [gl, scene, invalidate])
  useEffect(() => {
    scene.environmentIntensity = LIGHT[mode].room
    invalidate()
  }, [mode, scene, invalidate])

  // Report once something has really been drawn
  useFrame(() => {
    if (frames.current > 2) return
    frames.current++
    if (frames.current === 3) onReady()
    else invalidate()
  })
  return null
}

/** Lowers the sharpness on slow devices, and gives up on 3D when even that is not enough. */
function KeepSmooth({ onTooSlow }: { onTooSlow: () => void }) {
  const setDpr = useThree((s) => s.setDpr)
  const watch = useRef({ time: 0, frames: 0, level: 0, warm: 0 })
  useFrame((_, delta) => {
    const w = watch.current
    if (delta > 0.4) return // the tab was in the background
    if ((w.warm += delta) < 1.5) return // shaders are still being prepared
    w.time += delta
    if (++w.frames < 45) return
    const average = w.time / w.frames
    w.time = w.frames = 0
    if (average < 1 / 40) return
    const steps = [1.5, 1, 0.75].filter((s) => s < Math.min(devicePixelRatio, 2))
    if (w.level < steps.length) setDpr(steps[w.level++]!)
    else if (average > 1 / 18) onTooSlow()
  })
  return null
}

function Rug() {
  const top = use(rugTexture())
  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.06}>
        <planeGeometry args={[6.9, 6.9]} />
        <meshBasicMaterial map={shadowTexture()} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      <mesh position-y={-0.027} receiveShadow>
        <cylinderGeometry args={[3.02, 3.02, 0.05, 72, 1, true]} />
        <meshStandardMaterial color="#5a1719" roughness={1} side={DoubleSide} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[6.3, 6.3]} />
        <meshStandardMaterial map={top} roughness={1} alphaTest={0.4} />
      </mesh>
    </>
  )
}

/** Turns with a sideways drag, and shows its depth with one slow sway at the start. */
function Turntable({ still, backdrop, children }: { still: boolean; backdrop: RefObject<HTMLElement | null>; children: React.ReactNode }) {
  const group = useRef<Group>(null)
  const { gl, invalidate } = useThree()
  const aim = useRef(0)
  const touched = useRef(false)
  const since = useRef(0)

  useEffect(() => {
    const area = gl.domElement
    let from: { x: number; angle: number } | null = null
    const down = (e: PointerEvent) => {
      from = { x: e.clientX, angle: aim.current }
      area.setPointerCapture(e.pointerId)
    }
    const drag = (e: PointerEvent) => {
      if (!from) return
      touched.current = true
      aim.current = MathUtils.clamp(from.angle + ((e.clientX - from.x) / area.clientWidth) * 1.6, TURN.min, TURN.max)
      invalidate()
    }
    const up = () => { from = null }
    area.addEventListener('pointerdown', down)
    area.addEventListener('pointermove', drag)
    area.addEventListener('pointerup', up)
    area.addEventListener('pointercancel', up)
    return () => {
      area.removeEventListener('pointerdown', down)
      area.removeEventListener('pointermove', drag)
      area.removeEventListener('pointerup', up)
      area.removeEventListener('pointercancel', up)
    }
  }, [gl, invalidate])

  useFrame((_, delta) => {
    if (!group.current) return
    const step = Math.min(delta, 0.05)
    since.current += step
    const sway = still || touched.current || since.current > 5 ? 0 : Math.sin((since.current / 5) * Math.PI * 2) * 0.13
    const goal = aim.current + sway
    const next = still ? goal : MathUtils.damp(group.current.rotation.y, goal, 7, step)
    if (Math.abs(next - group.current.rotation.y) < 1e-5) return
    group.current.rotation.y = next
    // The far scenery follows a little, which gives the picture its depth.
    if (backdrop.current) backdrop.current.style.transform = `translateX(${(-next * 3.2).toFixed(3)}%)`
  })
  return <group ref={group}>{children}</group>
}

interface Props {
  mode: Mode
  items: PileItem[]
  stones: number
  phase: Phase
  run: number
  share: number
  still: boolean
  running: boolean
  backdrop: RefObject<HTMLElement | null>
  onReady: () => void
  onFail: () => void
}

function World({ mode, items, stones, phase, run, share, still, backdrop, onReady, onFail }: Omit<Props, 'running'>) {
  const taka = use(takaTexture())
  const [greeting, setGreeting] = useState(0)
  const [glance, setGlance] = useState(0)
  const count = useRef(items.length)
  const light = LIGHT[mode]

  useEffect(() => {
    const newest = items.at(-1)
    if (items.length > count.current && newest) setGlance(Math.sign(SLOTS[newest.id][0]) * (1 + items.length * 0.001))
    count.current = items.length
  }, [items])

  const tap = (e: ThreeEvent<MouseEvent>) => {
    if (e.delta < 6) setGreeting((n) => n + 1)
  }
  const man = { greeting, glance, still, thankful: phase === 'quiet' || phase === 'barakah' || phase === 'verse' }
  const ids = useMemo(() => items.map((i) => i.id), [items])

  return (
    <>
      <hemisphereLight args={[light.sky, light.ground, light.fill]} />
      <directionalLight color={light.sun} intensity={light.sunPower} position={[-4.5, 7.5, 6]} castShadow shadow-mapSize={[1024, 1024]} shadow-radius={5} shadow-bias={-0.0004} shadow-normalBias={0.03}>
        <orthographicCamera attach="shadow-camera" args={[-4, 4, 4.6, -3.4, 2, 20]} />
      </directionalLight>
      {mode === 'dark' && <pointLight color="#ffb65c" intensity={16} distance={9} position={[3.6, 3.4, 2.6]} />}
      <Turntable still={still} backdrop={backdrop}>
        <Rug />
        <group position={[MAN.x, 0, MAN.z]} onClick={tap}>
          {__CHARACTER_MODEL__ ? <Suspense fallback={<DrawnMan {...man} />}><ModelMan {...man} /></Suspense> : <DrawnMan {...man} />}
        </group>
        <Pile items={items} stones={stones} share={share} still={still} taka={taka} />
        <Giving phase={phase} run={run} items={ids} still={still} />
      </Turntable>
      <Setup mode={mode} onReady={onReady} />
      {!still && <KeepSmooth onTooSlow={onFail} />}
    </>
  )
}

export default function Stage3D({ running, ...world }: Props) {
  const { still, onFail } = world
  return (
    <Canvas
      aria-hidden
      shadows="percentage"
      dpr={[1, 2]}
      frameloop={!running ? 'never' : still ? 'demand' : 'always'}
      camera={{ manual: true } as never}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance', toneMapping: NoToneMapping }}
      style={{ position: 'absolute', left: `${((BOX.left - 0) / 600) * 100}%`, top: `${((BOX.top - 100) / 474) * 100}%`, width: `${(BOX.width / 600) * 100}%`, height: `${(BOX.height / 474) * 100}%`, touchAction: 'pan-y' }}
      className="cursor-grab active:cursor-grabbing"
      onCreated={({ camera, gl }) => {
        placeCamera(camera as PerspectiveCamera)
        gl.domElement.addEventListener('webglcontextlost', onFail)
      }}
    >
      <Suspense fallback={null}><World {...world} /></Suspense>
    </Canvas>
  )
}
