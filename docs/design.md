# Design notes

[Desktop · dark theme](screens/desktop.webp) · [Mobile · light theme](screens/mobile.webp) · [Music Manager case study](screens/music-manager.webp) · [Contact form](screens/contact.webp)

## Who needs what?

A hiring manager can see the role, commercial banking background and engineering decisions. A prospective client can recognise a similar problem, inspect a working product and make contact. The first screen names the role and links to work. Longer explanations stay inside project dialogs.

- [Brittany Chiang’s portfolio](https://brittanychiang.com/) makes the person, role and navigation easy to scan. Here a persistent header keeps contact and project access close.
- [Linear](https://linear.app/) puts product evidence close to the proposition. Three generated editorial covers distinguish the domains. The case studies use app captures. The Music Manager gallery uses the app’s dashboard components at revision `2e7f5c7` with sample data based on the supplied screenshots. RaceDay’s design concepts are labelled separately.
- [Anthropic’s agent guidance](https://www.anthropic.com/engineering/building-effective-agents) and [BMad](https://docs.bmad-method.org/) informed the distinction between specifying, delegating and verifying. The MSFS example connects a real airport conflict to a decision rule and a recovery test. The workplace example distinguishes read-only review from making changes.

## Motion and rendering

[Web.dev’s LCP guidance](https://web.dev/articles/optimize-lcp) informed the font preload and removal of the welcome delay. The heading renders immediately. The three project images have reserved space. Full screenshots load on demand. The fields are visible immediately. The first interaction loads reCAPTCHA. Visitors can send directly on the page or copy the address. A rejected message stays in the form for another attempt.

The trefoil represents parallel strands of work converging. One canvas draws the filaments on resize. A second animates only the moving points at up to about 30 frames per second while visible. The [W3C guidance on pausing motion](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html) informed the play/pause button. Reduced motion starts paused. Dark is the default and the selected theme persists locally.

In local production builds with Node 24, Webpack reported approximately 286 KiB of initial JavaScript compared with 648 KiB on revision `279dd7f`. This compares minified entry bundles before transfer compression. It excludes images, fonts and deferred code. It is not a field measurement of load time.
