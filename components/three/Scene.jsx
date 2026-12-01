'use client'

import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { SERVICES, SERVICE_BY_ID, OVERVIEW_CAM } from '@/lib/content'
import { rig, prefersReducedMotion } from '@/lib/store'

/* ---------------------------------------------------------------------------------------------
   One clipping plane splits the car: in front of the scanner the car is X-ray (blueprint lines
   and the parts inside), behind it the car is solid paint. Moving the plane is the transition.
--------------------------------------------------------------------------------------------- */
const solidClip = new THREE.Plane(new THREE.Vector3(-1, 0, 0), 3) // keeps x <= s
const xrayClip = new THREE.Plane(new THREE.Vector3(1, 0, 0), -3) // keeps x >= s
const SPAN = 2.75

/* ---------------- geometry ---------------- */
const WHEELS = [
  [1.45, 0.82],
  [1.45, -0.82],
  [-1.45, 0.82],
  [-1.45, -0.82],
]

function bodyGeometry() {
  const s = new THREE.Shape()
  const r = 0.48
  s.moveTo(-2.22, 0.36)
  s.lineTo(-1.45 - r, 0.32)
  s.absarc(-1.45, 0.38, r, Math.PI, 0, true)
  s.lineTo(1.45 - r, 0.32)
  s.absarc(1.45, 0.38, r, Math.PI, 0, true)
  s.lineTo(2.22, 0.34)
  s.quadraticCurveTo(2.38, 0.36, 2.36, 0.62)
  s.quadraticCurveTo(2.34, 0.86, 2.1, 0.9)
  s.lineTo(0.95, 1.0)
  s.quadraticCurveTo(0.55, 1.05, 0.12, 1.4)
  s.quadraticCurveTo(-0.4, 1.47, -1.0, 1.4)
  s.quadraticCurveTo(-1.45, 1.22, -1.72, 1.02)
  s.lineTo(-2.18, 0.98)
  s.quadraticCurveTo(-2.32, 0.9, -2.3, 0.6)
  s.lineTo(-2.22, 0.36)
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.56, bevelEnabled: true, bevelThickness: 0.1, bevelSize: 0.07, bevelSegments: 4, curveSegments: 18 })
  g.translate(0, 0, -0.78)
  g.computeVertexNormals()
  return g
}

function glassGeometry() {
  const s = new THREE.Shape()
  s.moveTo(0.82, 1.02)
  s.quadraticCurveTo(0.5, 1.07, 0.14, 1.36)
  s.quadraticCurveTo(-0.4, 1.42, -0.96, 1.36)
  s.quadraticCurveTo(-1.36, 1.2, -1.6, 1.04)
  s.lineTo(0.82, 1.02)
  const g = new THREE.ExtrudeGeometry(s, { depth: 1.66, bevelEnabled: false })
  g.translate(0, 0, -0.83)
  return g
}

function springGeometry() {
  const pts = []
  for (let i = 0; i <= 120; i++) {
    const t = i / 120
    const a = t * Math.PI * 2 * 6
    pts.push(new THREE.Vector3(Math.cos(a) * 0.09, t * 0.42, Math.sin(a) * 0.09))
  }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 160, 0.016, 6, false)
}

function exhaustGeometry() {
  const c = new THREE.CatmullRomCurve3([
    new THREE.Vector3(1.2, 0.5, -0.2),
    new THREE.Vector3(0.6, 0.3, -0.25),
    new THREE.Vector3(-0.8, 0.3, -0.3),
    new THREE.Vector3(-1.9, 0.34, -0.45),
    new THREE.Vector3(-2.35, 0.34, -0.5),
  ])
  return new THREE.TubeGeometry(c, 60, 0.045, 8, false)
}

/* ---------------- the car ---------------- */
function useMaterials(theme) {
  return useMemo(() => {
    const line = theme === 'dark' ? '#d6e9ff' : '#1d3d6e'
    const glow = '#f2c230'
    const paint = new THREE.MeshPhysicalMaterial({ color: theme === 'dark' ? '#c9ced6' : '#2f5d8c', metalness: 0.6, roughness: 0.32, clearcoat: 1, clearcoatRoughness: 0.1, clippingPlanes: [solidClip] })
    const glass = new THREE.MeshPhysicalMaterial({ color: '#0f1720', metalness: 0.2, roughness: 0.05, clearcoat: 1, clippingPlanes: [solidClip] })
    const rubber = new THREE.MeshStandardMaterial({ color: '#1a1b1e', roughness: 0.85, clippingPlanes: [solidClip] })
    const rim = new THREE.MeshStandardMaterial({ color: '#d4d6da', metalness: 1, roughness: 0.25, clippingPlanes: [solidClip] })
    const lamp = new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#fff6e0', emissiveIntensity: 1.2, clippingPlanes: [solidClip] })
    const tail = new THREE.MeshStandardMaterial({ color: '#8a0d0d', emissive: '#ff1a1a', emissiveIntensity: 0.6, clippingPlanes: [solidClip] })
    const ghost = new THREE.MeshBasicMaterial({ color: line, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, clippingPlanes: [xrayClip] })
    const edge = new THREE.LineBasicMaterial({ color: line, transparent: true, opacity: 0.85, clippingPlanes: [xrayClip] })
    const part = () => new THREE.MeshStandardMaterial({ color: line, emissive: glow, emissiveIntensity: 0, roughness: 0.5, metalness: 0.2, transparent: true, opacity: 0.55, depthWrite: false, clippingPlanes: [xrayClip] })
    return { line, glow, paint, glass, rubber, rim, lamp, tail, ghost, edge, part }
  }, [theme])
}

function Edges({ geometry, material, threshold = 28, ...props }) {
  const g = useMemo(() => new THREE.EdgesGeometry(geometry, threshold), [geometry, threshold])
  return <lineSegments geometry={g} material={material} {...props} />
}

function Part({ id, active, children, material }) {
  // A part glows yellow while its service is in focus.
  const mat = useMemo(() => material(), [material])
  useFrame(({ clock }, dt) => {
    const on = active === id
    const target = on ? 0.9 + Math.sin(clock.elapsedTime * 4) * 0.35 : 0
    mat.emissiveIntensity = THREE.MathUtils.damp(mat.emissiveIntensity, target, 8, dt)
  })
  return <group>{typeof children === 'function' ? children(mat) : children}</group>
}

function Car({ theme, active }) {
  const m = useMaterials(theme)
  const body = useMemo(() => bodyGeometry(), [])
  const glass = useMemo(() => glassGeometry(), [])
  const spring = useMemo(() => springGeometry(), [])
  const exhaust = useMemo(() => exhaustGeometry(), [])
  const tyre = useMemo(() => new THREE.TorusGeometry(0.33, 0.12, 14, 36), [])
  const rimGeo = useMemo(() => new THREE.CylinderGeometry(0.27, 0.27, 0.2, 24), [])
  const disc = useMemo(() => new THREE.CylinderGeometry(0.22, 0.22, 0.04, 28), [])
  const engine = useMemo(() => new THREE.BoxGeometry(0.75, 0.42, 0.7), [])
  const box = useMemo(() => new THREE.BoxGeometry(1, 1, 1), [])
  const cyl = useMemo(() => new THREE.CylinderGeometry(1, 1, 1, 18), [])

  return (
    <group position={[0, 0.06, 0]}>
      {/* solid */}
      <mesh geometry={body} material={m.paint} castShadow />
      <mesh geometry={glass} material={m.glass} />
      <mesh position={[2.36, 0.72, 0.52]} scale={[0.06, 0.1, 0.32]} geometry={box} material={m.lamp} />
      <mesh position={[2.36, 0.72, -0.52]} scale={[0.06, 0.1, 0.32]} geometry={box} material={m.lamp} />
      <mesh position={[-2.33, 0.82, 0.55]} scale={[0.06, 0.1, 0.3]} geometry={box} material={m.tail} />
      <mesh position={[-2.33, 0.82, -0.55]} scale={[0.06, 0.1, 0.3]} geometry={box} material={m.tail} />

      {/* x-ray shell */}
      <mesh geometry={body} material={m.ghost} />
      <Edges geometry={body} material={m.edge} />
      <Edges geometry={glass} material={m.edge} />

      {/* wheels: solid tyres + rims, x-ray outline, brake discs inside */}
      {WHEELS.map(([x, z], i) => (
        <group key={i} position={[x, 0.4, z]}>
          <mesh geometry={tyre} material={m.rubber} castShadow />
          <mesh geometry={rimGeo} material={m.rim} rotation={[Math.PI / 2, 0, 0]} />
          <Edges geometry={tyre} material={m.edge} threshold={40} />
          <Part id="wheels" active={active} material={m.part}>
            {(mat) => <mesh geometry={tyre} material={mat} scale={[1.02, 1.02, 0.15]} />}
          </Part>
          <Part id="brakes" active={active} material={m.part}>
            {(mat) => (
              <>
                <mesh geometry={disc} material={mat} rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -Math.sign(z) * 0.16]} />
                <mesh geometry={box} material={mat} scale={[0.16, 0.2, 0.08]} position={[0.16, 0.12, -Math.sign(z) * 0.16]} />
              </>
            )}
          </Part>
          <Part id="suspension" active={active} material={m.part}>
            {(mat) => <mesh geometry={spring} material={mat} position={[0, 0.06, -Math.sign(z) * 0.34]} />}
          </Part>
        </group>
      ))}

      {/* inside: engine, battery, AC, exhaust, fuel tank */}
      <Part id="engine" active={active} material={m.part}>
        {(mat) => (
          <group position={[1.5, 0.66, 0]}>
            <mesh geometry={engine} material={mat} />
            {[-0.24, -0.08, 0.08, 0.24].map((z) => (
              <mesh key={z} geometry={cyl} material={mat} scale={[0.07, 0.16, 0.07]} position={[0, 0.28, z]} />
            ))}
            <mesh geometry={cyl} material={mat} scale={[0.07, 0.14, 0.07]} position={[0.32, 0.1, 0.38]} rotation={[Math.PI / 2, 0, 0]} />
          </group>
        )}
      </Part>
      <Part id="battery" active={active} material={m.part}>
        {(mat) => <mesh geometry={box} material={mat} scale={[0.34, 0.22, 0.2]} position={[1.98, 0.78, -0.45]} />}
      </Part>
      <Part id="ac" active={active} material={m.part}>
        {(mat) => (
          <>
            <mesh geometry={box} material={mat} scale={[0.05, 0.32, 1.1]} position={[2.2, 0.6, 0]} />
            <mesh geometry={cyl} material={mat} scale={[0.09, 0.2, 0.09]} position={[1.95, 0.46, 0.36]} rotation={[0, 0, Math.PI / 2]} />
          </>
        )}
      </Part>
      <Part id="exhaust" active={active} material={m.part}>
        {(mat) => (
          <>
            <mesh geometry={exhaust} material={mat} />
            <mesh geometry={box} material={mat} scale={[0.6, 0.18, 0.7]} position={[-1.0, 0.36, 0.2]} />
          </>
        )}
      </Part>
    </group>
  )
}

/* ---------------- scanner bar ---------------- */
function Scanner({ theme }) {
  const ref = useRef()
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#f2c230', transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false }), [])
  useFrame(() => {
    const s = solidClip.constant
    if (!ref.current) return
    ref.current.position.x = s
    // only visible mid-sweep
    ref.current.visible = s < SPAN - 0.05 && s > -SPAN + 0.05
  })
  return (
    <mesh ref={ref} material={mat} rotation={[0, Math.PI / 2, 0]} position={[0, 0.85, 0]}>
      <planeGeometry args={[2.3, 1.9]} />
    </mesh>
  )
}

/* ---------------- floor: bay markings, blueprint grid fades in with x-ray ---------------- */
function Floor({ theme }) {
  const grid = useRef()
  useFrame(() => {
    if (grid.current) grid.current.material.opacity = 0.05 + rig.xray * (theme === 'dark' ? 0.25 : 0.2)
  })
  const col = theme === 'dark' ? '#9cc4ff' : '#1d3d6e'
  return (
    <group>
      <gridHelper ref={grid} args={[16, 32, col, col]} position={[0, 0.001, 0]} material-transparent material-depthWrite={false} />
      {/* bay lines */}
      {[-1.6, 1.6].map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, z]}>
          <planeGeometry args={[6.4, 0.07]} />
          <meshBasicMaterial color="#f2c230" />
        </mesh>
      ))}
      <ContactShadows position={[0, 0.004, 0]} opacity={theme === 'dark' ? 0.7 : 0.45} scale={9} blur={2.4} far={2} resolution={512} />
    </group>
  )
}

/* ---------------- camera: orbit in overview, hard cuts to bay cams ---------------- */
function Rig({ active, xray, onProject }) {
  const { camera, size } = useThree()
  const controls = useRef()
  const last = useRef('__init')
  const settle = useRef(0)
  const look = useMemo(() => new THREE.Vector3(), [])
  const tmp = useMemo(() => new THREE.Vector3(), [])

  useFrame((_, dt) => {
    // scanner follows the x-ray state
    const target = xray ? 1 : 0
    rig.xray = prefersReducedMotion ? target : THREE.MathUtils.damp(rig.xray, target, 3.2, dt)
    const s = SPAN - rig.xray * SPAN * 2
    solidClip.constant = s
    xrayClip.constant = -s

    // hard cut when the focused service changes
    if (last.current !== active) {
      last.current = active
      const shot = active ? SERVICE_BY_ID[active].cam : OVERVIEW_CAM
      const k = (active ? 2.3 : 1) * THREE.MathUtils.clamp(1.5 / (size.width / size.height), 1, 2.2)
      look.set(...shot.look)
      tmp.set(...shot.pos).sub(look).multiplyScalar(k).add(look)
      // portrait: the detail card covers the lower half, so aim lower to lift the part up the frame
      if (active && size.width / size.height < 1) look.y -= 0.9
      camera.position.copy(tmp)
      camera.lookAt(look)
      if (controls.current) {
        controls.current.target.copy(look)
        controls.current.update()
      }
      settle.current = 0
    }
    // slow push-in after each cut, like a bay camera zooming
    if (active && settle.current < 1) {
      settle.current = Math.min(1, settle.current + dt / 2.4)
      camera.position.lerp(look, prefersReducedMotion ? 0 : dt * 0.06)
      camera.lookAt(look)
    }
    onProject(camera)
  })

  return (
    <OrbitControls
      ref={controls}
      enabled={!active}
      enablePan={false}
      enableZoom={false}
      minPolarAngle={Math.PI / 4}
      maxPolarAngle={Math.PI / 2.1}
      enableDamping
      dampingFactor={0.08}
    />
  )
}

export default function Scene({ theme, active, xray, hotspotRefs, running }) {
  const v = useMemo(() => new THREE.Vector3(), [])
  // Project each service point to the screen and move its HTML button there (no React renders).
  const project = (camera) => {
    const el = hotspotRefs.current
    if (!el.wrap) return
    const w = el.wrap.clientWidth
    const h = el.wrap.clientHeight
    SERVICES.forEach((s) => {
      const b = el[s.id]
      if (!b) return
      v.set(s.spot[0], s.spot[1] + 0.06, s.spot[2]).project(camera)
      const behind = v.z > 1
      b.style.transform = `translate(${((v.x + 1) / 2) * w}px, ${((1 - v.y) / 2) * h}px)`
      b.style.visibility = behind ? 'hidden' : 'visible'
    })
  }

  return (
    <Canvas
      className="bay__canvas"
      shadows
      dpr={[1, 1.75]}
      camera={{ position: OVERVIEW_CAM.pos, fov: 32, near: 0.1, far: 60 }}
      gl={{ alpha: true, antialias: true, localClippingEnabled: true }}
      onCreated={({ gl }) => (gl.localClippingEnabled = true)}
      frameloop={running ? 'always' : 'never'}
    >
      <ambientLight intensity={theme === 'dark' ? 0.4 : 0.8} />
      <directionalLight position={[4, 8, 5]} intensity={theme === 'dark' ? 1.6 : 2.4} castShadow />
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[10, 2, 1]} />
        <Lightformer form="rect" intensity={2} position={[0, 2, 6]} scale={[10, 1, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-6, 2, -2]} rotation-y={Math.PI / 2} scale={[8, 1, 1]} />
      </Environment>
      <Car theme={theme} active={active ? SERVICE_BY_ID[active].part : null} />
      <Scanner theme={theme} />
      <Floor theme={theme} />
      <Rig active={active} xray={xray} onProject={project} />
    </Canvas>
  )
}
