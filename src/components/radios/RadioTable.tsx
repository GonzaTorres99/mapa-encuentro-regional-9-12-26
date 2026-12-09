import { useMemo } from 'react'
import type { RadioCatalog } from '../../data/useRadios'
import { radioFrequency, radioLogo } from '../../data/radios'
import { classifyPublicLink, publicLink } from './publicLink'
import Icon from '../Icon'

const columns = ['Nombre de la radio', 'Logo', 'Frecuencia', 'Escuela', 'Región educativa', 'Distrito', 'Localidad', 'Enlaces', 'Ubicación']
const collator = new Intl.Collator('es-AR', { sensitivity: 'base', numeric: true })

export type RadioSort = 'name' | 'region' | 'platform'

interface Props {
  catalog: RadioCatalog
  onNavigate: (id: string) => void
  sort: RadioSort
  onSort: (sort: RadioSort) => void
}

function firstPlatform(links: string[]) {
  const names = links.map(value => classifyPublicLink(value)?.name).filter(name => name !== undefined)
  return names.sort(collator.compare)[0]
}

export default function RadioTable({ catalog, onNavigate, sort, onSort }: Props) {
  const { radios, failed, retry } = catalog
  const sorted = useMemo(() => {
    const rows = radios?.map(radio => ({ radio, platform: sort === 'platform' ? firstPlatform(radio.enlaces) : undefined }))
    return rows?.sort((a, b) => {
      if (sort === 'region' && a.radio.region !== b.radio.region) return a.radio.region - b.radio.region
      if (sort === 'platform' && a.platform !== b.platform) {
        if (!a.platform) return 1
        if (!b.platform) return -1
        return collator.compare(a.platform, b.platform)
      }
      return collator.compare(a.radio.nombre, b.radio.nombre)
    })
  }, [radios, sort])
  return <section className="directory" aria-labelledby="directory-title">
    <div className="directory-heading">
      <div><p>Programa Medios Escolares</p><h2 id="directory-title">Radios escolares</h2></div>
      {sorted && <div className="directory-tools">
        <span>{sorted.length} radios registradas</span>
        <label className="directory-sort"><Icon name="sort" />Ordenar por
          <select value={sort} onChange={event => onSort(event.target.value as RadioSort)}>
            <option value="name">Nombre de la radio</option>
            <option value="region">Región educativa</option>
            <option value="platform">Tipo de enlace</option>
          </select>
        </label>
      </div>}
    </div>
    {sorted ? <div className="table-scroll" role="region" aria-label="Listado de radios escolares" tabIndex={0}>
      <table aria-labelledby="directory-title">
        <thead><tr>{columns.map(column => <th scope="col" key={column}>{column}</th>)}</tr></thead>
        <tbody>{sorted.map(({ radio }) => {
          const links = radio.enlaces.map(publicLink).filter(Boolean)
          return <tr key={radio.id}>
            <th scope="row">{radio.nombre}</th>
            <td><img src={radioLogo(radio)} loading="lazy" alt="" width="44" height="44" /></td>
            <td>{radioFrequency(radio) || '—'}</td><td>{radio.escuela || '—'}</td>
            <td>{radio.region || '—'}</td><td>{radio.distrito || '—'}</td><td>{radio.localidad || '—'}</td>
            <td>{links.length ? <div className="table-links">{links}</div> : '—'}</td>
            <td><button className="locate" onClick={() => onNavigate(radio.id)} aria-label={'Ver en mapa: ' + radio.nombre + ', ' + radio.localidad}>
              <Icon name="pin" />Ver en mapa</button></td>
          </tr>
        })}</tbody>
      </table>
    </div> : <p role="status">{failed ? <>No se pudieron cargar las radios. <button onClick={retry}>Reintentar</button></> : 'Cargando radios…'}</p>}
  </section>
}
