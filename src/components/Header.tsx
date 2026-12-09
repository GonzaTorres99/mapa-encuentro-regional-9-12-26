import Icon from './Icon'

export default function Header({ table, onToggle }: { table: boolean; onToggle: () => void }) {
  return <header className="masthead">
    <img src={import.meta.env.BASE_URL + 'images/logo-meb.png'} alt="Medios Escolares" width="52" height="52" />
    <div><h1>Mapa de Radios Escolares</h1><p>Medios Escolares · Provincia de Buenos Aires</p></div>
    <button type="button" className="view-toggle" onClick={onToggle}>
      <Icon name={table ? 'map' : 'table'} />{table ? 'Ver mapa' : 'Ver tabla'}
    </button>
  </header>
}
