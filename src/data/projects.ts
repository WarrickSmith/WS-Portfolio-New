import msfs2Drawer from '../assets/work/msfs2-library-drawer.webp'
import msfs2Palette from '../assets/work/msfs2-command-palette.webp'
import msfs2Library from '../assets/work/msfs2-library.webp'
import msfs1Dashboard from '../assets/work/msfs1-dashboard.webp'
import msfs1Library from '../assets/work/msfs1-library.webp'
import racedayRace from '../assets/work/raceday-race.webp'
import racedayGemini from '../assets/work/raceday-concept-gemini.webp'
import racedayChatGpt from '../assets/work/raceday-concept-chatgpt.webp'
import racedayFinal from '../assets/work/raceday-concept-final.webp'
import musicAdmin from '../assets/work/music-admin.webp'
import musicCreate from '../assets/work/music-create.webp'
import musicGrades from '../assets/work/music-grades.webp'
import musicCompetitor from '../assets/work/music-competitor.webp'
import flight from '../assets/work/flight.webp'
import racing from '../assets/work/racing.webp'
import skating from '../assets/work/skating.webp'

export type Project = {
  id: string
  title: string
  cover: string
  category: string
  summary: string
  tools: string[]
  brief: string
  role: string
  result: string
  galleryRatio?: string
  gallery: { src: string; caption: string }[]
  links: { label: string; href: string }[]
}

export const projects: Project[] = [
  {
    id: 'msfs-pm-claude',
    title: 'MSFS Package Manager',
    category: 'Desktop app',
    cover: flight,
    summary: 'A library for thousands of Flight Simulator add-ons, rebuilt in Rust in one week.',
    tools: ['Claude Code', 'BMad Method', 'Rust', 'Tauri'],
    brief: 'Keep a Microsoft Flight Simulator 2024 library organised. When several packages cover the same airport, load just one and keep the alternatives safe.',
    role: 'I co-developed the Electron app with BMad agents. For the rebuild, I shaped a 15-document brief and had Claude Code write the Rust implementation. Each behaviour change needed a matching test.',
    result: 'I shipped v1.0 a week after starting the specification. A single rule now selects the active airport, and a journal records each file move so the app can recover after a crash.',
    gallery: [
      { src: msfs2Drawer, caption: 'The active Heathrow package and its alternatives' },
      { src: msfs2Library, caption: 'The Rust rebuild, grouped by region and airport' },
      { src: msfs2Palette, caption: 'Finding Heathrow by airport code' },
      { src: msfs1Dashboard, caption: 'The original BMad build in Electron' },
      { src: msfs1Library, caption: 'The original package library' },
    ],
    links: [],
  },
  {
    id: 'raceday',
    title: 'RaceDay',
    category: 'Real-time web app',
    cover: racing,
    summary: 'Tracking live odds and money flow across New Zealand and Australian race meetings.',
    tools: ['BMad Method', 'Whiteport', 'Fastify', 'PostgreSQL'],
    brief: 'Show where money is moving in a betting pool in the minutes before a race, without asking the viewer to compare a screenful of changing odds.',
    role: 'I compared designs from ChatGPT, Gemini and Copilot. I used Whiteport Design Studio to specify the interface and BMad to turn it into stories for the agents to build.',
    result: 'A Fastify service records changes in PostgreSQL. The dashboard receives updates as they happen and groups them into five-minute intervals for each runner.',
    gallery: [
      { src: racedayRace, caption: 'Live money flow at Ellerslie, grouped by runner' },
      { src: racedayGemini, caption: 'Gemini design study' },
      { src: racedayChatGpt, caption: 'ChatGPT design study' },
      { src: racedayFinal, caption: 'The selected design direction' },
    ],
    links: [{ label: 'Visit RaceDay', href: 'https://raceday.wsapz.com' }],
  },
  {
    id: 'music-manager',
    title: 'Music Manager',
    category: 'Competition management',
    cover: skating,
    summary: 'Skaters upload their tracks. Organisers cue and play each routine’s music at the rink.',
    tools: ['AI-assisted', 'Next.js', 'Appwrite', 'React'],
    brief: 'A skater can enter several competitions with different music. When they take the ice, the sound desk needs the right track for that entrant, grade and programme.',
    role: 'I mapped the organiser and skater workflows, then guided AI agents through the build. We automated grade setup so organisers can start with standard grades or copy them from a past competition.',
    result: 'Skaters upload, play and replace tracks for each competition before the deadline. Organisers manage every entrant’s music, stream it directly from the app during the event or export it in skating order.',
    galleryRatio: '2 / 1',
    gallery: [
      { src: musicAdmin, caption: 'Organisers can find any entrant’s track and play it at the rink' },
      { src: musicCreate, caption: 'Create a competition with default grades or copy an existing set' },
      { src: musicGrades, caption: 'Manage grades, set deadlines and open the competition for uploads' },
      { src: musicCompetitor, caption: 'Skaters can upload, review and play their music for each competition' },
    ],
    links: [
      { label: 'Visit Music Manager', href: 'https://mm.wsapz.com' },
      { label: 'View code', href: 'https://github.com/WarrickSmith/music-manager' },
      { label: 'Export tests', href: 'https://github.com/WarrickSmith/music-manager/blob/main/tests/export-plan.test.ts' },
    ],
  },
]
