import { useEffect } from 'react'

const selectable = '.btn, .nav-link, .text-link, .admin-nav-item, [data-magnetic]'

export default function useMagneticCursor(enabled = true) {
  useEffect(() => {
    if (!enabled) return undefined
    if (typeof window === 'undefined') return undefined
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    if (window.matchMedia('(pointer: coarse)').matches) return undefined

    let current = null
    let frame = 0
    const target = { x: 0, y: 0, rx: 0, ry: 0 }

    const reset = (element) => {
      if (!element) return
      element.style.setProperty('--mag-x', '0px')
      element.style.setProperty('--mag-y', '0px')
      element.style.setProperty('--mag-rx', '0deg')
      element.style.setProperty('--mag-ry', '0deg')
      element.style.removeProperty('--mag-active')
    }

    const apply = () => {
      frame = 0
      if (current) {
        current.style.setProperty('--mag-x', `${target.x.toFixed(2)}px`)
        current.style.setProperty('--mag-y', `${target.y.toFixed(2)}px`)
        current.style.setProperty('--mag-rx', `${target.rx.toFixed(2)}deg`)
        current.style.setProperty('--mag-ry', `${target.ry.toFixed(2)}deg`)
        current.style.setProperty('--mag-active', '1')
      }
    }

    const onPointerMove = (event) => {
      const element = event.target instanceof Element ? event.target.closest(selectable) : null
      if (element !== current) {
        reset(current)
        current = element
      }
      if (!current) return

      const rect = current.getBoundingClientRect()
      const px = (event.clientX - rect.left) / rect.width - 0.5
      const py = (event.clientY - rect.top) / rect.height - 0.5
      target.x = px * 7
      target.y = py * 5
      target.rx = -py * 5
      target.ry = px * 7
      if (!frame) frame = window.requestAnimationFrame(apply)
    }

    const onPointerOut = () => {
      reset(current)
      current = null
      if (frame) {
        window.cancelAnimationFrame(frame)
        frame = 0
      }
    }

    document.addEventListener('pointermove', onPointerMove, { passive: true })
    document.addEventListener('pointerleave', onPointerOut)
    window.addEventListener('blur', onPointerOut)
    return () => {
      onPointerOut()
      document.removeEventListener('pointermove', onPointerMove)
      document.removeEventListener('pointerleave', onPointerOut)
      window.removeEventListener('blur', onPointerOut)
    }
  }, [enabled])
}
