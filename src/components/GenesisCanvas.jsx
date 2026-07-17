import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { useEffect, useMemo, useRef, useState } from 'react'
import * as THREE from 'three'

const POINT_COUNT = 1600
const STAGE_COUNT = 7

function seededRandom(seed) {
  const value = Math.sin(seed * 12.9898 + 78.233) * 43758.5453
  return value - Math.floor(value)
}

function fibonacciDirection(index, count) {
  const y = 1 - (index / Math.max(1, count - 1)) * 2
  const radius = Math.sqrt(Math.max(0, 1 - y * y))
  const theta = Math.PI * (3 - Math.sqrt(5)) * index
  return new THREE.Vector3(Math.cos(theta) * radius, y, Math.sin(theta) * radius)
}

function createStagePositions(count) {
  const stages = Array.from({ length: STAGE_COUNT }, () => new Float32Array(count * 3))
  const clusterCenters = [
    new THREE.Vector3(-1.15, 0.7, 0.1),
    new THREE.Vector3(0.05, 1.05, -0.35),
    new THREE.Vector3(1.18, 0.45, 0.05),
    new THREE.Vector3(-0.62, -0.92, 0.28),
    new THREE.Vector3(0.88, -0.78, -0.18),
  ]
  const branchCount = 22

  for (let i = 0; i < count; i += 1) {
    const i3 = i * 3
    const r1 = seededRandom(i + 1)
    const r2 = seededRandom(i + 101)
    const r3 = seededRandom(i + 999)
    const direction = fibonacciDirection(i, count)

    // 00: a compressed, breathing seed.
    const seedRadius = 0.035 + Math.pow(r1, 3) * 0.16
    stages[0][i3] = direction.x * seedRadius
    stages[0][i3 + 1] = direction.y * seedRadius
    stages[0][i3 + 2] = direction.z * seedRadius

    // 01: a deliberate architectural lattice.
    const latticeRadius = 1.08 + Math.round(r2 * 3) * 0.055
    stages[1][i3] = direction.x * latticeRadius
    stages[1][i3 + 1] = direction.y * latticeRadius
    stages[1][i3 + 2] = direction.z * latticeRadius

    // 02: radial branches growing from the structured core.
    const branch = i % branchCount
    const step = Math.floor(i / branchCount) / Math.max(1, Math.floor(count / branchCount) - 1)
    const branchDirection = fibonacciDirection(branch, branchCount)
    const branchLength = 0.34 + step * 1.62
    const curl = Math.sin(step * Math.PI * 3 + branch) * 0.11 * step
    stages[2][i3] = branchDirection.x * branchLength + curl * branchDirection.y
    stages[2][i3 + 1] = branchDirection.y * branchLength + Math.cos(step * 5 + branch) * 0.08 * step
    stages[2][i3 + 2] = branchDirection.z * branchLength - curl * branchDirection.x

    // 03: one form becomes several independent worlds.
    const cluster = i % clusterCenters.length
    const localDirection = fibonacciDirection(Math.floor(i / clusterCenters.length), Math.ceil(count / clusterCenters.length))
    const localRadius = 0.25 + r3 * 0.19
    stages[3][i3] = clusterCenters[cluster].x + localDirection.x * localRadius
    stages[3][i3 + 1] = clusterCenters[cluster].y + localDirection.y * localRadius
    stages[3][i3 + 2] = clusterCenters[cluster].z + localDirection.z * localRadius

    // 04: a looser, human grove returning toward one centre.
    const groveCenter = clusterCenters[cluster].clone().multiplyScalar(0.42)
    const groveRadius = 0.42 + r2 * 0.32
    stages[4][i3] = groveCenter.x + localDirection.x * groveRadius
    stages[4][i3 + 1] = groveCenter.y + localDirection.y * groveRadius * 1.12
    stages[4][i3 + 2] = groveCenter.z + localDirection.z * groveRadius

    // 05: a resolved, faceted crystal.
    const facet = 0.94 + Math.round((Math.abs(direction.x) + Math.abs(direction.y * 1.2) + Math.abs(direction.z)) * 2) * 0.075
    stages[5][i3] = direction.x * facet
    stages[5][i3 + 1] = direction.y * facet * 1.16
    stages[5][i3 + 2] = direction.z * facet

    // 06: an open aperture / invitation.
    const angle = (i / count) * Math.PI * 2 * 13
    const tubeAngle = r1 * Math.PI * 2
    const majorRadius = 1.06 + Math.cos(tubeAngle) * 0.15
    stages[6][i3] = Math.cos(angle) * majorRadius
    stages[6][i3 + 1] = Math.sin(angle) * majorRadius
    stages[6][i3 + 2] = Math.sin(tubeAngle) * 0.18 + (r2 - 0.5) * 0.08
  }

  return stages
}

const vertexShader = `
  uniform float uTime;
  uniform float uProgress;
  uniform float uPixelRatio;
  attribute vec3 aStage0;
  attribute vec3 aStage1;
  attribute vec3 aStage2;
  attribute vec3 aStage3;
  attribute vec3 aStage4;
  attribute vec3 aStage5;
  attribute vec3 aStage6;
  varying float vEnergy;
  varying float vDepth;

  vec3 stagePosition(float stage) {
    if (stage < 0.5) return aStage0;
    if (stage < 1.5) return aStage1;
    if (stage < 2.5) return aStage2;
    if (stage < 3.5) return aStage3;
    if (stage < 4.5) return aStage4;
    if (stage < 5.5) return aStage5;
    return aStage6;
  }

  void main() {
    float story = clamp(uProgress * 6.0, 0.0, 6.0);
    float stage = floor(story);
    float blend = smoothstep(0.05, 0.95, fract(story));
    vec3 from = stagePosition(stage);
    vec3 to = stagePosition(min(6.0, stage + 1.0));
    vec3 pos = mix(from, to, blend);

    float breath = sin(uTime * 1.3 + length(pos) * 4.0) * 0.018;
    pos += normalize(pos + vec3(0.0001)) * breath;

    vec4 modelPosition = modelMatrix * vec4(pos, 1.0);
    vec4 viewPosition = viewMatrix * modelPosition;
    gl_Position = projectionMatrix * viewPosition;

    float pointSeed = dot(position.xy, vec2(91.7, 47.3)) + position.z * 63.1;
    float pulse = 0.5 + 0.5 * sin(uTime * 2.0 + pointSeed);
    gl_PointSize = (2.2 + pulse * 2.0) * uPixelRatio * (5.2 / max(1.0, -viewPosition.z));
    vEnergy = pulse * 0.45 + blend * 0.25 + 0.2;
    vDepth = clamp((-viewPosition.z - 2.0) / 5.0, 0.0, 1.0);
  }
`

const fragmentShader = `
  varying float vEnergy;
  varying float vDepth;

  void main() {
    vec2 point = gl_PointCoord - vec2(0.5);
    float distanceToCenter = length(point);
    if (distanceToCenter > 0.5) discard;

    float core = 1.0 - smoothstep(0.06, 0.5, distanceToCenter);
    float halo = (1.0 - smoothstep(0.18, 0.5, distanceToCenter)) * 0.4;
    vec3 pine = vec3(0.18, 0.29, 0.24);
    vec3 brass = vec3(0.79, 0.66, 0.46);
    vec3 color = mix(pine, brass, vEnergy);
    color = mix(color, vec3(0.92, 0.95, 0.91), vDepth * 0.28);
    gl_FragColor = vec4(color, core * 0.88 + halo);
  }
`

function ParticleForm({ progressRef, reducedMotion }) {
  const pointsRef = useRef()
  const wireRef = useRef()
  const branchRef = useRef()
  const crystalRef = useRef()
  const portalRef = useRef()
  const satellitesRef = useRef()
  const smoothProgress = useRef(0)
  const { camera, pointer: canvasPointer } = useThree()

  const stages = useMemo(() => createStagePositions(POINT_COUNT), [])
  const geometry = useMemo(() => {
    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.BufferAttribute(stages[0], 3))
    stages.forEach((positions, index) => {
      buffer.setAttribute(`aStage${index}`, new THREE.BufferAttribute(positions, 3))
    })
    return buffer
  }, [stages])

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uProgress: { value: 0 },
    uPixelRatio: { value: Math.min(window.devicePixelRatio, 1.75) },
  }), [])

  const branchGeometry = useMemo(() => {
    const positions = []
    const branches = 18
    const steps = 22
    for (let branch = 0; branch < branches; branch += 1) {
      const direction = fibonacciDirection(branch, branches)
      for (let step = 0; step < steps - 1; step += 1) {
        const t1 = step / (steps - 1)
        const t2 = (step + 1) / (steps - 1)
        const point = (t) => new THREE.Vector3(
          direction.x * (0.28 + t * 1.58) + Math.sin(t * 8 + branch) * 0.045,
          direction.y * (0.28 + t * 1.58) + Math.cos(t * 6 + branch) * 0.045,
          direction.z * (0.28 + t * 1.58),
        )
        positions.push(...point(t1).toArray(), ...point(t2).toArray())
      }
    }
    const buffer = new THREE.BufferGeometry()
    buffer.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
    return buffer
  }, [])

  useFrame((state, delta) => {
    const target = reducedMotion ? Math.round(progressRef.current * 6) / 6 : progressRef.current
    smoothProgress.current = reducedMotion
      ? target
      : THREE.MathUtils.damp(smoothProgress.current, target, 5, delta)
    const p = smoothProgress.current
    const stage = p * 6
    const pointerX = reducedMotion ? 0 : canvasPointer.x
    const pointerY = reducedMotion ? 0 : canvasPointer.y

    uniforms.uTime.value = reducedMotion ? 0 : state.clock.elapsedTime
    uniforms.uProgress.value = p

    if (pointsRef.current) {
      pointsRef.current.rotation.y = reducedMotion ? 0 : state.clock.elapsedTime * 0.075 + pointerX * 0.09
      pointsRef.current.rotation.x = reducedMotion ? 0 : Math.sin(state.clock.elapsedTime * 0.18) * 0.06 + pointerY * 0.06
    }

    const wireOpacity = Math.max(0, 1 - Math.abs(stage - 1.25) / 1.1) * 0.24
    if (wireRef.current) {
      wireRef.current.material.opacity = wireOpacity
      if (!reducedMotion) {
        wireRef.current.rotation.x += delta * 0.06
        wireRef.current.rotation.y -= delta * 0.09
      }
      wireRef.current.scale.setScalar(0.88 + Math.min(1, Math.max(0, stage - 0.25)) * 0.12)
    }

    if (branchRef.current) {
      branchRef.current.material.opacity = Math.max(0, 1 - Math.abs(stage - 2.15) / 0.9) * 0.22
      branchRef.current.rotation.y = reducedMotion ? 0 : state.clock.elapsedTime * 0.035
    }

    const crystalOpacity = Math.max(0, 1 - Math.abs(stage - 5.05) / 0.78) * 0.2
    if (crystalRef.current) {
      crystalRef.current.material.opacity = crystalOpacity
      if (!reducedMotion) {
        crystalRef.current.rotation.y += delta * 0.11
        crystalRef.current.rotation.z += delta * 0.025
      }
    }

    const portalAmount = THREE.MathUtils.smoothstep(stage, 5.35, 6)
    if (portalRef.current) {
      portalRef.current.material.opacity = portalAmount * 0.48
      portalRef.current.rotation.z = reducedMotion ? 0 : state.clock.elapsedTime * 0.05
      portalRef.current.scale.setScalar(0.6 + portalAmount * 0.55)
    }

    if (satellitesRef.current) {
      const visibility = Math.max(0, 1 - Math.abs(stage - 3.2) / 0.85)
      satellitesRef.current.children.forEach((child, index) => {
        child.material.opacity = visibility * 0.15
        if (!reducedMotion) {
          child.rotation.x += delta * (0.08 + index * 0.02)
          child.rotation.y -= delta * (0.1 + index * 0.015)
        }
      })
    }

    const cameraDepth = reducedMotion ? 4.4 : 4.4 - Math.max(0, stage - 5.2) * 0.28
    const cameraX = reducedMotion ? 0 : Math.sin(stage * 0.72) * 0.16 + pointerX * 0.08
    const cameraY = reducedMotion ? 0 : Math.cos(stage * 0.55) * 0.1 + pointerY * 0.06
    camera.position.x = THREE.MathUtils.damp(camera.position.x, cameraX, 3, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, cameraY, 3, delta)
    camera.position.z = THREE.MathUtils.damp(camera.position.z, cameraDepth, 3, delta)
    camera.lookAt(0, 0, 0)
  })

  return (
    <group>
      <points ref={pointsRef} geometry={geometry}>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          uniforms={uniforms}
          transparent
          depthWrite={false}
          blending={THREE.NormalBlending}
        />
      </points>

      <mesh ref={wireRef}>
        <icosahedronGeometry args={[1.12, 2]} />
        <meshBasicMaterial color="#2e4a3d" wireframe transparent opacity={0} depthWrite={false} />
      </mesh>

      <lineSegments ref={branchRef} geometry={branchGeometry}>
        <lineBasicMaterial color="#7c8b99" transparent opacity={0} depthWrite={false} />
      </lineSegments>

      <group ref={satellitesRef}>
        {[
          [-1.15, 0.7, 0.1], [0.05, 1.05, -0.35], [1.18, 0.45, 0.05], [-0.62, -0.92, 0.28], [0.88, -0.78, -0.18],
        ].map((position, index) => (
          <mesh key={position.join('-')} position={position} scale={0.36 + index * 0.012}>
            <icosahedronGeometry args={[1, index % 2]} />
            <meshBasicMaterial color={index % 2 ? '#c9a876' : '#2e4a3d'} wireframe transparent opacity={0} depthWrite={false} />
          </mesh>
        ))}
      </group>

      <mesh ref={crystalRef}>
        <icosahedronGeometry args={[1.03, 1]} />
        <meshPhysicalMaterial
          color="#d9e3da"
          roughness={0.1}
          metalness={0.18}
          transmission={0.35}
          thickness={1.2}
          transparent
          opacity={0}
          depthWrite={false}
        />
      </mesh>

      <mesh ref={portalRef}>
        <torusGeometry args={[1.06, 0.025, 8, 128]} />
        <meshBasicMaterial color="#c9a876" transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  )
}

function Atmosphere() {
  const stars = useMemo(() => {
    const positions = new Float32Array(240 * 3)
    for (let i = 0; i < 240; i += 1) {
      const radius = 2.3 + seededRandom(i) * 2.4
      const direction = fibonacciDirection(i, 240)
      positions[i * 3] = direction.x * radius
      positions[i * 3 + 1] = direction.y * radius
      positions[i * 3 + 2] = direction.z * radius
    }
    return positions
  }, [])

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" array={stars} count={stars.length / 3} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial color="#7c8b99" size={0.012} transparent opacity={0.28} depthWrite={false} />
    </points>
  )
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas')
    return Boolean(window.WebGLRenderingContext && (canvas.getContext('webgl2') || canvas.getContext('webgl')))
  } catch {
    return false
  }
}

export default function GenesisCanvas({ progressRef }) {
  const [reducedMotion, setReducedMotion] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [webglSupported] = useState(
    () => typeof document !== 'undefined' && detectWebGL(),
  )

  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updatePreference = (event) => setReducedMotion(event.matches)
    media.addEventListener('change', updatePreference)
    return () => media.removeEventListener('change', updatePreference)
  }, [])

  if (!webglSupported) {
    return (
      <div className="static-genesis">
        <span className="static-genesis-core" />
        <span className="static-genesis-orbit static-genesis-orbit-one" />
        <span className="static-genesis-orbit static-genesis-orbit-two" />
      </div>
    )
  }

  return (
    <Canvas
      camera={{ position: [0, 0, 4.4], fov: 44, near: 0.1, far: 100 }}
      dpr={[1, 1.75]}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
    >
      <ambientLight intensity={1.5} />
      <directionalLight position={[3, 4, 5]} intensity={2.1} color="#f4ead8" />
      <pointLight position={[-3, -2, 2]} intensity={7} distance={8} color="#b7d2bd" />
      <ParticleForm progressRef={progressRef} reducedMotion={reducedMotion} />
      <Atmosphere />
    </Canvas>
  )
}
