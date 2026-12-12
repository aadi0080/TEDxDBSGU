import SettingsForm from './SettingsForm'

export default function HomepageManager() {
  return (
    <SettingsForm
      title="Homepage management"
      description="Edit the words and images visitors see on the home page. Every saved change appears on the public website immediately."
      sections={[
        {
          title: 'Hero section',
          description: 'The first screen visitors see. Keep the three headline lines short for the strongest impact.',
          fields: [
            { path: 'hero.eyebrow', label: 'Eyebrow label' },
            { path: 'hero.headingLineOne', label: 'Headline — line 1' },
            { path: 'hero.headingLineTwo', label: 'Headline — line 2' },
            { path: 'hero.headingLineThree', label: 'Headline — line 3' },
            { path: 'hero.theme', label: 'Event theme line', wide: true },
            { path: 'hero.description', label: 'Introduction', type: 'textarea', wide: true },
            { path: 'hero.image', label: 'Hero background image', type: 'image', wide: true },
            { path: 'hero.primaryCtaLabel', label: 'Primary button label' },
            { path: 'hero.primaryCtaLink', label: 'Primary button link', placeholder: '#tickets' },
            { path: 'hero.secondaryCtaLabel', label: 'Secondary button label' },
            { path: 'hero.secondaryCtaLink', label: 'Secondary button link', placeholder: '#event' },
          ],
        },
        {
          title: 'About section',
          fields: [
            { path: 'about.heading', label: 'Heading' },
            { path: 'about.subtitle', label: 'Subtitle' },
            { path: 'about.body', label: 'About TEDxDBSGU', type: 'textarea', wide: true },
            { path: 'about.vision', label: 'Our vision', type: 'textarea' },
            { path: 'about.mission', label: 'Our mission', type: 'textarea' },
            { path: 'about.image', label: 'About image', type: 'image', wide: true },
          ],
        },
        {
          title: 'Event experience',
          description: 'For full event records (title, theme, dates and banners), use the Events section in the sidebar.',
          fields: [
            { path: 'event.theme', label: 'Theme', wide: true },
            { path: 'event.description', label: 'Description', type: 'textarea', wide: true },
            { path: 'event.date', label: 'Date' },
            { path: 'event.time', label: 'Time' },
            { path: 'event.venue', label: 'Venue' },
            { path: 'event.highlights', label: 'Highlights (one per line)', type: 'textarea', wide: true },
            { path: 'event.banner', label: 'Event banner', type: 'image', wide: true },
          ],
        },
      ]}
    />
  )
}
