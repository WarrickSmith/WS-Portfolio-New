import msfs2Drawer from '../assets/work/msfs2-library-drawer.webp'
import msfs2Palette from '../assets/work/msfs2-command-palette.webp'
import msfs2Library from '../assets/work/msfs2-library.webp'
import msfs1Dashboard from '../assets/work/msfs1-dashboard.webp'
import msfs1Library from '../assets/work/msfs1-library.webp'
import racedayRace from '../assets/work/raceday-race.webp'
import racedayGemini from '../assets/work/raceday-concept-gemini.webp'
import racedayChatGpt from '../assets/work/raceday-concept-chatgpt.webp'
import racedayFinal from '../assets/work/raceday-concept-final.webp'
import musicManager from '../assets/work/music-manager.webp'
import musicManagerLight from '../assets/work/music-manager-light.webp'
import musicManagerLogin from '../assets/work/music-manager-login.webp'

export type ProjectImage = {
  src: string
  alt: string
  caption?: string
}

export type ProjectFact = {
  value: string
  label: string
}

export type Project = {
  id: string
  index: string
  title: string
  kicker: string
  tagline: string
  summary: string
  /** How AI was used — shown as gold chips. */
  orchestration: string[]
  stack: string[]
  facts: ProjectFact[]
  brief: string
  role: string
  result: string
  cover: ProjectImage
  gallery: ProjectImage[]
  galleryTitle?: string
  links: { label: string; href: string }[]
  note?: string
}

export const projects: Project[] = [
  {
    id: 'msfs-pm-claude',
    index: '01',
    title: 'MSFS-PM-Claude',
    kicker: 'Desktop app · Rust + Tauri · 2026',
    tagline: 'A 144,000-line app, re-specified and rebuilt by Claude in a week.',
    summary:
      'The flight-simulator library manager I built in 2026 worked, but it had grown by accretion. I had agents review it, wrote a 15-document specification with them, then directed Claude Code to rebuild it from scratch in Rust.',
    orchestration: ['Claude Code', 'Spec-driven', 'Agent rulebook'],
    stack: ['Rust', 'Tauri 2', 'React', 'TypeScript', 'SQLite'],
    facts: [
      { value: '7 days', label: 'spec to v1.0' },
      { value: '−82%', label: 'code vs v1' },
      { value: '244', label: 'automated tests' },
      { value: '1.0.9', label: 'shipped' },
    ],
    brief:
      'Keep every rule v1 had earned over seven months, but with one inbox, one decision function and one way to change the library: faster, calmer and far smaller.',
    role:
      'Commissioned an AI-led review of v1 (36 findings), shaped the specification and a strict agent rulebook — 500-line file budget, one source of behaviour, a scenario test for every change — then directed the build, review and release.',
    result:
      '25,700 lines replacing 144,000. A crash-recovery “kill-point” test matrix proves no package is ever lost. Thirteen releases in eleven days, delivered through a private registry with in-app updates.',
    cover: {
      src: msfs2Drawer,
      alt: 'MSFS-PM-Claude 1.0.9 library with the package drawer open for London Heathrow, showing the active package, Microsoft’s airport and an archived alternative.',
    },
    gallery: [
      { src: msfs2Library, alt: 'MSFS-PM-Claude library tree grouped by region, country and airport.', caption: 'One library, grouped the way pilots think.' },
      { src: msfs2Palette, alt: 'MSFS-PM-Claude command palette searching the library for EGLL.', caption: 'Keyboard-first: every action one search away.' },
    ],
    links: [],
    note: 'Source available on request.',
  },
  {
    id: 'msfs-package-manager',
    index: '02',
    title: 'MSFS Package Manager',
    kicker: 'Desktop app · Electron · 2026',
    tagline: 'Seven months of story-by-story delivery with the BMad Method.',
    summary:
      'A Windows utility that identifies, files and safeguards a simulator library of thousands of add-ons. Built end to end with BMad agents, from product brief to 188 implemented stories.',
    orchestration: ['BMad Method', 'Claude Code', '22 course corrections'],
    stack: ['Electron', 'React', 'TypeScript', 'SQLite · Drizzle', 'Playwright'],
    facts: [
      { value: '188', label: 'stories delivered' },
      { value: '1,245', label: 'commits' },
      { value: '22', label: 'course corrections' },
      { value: '1.7.4', label: 'in daily use' },
    ],
    brief:
      'Turn thousands of loosely named add-on folders into a library that knows what every package is, where it belongs and which one is in use.',
    role:
      'Product owner and orchestrator: ran the analyst, PM, architect, scrum-master, developer and QA agents through PRD, architecture and sprints, and steered 22 formal course corrections as real-world use changed the requirements.',
    result:
      'In daily use and has never lost a package. Its seven months of lessons became the specification for the Rust rebuild.',
    cover: {
      src: msfs1Dashboard,
      alt: 'MSFS Package Manager dashboard in dark mode with library counts, the import folder and recent installs.',
    },
    gallery: [
      { src: msfs1Library, alt: 'MSFS Package Manager library listing active MSFS 2024 packages with airport, country and status.', caption: 'The shipped library: every package identified, with its airport, country and status.' },
    ],
    links: [],
    note: 'Source available on request.',
  },
  {
    id: 'raceday',
    index: '03',
    title: 'RaceDay',
    kicker: 'Real-time web · Next.js + Fastify · 2025',
    tagline: 'Live racing intelligence: see the money move before the jump.',
    summary:
      'A self-hosted monitor for every NZ and Australian meeting that streams odds, pools and money flow as races approach.',
    orchestration: ['BMad Method', 'Whiteport Design Studio', 'Multi-model design'],
    stack: ['Next.js 16', 'Fastify 5', 'PostgreSQL 18', 'SSE', 'TypeScript'],
    facts: [
      { value: '68', label: 'stories delivered' },
      { value: '1,160', label: 'commits' },
      { value: 'Live', label: 'LISTEN/NOTIFY → SSE' },
      { value: '3', label: 'AI design concepts' },
    ],
    brief:
      'Show where money is flowing in the betting pools, minute by minute, without drowning the screen in data.',
    role:
      'Took it from product brief to UX specification with Whiteport Design Studio agents, generated competing designs in ChatGPT, Gemini and Copilot, chose a direction, then delivered 68 stories with BMad.',
    result:
      'A Fastify pipeline polls the TAB API into PostgreSQL; LISTEN/NOTIFY fans changes out over server-sent events to a Next.js dashboard.',
    cover: {
      src: racedayRace,
      alt: 'RaceDay race view for a live Ellerslie race: money flow by runner in five-minute columns, pools and the countdown to the start.',
    },
    galleryTitle: 'Three AI concepts, one direction',
    gallery: [
      { src: racedayGemini, alt: 'Gemini-generated RaceDay concept.', caption: 'Gemini' },
      { src: racedayChatGpt, alt: 'ChatGPT-generated RaceDay concept.', caption: 'ChatGPT' },
      { src: racedayFinal, alt: 'The chosen RaceDay concept.', caption: 'Chosen direction' },
    ],
    links: [{ label: 'Live site', href: 'https://raceday.wsapz.com' }],
  },
  {
    id: 'music-manager',
    index: '04',
    title: 'Music Manager',
    kicker: 'Web app · Next.js + Appwrite',
    tagline: 'Competition music, sorted before skaters hit the ice.',
    summary:
      'Skaters upload their programme music for each grade and check it plays; club admins set deadlines, see what is missing and export everything in running order. About 80% of the code was written by AI agents.',
    orchestration: ['~80% AI-written', 'BMad project docs'],
    stack: ['Next.js 16', 'React 19', 'Appwrite', 'Zod', 'shadcn/ui'],
    facts: [
      { value: '~80%', label: 'AI-written code' },
      { value: '2', label: 'user roles' },
      { value: 'Zip', label: 'export in running order' },
      { value: 'Live', label: 'in use' },
    ],
    brief: 'Replace email attachments and USB sticks with one place for every competitor’s music, ready before competition day.',
    role: 'Designed it, then directed the AI agents that wrote most of the code: the first build, the move to Next.js 16, React 19 and Tailwind 4, and the October 2026 redesign.',
    result: 'Upload deadlines, one file per skater per grade with safe replace, missing-music lists, zip export in running order, a shared mini player, and one-click repair for MP3s that browsers stop playing part-way through.',
    cover: {
      src: musicManager,
      alt: 'Music Manager landing page in its dark theme: “Competition music, sorted before you hit the ice.”',
    },
    gallery: [
      { src: musicManagerLight, alt: 'Music Manager landing page in its light theme.', caption: 'Light and dark themes, remembered per visitor.' },
      { src: musicManagerLogin, alt: 'Music Manager sign-in screen.', caption: 'Sign-in leads to role-based admin and competitor dashboards.' },
    ],
    links: [
      { label: 'Live site', href: 'https://mm.wsapz.com' },
      { label: 'Code', href: 'https://github.com/WarrickSmith/music-manager' },
    ],
  },
]

export const platform = {
  title: 'Shipped on my own platform',
  text: 'GitHub Actions → private Zot registry → Portainer → NGINX. Every project here deploys itself to *.wsapz.com.',
}
