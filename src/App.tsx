import Header from './components/Header'
import SchoolRadioMap from './components/map/SchoolRadioMap'

export default function App() {
  return <div className="app-shell">
    <Header />
    <main aria-label="Mapa interactivo de las regiones educativas"><SchoolRadioMap /></main>
  </div>
}
