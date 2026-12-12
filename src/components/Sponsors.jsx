import Reveal from './Reveal'
import { groupedBy } from '../lib/utils'

function Logo({ sponsor }) {
  const inner = (
    <>
      {sponsor.logo ? (
        <img src={sponsor.logo} alt={sponsor.name} loading="lazy" className="max-h-14 w-auto max-w-full object-contain" />
      ) : (
        <span className="font-display text-lg tracking-wide text-[#A18C84]">{sponsor.name}</span>
      )}
    </>
  )
  const className = 'partner-card glass-card flex min-w-[170px] flex-col items-center justify-center gap-3 px-8 py-7'
  return sponsor.url ? (
    <a href={sponsor.url} target="_blank" rel="noreferrer noopener" className={className} aria-label={sponsor.name}>{inner}<span className="text-[.58rem] uppercase tracking-[.16em] text-[#A18C84]">Partner</span></a>
  ) : (
    <div className={className}>{inner}<span className="text-[.58rem] uppercase tracking-[.16em] text-[#A18C84]">Partner</span></div>
  )
}

export default function Sponsors({ sponsors = [] }) {
  const groups = groupedBy(sponsors, 'category')
  const marqueeItems = [...sponsors, ...sponsors]

  return (
    <section id="sponsors" className="section-tight">
      <div className="container">
        <Reveal className="text-center">
          <span className="eyebrow justify-center">07 — The supporters</span>
          <h2 className="display display-md mt-6 split-title">Sponsors & <em>partners</em></h2>
          <p className="body-copy mx-auto mt-5 max-w-xl">This event is made possible by the organizations that choose to stand behind ideas worth spreading.</p>
        </Reveal>

        {sponsors.length ? (
          <>
            <div className="mt-14 space-y-10">
              {Object.entries(groups).map(([category, items]) => (
                <div key={category}>
                  <p className="section-kicker mb-5 text-center">{category}</p>
                  <div className="flex flex-wrap justify-center gap-4">
                    {items.map((sponsor) => <Logo key={sponsor.id} sponsor={sponsor} />)}
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-14 overflow-hidden border-y border-[#3D0E0E] py-5 [mask-image:linear-gradient(90deg,transparent,#0E0100_12%,#0E0100_88%,transparent)]">
              <div className="marquee">
                {[0, 1].map((copy) => (
                  <div className="marquee-track" key={copy} aria-hidden={copy === 1}>
                    {marqueeItems.map((sponsor, i) => <Logo key={`${copy}-${sponsor.id}-${i}`} sponsor={sponsor} />)}
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <Reveal className="glass-card mt-12 p-10 text-center">
            <p className="font-display text-2xl">Partner announcements will be made here.</p>
          </Reveal>
        )}
      </div>
    </section>
  )
}
