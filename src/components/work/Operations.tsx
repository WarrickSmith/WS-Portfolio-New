const Operations = () => (
  <article className="operations" data-track-section="it-operations">
    <svg viewBox="0 0 120 100" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="signal" x1="0" y1="0" x2="1" y2="1">
          <stop stopColor="#6ebeff" />
          <stop offset="1" stopColor="#b485ff" />
        </linearGradient>
      </defs>
      <g stroke="url(#signal)">
        <g opacity=".6">
          <path d="M5 25h13L32 39H45M9 69h11l11-11h12m31-10h14l13-13h13M60 66v20m0-51V15M79 63l15 15h11" />
          <circle cx="60" cy="50" r="35" strokeDasharray="2 4" />
        </g>
        <g fill="var(--color-bg-card)">
          <circle cx="5" cy="25" r="3" /><circle cx="9" cy="69" r="3" />
          <circle cx="114" cy="35" r="3" /><circle cx="60" cy="86" r="3" />
          <circle cx="60" cy="15" r="3" /><circle cx="105" cy="78" r="3" />
          <rect x="38" y="28" width="44" height="44" rx="12" />
        </g>
        <path strokeLinecap="round" strokeWidth="2.5" d="M47 46q13-11 26 0m-21 5q8-7 16 0m-11 5q3-3 6 0m-3 5h.1" />
      </g>
    </svg>
    <div>
      <p className="label">At work</p>
      <h3>AI-assisted IT operations</h3>
    </div>
    <p>
      I use Claude Projects and scheduled tasks to review device health, Wi-Fi performance
      and patch needs. Claude has read-only access to UniFi. I decide what to change and
      turn recurring issues, like Raspberry Pi connection problems, into repeatable checks.
    </p>
  </article>
)

export default Operations
