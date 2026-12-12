import Media from './Media'
import Reveal from './Reveal'
import TiltCard from '../visual/TiltCard'
import { groupedBy } from '../lib/utils'

export default function Team({ members = [] }) {
  const groups = groupedBy(members, 'department')

  return (
    <section id="team" className="team-stage section border-y border-[#3D0E0E]/70">
      <div className="container">
        <Reveal className="max-w-3xl">
          <span className="eyebrow">06 — The people</span>
          <h2 className="display display-md mt-6 split-title">The team behind <em>the idea</em></h2>
          <p className="body-copy mt-5">Curators, organisers and the departments working together to bring this edition to life.</p>
        </Reveal>

        {members.length ? (
          <div className="mt-14 space-y-14">
            {Object.entries(groups).map(([department, people]) => (
              <div key={department}>
                <Reveal className="mb-6 flex items-center gap-5">
                  <h3 className="font-display text-2xl text-[#F5E6D8]">{department}</h3>
                  <span className="h-px flex-1 bg-[#3D0E0E]" />
                  <span className="font-mono text-[.7rem] text-[#A18C84]">{String(people.length).padStart(2, '0')}</span>
                </Reveal>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                  {people.map((member, i) => (
                    <Reveal key={member.id} delay={(i % 4) * 0.06}>
                      <TiltCard className="glass-card group">
                        <Media src={member.image} alt={member.name} label="Portrait to be added" className="aspect-[4/5] w-full" />
                        <div className="p-5">
                          <h4 className="font-display text-lg text-[#F5E6D8]">{member.name}</h4>
                          <p className="mt-1 text-[.72rem] uppercase tracking-[.12em] text-[#F5E6D8]">{member.designation || 'Team member'}</p>
                          {member.description && <p className="mt-3 text-[.8rem] leading-relaxed text-[#A18C84]">{member.description}</p>}
                        </div>
                      </TiltCard>
                    </Reveal>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <Reveal className="glass-card mt-12 p-10 text-center">
            <p className="font-display text-2xl">The organizing team will be announced soon.</p>
          </Reveal>
        )}
      </div>
    </section>
  )
}
