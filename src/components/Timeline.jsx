import Reveal from './Reveal'

export default function Timeline({ items = [] }) {
  return (
    <section id="schedule" className="section relative border-y border-[#3D0E0E]/70">
      <div className="container">
        <Reveal className="text-center">
          <span className="eyebrow justify-center">04 — The day</span>
          <h2 className="display display-md mt-6 split-title">Event <em>schedule</em></h2>
          <p className="body-copy mx-auto mt-5 max-w-xl">The running order will be published once the programme is finalised.</p>
        </Reveal>

        {items.length ? (
          <div className="timeline mx-auto mt-16 max-w-5xl">
            {items.map((item, index) => (
              <Reveal key={item.id} className="timeline-item pb-12 last:pb-0 md:pb-16" delay={Math.min(index, 5) * 0.05}>
                <span className="timeline-dot" aria-hidden="true" />
                <div className="grid gap-3 md:grid-cols-[150px_1fr] md:gap-10">
                  <div className="md:pt-1 md:text-right">
                    <p className="font-mono text-sm text-[#F5E6D8]">{item.startTime || '—'}</p>
                    {item.endTime && <p className="mt-1 font-mono text-xs text-[#A18C84]">to {item.endTime}</p>}
                    {item.category && <span className="tag mt-3 !text-[.55rem]">{item.category}</span>}
                  </div>
                  <div className="timeline-card glass-card border-l border-[#3D0E0E] pl-6 md:border-l-0 md:pl-0">
                    <h3 className="font-display text-xl text-[#F5E6D8] sm:text-2xl">{item.title}</h3>
                    {item.speaker && <p className="mt-2 text-[.78rem] uppercase tracking-[.14em] text-[#A18C84]">{item.speaker}</p>}
                    {item.description && <p className="body-copy mt-3 !text-[.9rem]">{item.description}</p>}
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        ) : (
          <Reveal className="glass-card mx-auto mt-14 max-w-2xl p-10 text-center">
            <p className="font-display text-2xl text-[#F5E6D8]">Schedule to be announced</p>
            <p className="body-copy mt-3">Session timings will appear here when the programme is confirmed.</p>
          </Reveal>
        )}
      </div>
    </section>
  )
}
