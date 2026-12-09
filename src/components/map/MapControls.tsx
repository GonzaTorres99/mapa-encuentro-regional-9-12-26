import { useEffect, useRef } from 'react'
import { DomEvent, latLngBounds, point } from 'leaflet'
import type { LatLngBounds } from 'leaflet'
import { useMap, ZoomControl } from 'react-leaflet'
import { mapConfig } from '../../config/mapConfig'

export default function MapControls({ bounds }: { bounds: LatLngBounds }) {
  const map = useMap()
  const control = useRef<HTMLButtonElement>(null)
  useEffect(() => {
    const button = control.current!
    DomEvent.disableClickPropagation(button)
    DomEvent.disableScrollPropagation(button)
    const observer = new ResizeObserver(() => {
      const wasOverview = map.getBounds().contains(bounds)
      // Suspend the pan constraint while the old pixel origin is being replaced.
      map.setMaxBounds(latLngBounds([]))
      map.stop()
      map.invalidateSize({ animate: false })
      map.setMinZoom(0)
      const overviewZoom = map.getBoundsZoom(bounds, false, point(mapConfig.fit.padding).multiplyBy(2))
      map.setMinZoom(Math.max(0, overviewZoom - 1))
      if (wasOverview) map.fitBounds(bounds, mapConfig.fit)
      map.setMaxBounds(bounds.pad(mapConfig.panMargin))
    })
    observer.observe(map.getContainer())
    return () => { observer.disconnect(); DomEvent.off(button) }
  }, [map, bounds])
  return <>
    <ZoomControl position="topright" zoomInTitle="Acercar" zoomOutTitle="Alejar" />
    <button ref={control} className="home-control" onClick={() => map.fitBounds(bounds, mapConfig.fit)}
      title="Ver toda la provincia" aria-label="Ver toda la provincia">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M9 4H4v5m11-5h5v5M4 15v5h5m11-5v5h-5" />
      </svg>
    </button>
  </>
}
