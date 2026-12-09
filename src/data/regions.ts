import { CRS, LineUtil, latLng, latLngBounds, point } from 'leaflet'
import type { LatLngBounds, Point } from 'leaflet'
import type { FeatureCollection, Polygon, MultiPolygon, Position } from 'geojson'

export type Regions = FeatureCollection<Polygon | MultiPolygon, { id_region: number; nombre: string }>
export type RegionLabel = { id: number; anchor: Point; radius: number }
export type RegionData = { regions: Regions; bounds: LatLngBounds; labels: RegionLabel[] }

// Scan in Mercator coordinates. Even/odd intersections exclude polygon holes.
function interiorLabel(rings: Point[][]) {
  const ys = rings[0].map(p => p.y)
  const top = Math.min(...ys)
  const height = Math.max(...ys) - top
  let anchor = rings[0][0]
  let radius = 0
  for (let row = 0; row < 15; row++) {
    const y = top + height * (row + 0.5) / 15
    const crossings: number[] = []
    for (const ring of rings) {
      for (let i = 1; i < ring.length; i++) {
        const a = ring[i - 1], b = ring[i]
        if ((a.y > y) !== (b.y > y)) crossings.push(a.x + (y - a.y) * (b.x - a.x) / (b.y - a.y))
      }
    }
    crossings.sort((a, b) => a - b)
    for (let i = 1; i < crossings.length; i += 2) {
      const halfWidth = (crossings[i] - crossings[i - 1]) / 2
      if (halfWidth <= radius) continue
      const candidate = point(crossings[i - 1] + halfWidth, y)
      let distance = halfWidth
      for (const ring of rings) {
        for (let j = 1; j < ring.length && distance > radius; j++) {
          distance = Math.min(distance, LineUtil.pointToSegmentDistance(candidate, ring[j - 1], ring[j]))
        }
      }
      if (distance > radius) { anchor = candidate; radius = distance }
    }
  }
  return { anchor, radius }
}

let pending: Promise<RegionData> | undefined
async function fetchRegions(): Promise<RegionData> {
  const response = await fetch(import.meta.env.BASE_URL + 'data/regiones.geojson')
  if (!response.ok) throw new Error('Error al cargar las regiones')
  const regions: Regions = await response.json()
  if (regions.type !== 'FeatureCollection' || !regions.features.length) throw new Error('Cartografía vacía')
  const bounds = latLngBounds([])
  function project([lng, lat]: Position) {
    const location = latLng(lat, lng)
    bounds.extend(location)
    return CRS.EPSG3857.latLngToPoint(location, 0)
  }
  const labels = regions.features.map(({ geometry, properties }) => {
    const polygons = geometry.type === 'Polygon' ? [geometry.coordinates] : geometry.coordinates
    const candidates = polygons.map(rings => interiorLabel(rings.map(ring => ring.map(project))))
    return { id: properties.id_region, ...candidates.reduce((a, b) => a.radius >= b.radius ? a : b) }
  }).sort((a, b) => b.radius - a.radius)
  return { regions, bounds, labels }
}

export function loadRegions() {
  return pending ??= fetchRegions().catch((error: unknown) => {
    pending = undefined
    throw error
  })
}
