'use client'

import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface CholoMapProps {
  stops: Array<{ lat: number; lng: number; name: string; order: number; category?: string; est_cost?: number }>
  startLat: number
  startLng: number
  trafficLevel?: 'light' | 'moderate' | 'heavy'
  className?: string
  onUserLocation?: (lat: number, lng: number) => void
}

export function CholoMap({ stops, startLat, startLng, trafficLevel, className, onUserLocation }: CholoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const userMarkerRef = useRef<L.Marker | null>(null)
  const geoRequestedRef = useRef(false)

  useEffect(() => {
    if (!mapRef.current) return

    if (!mapInstanceRef.current) {
      mapInstanceRef.current = L.map(mapRef.current).setView([startLat, startLng], 13)
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors'
      }).addTo(mapInstanceRef.current)
    }

    const map = mapInstanceRef.current

    // Clear dynamic layers but keep the user location marker
    map.eachLayer((layer) => {
      if (layer === userMarkerRef.current) return
      if (layer instanceof L.Marker || layer instanceof L.Polyline) {
        map.removeLayer(layer)
      }
    })

    const createIcon = (color: string, label: string) => L.divIcon({
      html: `<div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; color: white; display: flex; align-items: center; justify-content: center; font-size: 12px; font-weight: bold; border: 2px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${label}</div>`,
      className: '',
      iconSize: [24, 24],
      iconAnchor: [12, 12]
    })

    L.marker([startLat, startLng], { icon: createIcon('#4CAF50', 'S') })
      .bindPopup('Start')
      .addTo(map)

    stops.forEach((stop, idx) => {
      const color = idx === 0 ? '#2196F3' : idx === stops.length - 1 ? '#F44336' : '#FFB84D'
      const costStr = stop.est_cost ? ` | ৳${stop.est_cost}` : ''
      L.marker([stop.lat, stop.lng], { icon: createIcon(color, stop.order.toString()) })
        .bindPopup(`<b>${stop.order}. ${stop.name}</b>${stop.category ? `<br>${stop.category}` : ''}${costStr}`)
        .addTo(map)
    })

    // Fetch and draw route using OSRM
    if (stops.length > 0) {
      const sorted = [...stops].sort((a, b) => a.order - b.order)
      const allPoints = [{ lat: startLat, lng: startLng }, ...sorted]
      const coordinates = allPoints.map(p => `${p.lng},${p.lat}`).join(';')
      
      const url = `https://router.project-osrm.org/route/v1/car/${coordinates}?overview=full&geometries=geojson`
      
      fetch(url)
        .then(res => res.json())
        .then(data => {
          if (data.code === 'Ok' && data.routes && data.routes[0]) {
            const route = data.routes[0]
            const latLngs = route.geometry.coordinates.map((c: any) => [c[1], c[0]])
            const strokeColor = trafficLevel === 'heavy' ? '#FF5555' : trafficLevel === 'moderate' ? '#FFB84D' : '#4CAF50'
            
            const polyline = L.polyline(latLngs, {
              color: strokeColor,
              weight: 5,
              opacity: 0.8,
            }).addTo(map)

            map.fitBounds(polyline.getBounds(), { padding: [20, 20] })
          }
        })
        .catch(err => console.error('[CholoMap] Route fetch error:', err))
    }

    // Ensure map dimensions are correct (needed when rendered inside flex containers)
    requestAnimationFrame(() => map.invalidateSize())

    // Request user location once
    if (!geoRequestedRef.current && navigator.geolocation) {
      geoRequestedRef.current = true
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords
          if (!map) return
          if (userMarkerRef.current) map.removeLayer(userMarkerRef.current)
          const marker = L.marker([latitude, longitude], {
            icon: L.divIcon({
              html: '<div style="width:18px;height:18px;background:#3B82F6;border:3px solid white;border-radius:50%;box-shadow:0 0 0 4px rgba(59,130,246,0.35);"></div>',
              className: '',
              iconSize: [18, 18],
              iconAnchor: [9, 9],
            }),
          })
            .bindPopup('<b>Your Location</b>')
            .addTo(map)
          userMarkerRef.current = marker
          onUserLocation?.(latitude, longitude)
        },
        () => { /* permission denied or unavailable — silently ignore */ },
        { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 }
      )
    }
  }, [startLat, startLng, stops, trafficLevel])

  // Explicitly return div without dynamically rendering Leaflet CSS here
  return <div ref={mapRef} className={className ?? "w-full h-[500px] rounded-2xl border border-border shadow-lg z-0 relative"} />
}
