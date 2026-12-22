export type CampusSection =
  | 'College Blocks'
  | 'Hostel Blocks'
  | 'Cafeterias & Food Courts'
  | 'Other Places'
  | 'Hospital'
  | 'Staff Quarters'

export interface CampusLocation {
  /** Optional Supabase row UUID when loaded from database. */
  id?: string
  section: CampusSection
  name: string
  areaLabel: string
  /** Exact latitude from Google Maps. Keep null until verified (never guess). */
  latitude: number | null
  /** Exact longitude from Google Maps. Keep null until verified (never guess). */
  longitude: number | null
  /** Optional short description shown when a user opens the location details. */
  description?: string
  /** Optional image URL (e.g. Supabase Storage public URL) for the detail view. */
  imageUrl?: string
}

/**
 * Display order for campus sections on the dashboard.
 */
export const CAMPUS_SECTIONS: readonly CampusSection[] = [
  'College Blocks',
  'Hostel Blocks',
  'Cafeterias & Food Courts',
  'Other Places',
  'Hospital',
  'Staff Quarters',
] as const

/**
 * Exact KARE campus center coordinates for initial Google Map centering.
 */
export const CAMPUS_CENTER: {
  latitude: number | null
  longitude: number | null
  zoom: number
} = {
  latitude: 9.5747723,
  longitude: 77.6779231,
  zoom: 16.5,
}

/**
 * Single source of truth for all KARE campus locations.
 * Map markers, section cards, and Google Maps walking direction links
 * are all generated directly from this array.
 *
 * TODO: Replace remaining null latitude/longitude values with exact coordinates
 * copied from Google Maps (right-click -> copy coordinates).
 * Do NOT guess or approximate coordinates.
 */
export const locations: CampusLocation[] = [
  // Section 1: College Blocks
  {
    section: 'College Blocks',
    name: '11 Block',
    areaLabel: 'Engineering Block',
    latitude: 9.5732736,
    longitude: 77.6751624,
  },
  {
    section: 'College Blocks',
    name: '5th Block',
    areaLabel: 'Mechanical & Law',
    latitude: 9.5738433,
    longitude: 77.6758373,
  },
  {
    section: 'College Blocks',
    name: '10th Block',
    areaLabel: 'Sciences Block',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: '9th Block',
    areaLabel: 'Western Campus',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: 'BEEE Block 4',
    areaLabel: 'Near Main Entrance',
    latitude: 9.575407,
    longitude: 77.6758494,
  },
  {
    section: 'College Blocks',
    name: 'Biotech Block 7',
    areaLabel: 'Northern Wing',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: 'Manimandapam (Yoga)',
    areaLabel: 'Near Park',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: '8th Block',
    areaLabel: 'Southern Campus',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: 'Administrative Block',
    areaLabel: 'Central Campus',
    latitude: 9.5742565,
    longitude: 77.6762557,
  },
  {
    section: 'College Blocks',
    name: 'COE Office',
    areaLabel: 'Central Campus',
    latitude: 9.5746235,
    longitude: 77.6769843,
  },
  {
    section: 'College Blocks',
    name: 'Krishnan Auditorium',
    areaLabel: 'Central Campus',
    latitude: 9.5749472,
    longitude: 77.6775087,
  },
  {
    section: 'College Blocks',
    name: 'KSK Auditorium',
    areaLabel: 'Behind Admin Block',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: 'International Research Centre',
    areaLabel: 'Research Wing',
    latitude: 9.574118,
    longitude: 77.6792229,
  },
  {
    section: 'College Blocks',
    name: 'ACIC Kalasalingam Innovation Foundation',
    areaLabel: 'Innovation Wing',
    latitude: 9.5746754,
    longitude: 77.6789279,
  },
  {
    section: 'College Blocks',
    name: 'Library',
    areaLabel: 'Central Campus',
    latitude: 9.5743851,
    longitude: 77.6785554,
  },
  {
    section: 'College Blocks',
    name: '6th Block',
    areaLabel: 'Near Canteen',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: 'Polytechnic Block',
    areaLabel: 'Eastern Campus',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'College Blocks',
    name: 'Computer Block',
    areaLabel: 'IT Wing',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },

  // Section 2: Hostel Blocks
  {
    section: 'Hostel Blocks',
    name: 'MH1',
    areaLabel: 'Hostel Block', // TODO: Confirm exact area label
    latitude: 9.5728204,
    longitude: 77.676983,
  },
  {
    section: 'Hostel Blocks',
    name: 'MH2',
    areaLabel: 'Hostel Block', // TODO: Confirm exact area label
    latitude: 9.5722015,
    longitude: 77.6761924,
  },
  {
    section: 'Hostel Blocks',
    name: 'MH3',
    areaLabel: 'Hostel Block', // TODO: Confirm exact area label
    latitude: 9.5719,
    longitude: 77.6752948,
  },
  {
    section: 'Hostel Blocks',
    name: 'MH4',
    areaLabel: 'TODO: Area label', // TODO: [AREA]
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'Hostel Blocks',
    name: 'MH6',
    areaLabel: 'Hostel Block', // TODO: Confirm exact area label
    latitude: 9.5728819,
    longitude: 77.6784062,
  },
  {
    section: 'Hostel Blocks',
    name: "Bharathi Men's Hostel",
    areaLabel: 'Hostel Block', // TODO: Confirm exact area label
    latitude: 9.5733745,
    longitude: 77.677963,
  },

  // Section 3: Cafeterias & Food Courts
  {
    section: 'Cafeterias & Food Courts',
    name: 'North End Canteen',
    areaLabel: 'Northern Campus',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'Cafeterias & Food Courts',
    name: 'Nallabagam Canteen',
    areaLabel: 'Campus Canteen',
    latitude: 9.5750844,
    longitude: 77.6781879,
  },

  // Section 4: Other Places
  {
    section: 'Other Places',
    name: 'Indoor Stadium & Gym',
    areaLabel: 'Sports Complex',
    latitude: 9.5758391,
    longitude: 77.6766765,
  },
  {
    section: 'Other Places',
    name: 'Main Ground',
    areaLabel: 'Central Campus',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },

  // Section 4: Hospital
  {
    section: 'Hospital',
    name: 'Kalasalingam Hospital',
    areaLabel: 'Western Campus',
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },

  // Section 5: Staff Quarters (NEW)
  {
    section: 'Staff Quarters',
    name: 'TODO: Staff Quarters Name 1', // TODO: [STAFF QUARTERS NAME 1]
    areaLabel: 'TODO: Area label', // TODO: [AREA]
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
  {
    section: 'Staff Quarters',
    name: 'TODO: Staff Quarters Name 2', // TODO: [STAFF QUARTERS NAME 2]
    areaLabel: 'TODO: Area label', // TODO: [AREA]
    latitude: null, // TODO: [LAT]
    longitude: null, // TODO: [LNG]
  },
]

export function hasCoordinates(
  location: CampusLocation
): location is CampusLocation & { latitude: number; longitude: number } {
  return (
    typeof location.latitude === 'number' &&
    Number.isFinite(location.latitude) &&
    typeof location.longitude === 'number' &&
    Number.isFinite(location.longitude)
  )
}

export function getGoogleMapsDirectionsUrl(
  latitude: number,
  longitude: number
): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}&travelmode=walking`
}

export function getSectionSlug(section: CampusSection): string {
  return section.toLowerCase().replace(/[^a-z0-9]+/g, '-')
}
