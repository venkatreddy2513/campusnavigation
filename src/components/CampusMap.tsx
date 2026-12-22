import { useEffect, useMemo, useState } from 'react'
import {
  APIProvider,
  Map,
  Marker,
  InfoWindow,
  useMap,
  useApiIsLoaded,
} from '@vis.gl/react-google-maps'
import { ExternalLink, MapPin, LocateFixed, Loader2 } from 'lucide-react'
import { useMediaQuery } from '../hooks/useMediaQuery'
import {
  CAMPUS_CENTER,
  type CampusLocation,
  getGoogleMapsDirectionsUrl,
  hasCoordinates,
} from '../data/locations'

type MappedLocation = CampusLocation & { latitude: number; longitude: number }

interface UserCoords {
  lat: number
  lng: number
  accuracy: number
}

interface CampusMapProps {
  locations: CampusLocation[]
  focusedLocation: MappedLocation | null
  onClearFocus: () => void
  onOpenDetails: (location: MappedLocation) => void
}

/**
 * Clean map styling: removes Google's default POI, business, transit,
 * and attraction labels so ONLY the pinned campus locations stand out.
 */
const CLEAN_MAP_STYLES: google.maps.MapTypeStyle[] = [
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.business', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.attraction', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.place_of_worship', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.government', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.medical', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.school', stylers: [{ visibility: 'off' }] },
  { featureType: 'poi.sports_complex', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
  {
    featureType: 'road',
    elementType: 'labels.icon',
    stylers: [{ visibility: 'off' }],
  },
]

function getMarkerColor(section: CampusLocation['section']): string {
  switch (section) {
    case 'College Blocks':
      return '#1d4ed8'
    case 'Hostel Blocks':
      return '#4f46e5'
    case 'Cafeterias & Food Courts':
      return '#ea580c'
    case 'Other Places':
      return '#059669'
    case 'Hospital':
      return '#dc2626'
    case 'Staff Quarters':
      return '#d97706'
  }
}

function CampusMarkersAndViewport({
  mappedLocations,
  focusedLocation,
  userLocation,
  selected,
  setSelected,
  onClearFocus,
  onOpenDetails,
  panToUserSignal,
}: {
  mappedLocations: MappedLocation[]
  focusedLocation: MappedLocation | null
  userLocation: UserCoords | null
  selected: MappedLocation | null
  setSelected: (loc: MappedLocation | null) => void
  onClearFocus: () => void
  onOpenDetails: (location: MappedLocation) => void
  panToUserSignal: number
}) {
  const map = useMap()
  const apiIsLoaded = useApiIsLoaded()

  useEffect(() => {
    if (!map || !apiIsLoaded) return
    if (focusedLocation) {
      map.panTo({
        lat: focusedLocation.latitude,
        lng: focusedLocation.longitude,
      })
      map.setZoom(18)
      return
    }

    if (mappedLocations.length > 0 && typeof google !== 'undefined') {
      const bounds = new google.maps.LatLngBounds()
      for (const loc of mappedLocations) {
        bounds.extend({ lat: loc.latitude, lng: loc.longitude })
      }
      map.fitBounds(bounds, 48)
    }
  }, [map, apiIsLoaded, mappedLocations, focusedLocation])

  useEffect(() => {
    if (!map || !apiIsLoaded || !userLocation || panToUserSignal === 0) return
    map.panTo({ lat: userLocation.lat, lng: userLocation.lng })
    map.setZoom(18)
  }, [map, apiIsLoaded, userLocation, panToUserSignal])

  if (!apiIsLoaded || typeof google === 'undefined') return null

  return (
    <>
      {/* User's live GPS location dot */}
      {userLocation && (
        <>
          <Marker
            position={{ lat: userLocation.lat, lng: userLocation.lng }}
            title={`Your current location (±${Math.round(userLocation.accuracy)} m)`}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 18,
              fillColor: '#2563eb',
              fillOpacity: 0.16,
              strokeColor: '#2563eb',
              strokeOpacity: 0.25,
              strokeWeight: 1,
            }}
            clickable={false}
            zIndex={150}
          />
          <Marker
            position={{ lat: userLocation.lat, lng: userLocation.lng }}
            title={`Your current location (±${Math.round(userLocation.accuracy)} m)`}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: 7,
              fillColor: '#2563eb',
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2.5,
            }}
            zIndex={200}
          />
        </>
      )}

      {/* Pinned campus location markers */}
      {mappedLocations.map((location) => {
        const color = getMarkerColor(location.section)
        const isSelected =
          selected?.name === location.name &&
          selected?.section === location.section

        return (
          <Marker
            key={`${location.section}-${location.name}`}
            position={{ lat: location.latitude, lng: location.longitude }}
            title={`${location.name} — ${location.areaLabel}`}
            icon={{
              path: google.maps.SymbolPath.CIRCLE,
              scale: isSelected ? 10 : 8,
              fillColor: color,
              fillOpacity: 1,
              strokeColor: '#ffffff',
              strokeWeight: 2.5,
            }}
            zIndex={isSelected ? 100 : 10}
            onClick={() => setSelected(location)}
          />
        )
      })}

      {selected && (
        <InfoWindow
          position={{ lat: selected.latitude, lng: selected.longitude }}
          onCloseClick={() => {
            setSelected(null)
            onClearFocus()
          }}
        >
          <div className="min-w-[180px] pr-2 py-0.5">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              {selected.section}
            </p>
            <p className="text-sm font-bold text-[#163269] mt-0.5">
              {selected.name}
            </p>
            <p className="text-xs text-blue-700 font-medium mt-0.5">
              {selected.areaLabel}
            </p>
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenDetails(selected)}
                className="inline-flex items-center rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition-colors cursor-pointer"
              >
                Details
              </button>
              <a
                href={getGoogleMapsDirectionsUrl(
                  selected.latitude,
                  selected.longitude
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg bg-[#1d4ed8] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition-colors"
              >
                Walk Here
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </InfoWindow>
      )}
    </>
  )
}

export function CampusMap({
  locations,
  focusedLocation,
  onClearFocus,
  onOpenDetails,
}: CampusMapProps) {
  const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY?.trim() || ''
  const [selected, setSelected] = useState<MappedLocation | null>(null)
  const [userLocation, setUserLocation] = useState<UserCoords | null>(null)
  const [locating, setLocating] = useState(false)
  const [locationError, setLocationError] = useState<string | null>(null)
  const [panToUserSignal, setPanToUserSignal] = useState(0)
  const isDesktop = useMediaQuery('(pointer: fine)')

  useEffect(() => {
    if (focusedLocation) {
      setSelected(focusedLocation)
    }
  }, [focusedLocation])

  useEffect(() => {
    if (!locationError) return
    const timer = window.setTimeout(() => setLocationError(null), 4000)
    return () => window.clearTimeout(timer)
  }, [locationError])

  const handleLocateMe = () => {
    setLocationError(null)
    if (!('geolocation' in navigator)) {
      setLocationError('Location is not supported by this browser.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
          accuracy: position.coords.accuracy,
        })
        onClearFocus()
        setSelected(null)
        setPanToUserSignal((n) => n + 1)
        setLocating(false)
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setLocationError('Allow location permission to see where you are.')
        } else if (err.code === err.TIMEOUT) {
          setLocationError('Timed out finding your location. Try again.')
        } else {
          setLocationError('Unable to get your current location.')
        }
        setLocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      }
    )
  }

  const mappedLocations = useMemo(
    () => locations.filter(hasCoordinates),
    [locations]
  )

  const hasCenter =
    typeof CAMPUS_CENTER.latitude === 'number' &&
    Number.isFinite(CAMPUS_CENTER.latitude) &&
    typeof CAMPUS_CENTER.longitude === 'number' &&
    Number.isFinite(CAMPUS_CENTER.longitude)

  if (!apiKey || !hasCenter) {
    return (
      <section
        aria-label="Campus map placeholder"
        className="w-full h-[280px] sm:h-[420px] rounded-2xl bg-gradient-to-br from-blue-50 via-slate-50 to-emerald-50/70 border border-slate-200/90 shadow-sm flex flex-col items-center justify-center px-6 text-center"
      >
        <div className="w-12 h-12 rounded-2xl bg-white shadow-xs border border-slate-200/80 flex items-center justify-center text-[#1d4ed8] mb-3">
          <MapPin className="w-6 h-6" />
        </div>
        <h2 className="text-base font-bold text-[#163269]">
          Map Configuration Needed
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 max-w-md">
          Add `VITE_GOOGLE_MAPS_API_KEY` in `.env.local` and `CAMPUS_CENTER` in
          `src/data/locations.ts`.
        </p>
      </section>
    )
  }

  return (
    <section
      aria-label="Interactive KARE campus map"
      className="relative w-full h-[280px] sm:h-[420px] rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm bg-slate-100"
    >
      <APIProvider apiKey={apiKey}>
        <Map
          defaultCenter={{
            lat: CAMPUS_CENTER.latitude as number,
            lng: CAMPUS_CENTER.longitude as number,
          }}
          defaultZoom={CAMPUS_CENTER.zoom}
          gestureHandling={isDesktop ? 'greedy' : 'cooperative'}
          mapTypeControl={true}
          fullscreenControl={true}
          streetViewControl={false}
          zoomControl={true}
          clickableIcons={false}
          styles={CLEAN_MAP_STYLES}
          style={{ width: '100%', height: '100%' }}
        >
          <CampusMarkersAndViewport
            mappedLocations={mappedLocations}
            focusedLocation={focusedLocation}
            userLocation={userLocation}
            selected={selected}
            setSelected={setSelected}
            onClearFocus={onClearFocus}
            onOpenDetails={onOpenDetails}
            panToUserSignal={panToUserSignal}
          />
        </Map>
      </APIProvider>

      {/* Pin counter badge */}
      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-xs border border-slate-200/80 shadow-xs px-3 py-1 text-xs font-semibold text-[#163269]">
        <MapPin className="w-3.5 h-3.5 text-[#1d4ed8]" />
        {mappedLocations.length} pinned
      </div>

      {/* Show current GPS location button */}
      <button
        type="button"
        onClick={handleLocateMe}
        disabled={locating}
        title="Show my current location"
        aria-label="Show my current location on map"
        className="absolute bottom-3 right-14 min-w-[44px] min-h-[44px] rounded-full bg-white/95 hover:bg-white border border-slate-200/90 shadow-sm text-[#1d4ed8] disabled:opacity-70 flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
      >
        {locating ? (
          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
        ) : (
          <LocateFixed className="w-5 h-5" aria-hidden="true" />
        )}
      </button>

      {/* Brief geolocation error banner */}
      {locationError && (
        <div
          role="alert"
          className="absolute bottom-16 left-3 right-3 sm:left-auto sm:right-3 sm:max-w-xs rounded-xl bg-slate-900/90 text-white px-3 py-2 text-xs shadow-md"
        >
          {locationError}
        </div>
      )}
    </section>
  )
}
