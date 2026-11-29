import { useEffect, useMemo, useState } from 'react'
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet'
import { ArrowUpRight, Leaf, MapPin, ShieldAlert } from 'lucide-react'
import plantsData from '../data/plants.json'
import districtData from '../data/districts.json'
import references from '../data/references.json'

type Plant = typeof plantsData[number]
type District = typeof districtData.units[number]
type RecordItem = typeof districtData.records[number]
type Ref = typeof references[number]

const plants = plantsData as Plant[]
const districts = districtData.units as District[]
const records = districtData.records as RecordItem[]
const sourceById = Object.fromEntries(references.map((source) => [source.id, source])) as Record<string, Ref>
const overviewCenter: [number, number] = [42.9, 69.1]

function MapFocus({ center, zoom }: { center: [number, number]; zoom: number }) {
  const map = useMap()
  useEffect(() => {
    map.flyTo(center, zoom, { duration: 0.7 })
  }, [center, zoom, map])
  return null
}

export default function DistrictAtlas({ onOpenPlant }: { onOpenPlant: (plant: Plant) => void }) {
  const [districtId, setDistrictId] = useState('tulkibas')
  const selectedDistrict = districts.find((district) => district.id === districtId) ?? districts[0]
  const districtRecords = useMemo(() => records.filter((record) => record.districtId === districtId), [districtId])
  const markerRecords = districtRecords.filter((record) => record.coordinates)
  const center: [number, number] = markerRecords[0]?.coordinates
    ? markerRecords[0].coordinates as [number, number]
    : overviewCenter
  const zoom = markerRecords.length ? 11 : 7

  return <section className="content-section district-section">
    <div className="section-title">
      <p className="eyebrow">02 / АУДАНДЫҚ ЗЕРТТЕУ АТЛАСЫ</p>
      <h2>Өсімдікті аудан бойынша қарау</h2>
      <p className="section-description">Ауданды таңдаңыз: жарияланған зерттеу локалитеттері, сол аумақта аталған түрлер және картадағы географиялық дәлел бір жерден ашылады.</p>
    </div>

    <div className="district-select-row">
      <label className="select-wrap district-select"><span>ЗЕРТТЕЛЕТІН АУДАН</span>
        <select value={districtId} onChange={(event) => setDistrictId(event.target.value)} aria-label="Зерттелетін ауданды таңдаңыз">
          {districts.map((district) => <option key={district.id} value={district.id}>{district.name}</option>)}
        </select>
      </label>
      <p><MapPin size={15} /> Қазір: <strong>{selectedDistrict.name}</strong></p>
    </div>

    <div className="district-layout">
      <div className="district-map-column">
        <div className="map-card district-map-card">
          <MapContainer center={overviewCenter} zoom={7} scrollWheelZoom={false} className="leaflet-map district-leaflet-map">
            <MapFocus center={center} zoom={zoom} />
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> қатысушылары' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {markerRecords.map((record) => <CircleMarker key={record.id} center={record.coordinates as [number, number]} radius={9} pathOptions={{ color: '#fffdf7', weight: 3, fillColor: '#a78c4f', fillOpacity: 1 }}>
              <Popup><strong>{record.coordinateLabel}</strong><br />{record.locality}<br /><small>{record.coordinateNote}</small></Popup>
            </CircleMarker>)}
          </MapContainer>
          <div className="map-scale"><span className="scale-mark" /> {markerRecords.length ? 'Локалитеттің бағдар нүктесі' : 'Аудандық географиялық дәлдік жарияланбаған'}</div>
        </div>
        <div className="district-map-note"><ShieldAlert size={16} /><span>Карта нүктесі нақты дара өсімдіктің координаты емес. Өсімдік дерегі тек жарияланымда көрсетілген аудан мен мекен аясында беріледі.</span></div>
      </div>

      <aside className="district-evidence-panel">
        <span className="map-index">АУДАН ПАСПОРТЫ</span>
        <h3>{selectedDistrict.name}</h3>
        {districtRecords.length ? <>
          <p className="district-summary">Аудандық зерттеу дерегі табылды. Төменде мақалада аталған өсімдіктер мен локалитеттер көрсетілген.</p>
          <div className="district-record-list">{districtRecords.map((record) => <article className="district-record" key={record.id}>
            <div className="district-record-meta"><span>{record.year}</span><span>{record.plantIds.length} каталог таксоны</span></div>
            <h4>{record.locality}</h4>
            <p>{record.evidence}</p>
            <div className="district-plant-list">{record.plantIds.map((id) => plants.find((plant) => plant.id === id)).filter((plant): plant is Plant => Boolean(plant)).map((plant) => <button className="district-plant-link" key={plant.id} onClick={() => onOpenPlant(plant)}>
              <span><strong>{plant.nameKk}</strong><em>{plant.latin}</em></span>
              {plant.rarity && <small>Сирек түр</small>}
              <ArrowUpRight size={15} />
            </button>)}</div>
            <div className="district-source-links">{record.sourceIds.map((id) => sourceById[id]).filter(Boolean).map((source) => <a href={source.url} target="_blank" rel="noreferrer" key={source.id}>{source.type} · {source.year}</a>)}</div>
          </article>)}</div>
        </> : <div className="district-gap"><Leaf size={22} /><p>{districtData.dataGap}</p><small>Ауданның зерттелмегенін немесе өсімдік түрлері жоқ екенін білдірмейді.</small></div>}
      </aside>
    </div>
    <p className="district-source-footnote">Аудан атаулары ресми әкімшілік тізімнен алынды. <a href={sourceById['district-units']?.url} target="_blank" rel="noreferrer">Әкімшілік дереккөзді ашу</a></p>
  </section>
}

