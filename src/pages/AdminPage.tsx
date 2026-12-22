import { type ChangeEvent, type FormEvent, useCallback, useEffect, useState } from 'react'
import { type JwtPayload } from '@supabase/supabase-js'
import {
  Lock,
  Plus,
  Pencil,
  Trash2,
  Upload,
  LogOut,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  MapPin,
  ExternalLink,
  Crosshair,
} from 'lucide-react'
import { supabase } from '../lib/supabase'
import {
  CAMPUS_SECTIONS,
  type CampusLocation,
  type CampusSection,
  hasCoordinates,
} from '../data/locations'
import {
  type CampusLocationInput,
  createCampusLocation,
  deleteCampusLocation,
  fetchCampusLocations,
  updateCampusLocation,
  uploadCampusImage,
  deleteCampusImage,
} from '../lib/locationsApi'

const EMPTY_FORM: CampusLocationInput = {
  section: 'College Blocks',
  name: '',
  areaLabel: '',
  latitude: null,
  longitude: null,
  description: '',
  imageUrl: '',
}

export default function AdminPage() {
  const [authReady, setAuthReady] = useState(false)
  const [claims, setClaims] = useState<JwtPayload | null>(null)

  // Login state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [authLoading, setAuthLoading] = useState(false)
  const [authError, setAuthError] = useState<string | null>(null)

  // Data state
  const [locations, setLocations] = useState<CampusLocation[]>([])
  const [loadingData, setLoadingData] = useState(false)
  const [view, setView] = useState<'list' | 'form'>('list')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [originalImageUrl, setOriginalImageUrl] = useState('')
  const [form, setForm] = useState<CampusLocationInput>(EMPTY_FORM)
  const [latText, setLatText] = useState('')
  const [lngText, setLngText] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [locating, setLocating] = useState(false)
  const [locationHint, setLocationHint] = useState<string | null>(null)
  const [editorError, setEditorError] = useState<string | null>(null)
  const [editorSuccess, setEditorSuccess] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    const syncClaims = async () => {
      try {
        const { data, error } = await supabase.auth.getClaims()
        if (!active) return
        setClaims(error ? null : (data?.claims ?? null))
      } catch {
        if (active) setClaims(null)
      } finally {
        if (active) setAuthReady(true)
      }
    }

    syncClaims()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      syncClaims()
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  const isSignedIn = claims !== null
  const isAdmin =
    claims !== null &&
    typeof claims.app_metadata === 'object' &&
    claims.app_metadata !== null &&
    (claims.app_metadata as Record<string, unknown>).role === 'admin'
  const userEmail =
    claims && typeof claims.email === 'string' ? claims.email : null

  const loadLocations = useCallback(async () => {
    setLoadingData(true)
    setEditorError(null)
    try {
      const dbLocations = await fetchCampusLocations()
      setLocations(dbLocations)
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Failed to load campus locations.'
      )
    } finally {
      setLoadingData(false)
    }
  }, [])

  useEffect(() => {
    if (isSignedIn && isAdmin) {
      loadLocations()
    }
  }, [isSignedIn, isAdmin, loadLocations])

  const handleLogin = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setAuthError(null)
    setAuthLoading(true)
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (error) setAuthError(error.message)
      else setPassword('')
    } catch {
      setAuthError('Unable to sign in. Please try again.')
    } finally {
      setAuthLoading(false)
    }
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    setView('list')
    setEditingId(null)
    setEditorError(null)
    setEditorSuccess(null)
  }

  const openAddForm = () => {
    setEditingId(null)
    setOriginalImageUrl('')
    setForm(EMPTY_FORM)
    setLatText('')
    setLngText('')
    setLocationHint(null)
    setEditorError(null)
    setEditorSuccess(null)
    setView('form')
  }

  const openEditForm = (loc: CampusLocation) => {
    if (!loc.id) return
    setEditingId(loc.id)
    setOriginalImageUrl(loc.imageUrl ?? '')
    setForm({
      section: loc.section,
      name: loc.name,
      areaLabel: loc.areaLabel,
      latitude: loc.latitude,
      longitude: loc.longitude,
      description: loc.description ?? '',
      imageUrl: loc.imageUrl ?? '',
    })
    setLatText(loc.latitude !== null ? String(loc.latitude) : '')
    setLngText(loc.longitude !== null ? String(loc.longitude) : '')
    setLocationHint(null)
    setEditorError(null)
    setEditorSuccess(null)
    setView('form')
  }

  const handleUseCurrentLocation = () => {
    setEditorError(null)
    setLocationHint(null)

    if (!('geolocation' in navigator)) {
      setEditorError('Geolocation is not supported by this browser.')
      return
    }

    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = Number(position.coords.latitude.toFixed(7))
        const lng = Number(position.coords.longitude.toFixed(7))
        setLatText(String(lat))
        setLngText(String(lng))
        const accuracy = Math.round(position.coords.accuracy)
        setLocationHint(
          Number.isFinite(accuracy)
            ? `GPS captured (±${accuracy} m accuracy)`
            : 'Current location coordinates added'
        )
        setLocating(false)
      },
      (err) => {
        if (err.code === err.PERMISSION_DENIED) {
          setEditorError(
            'Location permission denied. Allow location access in your browser and try again.'
          )
        } else if (err.code === err.TIMEOUT) {
          setEditorError(
            'Timed out while getting your GPS location. Please try again.'
          )
        } else {
          setEditorError(
            'Unable to determine your current location right now.'
          )
        }
        setLocating(false)
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0,
      }
    )
  }

  const handleImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setEditorError(null)
    setUploading(true)
    try {
      const publicUrl = await uploadCampusImage(file)
      setForm((prev) => ({ ...prev, imageUrl: publicUrl }))
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Failed to upload image.'
      )
    } finally {
      setUploading(false)
      e.target.value = ''
    }
  }

  const handleSave = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setEditorError(null)
    setEditorSuccess(null)

    const parsedLat = latText.trim() === '' ? null : Number(latText.trim())
    const parsedLng = lngText.trim() === '' ? null : Number(lngText.trim())

    if (
      parsedLat !== null &&
      (!Number.isFinite(parsedLat) || parsedLat < -90 || parsedLat > 90)
    ) {
      setEditorError('Latitude must be a valid number between -90 and 90.')
      return
    }
    if (
      parsedLng !== null &&
      (!Number.isFinite(parsedLng) || parsedLng < -180 || parsedLng > 180)
    ) {
      setEditorError('Longitude must be a valid number between -180 and 180.')
      return
    }
    if ((parsedLat === null) !== (parsedLng === null)) {
      setEditorError('Enter both latitude and longitude, or leave both blank.')
      return
    }

    setSaving(true)
    try {
      const payload: CampusLocationInput = {
        ...form,
        latitude: parsedLat,
        longitude: parsedLng,
      }
      if (editingId) {
        await updateCampusLocation(editingId, payload)
        if (originalImageUrl && originalImageUrl !== payload.imageUrl) {
          deleteCampusImage(originalImageUrl).catch(() => {})
        }
        setEditorSuccess('Location updated.')
      } else {
        await createCampusLocation(payload)
        setEditorSuccess('Location added.')
      }
      await loadLocations()
      setView('list')
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Failed to save location.'
      )
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (loc: CampusLocation) => {
    if (!loc.id) return
    const confirmed = window.confirm(`Delete "${loc.name}" from the campus map?`)
    if (!confirmed) return
    setEditorError(null)
    setEditorSuccess(null)
    try {
      await deleteCampusLocation(loc.id)
      await loadLocations()
      setEditorSuccess(`Deleted "${loc.name}".`)
    } catch (err) {
      setEditorError(
        err instanceof Error ? err.message : 'Failed to delete location.'
      )
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f3f7fc] flex items-center justify-center">
        <Loader2 className="w-7 h-7 text-[#1d4ed8] animate-spin" />
      </div>
    )
  }

  if (!isSignedIn) {
    return (
      <div className="min-h-screen bg-[#f3f7fc] flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-xs p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-11 h-11 rounded-xl bg-blue-100 text-[#1d4ed8] flex items-center justify-center shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight text-[#163269]">
                KARE Admin Panel
              </h1>
              <p className="text-xs text-slate-600">
                Authorized campus location management
              </p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@klu.ac.in"
                autoComplete="email"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                autoComplete="current-password"
                className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3.5 py-2 text-base sm:text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
              />
            </div>

            {authError && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-sm text-red-700"
              >
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={authLoading}
              className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-60 text-white font-semibold text-sm transition-colors cursor-pointer"
            >
              {authLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              Sign In
            </button>
          </form>

          <a
            href="/"
            className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#163269]"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Campus Map
          </a>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#f3f7fc] flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 text-sm text-amber-900">
            <p className="font-semibold">Admin access required</p>
            <p className="mt-1 text-xs leading-relaxed">
              Signed in as <span className="font-mono">{userEmail ?? 'user'}</span>,
              but this account does not have{' '}
              <code className="font-mono">app_metadata.role = "admin"</code>.
            </p>
          </div>
          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={handleSignOut}
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white font-semibold text-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
            <a
              href="/"
              className="min-h-[44px] inline-flex items-center justify-center rounded-xl border border-slate-300 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Campus Map
            </a>
          </div>
        </div>
      </div>
    )
  }

  const configuredCount = locations.filter(hasCoordinates).length

  return (
    <div className="min-h-[100dvh] bg-[#f3f7fc] flex flex-col">
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200/80">
        <div className="max-w-4xl mx-auto px-3.5 sm:px-6 h-16 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-blue-100 text-[#1d4ed8] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 className="text-lg font-extrabold tracking-tight text-[#163269] truncate">
                KARE Admin Panel
              </h1>
              <p className="text-xs text-slate-600 truncate">
                {userEmail ?? 'Administrator'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700"
            >
              View Map
              <ExternalLink className="w-3.5 h-3.5" />
            </a>
            <button
              type="button"
              onClick={handleSignOut}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-4xl mx-auto px-3.5 sm:px-6 py-5 safe-pb space-y-4">
        {view === 'list' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold text-[#163269]">
                  Campus Locations
                </h2>
                <p className="text-xs text-slate-600 mt-0.5">
                  {configuredCount} pinned • {locations.length - configuredCount}{' '}
                  pending coordinates • {locations.length} total
                </p>
              </div>
              <button
                type="button"
                onClick={openAddForm}
                className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 text-white font-semibold text-sm px-4 py-2 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Location
              </button>
            </div>

            {editorError && (
              <div
                role="alert"
                className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
              >
                {editorError}
              </div>
            )}
            {editorSuccess && (
              <div
                role="status"
                className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800"
              >
                {editorSuccess}
              </div>
            )}

            {loadingData ? (
              <div className="bg-white rounded-2xl border border-slate-200/80 p-10 flex items-center justify-center">
                <Loader2 className="w-6 h-6 text-[#1d4ed8] animate-spin" />
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden divide-y divide-slate-100">
                {locations.map((loc) => (
                  <div
                    key={loc.id ?? `${loc.section}-${loc.name}`}
                    className="flex items-center justify-between gap-3 px-4 py-3 hover:bg-slate-50/70"
                  >
                    <div className="min-w-0 flex items-center gap-3">
                      <span
                        className={`w-2.5 h-2.5 rounded-full shrink-0 ${
                          hasCoordinates(loc)
                            ? 'bg-emerald-500'
                            : 'bg-slate-300'
                        }`}
                        title={
                          hasCoordinates(loc)
                            ? 'Coordinates set'
                            : 'Coordinates pending'
                        }
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900 truncate">
                          {loc.name}
                        </p>
                        <p className="text-xs text-slate-600 truncate">
                          {loc.section} • {loc.areaLabel}
                          {hasCoordinates(loc)
                            ? ` • ${loc.latitude.toFixed(5)}, ${loc.longitude.toFixed(5)}`
                            : ' • No coordinates'}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(loc)}
                        aria-label={`Edit ${loc.name}`}
                        className="min-w-[40px] min-h-[40px] rounded-xl text-slate-600 hover:bg-blue-50 hover:text-[#1d4ed8] flex items-center justify-center cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(loc)}
                        aria-label={`Delete ${loc.name}`}
                        className="min-w-[40px] min-h-[40px] rounded-xl text-slate-500 hover:bg-red-50 hover:text-red-600 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </>
        )}

        {view === 'form' && (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <button
                type="button"
                onClick={() => {
                  setView('list')
                  setEditorError(null)
                }}
                aria-label="Back to list"
                className="min-w-[40px] min-h-[40px] rounded-xl text-slate-600 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h2 className="text-lg font-bold text-[#163269]">
                {editingId ? 'Edit Location' : 'Add Location'}
              </h2>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="loc-section"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Section
                  </label>
                  <select
                    id="loc-section"
                    value={form.section}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        section: e.target.value as CampusSection,
                      }))
                    }
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 bg-white px-3 py-2 text-base sm:text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                  >
                    {CAMPUS_SECTIONS.map((sec) => (
                      <option key={sec} value={sec}>
                        {sec}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="loc-area"
                    className="block text-xs font-semibold text-slate-700 mb-1"
                  >
                    Area Label
                  </label>
                  <input
                    id="loc-area"
                    type="text"
                    required
                    value={form.areaLabel}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        areaLabel: e.target.value,
                      }))
                    }
                    placeholder="e.g. Central Campus"
                    className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-base sm:text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="loc-name"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Location Name
                </label>
                <input
                  id="loc-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) =>
                    setForm((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="e.g. 11 Block"
                  className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-base sm:text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                />
              </div>

              <div className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Coordinates
                  </span>
                  <button
                    type="button"
                    onClick={handleUseCurrentLocation}
                    disabled={locating}
                    className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 border border-blue-200 text-[#1d4ed8] disabled:opacity-60 text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                  >
                    {locating ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Crosshair className="w-3.5 h-3.5" />
                    )}
                    {locating ? 'Getting GPS...' : 'Use Current Location'}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label
                      htmlFor="loc-lat"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Latitude
                    </label>
                    <input
                      id="loc-lat"
                      type="text"
                      inputMode="decimal"
                      value={latText}
                      onChange={(e) => {
                        setLatText(e.target.value)
                        setLocationHint(null)
                      }}
                      placeholder="9.5747723"
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-base sm:text-sm font-mono text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="loc-lng"
                      className="block text-xs font-semibold text-slate-700 mb-1"
                    >
                      Longitude
                    </label>
                    <input
                      id="loc-lng"
                      type="text"
                      inputMode="decimal"
                      value={lngText}
                      onChange={(e) => {
                        setLngText(e.target.value)
                        setLocationHint(null)
                      }}
                      placeholder="77.6779231"
                      className="w-full min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-base sm:text-sm font-mono text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                    />
                  </div>
                </div>

                {locationHint && (
                  <p className="text-xs font-medium text-emerald-700">
                    {locationHint}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="loc-desc"
                  className="block text-xs font-semibold text-slate-700 mb-1"
                >
                  Short Description
                </label>
                <textarea
                  id="loc-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  placeholder="Brief details about this block, departments, or facilities..."
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-base sm:text-sm text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="loc-image-url"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Photo (upload to Supabase Storage or paste URL)
                </label>
                <div className="flex items-center gap-2">
                  <label className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold px-4 py-2 cursor-pointer shrink-0 transition-colors">
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4" />
                    )}
                    {uploading ? 'Uploading...' : 'Upload Photo'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageUpload}
                      disabled={uploading}
                      className="sr-only"
                    />
                  </label>
                  <input
                    id="loc-image-url"
                    type="url"
                    value={form.imageUrl}
                    onChange={(e) =>
                      setForm((prev) => ({ ...prev, imageUrl: e.target.value }))
                    }
                    placeholder="https://..."
                    className="flex-1 min-w-0 min-h-[44px] rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4ed8]"
                  />
                </div>
                {form.imageUrl && (
                  <div className="space-y-2">
                    <div className="relative aspect-[16/9] w-full max-w-sm rounded-xl overflow-hidden border border-slate-200 bg-slate-100">
                      <img
                        src={form.imageUrl}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({ ...prev, imageUrl: '' }))
                      }
                      className="min-h-[38px] inline-flex items-center gap-1.5 rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 text-xs font-semibold px-3 py-1.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Remove Photo
                    </button>
                  </div>
                )}
              </div>

              {editorError && (
                <div
                  role="alert"
                  className="rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-sm text-red-700"
                >
                  {editorError}
                </div>
              )}

              <div className="flex gap-2.5 pt-2">
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="min-h-[46px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#1d4ed8] hover:bg-blue-800 disabled:opacity-60 text-white font-semibold text-sm px-6 transition-colors cursor-pointer"
                >
                  {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                  {editingId ? 'Save Changes' : 'Add Location'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setView('list')
                    setEditorError(null)
                  }}
                  className="min-h-[46px] rounded-xl border border-slate-300 text-slate-700 hover:bg-slate-50 font-semibold text-sm px-5 cursor-pointer"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  )
}
