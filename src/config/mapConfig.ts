import type { FitBoundsOptions, PathOptions } from 'leaflet'

export const mapConfig = {
  tiles: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
  attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  colors: ['#72afa2', '#90b6c6', '#b7b584', '#80a5ba', '#a1b998', '#799f9d'],
  fit: { padding: [24, 24], animate: false } satisfies FitBoundsOptions,
  panMargin: 0.3,
  labelDiameter: 24,
  labelGap: 5,
  zoomSnap: 0.25,
  maxZoom: 19,
  radioZoom: 14,
}
export function regionStyle(id: number): PathOptions {
  return { color: '#396764', weight: 1.3, opacity: 0.92,
    fillColor: mapConfig.colors[(id - 1) % mapConfig.colors.length], fillOpacity: 0.37 }
}
export const hoverStyle: PathOptions = { weight: 2.2, color: '#184e4a', fillOpacity: 0.54 }
