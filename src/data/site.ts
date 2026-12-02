// All site copy lives here and in projects.ts so wording can change without touching components.

export const profile = {
  name: 'Warrick Smith',
  role: 'AI Orchestration Engineer',
  location: 'Auckland, New Zealand',
  timeZone: 'Pacific/Auckland',
  email: 'warrick@baybox.co.nz',
  githubUrl: 'https://github.com/WarrickSmith',
  availability: 'Available for projects & contracts',
  headline: ['Software,', 'orchestrated.'],
  intro:
    'I direct teams of AI agents to specify, build and ship production software — and bring five years of full-stack engineering to every decision they make.',
} as const

export const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'method', label: 'Method' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
] as const

/** Lines the hero "agent log" cycles through. Each is a real event from the featured projects. */
export const agentLog = [
  { agent: 'analyst', text: 'review of v1 complete — 36 findings' },
  { agent: 'architect', text: '15-document specification approved' },
  { agent: 'dev', text: '169 Rust tests passing' },
  { agent: 'qa', text: 'kill-point matrix: no package lost' },
  { agent: 'reviewer', text: 'every file under 500 lines' },
  { agent: 'release', text: 'MSFS-PM-Claude 1.0.9 shipped' },
] as const

export type Stat = {
  value: number
  prefix?: string
  suffix?: string
  label: string
  detail: string
}

export const stats: Stat[] = [
  {
    value: 7,
    suffix: ' days',
    label: 'Spec to v1.0',
    detail: 'MSFS-PM-Claude, rebuilt in Rust by Claude from a 15-document specification.',
  },
  {
    value: 82,
    suffix: '%',
    label: 'Less code',
    detail: '144,000 lines in v1 became 25,700 in v2 — with every rule preserved.',
  },
  {
    value: 256,
    label: 'Agent-built stories',
    detail: 'Delivered story by story with the BMad Method across two products.',
  },
  {
    value: 2400,
    suffix: '+',
    label: 'Commits orchestrated',
    detail: 'MSFS Package Manager and RaceDay, October 2025 to today.',
  },
]

export type MethodStep = {
  id: string
  title: string
  me: string
  agents: string
}

export const method: MethodStep[] = [
  {
    id: '01',
    title: 'Brief',
    me: 'Define the outcome, the constraints and what “done” means.',
    agents: 'Analyst agents research the domain and the existing code.',
  },
  {
    id: '02',
    title: 'Specify',
    me: 'Challenge every assumption. Decide. Record why.',
    agents: 'PM, architect and UX agents draft the PRD, architecture and stories.',
  },
  {
    id: '03',
    title: 'Orchestrate',
    me: 'Set the rules: size budgets, one source of truth, tests per scenario.',
    agents: 'Developer agents build story by story inside those rules.',
  },
  {
    id: '04',
    title: 'Verify',
    me: 'Accept on real data, not on promises.',
    agents: 'QA and review agents test, lint and challenge every change.',
  },
  {
    id: '05',
    title: 'Ship',
    me: 'Own the release and what happens after it.',
    agents: 'CI builds, versions and publishes; notes come from history.',
  },
]

export const toolkit = {
  orchestration: [
    'Claude Code',
    'BMad Method',
    'Whiteport Design Studio',
    'Spec-driven development',
    'Agent rulebooks · CLAUDE.md',
    'MCP',
    'GitHub Copilot',
    'Gemini',
    'ChatGPT',
  ],
  engineering: [
    'TypeScript',
    'React 19',
    'Next.js 16',
    'Node · Fastify',
    'Rust · Tauri 2',
    'Electron',
    'PostgreSQL',
    'SQLite',
    'Docker',
    'GitHub Actions',
    'AWS · ECS · Lambda',
  ],
}

export type TimelineItem = {
  period: string
  role: string
  org: string
  note: string
}

export const timeline: TimelineItem[] = [
  {
    period: 'Now',
    role: 'Independent AI orchestration engineer',
    org: 'Consulting · contracts',
    note: 'Product builds and contract work delivered by directing AI agents end to end, alongside my own desktop, real-time and web products.',
  },
  {
    period: '2022 — 24',
    role: 'Full Stack Developer',
    org: 'NEO',
    note: 'Banking applications with React, TypeScript, Node, MongoDB and AWS.',
  },
  {
    period: '2021 — 22',
    role: 'Diploma, Web Development',
    org: 'Developers Institute',
    note: 'MERN and PERN, Docker, DevOps. Straight A’s.',
  },
  {
    period: '2013 — 21',
    role: 'Business Broker · ITSM Consultant',
    org: 'Divest · PwC',
    note: 'Negotiation, process design and CRM delivery — where the outcome-first habit comes from.',
  },
]

export const about = {
  title: 'Engineer first. Then conductor.',
  paragraphs: [
    'I came to software from business: brokering company sales and implementing ITSM processes. From 2022 to 2024 I built banking software in production at NEO.',
    'Now I work independently, directing AI agents. I write the brief and the rules, the agents do the volume, and nothing ships until it passes the tests and I have checked it on real data.',
  ],
}

export const contact = {
  title: 'Have something to build?',
  intro:
    'Need a product taken from idea to release, or an AI-focused engineer on contract? Tell me about it.',
  intents: [
    { id: 'project', label: 'A project', prompt: 'Hi Warrick — I have a project I’d like built. In short…' },
    { id: 'contract', label: 'A contract or role', prompt: 'Hi Warrick — I’m looking for an AI-focused engineer for a contract or role. In short…' },
    { id: 'other', label: 'Something else', prompt: '' },
  ],
}
