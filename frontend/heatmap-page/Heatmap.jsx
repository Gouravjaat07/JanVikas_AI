'use client'

import { useEffect, useState, useRef } from 'react'
import dynamic from 'next/dynamic'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Loader2, MapPin, Layers } from 'lucide-react'
import 'leaflet/dist/leaflet.css'

// Dynamically import react-leaflet primitives to avoid SSR (Leaflet uses window).
const MapContainer = dynamic(() => import('react-leaflet').then(m => m.MapContainer), { ssr: false })
const TileLayer = dynamic(() => import('react-leaflet').then(m => m.TileLayer), { ssr: false })
const CircleMarker = dynamic(() => import('react-leaflet').then(m => m.CircleMarker), { ssr: false })
const Circle = dynamic(() => import('react-leaflet').then(m => m.Circle), { ssr: false })
const Popup = dynamic(() => import('react-leaflet').then(m => m.Popup), { ssr: false })

const URGENCY_COLOR = { critical: '#dc2626', high: '#f97316', medium: '#eab308', low: '#10b981' }

// Separate map component to prevent re-initialization
function MapDisplay({ center, points, cells, cellMax, layer }) {
  const mapRef = useRef(null)
  
  return (
    <MapContainer ref={mapRef} center={center} zoom={12} scrollWheelZoom={true} style={{ height: '100%', width: '100%' }}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {(layer === 'heatmap' || layer === 'both') && (cells || []).map((c, i) => (
        <Circle
          key={`c${i}`}
          center={[c.lat, c.lng]}
          radius={200 + (c.count / cellMax) * 800}
          pathOptions={{ color: '#dc2626', fillColor: '#dc2626', fillOpacity: 0.15 + (c.count / cellMax) * 0.35, weight: 0 }}
        />
      ))}
      {(layer === 'pins' || layer === 'both') && points.map(p => (
        <CircleMarker
          key={p.id}
          center={[p.lat, p.lng]}
          radius={7}
          pathOptions={{ color: 'white', weight: 2, fillColor: URGENCY_COLOR[p.urgency] || '#64748b', fillOpacity: 0.95 }}
        >
          <Popup>
            <div className="text-sm min-w-[200px]">
              <Badge className="mb-1" style={{ background: URGENCY_COLOR[p.urgency] || '#64748b', color: 'white' }}>{p.urgency}</Badge>
              <div className="font-semibold">{p.summary}</div>
              <div className="text-xs text-slate-500 mt-1">📍 {p.address}</div>
              <div className="text-xs mt-0.5">{p.category} · <b>{p.status}</b></div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  )
}

export function Heatmap() {
  const [data, setData] = useState(null)
  const [layer, setLayer] = useState('both')
  const [urgencyFilter, setUrgencyFilter] = useState('all')
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
    fetch('/api/heatmap').then(r => r.json()).then(setData).catch(() => {})
  }, [])

  const points = (data?.points || []).filter(p => urgencyFilter === 'all' || p.urgency === urgencyFilter)
  const cellMax = Math.max(1, ...(data?.cells || []).map(c => c.count))
  const center = data?.center || [19.15, 72.85]

  return (
    <div className="container py-10 space-y-6">
      <div>
        <div className="text-xs uppercase tracking-widest text-saffron font-semibold">Demand Heatmap · Digital Twin</div>
        <h1 className="text-3xl font-bold text-navy mt-1 flex items-center gap-3"><MapPin className="w-7 h-7" /> Live constituency map</h1>
        <p className="text-muted-foreground">Real OpenStreetMap. Each pin is a complaint. Colour = urgency.</p>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between space-y-0 flex-wrap gap-3">
          <div>
            <CardTitle className="text-navy text-base">{data?.count || 0} complaints plotted · showing {points.length}</CardTitle>
            <CardDescription>North Mumbai · Interactive digital twin</CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="flex gap-1">
              {['pins', 'heatmap', 'both'].map(l => (
                <button key={l} onClick={() => setLayer(l)} className={`text-xs px-3 py-1 rounded-full border ${layer === l ? 'bg-navy text-white' : 'hover:bg-navy/5'}`}>
                  <Layers className="w-3 h-3 inline mr-1" />{l}
                </button>
              ))}
            </div>
            <div className="flex gap-1">
              {['all', 'critical', 'high', 'medium', 'low'].map(u => (
                <button key={u} onClick={() => setUrgencyFilter(u)} className={`text-xs px-2.5 py-1 rounded-full border capitalize ${urgencyFilter === u ? 'bg-navy text-white' : 'hover:bg-navy/5'}`}>
                  {u !== 'all' && <span className="inline-block w-2 h-2 rounded-full mr-1" style={{ background: URGENCY_COLOR[u] }} />}
                  {u}
                </button>
              ))}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {!data || !mounted ? (
            <div className="h-[500px] flex items-center justify-center"><Loader2 className="w-6 h-6 animate-spin text-navy" /></div>
          ) : (
            <div className="rounded-lg overflow-hidden border" style={{ height: 560 }}>
              <MapDisplay center={center} points={points} cells={data.cells} cellMax={cellMax} layer={layer} />
            </div>
          )}
          <div className="flex items-center gap-4 text-xs mt-3">
            {Object.entries(URGENCY_COLOR).map(([k, v]) => (
              <div key={k} className="flex items-center gap-1.5"><span className="w-3 h-3 rounded-full" style={{ background: v }} />{k}</div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
