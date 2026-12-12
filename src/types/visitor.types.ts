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
