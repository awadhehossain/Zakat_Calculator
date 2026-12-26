import { useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Group, type Texture } from 'three'
import type { CategoryId } from '../../../lib/categories'
import { once } from './build'
import { itemShape, levelOf, rock, rockShape, scaleOf } from './itemShapes'
import { dropHeight, SLOTS, STONES } from './layout'

const GRAVITY = 15

/** Falls into place with a small bounce, and shrinks away when it is no longer wanted. */
function Falling({ at, scale, bump, gone, delay = 0, still, onGone, children }: {
  at: readonly [number, number, number]
  scale: number
  /** Changes when the thing grows, for a small hop */
  bump?: number
  gone: boolean
  delay?: number
  still: boolean
  onGone: () => void
  children: ReactNode
}) {
  const group = useRef<Group>(null)
  const invalidate = useThree((s) => s.invalidate)
  const drop = dropHeight(at[0])
  const move = useRef({ y: still ? 0 : drop, speed: 0, size: still ? 1 : 0.3, wait: delay })
  const firstBump = useRef(bump)

  useEffect(() => {
    if (bump === firstBump.current) return
    firstBump.current = bump
    if (!still) move.current.speed = 1.7
  }, [bump, still])

  useEffect(() => {
    if (!still) return
    if (gone) onGone()
    move.current = { y: 0, speed: 0, size: 1, wait: 0 }
    group.current?.position.setY(at[1])
    group.current?.scale.setScalar(scale)
    invalidate()
  }, [still, gone, scale, at, onGone, invalidate])

  useFrame((_, delta) => {
    const g = group.current
    if (!g || still) return
    const m = move.current
    const step = Math.min(delta, 0.033)
    if (m.wait > 0) m.wait -= step
    else {
      m.speed -= GRAVITY * step
      m.y += m.speed * step
      if (m.y <= 0) {
        m.y = 0
        m.speed = m.speed < -1.2 ? -m.speed * 0.32 : 0
      }
      m.size += ((gone ? 0 : 1) - m.size) * Math.min(1, step * (gone ? 14 : 9))
    }
    g.visible = m.wait <= 0
    g.position.y = at[1] + m.y
    const now = g.scale.x || 0.01
    const target = Math.max(0.001, scale * m.size)
    g.scale.setScalar(now + (target - now) * Math.min(1, step * 12))
    if (gone && m.size < 0.04) onGone()
  })

  return (
    <group ref={group} position={[at[0], at[1] + (still ? 0 : drop), at[2]]} scale={still ? scale : scale * 0.3} visible={still}>
      {children}
    </group>
  )
}

function Item({ id, size, taka }: { id: CategoryId; size: number; taka: Texture }) {
  const shape = itemShape(id, levelOf(size))
  return (
    <>
      {shape.matte && <mesh geometry={shape.matte} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={0.78} /></mesh>}
      {shape.metal && <mesh geometry={shape.metal} castShadow receiveShadow><meshStandardMaterial vertexColors metalness={0.35} roughness={0.42} envMapIntensity={1.1} /></mesh>}
      {shape.glass && <mesh geometry={shape.glass} renderOrder={2}><meshStandardMaterial color="#cdeeee" transparent opacity={0.24} roughness={0.08} metalness={0.1} depthWrite={false} /></mesh>}
      {shape.signs?.map(([x, y, z, s, color]) => (
        <mesh key={`${x}${y}`} position={[x, y, z]}>
          <planeGeometry args={[s, s]} />
          <meshBasicMaterial map={taka} color={color} transparent depthWrite={false} toneMapped={false} />
        </mesh>
      ))}
    </>
  )
}

export interface PileItem { id: CategoryId; size: number }

const stone = once(rockShape)
const GREYS = ['#8b8f96', '#7c8088', '#999da3', '#6f737b']

/** `share` is the part of its size the pile has now: a little less after giving, a little more in the scene of barakah. */
export function Pile({ items, stones, share, still, taka }: { items: PileItem[]; stones: number; share: number; still: boolean; taka: Texture }) {
  // Things that were just removed stay until they have shrunk away.
  const [shown, setShown] = useState<PileItem[]>(items)
  const all = useMemo(() => [...items, ...shown.filter((s) => !items.some((i) => i.id === s.id))], [items, shown])
  useEffect(() => { setShown((old) => [...items, ...old.filter((s) => !items.some((i) => i.id === s.id))]) }, [items])

  const [rocks, setRocks] = useState(stones)
  useEffect(() => { setRocks((old) => Math.max(old, stones)) }, [stones])

  return (
    <>
      {all.map(({ id, size }) => {
        const [x, z] = SLOTS[id]
        return (
          <Falling key={id} at={AT[id]} scale={scaleOf(id, size) * share} bump={size} gone={!items.some((i) => i.id === id)} still={still}
            onGone={() => setShown((old) => old.filter((s) => s.id !== id))}>
            <group rotation-y={-x * 0.05 + z * 0.02}><Item id={id} size={size} taka={taka} /></group>
          </Falling>
        )
      })}
      {Array.from({ length: Math.max(rocks, stones) }, (_, i) => (
        <Falling key={`rock${i}`} at={ROCK_AT[i]!} scale={rock(i).r} gone={i >= stones} delay={i * 0.07} still={still} onGone={() => setRocks(stones)}>
          <mesh geometry={stone()} rotation-y={i * 1.9} castShadow receiveShadow>
            <meshStandardMaterial color={GREYS[i % GREYS.length]} roughness={0.95} flatShading />
          </mesh>
        </Falling>
      ))}
    </>
  )
}

const AT = Object.fromEntries(Object.entries(SLOTS).map(([id, [x, z]]) => [id, [x, 0, z]])) as unknown as Record<CategoryId, readonly [number, number, number]>
const ROCK_AT = Array.from({ length: 9 }, (_, i) => {
  const { at } = rock(i)
  return [STONES[0] + at[0], at[1], STONES[1] + at[2]] as const
})
