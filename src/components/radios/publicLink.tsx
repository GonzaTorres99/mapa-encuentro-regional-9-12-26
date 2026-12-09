import Icon from '../Icon'

export function publicLink(value: string) {
  let url: URL
  try { url = new URL(value) } catch { return null }
  if (!['https:', 'http:'].includes(url.protocol)) return null
  const host = url.hostname.replace(/^www\./, '')
  let label = 'Visitar sitio web'
  let icon: 'web' | 'instagram' | 'youtube' = 'web'
  if (host === 'youtube.com' || host === 'youtu.be') {
    icon = 'youtube'
    label = host === 'youtu.be' || url.pathname === '/watch' ? 'Ver video en YouTube' : 'Ver canal de YouTube'
  } else if (host === 'instagram.com') {
    icon = 'instagram'
    label = 'Ver perfil de Instagram'
  }
  return <a key={value} href={url.href} target="_blank" rel="noopener noreferrer" data-destination={icon} title={label}>
    <Icon name={icon} /><span>{label}</span><Icon name="external" />
  </a>
}
