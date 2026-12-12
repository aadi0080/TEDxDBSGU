import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'

const TAU = Math.PI * 2

function seeded(index, offset = 0) {
  const value = Math.sin(index * 127.1 + offset * 311.7) * 43758.5453
  return value - Math.floor(value)
}

function useGlowTexture() {
  const texture = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = 128
    canvas.height = 128
    const ctx = canvas.getContext('2d')
    const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
    gradient.addColorStop(0, 'rgba(255,255,255,1)')
    gradient.addColorStop(0.25, 'rgba(255,255,255,.55)')
    gradient.addColorStop(0.65, 'rgba(255,255,255,.12)')
    gradient.addColorStop(1, 'rgba(255,255,255,0)')
    ctx.fillStyle = gradient
    ctx.fillRect(0, 0, 128, 128)
    const result = new THREE.CanvasTexture(canvas)
    result.colorSpace = THREE.SRGBColorSpace
    return result
  }, [])

  useEffect(() => () => texture.dispose(), [texture])
  return texture
}

function ParticleField({ count }) {
  const pointsRef = useRef(null)
  const texture = useGlowTexture()

  const { positions, colors } = useMemo(() => {
    const positionData = new Float32Array(count * 3)
    const colorData = new Float32Array(count * 3)
    const red = new THREE.Color('#EB0028')
    const cream = new THREE.Color('#F5E6D8')
    const maroon = new THREE.Color('#862424')

    for (let i = 0; i < count; i += 1) {
      const radius = 2 + seeded(i, 1) * 7
      const angle = seeded(i, 2) * TAU
      const height = (seeded(i, 3) - 0.5) * 8.5
      positionData[i * 3] = Math.cos(angle) * radius
      positionData[i * 3 + 1] = height
      positionData[i * 3 + 2] = Math.sin(angle) * radius - 2.2

      const mix = seeded(i, 4)
      const base = mix > 0.88 ? cream : mix > 0.5 ? red : maroon
      const brightness = 0.55 + seeded(i, 5) * 0.45
      colorData[i * 3] = base.r * brightness
      colorData[i * 3 + 1] = base.g * brightness
      colorData[i * 3 + 2] = base.b * brightness
    }
    return { positions: positionData, colors: colorData }
  }, [count])

  useFrame((_, delta) => {
    if (!pointsRef.current) return
    pointsRef.current.rotation.y += delta * 0.022
    pointsRef.current.rotation.z += delta * 0.005
  })

  return (
    <points ref={pointsRef} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        vertexColors
        size={0.085}
        sizeAttenuation
        transparent
        opacity={0.92}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  )
}

function GlassSphere({ position, scale, phase, lowPower }) {
  const sphereRef = useRef(null)
  const wireRef = useRef(null)
  const ringRef = useRef(null)

  useFrame((state, delta) => {
    const floatY = position[1] + Math.sin(state.clock.elapsedTime * 0.35 + phase) * 0.22
    if (sphereRef.current) {
      sphereRef.current.rotation.y += delta * 0.12
      sphereRef.current.rotation.x += delta * 0.035
      sphereRef.current.position.y = floatY
    }
    if (wireRef.current) {
      wireRef.current.rotation.copy(sphereRef.current?.rotation)
      wireRef.current.position.y = floatY
    }
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.08
      ringRef.current.rotation.x = 0.45 + Math.sin(state.clock.elapsedTime * 0.24 + phase) * 0.22
      ringRef.current.position.y = floatY
    }
  })

  const segments = lowPower ? 24 : 48
  return (
    <group scale={scale}>
      <mesh ref={sphereRef} position={position}>
        <sphereGeometry args={[1, segments, segments / 2]} />
        <meshPhysicalMaterial
          color="#862424"
          emissive="#EB0028"
          emissiveIntensity={0.26}
          metalness={0.38}
          roughness={0.08}
          clearcoat={1}
          clearcoatRoughness={0.16}
          transparent
          opacity={0.38}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh ref={wireRef} position={position} scale={1.008}>
        <sphereGeometry args={[1, segments / 2, segments / 4]} />
        <meshBasicMaterial color="#F5E6D8" wireframe transparent opacity={0.09} depthWrite={false} />
      </mesh>
      <mesh ref={ringRef} position={position} rotation={[0.5, 0.2, phase]} scale={1.42}>
        <torusGeometry args={[1, 0.012, 8, lowPower ? 64 : 128]} />
        <meshBasicMaterial color="#EB0028" transparent opacity={0.52} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

function GlassShard({ index, lowPower }) {
  const meshRef = useRef(null)
  const spec = useMemo(() => {
    const family = index % 4
    const side = index % 3 === 0 ? -1 : 1
    return {
      family,
      position: [side * (1.1 + seeded(index, 4) * 3.6), (seeded(index, 5) - 0.5) * 5.6, -1.5 - seeded(index, 6) * 4.6],
      rotation: [seeded(index, 7) * TAU, seeded(index, 8) * TAU, seeded(index, 9) * TAU],
      scale: 0.38 + seeded(index, 10) * (lowPower ? 0.42 : 0.68),
      speed: 0.06 + seeded(index, 11) * 0.08,
      phase: seeded(index, 12) * TAU,
    }
  }, [index, lowPower])

  useFrame((state, delta) => {
    const mesh = meshRef.current
    if (!mesh) return
    mesh.rotation.x += delta * spec.speed * 0.52
    mesh.rotation.y += delta * spec.speed
    mesh.position.y = spec.position[1] + Math.sin(state.clock.elapsedTime * spec.speed * 1.6 + spec.phase) * 0.2
  })

  const geometry = (key) => {
    if (spec.family === 0) return <icosahedronGeometry key={key} args={[1, 0]} />
    if (spec.family === 1) return <octahedronGeometry key={key} args={[1, 0]} />
    if (spec.family === 2) return <dodecahedronGeometry key={key} args={[1, 0]} />
    return <boxGeometry key={key} args={[1.35, 1.35, 1.35]} />
  }

  return (
    <group position={spec.position} rotation={spec.rotation} scale={spec.scale}>
      <mesh ref={meshRef}>
        {geometry('solid')}
        <meshPhysicalMaterial
          color="#862424"
          emissive="#EB0028"
          emissiveIntensity={0.3}
          metalness={0.2}
          roughness={0.12}
          clearcoat={0.95}
          clearcoatRoughness={0.2}
          transparent
          opacity={0.34}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <mesh scale={1.015}>
        {geometry('wire')}
        <meshBasicMaterial color="#F5E6D8" wireframe transparent opacity={0.11} depthWrite={false} />
      </mesh>
    </group>
  )
}

function LightRibbon({ index, lowPower }) {
  const meshRef = useRef(null)
  const texture = useGlowTexture()

  const geometry = useMemo(() => {
    const points = [
      new THREE.Vector3(-5.5, -1.5 + index * 0.6, -3 - index * 0.7),
      new THREE.Vector3(-2.2, 1.1 + index * 0.4, -4 - index * 0.6),
      new THREE.Vector3(1.2, -0.8 + index * 0.5, -3.4 - index * 0.8),
      new THREE.Vector3(4.8, 1.7 - index * 0.35, -4.6 - index * 0.5),
    ]
    const curve = new THREE.CatmullRomCurve3(points)
    return new THREE.TubeGeometry(curve, lowPower ? 48 : 110, 0.014, 6, false)
  }, [index, lowPower])

  useEffect(() => () => geometry.dispose(), [geometry])

  useFrame((state, delta) => {
    if (!meshRef.current) return
    meshRef.current.rotation.y += delta * (0.018 + index * 0.004)
    meshRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.18 + index) * 0.14
  })

  return (
    <mesh ref={meshRef} geometry={geometry}>
      <meshBasicMaterial
        map={texture}
        color={index % 2 ? '#F5E6D8' : '#EB0028'}
        transparent
        opacity={index % 2 ? 0.24 : 0.48}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </mesh>
  )
}

function DepthGrid({ lowPower }) {
  const gridRef = useRef(null)
  const grid = useMemo(() => {
    const helper = new THREE.GridHelper(30, lowPower ? 12 : 26, '#862424', '#3D0E0E')
    helper.material.transparent = true
    helper.material.opacity = 0.24
    helper.material.depthWrite = false
    return helper
  }, [lowPower])

  useEffect(() => () => {
    grid.geometry.dispose()
    grid.material.dispose()
  }, [grid])

  useFrame((state) => {
    if (!gridRef.current) return
    gridRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.05
    gridRef.current.position.z = -5.5 + Math.sin(state.clock.elapsedTime * 0.12) * 0.4
  })

  return <primitive object={grid} ref={gridRef} position={[0, -3.25, -5.5]} />
}

function GlowField({ lowPower }) {
  const texture = useGlowTexture()
  const groupRef = useRef(null)

  useFrame((state, delta) => {
    if (!groupRef.current) return
    groupRef.current.rotation.z += delta * 0.01
    groupRef.current.position.y = Math.sin(state.clock.elapsedTime * 0.12) * 0.12
  })

  const glows = lowPower
    ? [[3.2, 0.8, -3, 5, '#EB0028', 0.24]]
    : [
        [3.4, 1.1, -3, 6.2, '#EB0028', 0.28],
        [-3.8, -1.2, -4, 5.2, '#862424', 0.2],
        [0.5, 2.4, -6, 7.5, '#F5E6D8', 0.07],
      ]

  return (
    <group ref={groupRef}>
      {glows.map(([x, y, z, scale, color, opacity], index) => (
        <sprite key={`${x}-${y}-${index}`} position={[x, y, z]} scale={[scale, scale, 1]}>
          <spriteMaterial
            map={texture}
            color={color}
            transparent
            opacity={opacity}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </sprite>
      ))}
    </group>
  )
}

function CameraRig() {
  const { camera } = useThree()
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onPointerMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  useFrame((state, delta) => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
    const progress = Math.min(window.scrollY / maxScroll, 1)
    const targetZ = 8 - progress * 1.15
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetZ, 2.2, delta)
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.current.x * 0.22, 2, delta)
    camera.position.y = THREE.MathUtils.damp(camera.position.y, -pointer.current.y * 0.16 + progress * 0.2, 2, delta)
    camera.rotation.z = THREE.MathUtils.damp(camera.rotation.z, -pointer.current.x * 0.012, 2, delta)
    camera.lookAt(0, 0, -2)
  })

  return null
}

function SceneRig({ lowPower }) {
  const groupRef = useRef(null)
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => {
    const onPointerMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 2
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    return () => window.removeEventListener('pointermove', onPointerMove)
  }, [])

  useFrame((state, delta) => {
    const group = groupRef.current
    if (!group) return
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1)
    const progress = Math.min(window.scrollY / maxScroll, 1)
    const targetY = pointer.current.x * 0.16 + progress * 0.32
    const targetX = -pointer.current.y * 0.11 + Math.sin(state.clock.elapsedTime * 0.06) * 0.025

    group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetY, 2.2, delta)
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetX, 2.2, delta)
    group.position.y = THREE.MathUtils.damp(group.position.y, progress * 0.48, 1.8, delta)
  })

  return (
    <group ref={groupRef}>
      <ambientLight color="#A18C84" intensity={0.55} />
      <pointLight position={[3.8, 2.8, 4]} color="#EB0028" intensity={3.1} distance={16} />
      <pointLight position={[-4.2, -2.2, 2]} color="#862424" intensity={1.9} distance={14} />
      <pointLight position={[0, 4, -2]} color="#F5E6D8" intensity={0.6} distance={12} />
      <DepthGrid lowPower={lowPower} />
      <GlowField lowPower={lowPower} />
      <ParticleField count={lowPower ? 85 : 240} />
      {[0, 1, 2].slice(0, lowPower ? 1 : 3).map((index) => (
        <LightRibbon key={`ribbon-${index}`} index={index} lowPower={lowPower} />
      ))}
      <GlassSphere position={[2.8, 0.8, -2.6]} scale={lowPower ? 0.8 : 1.05} phase={0.4} lowPower={lowPower} />
      {!lowPower && <GlassSphere position={[-3.1, -1.5, -4.2]} scale={0.68} phase={2.1} lowPower={lowPower} />}
      {Array.from({ length: lowPower ? 4 : 9 }, (_, index) => (
        <GlassShard key={`shard-${index}`} index={index} lowPower={lowPower} />
      ))}
    </group>
  )
}

export default function SceneCanvas({ lowPower = false }) {
  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 46, near: 0.1, far: 40 }}
      dpr={[1, lowPower ? 1.2 : 1.7]}
      gl={{ alpha: true, antialias: !lowPower, powerPreference: 'high-performance' }}
      style={{ pointerEvents: 'none' }}
    >
      <fog attach="fog" args={['#0E0100', 8, 19]} />
      <CameraRig />
      <SceneRig lowPower={lowPower} />
    </Canvas>
  )
}
