import { AlertCircle } from 'lucide-react'
import { useSiteContent } from '../lib/useSiteContent'
import About from './About'
import Contact from './Contact'
import EventExperience from './EventExperience'
import Footer from './Footer'
import Gallery from './Gallery'
import Hero from './Hero'
import Navbar from './Navbar'
import Speakers from './Speakers'
import Sponsors from './Sponsors'
import Team from './Team'
import Tickets from './Tickets'
import Timeline from './Timeline'
import Scene3D from '../visual/Scene3D'

function LoadingScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#0E0100]">
      <div className="flex items-baseline gap-[2px]"><span className="text-3xl font-extrabold text-[#EB0028]">TEDx</span><span className="text-3xl font-extrabold text-[#F5E6D8]">DBSGU</span></div>
      <div className="h-px w-40 overflow-hidden bg-[#3D0E0E]"><div className="h-full w-1/2 animate-pulse bg-[#EB0028]" /></div>
      <p className="text-[.65rem] uppercase tracking-[.3em] text-[#A18C84]">Preparing the stage</p>
    </div>
  )
}

export default function PublicSite() {
  const { content, loading, error, refresh } = useSiteContent()

  if (loading) return <LoadingScreen />

  const { settings, speakers, events, schedule, team, sponsors, gallery, tickets } = content
  const event = events[0] || settings.event || {}
  const registrationLink = settings.registrationLink || '#tickets'

  return (
    <div className="site-shell">
      <Scene3D />
      <a href="#main-content" className="skip-link">Skip to content</a>
      {error && (
        <div role="alert" className="fixed inset-x-0 top-0 z-[90] flex items-center justify-between gap-4 bg-[#370D0D] px-4 py-3 text-xs text-[#F5E6D8]">
          <span className="flex items-center gap-2"><AlertCircle size={15} className="text-[#EB0028]" /> Content could not be loaded: {error}</span>
          <button type="button" onClick={refresh} className="underline">Retry</button>
        </div>
      )}

      <Navbar siteTitle={settings.siteTitle} logoText={settings.logoText} registerLink={registrationLink} />
      <main id="main-content">
        <Hero hero={settings.hero} event={event} siteTitle={settings.siteTitle} />
        <About about={settings.about} />
        <Speakers speakers={speakers} />
        <EventExperience event={event} schedule={schedule} registrationLink={registrationLink} />
        <Timeline items={schedule} />
        <Gallery items={gallery} />
        <Team members={team} />
        <Sponsors sponsors={sponsors} />
        <Tickets tickets={tickets} registrationLink={registrationLink} />
        <Contact contact={settings.contact} settings={settings} registrationLink={registrationLink} />
      </main>
      <Footer settings={settings} />
    </div>
  )
}
