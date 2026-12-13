import { disableReports } from '../../tracking/visitor'
import { ENABLE_VISITOR_TRACKING } from '../../config/env'
import { profile } from '../../data/site'
import useLocalTime from '../../hooks/useLocalTime'

const Footer = () => (
  <>
    <footer className="wrap">
      <p>© {new Date().getFullYear()} {profile.name}</p>
      <p>Auckland · {useLocalTime(profile.timeZone)}</p>
      {ENABLE_VISITOR_TRACKING && <a href="#privacy">Visitor privacy</a>}
      <a href="#top">Back to top ↑</a>
    </footer>
    {ENABLE_VISITOR_TRACKING && (
      <aside className="wrap" id="privacy" aria-label="Visitor privacy">
        <h3>Visitor privacy</h3>
        <p>
          This site stores a random browser ID and visit dates locally. I receive an email
          about visits with your IP address, approximate location, device, referral source,
          time spent, projects viewed and links clicked. Location comes from ipapi.co or
          GeoJS.
        </p>
        <a href="?owner=on" onClick={disableReports}>Disable reports on this browser</a> · <a href="?owner=off">Re-enable reports</a>
      </aside>
    )}
  </>
)

export default Footer
