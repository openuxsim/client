// Steps 5.2–5.4: the fake back end. Projects and runs are kept in this browser's localStorage, starting
// from sample data on the first visit, because the services that will store them do not exist yet.
//
// Only the other files in src/api use this. When the real services arrive, this file is deleted and
// their functions call the services instead; the pages do not change.

import type { Project } from './projects.ts'
import type { Run } from './runs.ts'

const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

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
    audience: 'Busy professionals who are not programmers', personaCount: 3, overall: 6, reportSaved: true,
  },
  {
    id: 'python-2', projectId: 'python-docs', status: 'done', startedAt: hoursAgo(50), finishedAt: hoursAgo(49.9),
    audience: 'Students learning Python', personaCount: 5, overall: 5, reportSaved: false,
  },
  {
    id: 'python-1', projectId: 'python-docs', status: 'failed', startedAt: hoursAgo(75), finishedAt: hoursAgo(74.95),
    audience: 'Students learning Python', personaCount: 5, overall: null, reportSaved: false,
  },
  {
    id: 'react-2', projectId: 'react-docs', status: 'running', startedAt: hoursAgo(0.1), finishedAt: null,
    audience: 'Front-end developers new to React', personaCount: 4, overall: null, reportSaved: false,
  },
  {
    id: 'react-1', projectId: 'react-docs', status: 'done', startedAt: hoursAgo(26), finishedAt: hoursAgo(25.9),
    audience: 'Designers who code a little', personaCount: 3, overall: 8, reportSaved: true,
  },
  {
    id: 'wikipedia-1', projectId: 'wikipedia', status: 'failed', startedAt: hoursAgo(26), finishedAt: hoursAgo(25.95),
    audience: 'Older adults looking up history', personaCount: 3, overall: null, reportSaved: false,
  },
]

const SAMPLES = {
  'openuxsim.projects': SAMPLE_PROJECTS,
  'openuxsim.runs': SAMPLE_RUNS,
}

type StoreKey = keyof typeof SAMPLES

/** What is saved under `key`. On the first visit that is the sample data, which is saved then. Not checked
 * here: the caller checks it against its schema, as it will check what a real service sends back. */
export function readStore(key: StoreKey): unknown {
  const saved = localStorage.getItem(key)
  if (saved !== null) return JSON.parse(saved)
  writeStore(key, SAMPLES[key])
  return SAMPLES[key]
}

export function writeStore(key: StoreKey, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}
