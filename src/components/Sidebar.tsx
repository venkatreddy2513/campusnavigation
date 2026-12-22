import { X, MapPin } from 'lucide-react'
import {
  CAMPUS_SECTIONS,
  type CampusLocation,
  type CampusSection,
  hasCoordinates,
} from '../data/locations'

interface SidebarProps {
  open: boolean
  onClose: () => void
  locations: CampusLocation[]
  activeSection: CampusSection | 'All'
  onSelectSection: (section: CampusSection | 'All') => void
}

export function Sidebar({
  open,
  onClose,
  locations,
  activeSection,
  onSelectSection,
}: SidebarProps) {
  if (!open) return null

  const pinnedLocations = locations.filter(hasCoordinates)
  const pendingCount = locations.length - pinnedLocations.length

  const handlePick = (section: CampusSection | 'All') => {
    onSelectSection(section)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex">
      <div
        className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        aria-label="Campus sections navigation"
        className="relative z-10 w-72 max-w-[84vw] bg-white h-full border-r border-slate-200 flex flex-col overscroll-contain"
      >
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#1d4ed8] flex items-center justify-center shrink-0">
              <MapPin className="w-4 h-4" aria-hidden="true" />
            </div>
            <span className="font-bold text-[#163269] text-base truncate">
              KARE Map
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="min-w-[44px] min-h-[44px] rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition-colors duration-150 cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5 overscroll-contain">
          <p className="px-3 pb-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Filter by Section
          </p>

          <button
            type="button"
            onClick={() => handlePick('All')}
            aria-pressed={activeSection === 'All'}
            className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] ${
              activeSection === 'All'
                ? 'bg-[#1d4ed8] text-white'
                : 'text-slate-800 hover:bg-blue-50 hover:text-[#163269]'
            }`}
          >
            <span className="truncate">All Pinned Places</span>
            <span
              className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                activeSection === 'All'
                  ? 'bg-white/20 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {pinnedLocations.length}
            </span>
          </button>

          {CAMPUS_SECTIONS.map((section) => {
            const count = pinnedLocations.filter(
              (l) => l.section === section
            ).length
            if (count === 0) return null

            const isActive = activeSection === section
            return (
              <button
                key={section}
                type="button"
                onClick={() => handlePick(section)}
                aria-pressed={isActive}
                className={`w-full min-h-[44px] flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] ${
                  isActive
                    ? 'bg-[#1d4ed8] text-white'
                    : 'text-slate-800 hover:bg-blue-50 hover:text-[#163269]'
                }`}
              >
                <span className="truncate">{section}</span>
                <span
                  className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 whitespace-nowrap ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}

          <div className="mx-1 mt-5 rounded-xl bg-slate-50 border border-slate-200/80 p-3.5 text-xs text-slate-700 space-y-1">
            <p className="font-semibold text-slate-900">Map Summary</p>
            <p>
              {pinnedLocations.length} places pinned and ready for walking
              directions.
            </p>
            {pendingCount > 0 && (
              <p className="text-slate-600">
                {pendingCount} places waiting for coordinates.
              </p>
            )}
          </div>
        </nav>
      </aside>
    </div>
  )
}
