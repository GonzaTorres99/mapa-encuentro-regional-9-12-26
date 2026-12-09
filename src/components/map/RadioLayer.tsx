import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { useMap } from 'react-leaflet'
import { loadRadios } from '../../data/radios'
import type { Radio } from '../../data/radios'
import RadioMarker from './RadioMarker'
import RadioDetail from '../radios/RadioDetail'

export default function RadioLayer() {
  const map = useMap()
  const [radios, setRadios] = useState<Radio[]>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [selected, select] = useState<Radio | null>(null)
  const close = useCallback(() => {
    const pin = map.getContainer().querySelector<HTMLElement>('.radio-pin.is-selected')
    select(null)
    pin?.focus({ preventScroll: true })
  }, [map])
  useEffect(() => {
    let active = true
    loadRadios().then(rows => { if (active) setRadios(rows) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [attempt])
  return <>
    {radios?.map(radio => <RadioMarker key={radio.id} radio={radio} selected={radio === selected} onSelect={select} />)}
    {createPortal(<>
      <div className="layer-key">
        <div><i className="region-swatch" />Regiones educativas</div>
        <div role="status"><i className="radio-swatch" />{radios ? radios.length + ' radios escolares' :
          failed ? <>Radios sin cargar <button onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Reintentar</button></> :
          'Cargando radios…'}</div>
      </div>
      {selected && radios && <RadioDetail key={selected.id} radio={selected} radios={radios} onSelect={select} onClose={close} />}
    </>, map.getContainer().parentElement!)}
  </>
}
