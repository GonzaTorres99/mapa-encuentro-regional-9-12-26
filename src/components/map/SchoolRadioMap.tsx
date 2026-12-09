import { useEffect, useState } from 'react'
import { MapContainer, TileLayer } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import { loadRegions } from '../../data/regions'
import type { RegionData } from '../../data/regions'
import { mapConfig } from '../../config/mapConfig'
import RegionLayer from './RegionLayer'
import RegionLabels from './RegionLabels'
import MapControls from './MapControls'
import type { ReactNode } from 'react'

export default function SchoolRadioMap({ children }: { children: ReactNode }) {
  const [data, setData] = useState<RegionData>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    loadRegions().then(result => { if (active) setData(result) })
      .catch(() => { if (active) setFailed(true) })
    return () => { active = false }
  }, [attempt])
  if (!data) return (
    <div className="map-status" role="status">
      {failed ? <>No se pudo cargar la cartografía.
        <button onClick={() => { setFailed(false); setAttempt(attempt + 1) }}>Reintentar</button>
      </> : 'Cargando regiones educativas…'}
    </div>
  )
  return (
    <MapContainer className="region-map" bounds={data.bounds} boundsOptions={mapConfig.fit}
      maxBounds={data.bounds.pad(mapConfig.panMargin)} maxBoundsViscosity={0.85}
      zoomSnap={mapConfig.zoomSnap} maxZoom={mapConfig.maxZoom} zoomControl={false}
      zoomAnimation={false} trackResize={false}>
      <TileLayer url={mapConfig.tiles} attribution={mapConfig.attribution} maxZoom={mapConfig.maxZoom} />
      <RegionLayer regions={data.regions} />
      <RegionLabels labels={data.labels} />
      <MapControls bounds={data.bounds} />
      {children}
    </MapContainer>
  )
}
