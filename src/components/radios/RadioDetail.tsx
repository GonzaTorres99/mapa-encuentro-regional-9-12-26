import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMap } from 'react-leaflet'
import type { Radio } from '../../data/radios'

function publicLink(value: string) {
  let url: URL
  try { url = new URL(value) } catch { return null }
  if (!['https:', 'http:'].includes(url.protocol)) return null
  const host = url.hostname.replace(/^www\./, '')
  let label = 'Visitar sitio web'
  if (host === 'youtube.com' || host === 'youtu.be') {
    label = host === 'youtu.be' || url.pathname === '/watch' ? 'Ver video en YouTube' : 'Ver canal de YouTube'
  } else if (host === 'instagram.com') label = 'Ver perfil de Instagram'
  return <a key={value} href={url.href} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a>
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
  return <aside role="dialog" aria-labelledby="radio-title" className="radio-detail"
    data-right={placement.right} data-top={placement.top} data-closing={closing}>
    <header><span>Radio escolar</span><button ref={closeButton} onClick={dismiss} aria-label="Cerrar ficha">×</button></header>
    <div className="detail-body">
      <img src={import.meta.env.BASE_URL + logo} alt={'Logo de ' + (radio.tipoLogo === 'imagen_planilla' ? radio.nombre : 'Medios Escolares')} />
      <h2 id="radio-title">{radio.nombre}</h2>
      {frequency && <p className="frequency">{frequency} MHz</p>}
      <dl>{Object.entries({ Escuela: radio.escuela, 'Región educativa': radio.region, Distrito: radio.distrito, Localidad: radio.localidad })
        .filter(([, value]) => value).map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="radio-links">{radio.enlaces.map(publicLink)}</div>
      {placement.nearby.length > 0 && <section className="nearby"><h3>Radios cercanas</h3>
        {placement.nearby.map(other => <button key={other.id} onClick={() => onSelect(other)}>
          {other.nombre} <small>{other.localidad}</small></button>)}
      </section>}
    </div>
  </aside>
}
