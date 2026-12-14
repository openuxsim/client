// Step 5.2: projects. A project is one website, what its personas should do there, and its runs.
//
// Pages get projects only through the functions in this file, never from storage directly. For now
// they come from the fake back end (fakeStore.ts); when the real service arrives only these functions
// change: they will call its API and check the answer against the same schemas.

import { z } from 'zod'
import { readStore, writeStore } from './fakeStore.ts'
import { listRuns, type Run } from './runs.ts'

export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.url(), // the website the personas visit; it can be changed later
  task: z.string().nullable(), // what the personas should do there; null means explore everything
  createdAt: z.iso.datetime(),
})

export type Project = z.infer<typeof ProjectSchema>

/** A project as the project list shows it: with its latest run (step 5.4), or null before the first one. */
export type ProjectSummary = Project & { lastRun: Run | null }

// Step 5.3: what the New project form must provide; the rest (id, dates, runs) is filled in on saving.
// The messages are shown under the form's fields.
export const NewProjectSchema = z.object({
  url: z.url({ protocol: /^https?$/, error: 'Paste the full link of a website, like https://example.com' }),
  name: z.string().trim().min(1, 'Give the project a name'),
  task: z.string().trim().min(1, 'Describe the task, or choose Explore everything').nullable(),
})

export type NewProject = z.infer<typeof NewProjectSchema>

function readProjects(): Project[] {
  return z.array(ProjectSchema).parse(readStore('openuxsim.projects'))
}

/** All projects with their latest run, newest project first. */
export async function listProjects(): Promise<ProjectSummary[]> {
  const runs = await listRuns() // newest first, so the first one found for a project is its latest
  return readProjects()
    .map((project) => ({ ...project, lastRun: runs.find((run) => run.projectId === project.id) ?? null }))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Step 5.4: one project, for its dashboard. */
export async function getProject(id: string): Promise<Project> {
  const project = readProjects().find((p) => p.id === id)
  if (!project) throw new Error(`There is no project with the id "${id}".`)
  return project
}

/** Step 5.3: save a new project and return it. It is checked again here, as the real service will. */
export async function createProject(input: NewProject): Promise<Project> {
  const project = ProjectSchema.parse({
    ...NewProjectSchema.parse(input),
    id: crypto.randomUUID(), // the real service will choose its own ids
    createdAt: new Date().toISOString(),
  })
  writeStore('openuxsim.projects', [project, ...readProjects()])
  return project
}
