// Step 5.2: projects. A project is one website, what its personas should do there, and its runs.
// Step 6.8: projects are real. The run orchestrator keeps them in Postgres; pages still get them only
// through the functions in this file.

import { z } from 'zod'
import { callOrchestrator } from './orchestrator.ts'
import { listRuns, type Run } from './runs.ts'

export const ProjectSchema = z.object({
  id: z.string(),
  name: z.string(),
  url: z.url(), // the website the personas visit; it can be changed later
  task: z.string().nullable(), // what the personas should do there; null means explore everything
  createdAt: z.iso.datetime(),
})

export type Project = z.infer<typeof ProjectSchema>

// A project as the orchestrator sends it: snake_case from Python, turned into the camelCase above.
const ProjectWireSchema = z
  .object({
    id: z.string(),
    name: z.string(),
    url: z.string(),
    task: z.string().nullable(),
    created_at: z.iso.datetime(),
  })
  .transform((project) => ({
    id: project.id,
    name: project.name,
    url: project.url,
    task: project.task,
    createdAt: project.created_at,
  }))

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

/** All projects with their latest run, newest project first. */
export async function listProjects(): Promise<ProjectSummary[]> {
  const runs = await listRuns() // newest first, so the first one found for a project is its latest
  const projects = z.array(ProjectWireSchema).parse(await callOrchestrator('/projects'))
  return projects
    .map((project) => ({ ...project, lastRun: runs.find((run) => run.projectId === project.id) ?? null }))
    .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
}

/** Step 5.4: one project, for its dashboard. */
export async function getProject(id: string): Promise<Project> {
  return ProjectWireSchema.parse(await callOrchestrator(`/projects/${encodeURIComponent(id)}`))
}

/** Step 5.3: save a new project and return it. It is checked again here, as the real service does. */
export async function createProject(input: NewProject): Promise<Project> {
  const checked = NewProjectSchema.parse(input)
  return ProjectWireSchema.parse(await callOrchestrator('/projects', 'POST', checked))
}
