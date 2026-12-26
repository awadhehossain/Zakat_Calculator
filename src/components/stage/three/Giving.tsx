import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { Color, CylinderGeometry, DoubleSide, Group, InstancedMesh, MathUtils, Mesh, MeshBasicMaterial, Object3D, PointLight, SphereGeometry, TorusGeometry, type Vector3Tuple } from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import type { CategoryId } from '../../../lib/categories'
import { TIMING, type Phase } from '../../../store/giving'
import { ball, box, join, once, tube, type Part } from './build'
import { BOX_AT, PLANT_AT, SLOTS } from './layout'
import { glowTexture } from './textures'

const LIGHTS = 64
const SPARKS = 34

const boxShape = once(() => join([
  { geometry: new RoundedBoxGeometry(0.62, 0.5, 0.46, 3, 0.05), color: '#0e6a54', at: [0, 0.27, 0] },
  { geometry: new RoundedBoxGeometry(0.68, 0.1, 0.52, 3, 0.035), color: '#0a4f3f', at: [0, 0.54, 0] },
  { geometry: box(0.34, 0.012, 0.07), color: '#04241c', at: [0, 0.594, 0] },
  { geometry: new TorusGeometry(0.115, 0.018, 8, 32, Math.PI * 1.45), color: '#f0c26a', at: [0, 0.29, 0.236], turn: [0, 0, 0.9] },
  { geometry: box(0.62, 0.022, 0.47), color: '#f0c26a', at: [0, 0.1, 0] },
]))

const potShape = once(() => join([
  { geometry: new CylinderGeometry(0.2, 0.15, 0.22, 24), color: '#b2643c', at: [0, 0.11, 0] },
  { geometry: new CylinderGeometry(0.225, 0.225, 0.06, 24), color: '#c47447', at: [0, 0.22, 0] },
  { geometry: new CylinderGeometry(0.185, 0.185, 0.02, 24), color: '#4a3021', at: [0, 0.25, 0] },
]))

/** Seven stems with grains, after the picture in Al-Baqarah 2:261 */
const plantShape = once(() => join(Array.from({ length: 7 }, (_, i): Part[] => {
  const a = (i / 7) * Math.PI * 2
  const out = i === 0 ? 0 : 0.3
  const tip: Vector3Tuple = [Math.sin(a) * out, 0.92 - (i % 3) * 0.1, Math.cos(a) * out * 0.7]
  return [
    { geometry: tube([[0, 0, 0], [tip[0] * 0.35, tip[1] * 0.55, tip[2] * 0.35], tip], 0.014, 6), color: '#4f9a4a' },
    ...Array.from({ length: 7 }, (_, k): Part => ({
      geometry: ball(0.03, 8), color: k % 2 ? '#f2c14b' : '#e3a92f',
      at: [tip[0] + (k % 2 ? 0.024 : -0.024), tip[1] - 0.08 + k * 0.034, tip[2]], scale: [0.85, 1.35, 0.85],
    })),
    { geometry: ball(0.1, 10), color: '#5fae52', at: [tip[0] * 0.55 + Math.cos(a) * 0.06, tip[1] * 0.42, tip[2] * 0.55], turn: [0.3, a, 0.7], scale: [0.28, 1.25, 0.1] },
  ]
}).flat()))

const chance = (seed: number) => {
  const x = Math.sin(seed * 127.1) * 43758.5453
  return x - Math.floor(x)
}
const smooth = (t: number) => { const x = Math.min(1, Math.max(0, t)); return x * x * (3 - 2 * x) }

interface Props { phase: Phase; run: number; items: CategoryId[]; still: boolean }

/** The giving moment: light goes from the pile into the box, then a calm, bright scene of barakah. */
export function Giving({ phase, run, items, still }: Props) {
  const invalidate = useThree((s) => s.invalidate)
  const lights = useRef<InstancedMesh>(null)
  const sparks = useRef<InstancedMesh>(null)
  const chest = useRef<Group>(null)
  const plant = useRef<Group>(null)
  const pot = useRef<Group>(null)
  const glow = useRef<Mesh>(null)
  const lamp = useRef<PointLight>(null)
  const time = useRef(0)
  const helper = useMemo(() => new Object3D(), [])
  const small = useMemo(() => new SphereGeometry(1, 10, 8), [])
  const gold = useMemo(() => new MeshBasicMaterial({ color: new Color('#ffc53d'), toneMapped: false }), [])
  const on = phase !== 'idle'
  const after = phase === 'barakah' || phase === 'verse'

  // Each light leaves one of the things in the pile. Those on the Kaaba's side stay low on their way.
  const paths = useMemo(() => Array.from({ length: LIGHTS }, (_, i) => {
    const [x, z] = items.length > 0 ? SLOTS[items[i % items.length]!] : [0.1, 1.2]
    return {
      from: [x + (chance(i) - 0.5) * 0.7, 0.35 + chance(i + 50) * 0.35, z + (chance(i + 90) - 0.5) * 0.4] as const,
      top: x < 0 ? 0.55 : 1.5 + chance(i + 130) * 0.9,
      start: (i / LIGHTS) * (TIMING.giving / 1000 - 1.5),
      size: 0.032 + chance(i + 170) * 0.03,
    }
  }), [items])

  useEffect(() => { time.current = 0; invalidate() }, [phase, run, invalidate])

  useFrame((_, delta) => {
    const step = Math.min(delta, 0.05)
    time.current += step
    const now = time.current
    const ease = still ? 1 : Math.min(1, step * 5)
    const towards = (group: Group | null, target: number) => {
      if (!group) return
      const size = MathUtils.lerp(group.scale.x, target, ease)
      group.scale.setScalar(Math.max(0.0001, size))
      group.visible = size > 0.01
    }
    towards(chest.current, on ? 1 : 0)
    towards(pot.current, after ? 1 : 0)
    if (plant.current) {
      const target = after ? (phase === 'verse' || still ? 1 : smooth((now - 0.5) / 3.2)) : 0
      plant.current.scale.setScalar(Math.max(0.0001, target))
    }
    if (glow.current) {
      const material = glow.current.material as MeshBasicMaterial
      material.opacity = MathUtils.lerp(material.opacity, after ? 0.75 : 0, still ? 1 : Math.min(1, step * 1.6))
      glow.current.visible = material.opacity > 0.01
    }
    if (lamp.current) lamp.current.intensity = MathUtils.lerp(lamp.current.intensity, after ? 7 : 0, still ? 1 : Math.min(1, step * 1.6))

    if (lights.current) {
      const moving = phase === 'giving' && !still
      lights.current.visible = moving
      if (moving) {
        paths.forEach((p, i) => {
          const t = (now - p.start) / 1.4
          const k = smooth(t)
          const shown = t > 0 && t < 1
          helper.position.set(
            MathUtils.lerp(p.from[0], BOX_AT[0], k),
            MathUtils.lerp(p.from[1], 0.6, k) + Math.sin(k * Math.PI) * p.top,
            MathUtils.lerp(p.from[2], BOX_AT[1], k),
          )
          helper.scale.setScalar(shown ? p.size * Math.min(1, t * 6, (1 - t) * 8 + 0.3) : 0.0001)
          helper.updateMatrix()
          lights.current!.setMatrixAt(i, helper.matrix)
        })
        lights.current.instanceMatrix.needsUpdate = true
      }
    }
    if (sparks.current) {
      sparks.current.visible = after && !still
      if (after && !still) {
        for (let i = 0; i < SPARKS; i++) {
          const life = (now * (0.16 + chance(i) * 0.12) + chance(i + 7)) % 1
          helper.position.set(0.7 + chance(i + 20) * 2, 0.1 + life * 2.6, -1.6 + chance(i + 40) * 3)
          helper.scale.setScalar(0.024 * Math.sin(life * Math.PI) + 0.0001)
          helper.updateMatrix()
          sparks.current.setMatrixAt(i, helper.matrix)
        }
        sparks.current.instanceMatrix.needsUpdate = true
      }
    }
  })

  return (
    <>
      <group ref={chest} position={[BOX_AT[0], 0, BOX_AT[1]]} rotation-y={-0.12} scale={0.0001} visible={false}>
        <mesh geometry={boxShape()} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.6} /></mesh>
      </group>
      <group ref={pot} position={[PLANT_AT[0], 0, PLANT_AT[1]]} scale={0.0001} visible={false}>
        <mesh geometry={potShape()} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.8} /></mesh>
        <group ref={plant} position-y={0.25} scale={0.0001}>
          <mesh geometry={plantShape()} castShadow><meshStandardMaterial vertexColors roughness={0.7} side={DoubleSide} /></mesh>
        </group>
      </group>
      <mesh ref={glow} rotation-x={-Math.PI / 2} position={[1.5, 0.015, 0]} visible={false}>
        <planeGeometry args={[4.4, 4.4]} />
        <meshBasicMaterial map={glowTexture()} transparent opacity={0} depthWrite={false} toneMapped={false} />
      </mesh>
      <pointLight ref={lamp} color="#ffd98a" intensity={0} distance={4.5} position={[2.1, 1.9, 1.5]} />
      <instancedMesh ref={lights} args={[small, gold, LIGHTS]} visible={false} frustumCulled={false} />
      <instancedMesh ref={sparks} args={[small, gold, SPARKS]} visible={false} frustumCulled={false} />
    </>
  )
}
