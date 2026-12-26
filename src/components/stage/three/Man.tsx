import { useFrame, useLoader, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef } from 'react'
import { AnimationMixer, Box3, Group, LoopOnce, LoopRepeat, MathUtils, Mesh, Quaternion, Vector3, type AnimationAction } from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { bodyShape, CHEEKS, ELBOW, eyesShape, forearmShape, HEAD_AT, headShape, HEART_HAND, REST_ELBOW, REST_HAND, restForearmShape, teethShape } from './manShapes'

export const MODEL_URL = `${import.meta.env.BASE_URL}models/character.glb`
const HEIGHT = 3.72

interface Props {
  /** Changes when he should wave */
  greeting: number
  /** Side of the newest item, so he can glance at it: -1 left, 1 right, 0 nothing */
  glance: number
  /** Hand on his heart, head bowed */
  thankful: boolean
  still: boolean
}

const HANGING = new Quaternion()
const ON_HEART = new Quaternion().setFromUnitVectors(new Vector3(...REST_HAND).normalize(), new Vector3(...HEART_HAND).normalize())

const Matte = () => <meshStandardMaterial vertexColors roughness={0.82} />

export function DrawnMan({ greeting, glance, thankful, still }: Props) {
  const body = useRef<Group>(null)
  const head = useRef<Group>(null)
  const eyes = useRef<Mesh>(null)
  const forearm = useRef<Group>(null)
  const resting = useRef<Group>(null)
  const thanks = useRef(0)
  const invalidate = useThree((s) => s.invalidate)
  const pointer = useRef({ x: 0, y: 0 })
  const waveLeft = useRef(0)
  const glanceLeft = useRef(0)

  useEffect(() => { waveLeft.current = 2.6 }, [greeting])
  useEffect(() => { if (glance) glanceLeft.current = 1.1 }, [glance])
  useEffect(() => {
    if (still) return
    const look = (e: PointerEvent) => {
      if (e.pointerType === 'mouse') pointer.current = { x: (e.clientX / innerWidth) * 2 - 0.6, y: (e.clientY / innerHeight) * 2 - 1 }
    }
    addEventListener('pointermove', look, { passive: true })
    return () => removeEventListener('pointermove', look)
  }, [still])

  useEffect(() => { invalidate() }, [thankful, invalidate])

  useFrame(({ clock }, delta) => {
    if (!body.current || !head.current || !eyes.current || !forearm.current || !resting.current) return
    thanks.current = still ? Number(thankful) : MathUtils.damp(thanks.current, Number(thankful), 3.2, Math.min(delta, 0.05))
    const bow = thanks.current
    resting.current.quaternion.slerpQuaternions(HANGING, ON_HEART, bow)
    if (still) {
      forearm.current.rotation.z = -2.75 * bow
      head.current.rotation.x = 0.2 * bow
      return
    }
    const step = Math.min(delta, 0.05)
    const time = clock.elapsedTime
    body.current.scale.y = 1 + Math.sin(time * 1.6) * 0.006

    waveLeft.current = Math.max(0, waveLeft.current - step)
    glanceLeft.current = Math.max(0, glanceLeft.current - step)
    const strength = Math.min(1, waveLeft.current * 2)
    const wave = Math.sin(time * 8.5) * 0.24 * strength + Math.sin(time * 1.3) * 0.025 * (1 - strength)
    forearm.current.rotation.z = MathUtils.lerp(wave, -2.75, bow)

    const turn = bow > 0.05 ? 0 : glanceLeft.current > 0 ? glance * 0.5 : pointer.current.x * 0.22
    const tilt = bow > 0.05 ? 0.2 * bow : glanceLeft.current > 0 ? 0.12 : pointer.current.y * 0.08
    head.current.rotation.y = MathUtils.damp(head.current.rotation.y, turn, 6, step)
    head.current.rotation.x = MathUtils.damp(head.current.rotation.x, tilt, 6, step)
    head.current.rotation.z = Math.sin(time * 0.8) * 0.015

    const blink = time % 4.6
    const lids = blink < 0.16 ? Math.max(0.08, Math.abs(blink - 0.08) / 0.08) : 1
    eyes.current.scale.y = Math.min(lids, 1 - 0.9 * bow)
  })

  return (
    <group ref={body}>
      <mesh geometry={bodyShape()} castShadow receiveShadow><Matte /></mesh>
      <group ref={resting} position={REST_ELBOW}>
        <mesh geometry={restForearmShape()} castShadow receiveShadow><Matte /></mesh>
      </group>
      <group ref={forearm} position={ELBOW}>
        <mesh geometry={forearmShape()} castShadow><Matte /></mesh>
      </group>
      <group ref={head} position={HEAD_AT}>
        <mesh geometry={headShape()} castShadow receiveShadow><Matte /></mesh>
        <mesh geometry={teethShape()}><meshBasicMaterial color="#fffaf2" /></mesh>
        <mesh ref={eyes} geometry={eyesShape()}><meshStandardMaterial vertexColors roughness={0.25} /></mesh>
        {CHEEKS.map(({ at, turn }) => (
          <mesh key={at[0]} position={at} rotation={turn}>
            <circleGeometry args={[0.095, 24]} />
            <meshBasicMaterial color="#e07f5f" transparent opacity={0.3} depthWrite={false} polygonOffset polygonOffsetFactor={-4} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** Used instead of the drawn man when public/models/character.glb exists. Clips named "wave" and "idle" are played. */
export function ModelMan({ greeting, still }: Props) {
  const { scene, animations } = useLoader(GLTFLoader, MODEL_URL)
  const invalidate = useThree((s) => s.invalidate)
  const mixer = useMemo(() => new AnimationMixer(scene), [scene])

  const fit = useMemo(() => {
    scene.traverse((o) => { if (o instanceof Mesh) o.castShadow = o.receiveShadow = true })
    const bounds = new Box3().setFromObject(scene)
    const size = bounds.getSize(new Vector3())
    const middle = bounds.getCenter(new Vector3())
    const scale = HEIGHT / (size.y || 1)
    return { scale, position: new Vector3(-middle.x, -bounds.min.y, -middle.z).multiplyScalar(scale) }
  }, [scene])

  const clip = (name: string): AnimationAction | null => {
    const found = animations.find((a) => a.name.toLowerCase().includes(name))
    return found ? mixer.clipAction(found) : null
  }
  useEffect(() => {
    if (still) return invalidate()
    clip('idle')?.setLoop(LoopRepeat, Infinity).play()
    clip('wave')?.reset().setLoop(LoopOnce, 1).fadeIn(0.2).play()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [greeting, still, mixer])
  useEffect(() => () => { mixer.stopAllAction() }, [mixer])
  useFrame((_, delta) => { if (!still) mixer.update(Math.min(delta, 0.05)) })

  return <primitive object={scene} scale={fit.scale} position={fit.position} />
}
