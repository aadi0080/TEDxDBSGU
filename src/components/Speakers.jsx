import { useState } from 'react'
import { ArrowUpRight, Instagram, Linkedin, Youtube } from 'lucide-react'
import Media from './Media'
import Modal from './Modal'
import Reveal from './Reveal'
import TiltCard from '../visual/TiltCard'
import { socialLabel } from '../lib/utils'

const icons = { instagram: Instagram, linkedin: Linkedin, youtube: Youtube, x: ArrowUpRight }

function Socials({ social = {} }) {
  const entries = Object.entries(social).filter(([, url]) => url)
  if (!entries.length) return null
  return (
    <div className="flex gap-2">
      {entries.map(([key, url]) => {
        const Icon = icons[key] || ArrowUpRight
        return (
          <a
            key={key}
            href={url}
            target="_blank"
            rel="noreferrer noopener"
            aria-label={socialLabel(key)}
            className="glass-icon inline-flex h-10 w-10 items-center justify-center border border-[#862424] text-[#A18C84] transition hover:border-[#EB0028] hover:text-[#EB0028]"
          >
            <Icon size={14} />
          </a>
        )
      })}
    </div>
  )
}

export default function Speakers({ speakers = [] }) {
  const [selected, setSelected] = useState(null)

  return (
    <section id="speakers" className="section relative border-y border-[#3D0E0E]/70">
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-8">
          <Reveal>
            <span className="eyebrow">02 — The voices</span>
            <h2 className="display display-md mt-6 split-title">Meet the <em>speakers</em></h2>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="body-copy max-w-md">The lineup is being curated. Speaker profiles will appear here as soon as they are confirmed and published by the organizing team.</p>
          </Reveal>
        </div>

        {speakers.length ? (
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {speakers.map((speaker, index) => (
              <Reveal key={speaker.id} delay={(index % 4) * 0.08}>
                <TiltCard className="speaker-card h-full">
                  <div className="speaker-photo">
                    <span className="speaker-index">{String(index + 1).padStart(2, '0')}</span>
                    <Media src={speaker.image} alt={speaker.name} label="Speaker photograph to be added" className="h-full w-full" />
                  </div>
                  <div className="relative z-[2] -mt-16 px-5 pb-6">
                    <p className="section-kicker mb-2">{speaker.profession || 'Speaker'}</p>
                    <h3 className="font-display text-xl leading-tight text-[#F5E6D8]">{speaker.name}</h3>
                    {speaker.designation && <p className="mt-1 text-[.78rem] text-[#A18C84]">{speaker.designation}</p>}
                    <div className="mt-5 flex items-center justify-between gap-3">
                      <button type="button" className="text-link" onClick={() => setSelected(speaker)}>
                        Read more <ArrowUpRight size={13} />
                      </button>
                      <Socials social={speaker.social} />
                    </div>
                  </div>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="mt-14">
            <div className="grid gap-4 sm:grid-cols-3">
              {['Speaker announcements pending', 'Profiles will be published here', 'Check back as the event approaches'].map((line, i) => (
                <div key={line} className="panel flex min-h-[260px] flex-col justify-between p-6">
                  <span className="font-display text-4xl text-[#A18C84]">0{i + 1}</span>
                  <p className="text-sm uppercase tracking-[.14em] text-[#A18C84]">{line}</p>
                </div>
              ))}
            </div>
          </Reveal>
        )}
      </div>

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title={selected?.name || ''}>
        {selected && (
          <div className="grid gap-7 sm:grid-cols-[190px_1fr]">
            <Media src={selected.image} alt={selected.name} label="Photograph to be added" className="aspect-[3/4] w-full border border-[#3D0E0E]" />
            <div>
              <p className="section-kicker mb-3">{selected.profession}</p>
              <h4 className="font-display text-2xl">{selected.name}</h4>
              {selected.designation && <p className="mt-1 text-sm text-[#A18C84]">{selected.designation}</p>}
              <p className="body-copy mt-6 !text-[.9rem]">{selected.bio || 'Full biography will be published with the official announcement.'}</p>
              <div className="mt-7"><Socials social={selected.social} /></div>
            </div>
          </div>
        )}
      </Modal>
    </section>
  )
}
