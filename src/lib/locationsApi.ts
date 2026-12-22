import { supabase } from './supabase'
import { type CampusLocation, type CampusSection } from '../data/locations'

interface CampusLocationRow {
  id: string
  section: CampusSection
  name: string
  area_label: string
  latitude: number | null
  longitude: number | null
  description: string | null
  image_url: string | null
  sort_order: number
}

export interface CampusLocationInput {
  section: CampusSection
  name: string
  areaLabel: string
  latitude: number | null
  longitude: number | null
  description: string
  imageUrl: string
}

function mapRowToLocation(row: CampusLocationRow): CampusLocation {
  return {
    id: row.id,
    section: row.section,
    name: row.name,
    areaLabel: row.area_label,
    latitude: row.latitude,
    longitude: row.longitude,
    description: row.description ?? undefined,
    imageUrl: row.image_url ?? undefined,
  }
}

export async function fetchCampusLocations(): Promise<CampusLocation[]> {
  const { data, error } = await supabase
    .from('campus_locations')
    .select(
      'id, section, name, area_label, latitude, longitude, description, image_url, sort_order'
    )
    .order('section', { ascending: true })
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true })

  if (error) {
    throw error
  }

  return (data as CampusLocationRow[]).map(mapRowToLocation)
}

export async function createCampusLocation(
  input: CampusLocationInput
): Promise<CampusLocation> {
  const { data, error } = await supabase
    .from('campus_locations')
    .insert({
      section: input.section,
      name: input.name.trim(),
      area_label: input.areaLabel.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      description: input.description.trim() || null,
      image_url: input.imageUrl.trim() || null,
    })
    .select(
      'id, section, name, area_label, latitude, longitude, description, image_url, sort_order'
    )
    .single()

  if (error) {
    throw error
  }

  return mapRowToLocation(data as CampusLocationRow)
}

export async function updateCampusLocation(
  id: string,
  input: CampusLocationInput
): Promise<CampusLocation> {
  const { data, error } = await supabase
    .from('campus_locations')
    .update({
      section: input.section,
      name: input.name.trim(),
      area_label: input.areaLabel.trim(),
      latitude: input.latitude,
      longitude: input.longitude,
      description: input.description.trim() || null,
      image_url: input.imageUrl.trim() || null,
    })
    .eq('id', id)
    .select(
      'id, section, name, area_label, latitude, longitude, description, image_url, sort_order'
    )
    .single()

  if (error) {
    throw error
  }

  return mapRowToLocation(data as CampusLocationRow)
}

export async function deleteCampusLocation(id: string): Promise<void> {
  const { error } = await supabase
    .from('campus_locations')
    .delete()
    .eq('id', id)

  if (error) {
    throw error
  }
}

export async function uploadCampusImage(file: File): Promise<string> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP).')
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error('Image must be 5 MB or smaller.')
  }

  const rawExt = file.name.split('.').pop()?.toLowerCase() || 'jpg'
  const safeExt = rawExt.replace(/[^a-z0-9]/g, '') || 'jpg'
  const filePath = `locations/${crypto.randomUUID()}.${safeExt}`

  const { error: uploadError } = await supabase.storage
    .from('campus-images')
    .upload(filePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type,
    })

  if (uploadError) {
    throw uploadError
  }

  const { data } = supabase.storage
    .from('campus-images')
    .getPublicUrl(filePath)

  return data.publicUrl
}

/**
 * Best-effort delete of an image stored in the `campus-images` bucket.
 * External URLs are ignored safely.
 */
export async function deleteCampusImage(publicUrl: string): Promise<void> {
  const marker = '/storage/v1/object/public/campus-images/'
  const idx = publicUrl.indexOf(marker)
  if (idx === -1) return

  const filePath = decodeURIComponent(publicUrl.slice(idx + marker.length))
  if (!filePath) return

  await supabase.storage.from('campus-images').remove([filePath])
}
