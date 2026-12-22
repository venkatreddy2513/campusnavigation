import { useEffect } from 'react'
import {
  X,
  Navigation,
  Crosshair,
  Building2,
  Home,
  UtensilsCrossed,
  Compass,
  Hospital,
  Users,
  MapPin,
  ImageOff,
} from 'lucide-react'
import {
  type CampusLocation,
  type CampusSection,
  getGoogleMapsDirectionsUrl,
} from '../data/locations'

export type MappedLocation = CampusLocation & {
  latitude: number
  longitude: number
}

interface LocationDetailModalProps {
  location: MappedLocation | null
  onClose: () => void
  onShowOnMap: (location: MappedLocation) => void
}

function getSectionAccent(section: CampusSection) {
  switch (section) {
    case 'College Blocks':
      return {
        icon: Building2,
        banner: 'bg-blue-50 text-blue-700',
        pill: 'bg-blue-100 text-blue-800',
        subText: 'text-blue-700',
      }
    case 'Hostel Blocks':
      return {
        icon: Home,
        banner: 'bg-indigo-50 text-indigo-700',
        pill: 'bg-indigo-100 text-indigo-800',
        subText: 'text-indigo-700',
      }
    case 'Cafeterias & Food Courts':
      return {
        icon: UtensilsCrossed,
        banner: 'bg-orange-50 text-orange-700',
        pill: 'bg-orange-100 text-orange-800',
        subText: 'text-orange-700',
      }
    case 'Other Places':
      return {
        icon: Compass,
        banner: 'bg-emerald-50 text-emerald-700',
        pill: 'bg-emerald-100 text-emerald-800',
        subText: 'text-emerald-700',
      }
    case 'Hospital':
      return {
        icon: Hospital,
        banner: 'bg-red-50 text-red-700',
        pill: 'bg-red-100 text-red-800',
        subText: 'text-red-700',
      }
    case 'Staff Quarters':
      return {
        icon: Users,
        banner: 'bg-amber-50 text-amber-800',
        pill: 'bg-amber-100 text-amber-900',
        subText: 'text-amber-800',
      }
  }
}

export function LocationDetailModal({
  location,
  onClose,
  onShowOnMap,
}: LocationDetailModalProps) {
  useEffect(() => {
    if (!location) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [location, onClose])

  if (!location) return null

  const accent = getSectionAccent(location.section)
  const Icon = accent.icon

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-detail-title"
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/45 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal / Bottom Sheet */}
      <div className="relative z-10 w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden border border-slate-200 shadow-lg max-h-[92dvh] flex flex-col">
        {/* Mobile grab handle */}
        <div className="sm:hidden flex justify-center py-2 bg-white shrink-0">
          <div className="w-10 h-1 rounded-full bg-slate-300" />
        </div>
        {/* Image / Clean Placeholder Banner */}
        <div className="relative aspect-[16/9] w-full bg-slate-100 shrink-0 overflow-hidden">
          {location.imageUrl ? (
            <img
              src={location.imageUrl}
              alt={location.name}
              className="w-full h-full object-cover"
            />
          ) : (
            <div
              className={`w-full h-full flex flex-col items-center justify-center gap-2 ${accent.banner}`}
            >
              <div className="w-12 h-12 rounded-2xl bg-white/85 flex items-center justify-center border border-slate-200/60">
                <Icon className="w-6 h-6" aria-hidden="true" />
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium opacity-80">
                <ImageOff className="w-3.5 h-3.5" aria-hidden="true" />
                Photo can be added in locations.ts
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close location details"
            className="absolute top-3 right-3 min-w-[40px] min-h-[40px] rounded-full bg-white/95 hover:bg-white text-slate-800 border border-slate-200/80 shadow-xs flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 safe-pb space-y-4 overflow-y-auto overscroll-contain">
          <div>
            <span
              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${accent.pill}`}
            >
              {location.section}
            </span>
            <h2
              id="location-detail-title"
              className="mt-2 text-xl font-bold text-[#163269] leading-snug"
            >
              {location.name}
            </h2>
            <p className={`text-sm font-medium mt-0.5 ${accent.subText}`}>
              {location.areaLabel}
            </p>
          </div>

          <p className="text-sm leading-relaxed text-slate-700">
            {location.description ||
              `Located in the ${location.areaLabel} area of the KARE campus. Use walking directions below to navigate here from your current location.`}
          </p>

          <div className="flex items-center gap-2 text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl px-3.5 py-2.5">
            <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0" aria-hidden="true" />
            <span className="font-mono">
              {location.latitude.toFixed(6)}, {location.longitude.toFixed(6)}
            </span>
          </div>

          {/* Actions */}
          <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
            <a
              href={getGoogleMapsDirectionsUrl(
                location.latitude,
                location.longitude
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white font-semibold text-sm px-4 py-2.5 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-1"
            >
              <Navigation className="w-4 h-4" aria-hidden="true" />
              Walk Here
            </a>

            <button
              type="button"
              onClick={() => {
                onClose()
                onShowOnMap(location)
              }}
              className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 font-semibold text-sm px-4 py-2.5 transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
              Show on Map
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
