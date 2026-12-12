import Reveal from './Reveal'
import { cx } from '../lib/utils'

export default function SectionHeading({ kicker, title, accent, description, align = 'left', light = false }) {
  return (
    <Reveal className={cx('max-w-3xl', align === 'center' && 'mx-auto text-center')}>
      <div className={cx('eyebrow mb-6', align === 'center' && 'justify-center')}>
        <span className="text-[#F5E6D8]">{kicker}</span>
      </div>
      <h2 className={cx('display display-md split-title', light && 'text-[#F5E6D8]')}>
        {title} {accent && <em>{accent}</em>}
      </h2>
      {description && <p className="body-copy mt-6 max-w-2xl">{description}</p>}
    </Reveal>
  )
}
