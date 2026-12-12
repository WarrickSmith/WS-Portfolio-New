export const profile = {
  name: 'Warrick Smith',
  role: 'AI Orchestration Engineer',
  location: 'Auckland, New Zealand',
  timeZone: 'Pacific/Auckland',
  email: 'warrick@baybox.co.nz',
  githubUrl: 'https://github.com/WarrickSmith',
  availability: 'Open to roles & projects',
  intro: 'I combine full-stack development with AI agents to build software and automate complex workflows.',
} as const

export const navItems = [
  { id: 'work', label: 'Work' },
  { id: 'method', label: 'Approach' },
  { id: 'about', label: 'About' },
] as const

export const method = [
  {
    title: 'Define the rules',
    text: 'I map the workflow with the people who use it. We decide what to automate, where a person needs to step in and how to tell if it works.',
    example: 'For Flight Simulator, two add-ons can cover the same airport. Only one should load, but both must stay in the library.',
  },
  {
    title: 'Direct the agents',
    text: 'I break the work into stories with BMad or write a specification for Claude Code. Agents get clear boundaries and have to flag gaps for my decision.',
    example: 'I gave one part of the Rust engine responsibility for choosing the active package. The UI has to use that decision too.',
  },
  {
    title: 'Test the exceptions',
    text: 'I review changes against the brief, check the results on real data and take care of release and hosting.',
    example: 'What if the app crashes during a move? The test suite interrupts file operations at different stages to check recovery.',
  },
]

export const contact = {
  intents: [
    { id: 'project', label: 'A project', prompt: 'Hi Warrick, I’d like to build ' },
    { id: 'contract', label: 'A role', prompt: 'Hi Warrick, we’re hiring for ' },
    { id: 'other', label: 'Something else', prompt: '' },
  ],
}
