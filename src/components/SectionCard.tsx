import {
  Building2,
  Home,
  UtensilsCrossed,
  Compass,
  Hospital,
  Users,
  ChevronRight,
  Crosshair,
} from 'lucide-react'
import {
  type CampusLocation,
  type CampusSection,
  getSectionSlug,
  hasCoordinates,
} from '../data/locations'

type MappedLocation = CampusLocation & { latitude: number; longitude: number }

interface SectionCardProps {
  section: CampusSection
  items: MappedLocation[]
  onSelect: (location: MappedLocation) => void
  onLocate: (location: MappedLocation) => void
}

function getSectionMeta(section: CampusSection) {
  switch (section) {
    case 'College Blocks':
      return {
        icon: Building2,
        badge: 'bg-blue-100 text-blue-800',
        cardBg: 'bg-blue-50/90 hover:bg-blue-100/90 border-blue-200/80',
        subText: 'text-blue-800',
        locateHover: 'hover:bg-blue-200/60 hover:text-blue-950',
      }
    case 'Hostel Blocks':
      return {
        icon: Home,
        badge: 'bg-indigo-100 text-indigo-800',
        cardBg: 'bg-indigo-50/85 hover:bg-indigo-100/85 border-indigo-200/80',
        subText: 'text-indigo-800',
        locateHover: 'hover:bg-indigo-200/60 hover:text-indigo-950',
      }
    case 'Cafeterias & Food Courts':
      return {
        icon: UtensilsCrossed,
        badge: 'bg-orange-100 text-orange-800',
        cardBg: 'bg-orange-50/85 hover:bg-orange-100/85 border-orange-200/80',
        subText: 'text-orange-800',
        locateHover: 'hover:bg-orange-200/60 hover:text-orange-950',
      }
    case 'Other Places':
      return {
        icon: Compass,
        badge: 'bg-emerald-100 text-emerald-800',
        cardBg: 'bg-emerald-50/85 hover:bg-emerald-100/85 border-emerald-200/80',
        subText: 'text-emerald-800',
        locateHover: 'hover:bg-emerald-200/60 hover:text-emerald-950',
      }
    case 'Hospital':
      return {
        icon: Hospital,
        badge: 'bg-red-100 text-red-800',
        cardBg: 'bg-red-50/85 hover:bg-red-100/85 border-red-200/80',
        subText: 'text-red-800',
        locateHover: 'hover:bg-red-200/60 hover:text-red-950',
      }
    case 'Staff Quarters':
      return {
        icon: Users,
        badge: 'bg-amber-100 text-amber-900',
        cardBg: 'bg-amber-50/85 hover:bg-amber-100/85 border-amber-200/80',
        subText: 'text-amber-900',
        locateHover: 'hover:bg-amber-200/60 hover:text-amber-950',
      }
  }
}

export function SectionCard({
  section,
  items,
  onSelect,
  onLocate,
}: SectionCardProps) {
  if (items.length === 0) return null

  const meta = getSectionMeta(section)
  const Icon = meta.icon

  return (
    <section
      id={getSectionSlug(section)}
      aria-labelledby={`${getSectionSlug(section)}-heading`}
      className="bg-white rounded-2xl p-4 sm:p-5 border border-slate-200/80 scroll-mt-20"
    >
      <div className="flex items-center justify-between gap-3 mb-3.5">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.badge}`}
          >
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
          <h2
            id={`${getSectionSlug(section)}-heading`}
            className="fluid-section font-bold text-[#163269] truncate"
          >
            {section}
          </h2>
        </div>
        <span className="text-xs font-semibold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-full whitespace-nowrap shrink-0">
          {items.length}
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {items.filter(hasCoordinates).map((item) => (
          <div
            key={`${item.section}-${item.name}`}
            className={`group flex items-stretch rounded-xl border transition-colors duration-150 overflow-hidden min-h-[60px] ${meta.cardBg}`}
          >
            <button
              type="button"
              onClick={() => onSelect(item)}
              aria-label={`View details for ${item.name}, ${item.areaLabel}`}
              className="flex-1 min-w-0 flex items-center justify-between gap-2.5 px-4 py-3 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1d4ed8]"
            >
              <div className="min-w-0">
                <div className="text-[15px] font-semibold text-slate-900 leading-snug truncate">
                  {item.name}
                </div>
                <div
                  className={`text-[13px] font-medium leading-snug mt-0.5 truncate ${meta.subText}`}
                >
                  {item.areaLabel}
                </div>
              </div>
              <ChevronRight
                aria-hidden="true"
                className={`w-4 h-4 shrink-0 opacity-65 group-hover:opacity-100 transition-opacity duration-150 ${meta.subText}`}
              />
            </button>

            <button
              type="button"
              onClick={() => onLocate(item)}
              title={`Show ${item.name} on map`}
              aria-label={`Show ${item.name} on map`}
              className={`min-w-[46px] min-h-[44px] border-l border-slate-300/60 text-slate-600 transition-colors duration-150 cursor-pointer shrink-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1d4ed8] ${meta.locateHover}`}
            >
              <Crosshair className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>
    </section>
  )
}
