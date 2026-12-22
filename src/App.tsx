import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PanelLeft, Search, X, MapPin, Info } from 'lucide-react'
import { fetchCampusLocations } from './lib/locationsApi'
import {
  CAMPUS_SECTIONS,
  type CampusLocation,
  type CampusSection,
  hasCoordinates,
  locations as fallbackLocations,
} from './data/locations'
import { CampusMap } from './components/CampusMap'
import { SectionCard } from './components/SectionCard'
import { Sidebar } from './components/Sidebar'
import { LocationDetailModal } from './components/LocationDetailModal'

type MappedLocation = CampusLocation & { latitude: number; longitude: number }

export default function App() {
  const [allLocations, setAllLocations] =
    useState<CampusLocation[]>(fallbackLocations)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeSection, setActiveSection] = useState<CampusSection | 'All'>(
    'All'
  )
  const [searchQuery, setSearchQuery] = useState('')
  const [focusedLocation, setFocusedLocation] = useState<MappedLocation | null>(
    null
  )
  const [selectedDetail, setSelectedDetail] = useState<MappedLocation | null>(
    null
  )
  const mapContainerRef = useRef<HTMLDivElement | null>(null)

  const loadLocations = useCallback(async () => {
    try {
      const dbLocations = await fetchCampusLocations()
      if (dbLocations.length > 0) {
        setAllLocations(dbLocations)
      }
    } catch {
      // Keep fallbackLocations silently so the public map stays usable offline
    }
  }, [])

  useEffect(() => {
    loadLocations()
  }, [loadLocations])

  const pinnedLocations = useMemo(
    () => allLocations.filter(hasCoordinates),
    [allLocations]
  )
  const pendingCount = allLocations.length - pinnedLocations.length

  const availableSections = useMemo(
    () =>
      CAMPUS_SECTIONS.filter((section) =>
        pinnedLocations.some((l) => l.section === section)
      ),
    [pinnedLocations]
  )

  const filteredLocations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return pinnedLocations.filter((loc) => {
      const matchesSection =
        activeSection === 'All' || loc.section === activeSection
      const matchesQuery =
        q.length === 0 ||
        loc.name.toLowerCase().includes(q) ||
        loc.areaLabel.toLowerCase().includes(q) ||
        loc.section.toLowerCase().includes(q) ||
        (loc.description?.toLowerCase().includes(q) ?? false)
      return matchesSection && matchesQuery
    })
  }, [pinnedLocations, activeSection, searchQuery])

  const groupedLocations = useMemo(() => {
    return availableSections
      .map((section) => ({
        section,
        items: filteredLocations.filter((item) => item.section === section),
      }))
      .filter((group) => group.items.length > 0)
  }, [availableSections, filteredLocations])

  const handleLocate = (location: MappedLocation) => {
    setFocusedLocation(location)
    mapContainerRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    })
  }

  return (
    <div className="min-h-[100dvh] bg-[#f3f7fc] flex flex-col">
      {/* 1. Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto safe-x sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#1d4ed8] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="fluid-brand font-extrabold tracking-tight text-[#163269] truncate">
                KARE Campus Map
              </h1>
              <p className="text-xs text-slate-600 leading-none mt-0.5 truncate">
                Krishnankoil • Tap any place for details &amp; directions
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open sections menu"
            className="min-w-[44px] min-h-[44px] rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 transition-colors duration-150 cursor-pointer shrink-0 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
          >
            <PanelLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </header>

      <Sidebar
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        locations={allLocations}
        activeSection={activeSection}
        onSelectSection={(sec) => {
          setActiveSection(sec)
          setFocusedLocation(null)
        }}
      />

      {/* Main Content (Header -> Note -> Map -> Sections) */}
      <main className="flex-1 w-full max-w-4xl mx-auto safe-x sm:px-6 pt-3.5 sm:pt-4 pb-10 safe-pb space-y-3.5 sm:space-y-4">
        {/* 2. Note */}
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-xl bg-[#fef9c3] border border-[#facc15] px-3.5 py-3 text-[13.5px] leading-snug text-[#422006]"
        >
          <Info
            className="w-4 h-4 text-[#a16207] shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <p className="min-w-0">
            <span className="font-bold text-[#3f1d06]">Note:</span> Every block
            has room numbers in a specific pattern. For example, if the room
            number is 11103, the first two digits indicate the block number and
            the third digit indicates the floor.
          </p>
        </div>

        {/* 3. Map (ONLY pinned campus locations shown) */}
        <div ref={mapContainerRef}>
          <CampusMap
            locations={filteredLocations}
            focusedLocation={focusedLocation}
            onClearFocus={() => setFocusedLocation(null)}
            onOpenDetails={(loc) => setSelectedDetail(loc)}
          />
        </div>

        {/* Search & Quick Section Filters */}
        <div className="space-y-3 pt-1">
          <div className="relative">
            <label htmlFor="campus-search" className="sr-only">
              Search campus locations
            </label>
            <Search
              className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="campus-search"
              type="search"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setFocusedLocation(null)
              }}
              placeholder="Search blocks, hostels, library, canteen..."
              className="w-full min-h-[46px] pl-10 pr-12 py-2.5 rounded-xl bg-white border border-slate-300/90 text-base sm:text-sm text-slate-900 placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:border-[#1d4ed8]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="min-w-[44px] min-h-[44px] rounded-xl text-slate-500 hover:text-slate-900 absolute right-0.5 top-1/2 -translate-y-1/2 cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div
            role="tablist"
            aria-label="Filter campus sections"
            className="flex flex-nowrap sm:flex-wrap items-center gap-2 overflow-x-auto no-scrollbar -mx-3.5 px-3.5 sm:mx-0 sm:px-0 pb-0.5"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSection === 'All'}
              onClick={() => {
                setActiveSection('All')
                setFocusedLocation(null)
              }}
              className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-1 ${
                activeSection === 'All'
                  ? 'bg-[#1d4ed8] text-white'
                  : 'bg-white text-slate-800 border border-slate-300/90 hover:bg-slate-50'
              }`}
            >
              All ({pinnedLocations.length})
            </button>

            {availableSections.map((section) => {
              const count = pinnedLocations.filter(
                (l) => l.section === section
              ).length
              const selected = activeSection === section

              return (
                <button
                  key={section}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => {
                    setActiveSection(section)
                    setFocusedLocation(null)
                  }}
                  className={`min-h-[38px] shrink-0 whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8] focus-visible:ring-offset-1 ${
                    selected
                      ? 'bg-[#1d4ed8] text-white'
                      : 'bg-white text-slate-800 border border-slate-300/90 hover:bg-slate-50'
                  }`}
                >
                  {section} ({count})
                </button>
              )
            })}
          </div>
        </div>

        {/* 4. Sections with pinned cards */}
        {groupedLocations.length > 0 ? (
          <div className="space-y-4">
            {groupedLocations.map(({ section, items }) => (
              <SectionCard
                key={section}
                section={section}
                items={items}
                onSelect={(loc) => setSelectedDetail(loc)}
                onLocate={handleLocate}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-8 text-center">
            <p className="text-sm font-semibold text-slate-800">
              No pinned locations match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('')
                setActiveSection('All')
              }}
              className="mt-3 min-h-[40px] px-4 rounded-xl text-xs font-semibold text-[#1d4ed8] hover:bg-blue-50 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Subtle footer status */}
        {pendingCount > 0 && (
          <p className="text-center text-xs text-slate-600 pt-2">
            Showing {pinnedLocations.length} pinned locations • {pendingCount}{' '}
            more locations waiting for coordinates
          </p>
        )}
      </main>

      <LocationDetailModal
        location={selectedDetail}
        onClose={() => setSelectedDetail(null)}
        onShowOnMap={handleLocate}
      />
    </div>
  )
}
