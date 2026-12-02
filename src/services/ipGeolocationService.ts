import type { VisitorGeolocation } from '../types/visitor.types'

const TIMEOUT_MS = 6000

const FALLBACK: VisitorGeolocation = {
  ip: 'unknown',
  city: 'Unknown',
  region: 'Unknown',
  country: 'Unknown',
  countryName: 'Unknown',
  latitude: 0,
  longitude: 0,
  timezone: 'Unknown',
  isp: 'Unknown',
  source: 'none',
}

const fetchJson = async (url: string) => {
  const controller = new AbortController()
  const id = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(url, { signal: controller.signal })
    if (!response.ok) throw new Error(`HTTP ${response.status}`)
    return await response.json()
  } finally {
    window.clearTimeout(id)
  }
}

type Provider = {
  name: string
  url: string
  map: (data: Record<string, unknown>) => VisitorGeolocation | null
}

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : '')

// Two free, key-less providers. ipapi.co is tried first; geojs.io answers when it is
// rate-limited (HTTP 429) or blocked by a privacy extension.
const providers: Provider[] = [
  {
    name: 'ipapi.co',
    url: 'https://ipapi.co/json/',
    map: (d) =>
      d.error
        ? null
        : {
            ip: text(d.ip) || FALLBACK.ip,
            city: text(d.city) || FALLBACK.city,
            region: text(d.region) || FALLBACK.region,
            country: text(d.country_code) || text(d.country) || FALLBACK.country,
            countryName: text(d.country_name) || FALLBACK.countryName,
            latitude: Number(d.latitude) || 0,
            longitude: Number(d.longitude) || 0,
            timezone: text(d.timezone) || FALLBACK.timezone,
            isp: text(d.org) || FALLBACK.isp,
            source: 'ipapi.co',
          },
  },
  {
    name: 'geojs.io',
    url: 'https://get.geojs.io/v1/ip/geo.json',
    map: (d) => ({
      ip: text(d.ip) || FALLBACK.ip,
      city: text(d.city) || FALLBACK.city,
      region: text(d.region) || FALLBACK.region,
      country: text(d.country_code) || FALLBACK.country,
      countryName: text(d.country) || FALLBACK.countryName,
      latitude: Number(d.latitude) || 0,
      longitude: Number(d.longitude) || 0,
      timezone: text(d.timezone) || FALLBACK.timezone,
      isp: text(d.organization_name) || text(d.organization) || FALLBACK.isp,
      source: 'geojs.io',
    }),
  },
]

export const getGeolocation = async (debug = false): Promise<VisitorGeolocation> => {
  for (const provider of providers) {
    try {
      const mapped = provider.map(await fetchJson(provider.url))
      if (mapped) return mapped
    } catch (error) {
      if (debug) console.warn(`Geolocation via ${provider.name} failed`, error)
    }
  }
  return { ...FALLBACK }
}
