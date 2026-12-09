import { useCallback, useLayoutEffect } from 'react'
import { createPortal } from 'react-dom'
import { useMap } from 'react-leaflet'
import type { RadioCatalog } from '../../data/useRadios'
import type { Radio } from '../../data/radios'
import { mapConfig } from '../../config/mapConfig'
import RadioMarker from './RadioMarker'
import RadioDetail from '../radios/RadioDetail'

interface Props {
  catalog: RadioCatalog
  visible: boolean
  target: Radio | null
  selected: Radio | null
  onSelect: (radio: Radio | null) => void
  onNavigated: () => void
}

export default function RadioLayer({ catalog, visible, target, selected, onSelect, onNavigated }: Props) {
  const map = useMap()
  const { radios, failed, retry } = catalog
  const close = useCallback(() => {
    const pin = map.getContainer().querySelector<HTMLElement>('.radio-pin.is-selected')
    onSelect(null)
    pin?.focus({ preventScroll: true })
  }, [map, onSelect])
  useLayoutEffect(() => {
    if (!visible) return
    const container = map.getContainer()
    function navigate() {
      if (!container.clientWidth || !container.clientHeight) return false
      map.invalidateSize({ animate: false })
      if (target) {
        map.setView([target.latitud, target.longitud], mapConfig.radioZoom, { animate: false })
        onSelect(target)
        onNavigated()
      }
      return true
    }
    if (navigate()) return
    const observer = new ResizeObserver(() => { if (navigate()) observer.disconnect() })
    observer.observe(container)
    return () => observer.disconnect()
  }, [map, visible, target, onSelect, onNavigated])

  return <>
    {radios?.map(radio => <RadioMarker key={radio.id} radio={radio} selected={radio === selected} onSelect={onSelect} />)}
    {createPortal(<>
      <div className="layer-key">
        <div><i className="region-swatch" />Regiones educativas</div>
        <div role="status"><i className="radio-swatch" />{radios ? radios.length + ' radios escolares' :
          failed ? <>Radios sin cargar <button onClick={retry}>Reintentar</button></> : 'Cargando radios…'}</div>
      </div>
      {visible && selected && radios && <RadioDetail key={selected.id} radio={selected} radios={radios} onSelect={onSelect} onClose={close} />}
    </>, map.getContainer().parentElement!)}
  </>
}
