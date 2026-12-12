import { Compass, Sparkles } from 'lucide-react'
import Media from './Media'
import Reveal from './Reveal'

export default function About({ about = {} }) {
  return (
    <section id="about" className="section relative overflow-hidden">
      <div className="container grid items-center gap-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-20">
        <Reveal className="relative">
          <div className="relative">
            <span className="about-halo" aria-hidden="true" />
            <div className="absolute -left-5 top-8 hidden h-full w-full border border-[#862424]/50 sm:block" aria-hidden="true" />
            <Media
              src={about.image}
              alt="About TEDxDBSGU"
              label="Official photograph to be added"
              className="glass-card aspect-[4/5] w-full sm:aspect-[5/5.5]"
            />
            <div className="glass-card absolute bottom-0 right-0 w-[62%] border-l border-t border-[#862424] p-6">
              <p className="section-kicker mb-3">What is TEDx?</p>
              <p className="text-[.85rem] leading-relaxed text-[#A18C84]">
                TEDx is a programme of independently organized events licensed by TED — built around ideas worth spreading.
              </p>
            </div>
          </div>
        </Reveal>

        <div>
          <Reveal>
            <span className="eyebrow">01 — The idea</span>
            <h2 className="display display-md mt-6 split-title">{about.heading || 'About TEDxDBSGU'}</h2>
          </Reveal>
          <Reveal delay={0.1}>
            {about.subtitle && <p className="mt-6 font-display text-xl leading-relaxed text-[#F5E6D8] sm:text-2xl">{about.subtitle}</p>}
            <p className="body-copy mt-6">{about.body || 'Official information about this edition will be published here when it is confirmed.'}</p>
          </Reveal>

          <div className="mt-10 grid gap-px overflow-hidden border border-[#3D0E0E] bg-[#3D0E0E] sm:grid-cols-2">
            <Reveal className="glass-card p-7" delay={0.15}>
              <Compass size={22} strokeWidth={1.3} className="mb-5 text-[#EB0028]" />
              <p className="section-kicker mb-3">Our vision</p>
              <p className="text-[.87rem] leading-[1.8] text-[#A18C84]">{about.vision || 'To be announced.'}</p>
            </Reveal>
            <Reveal className="glass-card p-7" delay={0.22}>
              <Sparkles size={22} strokeWidth={1.3} className="mb-5 text-[#EB0028]" />
              <p className="section-kicker mb-3">Our mission</p>
              <p className="text-[.87rem] leading-[1.8] text-[#A18C84]">{about.mission || 'To be announced.'}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
