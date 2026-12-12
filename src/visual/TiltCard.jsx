import { useRef } from 'react'
import { motion, useReducedMotion, useSpring } from 'framer-motion'
import { cx } from '../lib/utils'

const spring = { stiffness: 190, damping: 22, mass: 0.6 }

export default function TiltCard({ as = 'article', className = '', children, ...rest }) {
  const reduce = useReducedMotion()
  const nodeRef = useRef(null)
  const rotateX = useSpring(0, spring)
  const rotateY = useSpring(0, spring)
  const lift = useSpring(0, spring)
  const Tag = motion[as] || motion.article

  const onPointerEnter = (event) => {
    if (reduce || event.pointerType === 'touch') return
    lift.set(-8)
  }

  const onPointerMove = (event) => {
    if (reduce || event.pointerType === 'touch' || !nodeRef.current) return
    const rect = nodeRef.current.getBoundingClientRect()
    const x = (event.clientX - rect.left) / rect.width - 0.5
    const y = (event.clientY - rect.top) / rect.height - 0.5
    rotateY.set(x * 11)
    rotateX.set(-y * 11)
    nodeRef.current.style.setProperty('--glare-x', `${((x + 0.5) * 100).toFixed(1)}%`)
    nodeRef.current.style.setProperty('--glare-y', `${((y + 0.5) * 100).toFixed(1)}%`)
  }

  const onPointerLeave = () => {
    rotateX.set(0)
    rotateY.set(0)
    lift.set(0)
    if (nodeRef.current) {
      nodeRef.current.style.setProperty('--glare-x', '50%')
      nodeRef.current.style.setProperty('--glare-y', '50%')
    }
  }

  return (
    <Tag
      ref={nodeRef}
      className={cx('tilt-card', className)}
      style={reduce ? undefined : { rotateX, rotateY, y: lift, transformPerspective: 900 }}
      onPointerEnter={reduce ? undefined : onPointerEnter}
      onPointerMove={reduce ? undefined : onPointerMove}
      onPointerLeave={reduce ? undefined : onPointerLeave}
      {...rest}
    >
      <span className="tilt-glare" aria-hidden="true" />
      {children}
    </Tag>
  )
}
