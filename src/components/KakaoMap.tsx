'use client'

import { useEffect, useRef } from 'react'
import Script from 'next/script'

declare global {
  interface Window {
    kakao: any
  }
}

interface Company {
  id: number
  name: string
  position: { lat: number; lng: number }
  address: string
  jobCount: number
  jobs: string[]
}

interface KakaoMapProps {
  companies: Company[]
  onMarkerClick: (company: Company) => void
}

export default function KakaoMap({ companies, onMarkerClick }: KakaoMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null)
  const mapRef = useRef<any>(null)
  const markersRef = useRef<any[]>([])

  const initializeMap = () => {
    if (!mapContainer.current || !window.kakao?.maps) return

    const options = {
      center: new window.kakao.maps.LatLng(37.5665, 126.9780), // Seoul center
      level: 8, // Zoom level
    }

    const map = new window.kakao.maps.Map(mapContainer.current, options)
    mapRef.current = map

    // Add markers for each company
    companies.forEach((company) => {
      const markerPosition = new window.kakao.maps.LatLng(
        company.position.lat,
        company.position.lng
      )

      // Custom marker image
      const imageSrc = 'https://t1.daumcdn.net/localimg/localimages/07/mapapidoc/markerStar.png'
      const imageSize = new window.kakao.maps.Size(24, 35)
      const markerImage = new window.kakao.maps.MarkerImage(imageSrc, imageSize)

      const marker = new window.kakao.maps.Marker({
        position: markerPosition,
        map: map,
        title: company.name,
        image: markerImage,
      })

      // Create info window
      const infowindow = new window.kakao.maps.InfoWindow({
        content: `
          <div style="padding:5px; min-width:150px;">
            <strong>${company.name}</strong>
            <br/>
            <small>${company.jobCount}개 포지션</small>
          </div>
        `,
      })

      // Add click event
      window.kakao.maps.event.addListener(marker, 'click', () => {
        onMarkerClick(company)
      })

      // Add hover events
      window.kakao.maps.event.addListener(marker, 'mouseover', () => {
        infowindow.open(map, marker)
      })

      window.kakao.maps.event.addListener(marker, 'mouseout', () => {
        infowindow.close()
      })

      markersRef.current.push(marker)
    })

    // Add map controls
    const mapTypeControl = new window.kakao.maps.MapTypeControl()
    map.addControl(mapTypeControl, window.kakao.maps.ControlPosition.TOPRIGHT)

    const zoomControl = new window.kakao.maps.ZoomControl()
    map.addControl(zoomControl, window.kakao.maps.ControlPosition.RIGHT)
  }

  useEffect(() => {
    if (window.kakao?.maps) {
      initializeMap()
    }
  }, [companies])

  return (
    <>
      <Script
        src={`//dapi.kakao.com/v2/maps/sdk.js?appkey=${process.env.NEXT_PUBLIC_KAKAO_MAP_KEY}&autoload=false`}
        strategy="afterInteractive"
        onLoad={() => {
          window.kakao.maps.load(() => {
            initializeMap()
          })
        }}
      />
      <div ref={mapContainer} className="w-full h-full" />
    </>
  )
}