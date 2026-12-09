import { GeoJSON, useMap } from 'react-leaflet'
import { Polygon } from 'leaflet'
import type { Layer } from 'leaflet'
import type { Regions } from '../../data/regions'
import { hoverStyle, mapConfig, regionStyle } from '../../config/mapConfig'

export default function RegionLayer({ regions }: { regions: Regions }) {
  const map = useMap()
  function bindRegion(feature: Regions['features'][number], layer: Layer) {
    if (!(layer instanceof Polygon)) return
    const { id_region, nombre } = feature.properties
    const tooltip = document.createElement('span')
    tooltip.textContent = nombre
    layer.bindTooltip(tooltip, { sticky: true, direction: 'top', className: 'region-tip' })
    const select = () => {
      layer.closeTooltip()
      map.fitBounds(layer.getBounds(), mapConfig.fit)
    }
    layer.on({
      click: select,
      mouseover: () => layer.setStyle(hoverStyle),
      mouseout: () => layer.setStyle(regionStyle(id_region)),
      add: () => {
        const path = layer.getElement()
        path?.setAttribute('tabindex', '0')
        path?.setAttribute('role', 'button')
        path?.setAttribute('aria-label', 'Acercar a ' + nombre)
        path?.addEventListener('keydown', event => {
          if (event instanceof KeyboardEvent && ['Enter', ' '].includes(event.key)) {
            event.preventDefault()
            event.stopPropagation()
            select()
          }
        })
      },
    })
  }
  return <GeoJSON data={regions} style={feature => regionStyle(feature?.properties.id_region)}
    onEachFeature={bindRegion} />
}
