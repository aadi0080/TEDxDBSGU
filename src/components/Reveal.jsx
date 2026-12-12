import { motion, useReducedMotion } from 'framer-motion'

export default function Reveal({ children, delay = 0, y = 26, className = '', as = 'div', ...rest }) {
  const reduce = useReducedMotion()
  const Tag = motion[as] || motion.div
  return (
    <Tag
      className={className}
      initial={reduce ? false : { opacity: 0, y }}
      whileInView={reduce ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.7, delay, ease: [0.21, 0.7, 0.25, 1] }}
      {...rest}
    >
      {children}
    </Tag>
  )
}
