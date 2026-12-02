export interface VisitorGeolocation {
  ip: string
  city: string
  region: string
  /** ISO country code, e.g. NZ */
  country: string
  /** Full country name, e.g. New Zealand */
  countryName: string
  latitude: number
  longitude: number
  timezone: string
  isp: string
  source: 'ipapi.co' | 'geojs.io' | 'none'
}

export interface UTMParams {
  source: string
  medium: string
  campaign: string
  term: string
  content: string
}

/** What this browser remembers about itself between visits (localStorage). */
export interface VisitorIdentity {
  id: string
  firstSeen: string
  lastSeen: string
  visits: number
  lastNotified: string | null
}
