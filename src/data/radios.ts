export interface Radio {
  id: string
  nombre: string
  escuela: string
  region: number
  distrito: string
  localidad: string
  latitud: number
  longitud: number
  frecuencia: string | null
  logo: string | null
  tipoLogo: 'imagen_planilla' | 'generico' | 'sin_logo'
  enlaces: string[]
  mostrarEnMapa: boolean
}

let pending: Promise<Radio[]> | undefined

export function radioLogo(radio: Radio) {
  return import.meta.env.BASE_URL + (radio.logo || '/images/radios/logo-generico.webp').replace(/^\//, '')
}

export function radioFrequency(radio: Radio) {
  if (radio.id === 'radio-43' || !radio.frecuencia) return null
  return radio.frecuencia.replace(/\s*mhz$/i, '') + ' MHz'
}

async function fetchRadios(): Promise<Radio[]> {
  const response = await fetch(import.meta.env.BASE_URL + 'data/radios.json')
  if (!response.ok) throw new Error('No se pudieron cargar las radios')
  const radios: Radio[] = await response.json()
  return radios.filter(radio => radio.mostrarEnMapa === true)
}

export function loadRadios() {
  return pending ??= fetchRadios().catch((error: unknown) => {
    pending = undefined
    throw error
  })
}
