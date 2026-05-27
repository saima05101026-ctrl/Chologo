'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Loader } from '@googlemaps/js-api-loader'

interface CholoMapProps {
  stops: Array<{ lat: number; lng: number; name: string; order: number }>
  startLat: number
  startLng: number
  trafficLevel?: 'light' | 'moderate' | 'heavy'
}

export function CholoMap({ stops, startLat, startLng, trafficLevel }: CholoMapProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const [map, setMap] = useState<google.maps.Map | null>(null)
  const [directionsRenderer, setDirectionsRenderer] =
    useState<google.maps.DirectionsRenderer | null>(null)

  useEffect(() => {
    if (!mapRef.current || !process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) return

    const loader = new Loader({
      apiKey: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY,
      version: 'weekly',
      libraries: ['places', 'routes'],
    })

    loader.load().then((google) => {
      const mapInstance = new google.maps.Map(mapRef.current!, {
        zoom: 13,
        center: { lat: startLat, lng: startLng },
        mapTypeId: 'roadmap',
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'on' }],
          },
        ],
      })

      // Add start marker
      new google.maps.Marker({
        position: { lat: startLat, lng: startLng },
        map: mapInstance,
        title: 'Start',
        icon: 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
      })

      // Add stop markers
      stops.forEach((stop, idx) => {
        const color =
          idx === 0
            ? 'blue'
            : idx === stops.length - 1
              ? 'red'
              : 'yellow'

        new google.maps.Marker({
          position: { lat: stop.lat, lng: stop.lng },
          map: mapInstance,
          title: `${stop.order}. ${stop.name}`,
          label: `${stop.order}`,
          icon: `http://maps.google.com/mapfiles/ms/icons/${color}-dot.png`,
        })
      })

      // Draw polyline connecting stops
      if (stops.length > 1) {
        const polylineStops = [
          { lat: startLat, lng: startLng },
          ...stops.sort((a, b) => a.order - b.order).map((s) => ({ lat: s.lat, lng: s.lng })),
        ]

        new google.maps.Polyline({
          path: polylineStops,
          geodesic: true,
          strokeColor:
            trafficLevel === 'heavy'
              ? '#FF5555'
              : trafficLevel === 'moderate'
                ? '#FFB84D'
                : '#4CAF50',
          strokeOpacity: 0.7,
          strokeWeight: 3,
          map: mapInstance,
        })
      }

      setMap(mapInstance)
    })
  }, [startLat, startLng, stops, trafficLevel])

  // Draw directions with traffic overlay
  useEffect(() => {
    if (!map || stops.length < 2) return

    const directionsService = new google.maps.DirectionsService()
    const renderer = new google.maps.DirectionsRenderer({
      map,
      suppressMarkers: true,
      polylineOptions: {
        strokeColor:
          trafficLevel === 'heavy'
            ? '#FF5555'
            : trafficLevel === 'moderate'
              ? '#FFB84D'
              : '#4CAF50',
        strokeWeight: 4,
      },
    })

    const sortedStops = [...stops].sort((a, b) => a.order - b.order)
    const waypoints = sortedStops.slice(0, -1).map((s) => ({ location: new google.maps.LatLng(s.lat, s.lng) }))
    const destination = sortedStops[sortedStops.length - 1]

    directionsService.route(
      {
        origin: new google.maps.LatLng(startLat, startLng),
        destination: new google.maps.LatLng(destination.lat, destination.lng),
        waypoints,
        travelMode: google.maps.TravelMode.DRIVING,
        drivingOptions: {
          departureTime: new Date(),
          trafficModel: google.maps.TrafficModel.PESSIMISTIC,
        },
        optimizeWaypoints: false,
      },
      (result, status) => {
        if (status === google.maps.DirectionsStatus.OK && result) {
          renderer.setDirections(result)
          setDirectionsRenderer(renderer)
        }
      }
    )
  }, [map, stops, startLat, startLng, trafficLevel])

  return <div ref={mapRef} className="w-full h-[500px] rounded-2xl border border-border shadow-lg" />
}
