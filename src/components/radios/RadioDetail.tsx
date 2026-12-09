import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useMap } from 'react-leaflet'
import type { Radio } from '../../data/radios'
import type { CSSProperties } from 'react'

import Icon from '../Icon'
import { publicLink } from './publicLink'
import { radioFrequency, radioLogo } from '../../data/radios'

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
  const logo = radioLogo(radio)
  const frequency = radioFrequency(radio)
  const links = radio.enlaces.map(publicLink).filter(Boolean)
  return <aside role="dialog" aria-labelledby="radio-title" className="radio-detail"
    style={{ '--marker-space': placement.availableHeight + 'px' } as CSSProperties}
    data-right={placement.right} data-top={placement.top} data-closing={closing}>
    <header><span><Icon name="signal" />Medios Escolares</span>
      <button ref={closeButton} onClick={dismiss} aria-label="Cerrar ficha"><Icon name="close" /></button>
    </header>
    <div className="detail-body">
      <div className="radio-art">
      <img src={logo} alt={'Logo de ' + (radio.tipoLogo === 'imagen_planilla' ? radio.nombre : 'Medios Escolares')} />
      </div>
      <div className="radio-info">
      <h2 id="radio-title">{radio.nombre}</h2>
      {frequency && <p className="frequency">{frequency}</p>}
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
