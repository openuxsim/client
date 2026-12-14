// Step 5.2: projects. A project is one website, what its personas should do there, and its runs.
//
// For now the projects live in this browser (localStorage), because the service that will store them
// does not exist yet. Pages get them only through the functions in this file, never from storage
// directly, so when the real service arrives only these functions change: they will call its API and
// check the answer against the same schema.

import { z } from 'zod'

// The latest run, as a project card shows it.
const RunSummarySchema = z.object({
  status: z.enum(['running', 'done', 'failed']),
  startedAt: z.iso.datetime(),
  overall: z.number().min(0).max(10).nullable(), // the combined score, once the run is done
})

export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.url(), // the website the personas visit; it can be changed later
  task: z.string().nullable(), // what the personas should do there; null means explore everything
  createdAt: z.iso.datetime(),
  lastRun: RunSummarySchema.nullable(), // null before the first run
})

export type Project = z.infer<typeof ProjectSchema>

const STORAGE_KEY = 'openuxsim.projects'
const hoursAgo = (hours: number) => new Date(Date.now() - hours * 3_600_000).toISOString()

// What a first visit starts with, so every screen has something to show. One project per state a
// card can be in: a finished run, a run going on now, a failed run, and no runs yet.
const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'python-docs', name: 'Python docs', url: 'https://docs.python.org/3/',
    task: 'Find the documentation for the json module', createdAt: hoursAgo(30),
    lastRun: { status: 'done', startedAt: hoursAgo(3), overall: 6 },
  },
  {
    id: 'react-docs', name: 'React docs', url: 'https://react.dev/',
    task: 'Find the documentation page for the useState hook', createdAt: hoursAgo(50),
    lastRun: { status: 'running', startedAt: hoursAgo(0.1), overall: null },
  },
  {
    id: 'wikipedia', name: 'Wikipedia', url: 'https://en.wikipedia.org/',
    task: 'Find the article about Alan Turing', createdAt: hoursAgo(120),
    lastRun: { status: 'failed', startedAt: hoursAgo(26), overall: null },
  },
  {
    id: 'bookshop', name: 'Books to Scrape', url: 'https://books.toscrape.com/',
    task: null, createdAt: hoursAgo(2),
    lastRun: null,
  },
]

// Step 5.3: what the New project form must provide; the rest (id, dates, runs) is filled in on saving.
// The messages are shown under the form's fields.
export const NewProjectSchema = z.object({
  url: z.url({ protocol: /^https?$/, error: 'Paste the full link of a website, like https://example.com' }),
  name: z.string().trim().min(1, 'Give the project a name'),
  task: z.string().trim().min(1, 'Describe the task, or choose Explore everything').nullable(),
})

export type NewProject = z.infer<typeof NewProjectSchema>

/** All projects, newest first. The first time, the sample projects are saved and returned. */
export async function listProjects(): Promise<Project[]> {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === null) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(SAMPLE_PROJECTS))
  }
  const projects = z.array(ProjectSchema).parse(saved === null ? SAMPLE_PROJECTS : JSON.parse(saved))
  return projects.toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Step 5.3: save a new project and return it. It is checked again here, as the real service will. */
export async function createProject(input: NewProject): Promise<Project> {
  const project = ProjectSchema.parse({
    ...NewProjectSchema.parse(input),
    id: crypto.randomUUID(), // the real service will choose its own ids
    createdAt: new Date().toISOString(),
    lastRun: null,
  })
  const projects = await listProjects()
  localStorage.setItem(STORAGE_KEY, JSON.stringify([project, ...projects]))
  return project
}
