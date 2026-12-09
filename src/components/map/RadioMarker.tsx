import { memo, useMemo } from 'react'
import { divIcon, DomEvent } from 'leaflet'
import type { LeafletKeyboardEvent } from 'leaflet'
import { Marker, Tooltip } from 'react-leaflet'
import type { Radio } from '../../data/radios'

const symbol = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="m5 8 12-5M5 12h14"/><rect x="3" y="8" width="18" height="13" rx="3"/><circle cx="9" cy="16" r="2"/><path d="M15 16h2"/></svg>'
const makeIcon = (selected: boolean) => divIcon({
  html: symbol, className: 'radio-pin' + (selected ? ' is-selected' : ''),
  iconSize: [26, 26], iconAnchor: [13, 13], tooltipAnchor: [0, -14],
})
const standard = makeIcon(false)
const active = makeIcon(true)

export default memo(function RadioMarker({ radio, selected, onSelect }: {
  radio: Radio; selected: boolean; onSelect: (radio: Radio) => void
}) {
  const position = useMemo<[number, number]>(() => [radio.latitud, radio.longitud], [radio])
  const events = useMemo(() => ({
    click: () => onSelect(radio),
    keydown: (event: LeafletKeyboardEvent) => {
      if (['Enter', ' '].includes(event.originalEvent.key)) {
        DomEvent.stop(event.originalEvent)
        onSelect(radio)
      }
    },
  }), [onSelect, radio])
  return <Marker position={position} title={radio.nombre} alt={radio.nombre} bubblingMouseEvents={false}
    icon={selected ? active : standard} zIndexOffset={selected ? 10000 : 0} eventHandlers={events}>
    <Tooltip direction="top">{radio.nombre}</Tooltip>
  </Marker>
})
