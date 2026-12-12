import SettingsForm from './SettingsForm'

export default function ContactManager() {
  return (
    <SettingsForm
      title="Contact information"
      description="Update how visitors can reach the organizing team. Changes appear in the contact section and footer."
      sections={[
        {
          title: 'Contact section',
          fields: [
            { path: 'contact.heading', label: 'Heading' },
            { path: 'contact.description', label: 'Description', type: 'textarea', wide: true },
            { path: 'contact.address', label: 'Address' },
            { path: 'contact.phone', label: 'Phone number' },
            { path: 'contactEmail', label: 'Official email', type: 'email' },
            { path: 'registrationLink', label: 'Registration link', placeholder: '#tickets' },
          ],
        },
      ]}
    />
  )
}
