import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMap } from 'react-leaflet'
import type { Radio } from '../../data/radios'
import type { CSSProperties } from 'react'

const paths = {
  signal: 'M3 10v4m4-8v12m5-16v20m5-17v14m4-9v4',
  close: 'm6 6 12 12M18 6 6 18',
  external: 'M7 17 17 7M7 7h10v10',
  next: 'm9 5 7 7-7 7',
  web: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c5 5 5 15 0 20-5-5-5-15 0-20Z',
  youtube: 'M5 5h14q3 0 3 3v8q0 3-3 3H5q-3 0-3-3V8q0-3 3-3Zm5 4v6l5-3Z',
  instagram: 'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4Zm9 9a4 4 0 1 1-8 0 4 4 0 1 1 8 0Zm1-5h.1',
}

function Icon({ name }: { name: keyof typeof paths }) {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor"
    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={paths[name]} />
  </svg>
}

function publicLink(value: string) {
  let url: URL
  try { url = new URL(value) } catch { return null }
  if (!['https:', 'http:'].includes(url.protocol)) return null
  const host = url.hostname.replace(/^www\./, '')
  let label = 'Visitar sitio web'
  let icon: keyof typeof paths = 'web'
  if (host === 'youtube.com' || host === 'youtu.be') {
    icon = 'youtube'
    label = host === 'youtu.be' || url.pathname === '/watch' ? 'Ver video en YouTube' : 'Ver canal de YouTube'
  } else if (host === 'instagram.com') {
    icon = 'instagram'
    label = 'Ver perfil de Instagram'
  }
  return <a key={value} href={url.href} target="_blank" rel="noopener noreferrer" data-destination={icon}>
    <Icon name={icon} /><span>{label}</span><Icon name="external" />
  </a>
}

export default function RadioDetail({ radio, radios, onSelect, onClose }: {
  radio: Radio; radios: Radio[]; onSelect: (radio: Radio) => void; onClose: () => void
}) {
  const map = useMap()
  const closeButton = useRef<HTMLButtonElement>(null)
  const [closing, setClosing] = useState(false)
  const dismiss = useCallback(() => setClosing(true), [])
  useEffect(() => {
    if (!closing) return
    const delay = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 150
    const timer = window.setTimeout(onClose, delay)
    return () => window.clearTimeout(timer)
  }, [closing, onClose])
  useLayoutEffect(() => { closeButton.current?.focus({ preventScroll: true }) }, [])
  useEffect(() => {
    function escape(e: KeyboardEvent) { if (e.key === 'Escape') dismiss() }
    document.addEventListener('keydown', escape)
    return () => document.removeEventListener('keydown', escape)
  }, [dismiss])

  const layout = useCallback(() => {
    const pixel = map.latLngToContainerPoint([radio.latitud, radio.longitud])
    const size = map.getSize()
    return {
      right: pixel.x < size.x / 2, top: pixel.y > size.y / 2,
      availableHeight: Math.max(pixel.y, size.y - pixel.y),
      nearby: radios.filter(other => other !== radio &&
        map.latLngToContainerPoint([other.latitud, other.longitud]).distanceTo(pixel) <= 40),
    }
  }, [map, radio, radios])
  const [placement, setPlacement] = useState(layout)
  useEffect(() => {
    const update = () => setPlacement(layout())
    map.on('moveend resize', update)
    return () => { map.off('moveend resize', update) }
  }, [map, layout])
  const logo = (radio.logo || '/images/radios/logo-generico.webp').replace(/^\//, '')
  const frequency = radio.id !== 'radio-43' && radio.frecuencia?.replace(/\s*mhz$/i, '')
  const links = radio.enlaces.map(publicLink).filter(Boolean)
  return <aside role="dialog" aria-labelledby="radio-title" className="radio-detail"
    style={{ '--marker-space': placement.availableHeight + 'px' } as CSSProperties}
    data-right={placement.right} data-top={placement.top} data-closing={closing}>
    <header><span><Icon name="signal" />Medios Escolares</span>
      <button ref={closeButton} onClick={dismiss} aria-label="Cerrar ficha"><Icon name="close" /></button>
    </header>
    <div className="detail-body">
      <div className="radio-art">
      <img src={import.meta.env.BASE_URL + logo} alt={'Logo de ' + (radio.tipoLogo === 'imagen_planilla' ? radio.nombre : 'Medios Escolares')} />
      </div>
      <div className="radio-info">
      <h2 id="radio-title">{radio.nombre}</h2>
      {frequency && <p className="frequency">{frequency} MHz</p>}
      <dl>{Object.entries({ Escuela: radio.escuela, 'Región educativa': radio.region, Distrito: radio.distrito, Localidad: radio.localidad })
        .filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      {links.length > 0 && <div className="radio-links">{links}</div>}
      {placement.nearby.length > 0 && <section className="nearby"><h3>Radios cercanas</h3>
        {placement.nearby.map(other => <button key={other.id} onClick={() => onSelect(other)}>
          <span>{other.nombre}<small>{other.localidad}</small></span><Icon name="next" /></button>)}
      </section>}
      </div>
    </div>
  </aside>
}
