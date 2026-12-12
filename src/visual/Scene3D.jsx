import { Component, lazy, Suspense, useEffect, useRef, useState } from 'react'
import useMagneticCursor from './useMagneticCursor'

const SceneCanvas = lazy(() => import('./SceneCanvas'))

class SceneBoundary extends Component {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? null : this.props.children
  }
}

export default function Scene3D() {
  const [webglReady, setWebglReady] = useState(false)
  const [lowPower, setLowPower] = useState(false)
  const auraRef = useRef(null)

  useMagneticCursor(true)

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const coarsePointer = window.matchMedia('(pointer: coarse)').matches
    const canvas = document.createElement('canvas')
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl')
    const supported = Boolean(gl)

    if (gl) gl.getExtension('WEBGL_lose_context')?.loseContext()

    setLowPower(coarsePointer || window.innerWidth < 900 || (navigator.hardwareConcurrency || 8) <= 4)
    setWebglReady(supported && !reduced)
  }, [])

  useEffect(() => {
    const aura = auraRef.current
    if (!aura || window.matchMedia('(prefers-reduced-motion: reduce)').matches || window.matchMedia('(pointer: coarse)').matches) return undefined

    const current = { x: window.innerWidth / 2, y: window.innerHeight / 2 }
    const target = { ...current }
    let frame = 0

    const tick = () => {
      current.x += (target.x - current.x) * 0.14
      current.y += (target.y - current.y) * 0.14
      aura.style.transform = `translate3d(${current.x}px, ${current.y}px, 0) translate(-50%, -50%)`
      if (Math.abs(target.x - current.x) + Math.abs(target.y - current.y) > 0.6) {
        frame = window.requestAnimationFrame(tick)
      } else {
        frame = 0
      }
    }

    const onPointerMove = (event) => {
      target.x = event.clientX
      target.y = event.clientY
      aura.classList.add('is-visible')
      if (!frame) frame = window.requestAnimationFrame(tick)
    }
    const onPointerOut = () => aura.classList.remove('is-visible')

    window.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('mouseleave', onPointerOut)
    return () => {
      window.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('mouseleave', onPointerOut)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [])

  return (
    <div className={webglReady ? 'scene-layer is-webgl' : 'scene-layer'} aria-hidden="true">
      <div className="scene-fallback" />
      <div className="scene-vault" />
      {webglReady && (
        <SceneBoundary>
          <Suspense fallback={null}>
            <SceneCanvas lowPower={lowPower} />
          </Suspense>
        </SceneBoundary>
      )}
      <div ref={auraRef} className="pointer-aura" />
    </div>
  )
}
