// Steps 5.2–5.5: the fake back end. Projects, runs and saved personas are kept in this browser's
// localStorage, starting from sample data on the first visit, because the services that will store
// them do not exist yet.
//
// Only the other files in src/api use this. When the real services arrive, this file is deleted and
// their functions call the services instead; the pages do not change.

import type { Persona, SavedPersona } from './personas.ts'
import type { Project } from './projects.ts'
import type { Run } from './runs.ts'

// Raise this whenever the shape of the stored data changes. A browser holding data saved under an
// older version then starts again from the samples (your own fake projects go too), instead of the
// pages failing on data in the old shape.
const DATA_VERSION = '2' // 2: runs keep their personas (step 5.5)
const VERSION_KEY = 'openuxsim.version'

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

// What the fake persona generator picks from. The first three are the agent worker's personas.json.
export const SAMPLE_PERSONAS: Persona[] = [
  {
    name: 'Margaret', age: 68,
    background: 'Retired schoolteacher who uses an old laptop for email, news and video calls with family',
    tech_comfort: 'low', patience: 'high',
    habits: 'Reads everything on the page carefully before clicking; avoids icons that have no words',
    device: 'slow', connection: 'average', theme: 'light', motion: 'minimal',
    visual_taste: 'Large, clear text and calm colours; dislikes clutter, pop-ups and flashy effects',
  },
  {
    name: 'Arjun', age: 24, background: 'Software developer who uses dozens of websites and tools every day',
    tech_comfort: 'high', patience: 'low', habits: 'Skims, uses search first, and expects to reach anything in a few clicks',
    device: 'fast', connection: 'fast', theme: 'dark', motion: 'moderate',
    visual_taste: 'Clean, modern and dense; likes dark themes and subtle, quick animations',
  },
  {
    name: 'Priya', age: 41,
    background: 'Nurse checking something quickly on the ward computer, on the busy hospital network, during her break',
    tech_comfort: 'medium', patience: 'medium', habits: 'Scans headings and big buttons; reads only when she is unsure',
    device: 'average', connection: 'slow', theme: 'any', motion: 'moderate',
    visual_taste: 'Friendly and simple; bright colours are fine if things are easy to find',
  },
  {
    name: 'Tom', age: 36, background: 'Runs a small bakery and handles orders and invoices online between customers',
    tech_comfort: 'medium', patience: 'low', habits: 'Looks for the biggest button that seems right; gives up on long forms',
    device: 'average', connection: 'average', theme: 'light', motion: 'moderate',
    visual_taste: 'Plain and practical; wants prices and buttons easy to spot',
  },
  {
    name: 'Aisha', age: 29, background: 'Freelance graphic designer who judges websites by how carefully they are made',
    tech_comfort: 'high', patience: 'medium', habits: 'Explores menus and hover effects; notices broken alignment and blurry images',
    device: 'fast', connection: 'fast', theme: 'dark', motion: 'rich',
    visual_taste: 'Bold type, generous spacing and smooth, purposeful animation',
  },
  {
    name: 'Robert', age: 54, background: 'Accountant who uses websites mainly for banking, taxes and work tools',
    tech_comfort: 'medium', patience: 'high', habits: 'Reads labels closely and double-checks before clicking anything final',
    device: 'average', connection: 'fast', theme: 'light', motion: 'minimal',
    visual_taste: 'Conservative and tidy; trusts sites that look established and calm',
  },
  {
    name: 'Mei', age: 19, background: 'University student who does everything on a cheap, slow laptop',
    tech_comfort: 'high', patience: 'low', habits: 'Uses search and keyboard shortcuts; leaves at the first slow page or pop-up',
    device: 'slow', connection: 'average', theme: 'dark', motion: 'rich',
    visual_taste: 'Trendy, colourful and dark; finds plain sites boring',
  },
  {
    name: 'Daniel', age: 72, background: 'Retired engineer who is curious about new technology but has weak eyesight',
    tech_comfort: 'medium', patience: 'high', habits: 'Zooms in to read; prefers clear headings and large, labelled buttons',
    device: 'average', connection: 'slow', theme: 'light', motion: 'minimal',
    visual_taste: 'High contrast and large text; dislikes grey-on-grey and tiny links',
  },
]

/** The sample personas with these names, for the sample runs. */
const pick = (...names: string[]) => SAMPLE_PERSONAS.filter((persona) => names.includes(persona.name))

// One project per state its card can be in: a finished run, a run going on now, a failed run, no runs.
const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'python-docs', name: 'Python docs', url: 'https://docs.python.org/3/',
    task: 'Find the documentation for the json module', createdAt: hoursAgo(100),
  },
  {
    id: 'react-docs', name: 'React docs', url: 'https://react.dev/',
    task: 'Find the documentation page for the useState hook', createdAt: hoursAgo(50),
  },
  {
    id: 'wikipedia', name: 'Wikipedia', url: 'https://en.wikipedia.org/',
    task: 'Find the article about Alan Turing', createdAt: hoursAgo(120),
  },
  { id: 'bookshop', name: 'Books to Scrape', url: 'https://books.toscrape.com/', task: null, createdAt: hoursAgo(2) },
]

const SAMPLE_RUNS: Run[] = [
  {
    id: 'python-3', projectId: 'python-docs', status: 'done', startedAt: hoursAgo(3), finishedAt: hoursAgo(2.9),
    audience: 'Busy professionals who are not programmers', personas: pick('Priya', 'Robert', 'Margaret'),
    overall: 6, reportSaved: true,
  },
  {
    id: 'python-2', projectId: 'python-docs', status: 'done', startedAt: hoursAgo(50), finishedAt: hoursAgo(49.9),
    audience: 'Students learning Python', personas: pick('Mei', 'Arjun', 'Aisha', 'Tom', 'Priya'),
    overall: 5, reportSaved: false,
  },
  {
    id: 'python-1', projectId: 'python-docs', status: 'failed', startedAt: hoursAgo(75), finishedAt: hoursAgo(74.95),
    audience: 'Students learning Python', personas: pick('Mei', 'Arjun', 'Aisha', 'Tom', 'Priya'),
    overall: null, reportSaved: false,
  },
  {
    id: 'react-2', projectId: 'react-docs', status: 'running', startedAt: hoursAgo(0.1), finishedAt: null,
    audience: 'Front-end developers new to React', personas: pick('Arjun', 'Aisha', 'Mei', 'Tom'),
    overall: null, reportSaved: false,
  },
  {
    id: 'react-1', projectId: 'react-docs', status: 'done', startedAt: hoursAgo(26), finishedAt: hoursAgo(25.9),
    audience: 'Designers who code a little', personas: pick('Aisha', 'Arjun', 'Robert'),
    overall: 8, reportSaved: true,
  },
  {
    id: 'wikipedia-1', projectId: 'wikipedia', status: 'failed', startedAt: hoursAgo(26), finishedAt: hoursAgo(25.95),
    audience: 'Older adults looking up history', personas: pick('Margaret', 'Daniel', 'Robert'),
    overall: null, reportSaved: false,
  },
]

const SAMPLE_SAVED_PERSONAS: SavedPersona[] = pick('Priya', 'Margaret').map((persona, index) => ({
  id: `saved-${persona.name.toLowerCase()}`, projectId: 'python-docs', savedAt: hoursAgo(3 + index), persona,
}))

const SAMPLES = {
  'openuxsim.projects': SAMPLE_PROJECTS,
  'openuxsim.runs': SAMPLE_RUNS,
  'openuxsim.personas': SAMPLE_SAVED_PERSONAS,
}

type StoreKey = keyof typeof SAMPLES

/** Forget everything saved under an older DATA_VERSION, so the samples are used again. */
function startAgainIfOutdated(): void {
  if (localStorage.getItem(VERSION_KEY) === DATA_VERSION) return
  for (const key of Object.keys(SAMPLES)) localStorage.removeItem(key)
  localStorage.setItem(VERSION_KEY, DATA_VERSION)
}

/** What is saved under `key`. On the first visit that is the sample data, which is saved then. Not checked
 * here: the caller checks it against its schema, as it will check what a real service sends back. */
export function readStore(key: StoreKey): unknown {
  startAgainIfOutdated()
  const saved = localStorage.getItem(key)
  if (saved !== null) return JSON.parse(saved)
  writeStore(key, SAMPLES[key])
  return SAMPLES[key]
}

export function writeStore(key: StoreKey, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}
