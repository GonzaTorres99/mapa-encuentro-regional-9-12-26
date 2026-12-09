import { useCallback, useState } from 'react'
import Header from './components/Header'
import SchoolRadioMap from './components/map/SchoolRadioMap'
import RadioLayer from './components/map/RadioLayer'
import RadioTable, { type RadioSort } from './components/radios/RadioTable'
import { useRadios } from './data/useRadios'
import type { Radio } from './data/radios'

export default function App() {
  const [table, setTable] = useState(false)
  const [sort, setSort] = useState<RadioSort>('name')
  const [selected, select] = useState<Radio | null>(null)
  const [target, setTarget] = useState<Radio | null>(null)
  const catalog = useRadios()
  const finishNavigation = useCallback(() => setTarget(null), [])

  function toggleView() {
    select(null)
    setTarget(null)
    setTable(!table)
  }
  function navigate(id: string) {
    const radio = catalog.radios?.find(row => row.id === id)
    if (radio) {
      setTarget(radio)
      setTable(false)
    }
  }
  return <div className="app-shell">
    <Header table={table} onToggle={toggleView} />
    <main aria-label={table ? 'Directorio de radios escolares' : 'Mapa interactivo de las regiones educativas'}>
      <div className="map-view" inert={table} aria-hidden={table}>
        <SchoolRadioMap>
          <RadioLayer catalog={catalog} visible={!table} selected={selected} onSelect={select}
            target={target} onNavigated={finishNavigation} />
        </SchoolRadioMap>
      </div>
      {table && <RadioTable catalog={catalog} onNavigate={navigate} sort={sort} onSort={setSort} />}
    </main>
  </div>
}
