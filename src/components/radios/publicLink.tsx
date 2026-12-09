import Icon from '../Icon'

const platforms = {
  'play.google.com': { name: 'Google Play', icon: 'googleplay', label: 'Descargar aplicación' },
  'linktr.ee': { name: 'Linktree', icon: 'linktree', label: 'Ver enlaces' },
  'facebook.com': { name: 'Facebook', icon: 'facebook', label: 'Ver página de Facebook' },
  'instagram.com': { name: 'Instagram', icon: 'instagram', label: 'Ver perfil de Instagram' },
  'youtube.com': { name: 'YouTube', icon: 'youtube', label: 'Ver canal de YouTube' },
  'youtu.be': { name: 'YouTube', icon: 'youtube', label: 'Ver video en YouTube' },
} as const

export function classifyPublicLink(value: string) {
  let url: URL
  try { url = new URL(value) } catch { return null }
  if (!['https:', 'http:'].includes(url.protocol)) return null
  const host = url.hostname.replace(/^(www|m)\./, '')
  const platform = Object.hasOwn(platforms, host)
    ? platforms[host as keyof typeof platforms]
    : { name: 'Sitios web', icon: 'web', label: 'Visitar sitio web' } as const
  const { icon } = platform
  const label = icon === 'youtube' && url.pathname === '/watch' ? 'Ver video en YouTube' : platform.label
  return { name: platform.name, icon, label, href: url.href }
}

export function publicLink(value: string) {
  const link = classifyPublicLink(value)
  if (!link) return null
  const { href, icon, label } = link
  return <a key={value} href={href} target="_blank" rel="noopener noreferrer" data-destination={icon} title={label}>
    <Icon name={icon} /><span>{label}</span><Icon name="external" />
  </a>
}
