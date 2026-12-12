import { useEffect, useMemo, useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import Media from './Media'
import Modal from './Modal'
import Reveal from './Reveal'
import TiltCard from '../visual/TiltCard'
import { cx, isImage } from '../lib/utils'

export default function Gallery({ items = [] }) {
  const [filter, setFilter] = useState('All')
  const [index, setIndex] = useState(null)

  const categories = useMemo(() => ['All', ...new Set(items.map((item) => item.category).filter(Boolean))], [items])
  const visible = filter === 'All' ? items : items.filter((item) => item.category === filter)
  const active = index !== null ? visible[index] : null

  const step = (direction) => setIndex((current) => (current + direction + visible.length) % visible.length)

  useEffect(() => {
    if (index === null || !visible.length) return undefined
    const onKey = (event) => {
      if (event.key === 'ArrowLeft') {
        event.preventDefault()
        step(-1)
      } else if (event.key === 'ArrowRight') {
        event.preventDefault()
        step(1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [index, visible.length])

  return (
    <section id="gallery" className="section">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <span className="eyebrow">05 — The moments</span>
            <h2 className="display display-md mt-6 split-title">Through the <em>lens</em></h2>
          </Reveal>
          {categories.length > 1 && (
            <Reveal delay={0.1} className="flex flex-wrap gap-2" role="group" aria-label="Filter gallery">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => { setFilter(category); setIndex(null) }}
                  aria-pressed={filter === category}
                  className={cx(
                    'tag min-h-11 transition',
                    filter === category ? '!border-[#EB0028] !bg-[#EB0028]/15 !text-[#F5E6D8]' : 'hover:!border-[#EB0028]'
                  )}
                >
                  {category}
                </button>
              ))}
            </Reveal>
          )}
        </div>
        <p className="sr-only" aria-live="polite">{visible.length} gallery image{visible.length === 1 ? '' : 's'} shown</p>

        {visible.length ? (
          <div className="gallery-stack mt-14 grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {visible.map((item, i) => (
              <Reveal key={item.id} delay={(i % 4) * 0.06}>
                <TiltCard as="figure" className="gallery-item">
                  <button
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`View ${item.title || item.caption || 'gallery image'}`}
                  >
                    <Media src={item.image} alt={item.title || item.caption || ''} label="Photograph to be added" className="h-full w-full" />
                  </button>
                  {(item.title || item.caption) && (
                    <figcaption>
                      {item.title && <p className="text-[.75rem] font-semibold text-[#F5E6D8]">{item.title}</p>}
                      {item.caption && <p className="mt-1 text-[.7rem] text-[#A18C84]">{item.caption}</p>}
                    </figcaption>
                  )}
                </TiltCard>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="mt-14 grid grid-cols-2 gap-3 md:grid-cols-4">
            {['Stage moments', 'Audience', 'Speakers', 'Behind the scenes'].map((label) => (
              <TiltCard key={label} as="figure" className="gallery-item">
                <Media label="Photograph to be added" className="h-full w-full" />
                <figcaption className="!translate-y-0 !opacity-100"><p className="text-[.75rem] text-[#F5E6D8]">{label}</p></figcaption>
              </TiltCard>
            ))}
          </Reveal>
        )}
      </div>

      <Modal
        open={Boolean(active)}
        onClose={() => setIndex(null)}
        title={active?.title || 'Gallery image'}
        size="!w-[min(100%,1100px)]"
      >
        <div className="relative">
          {isImage(active?.image) ? (
            <img src={active.image} alt={active.title || ''} className="mx-auto max-h-[70dvh] w-auto border border-[#862424] object-contain" />
          ) : (
            <Media label="Photograph to be added" className="aspect-[4/3] w-full border border-[#862424]" />
          )}
          {visible.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => step(-1)}
                className="glass-icon absolute left-2 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-[#862424] bg-[#0E0100]/80 text-[#F5E6D8] sm:-left-5"
                aria-label="Previous image"
              >
                <ChevronLeft size={22} />
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="glass-icon absolute right-2 top-1/2 flex min-h-11 min-w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-[#862424] bg-[#0E0100]/80 text-[#F5E6D8] sm:-right-5"
                aria-label="Next image"
              >
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#3D0E0E] pt-4">
          <p className="text-sm text-[#F5E6D8]">
            {active?.title || 'Untitled'} {active?.caption && <span className="ml-2 text-[#A18C84]">{active.caption}</span>}
          </p>
          <p className="font-mono text-xs text-[#A18C84]">{(index ?? 0) + 1} / {visible.length}</p>
        </div>
        <p className="sr-only" aria-live="polite">Image {(index ?? 0) + 1} of {visible.length}</p>
      </Modal>
    </section>
  )
}
