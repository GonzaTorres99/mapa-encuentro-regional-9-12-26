import Icon from '../Icon'

const platforms = {
  'play.google.com': { icon: 'googleplay', label: 'Descargar aplicación' },
  'linktr.ee': { icon: 'linktree', label: 'Ver enlaces' },
  'facebook.com': { icon: 'facebook', label: 'Ver página de Facebook' },
  'instagram.com': { icon: 'instagram', label: 'Ver perfil de Instagram' },
  'youtube.com': { icon: 'youtube', label: 'Ver canal de YouTube' },
  'youtu.be': { icon: 'youtube', label: 'Ver video en YouTube' },
} as const

export function publicLink(value: string) {
  let url: URL
  try { url = new URL(value) } catch { return null }
  if (!['https:', 'http:'].includes(url.protocol)) return null
  const host = url.hostname.replace(/^(www|m)\./, '')
  const platform = Object.hasOwn(platforms, host)
    ? platforms[host as keyof typeof platforms]
    : { icon: 'web', label: 'Visitar sitio web' } as const
  const { icon } = platform
  const label = icon === 'youtube' && url.pathname === '/watch' ? 'Ver video en YouTube' : platform.label
  return <a key={value} href={url.href} target="_blank" rel="noopener noreferrer" data-destination={icon} title={label}>
    <Icon name={icon} /><span>{label}</span><Icon name="external" />
  </a>
}
