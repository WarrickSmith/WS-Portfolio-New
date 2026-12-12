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
    category: 'Workflow automation',
    cover: skating,
    summary: 'Collecting and checking figure skating music, then exporting it in competition order.',
    tools: ['AI-assisted', 'Next.js', 'Appwrite', 'React'],
    brief: 'Give organisers one place to collect music, check for missing tracks and prepare files for the sound desk before a competition.',
    role: 'I mapped the workflow for skaters and club admins, then guided AI agents through the build and redesign. I focused on exceptions like late replacements and MP3s that stop playing halfway through.',
    result: 'Skaters can check playback and replace a track before the deadline. Organisers can repair damaged MP3s and export a single ZIP in skating order.',
    gallery: [
      { src: musicManager, caption: 'The competition music portal' },
      { src: musicManagerLight, caption: 'The portal in light mode' },
      { src: musicManagerLogin, caption: 'Sign-in for competitors and organisers' },
    ],
    links: [
      { label: 'Visit Music Manager', href: 'https://mm.wsapz.com' },
      { label: 'View code', href: 'https://github.com/WarrickSmith/music-manager' },
      { label: 'Export tests', href: 'https://github.com/WarrickSmith/music-manager/blob/main/tests/export-plan.test.ts' },
    ],
  },
]
