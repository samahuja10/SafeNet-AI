import { MapContainer, Marker, Popup, TileLayer } from 'react-leaflet'
import crimeLocations from '../data/crimeLocations.json'

export default function MapCard() {
  return (
    <div className="glass overflow-hidden rounded-2xl p-4">
      <div className="h-[420px] overflow-hidden rounded-xl">
        <MapContainer center={[22.9734, 78.6569]} zoom={5} className="h-full w-full">
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="[{s}.tile.openstreetmap.org](https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png)"
          />
          {crimeLocations.map((location) => (
            <Marker key={location.id} position={[location.lat, location.lng]}>
              <Popup>
                <strong>{location.title}</strong>
                <br />
                Severity: {location.severity}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  )
}
