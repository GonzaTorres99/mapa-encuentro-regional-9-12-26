import { useEffect } from 'react'
import { layerGroup, tooltip } from 'leaflet'
import { useMap } from 'react-leaflet'
import type { Point } from 'leaflet'
import type { RegionLabel } from '../../data/regions'
import { mapConfig } from '../../config/mapConfig'

export default function RegionLabels({ labels }: { labels: RegionLabel[] }) {
  const map = useMap()
  useEffect(() => {
    const group = layerGroup().addTo(map)
    function update() {
      group.clearLayers()
      const accepted: Point[] = []
      const gap = mapConfig.labelDiameter + mapConfig.labelGap
      const scale = map.getZoomScale(map.getZoom(), 0)
      for (const { id, anchor, radius } of labels) {
        if (radius * scale < mapConfig.labelDiameter / 2) continue
        const pixel = anchor.multiplyBy(scale)
        if (accepted.some(other => pixel.distanceTo(other) < gap)) continue
        accepted.push(pixel)
        tooltip({ pane: 'overlayPane', direction: 'center', permanent: true, className: 'region-number', opacity: 1 })
          .setLatLng(map.unproject(anchor, 0)).setContent(String(id)).addTo(group)
      }
    }
    update()
    map.on('zoomend', update)
    return () => { map.off('zoomend', update); group.remove() }
  }, [map, labels])
  return null
}
