// Steps 5.4–5.6: runs. A run is one go of a project's personas at its website, and the report that came out of it.
// Step 6.5: runs are real. The run orchestrator keeps them and sends each persona to the agent worker.

import { z } from 'zod'
import { callOrchestrator } from './orchestrator.ts'
import { PersonaSchema } from './personas.ts'
import type { Project } from './projects.ts'

// A run as the orchestrator sends it. Its names are snake_case, as in Python; the transform turns
// them into the camelCase the rest of this code uses, so only this schema knows the difference.
export const RunSchema = z
  .object({
    id: z.string(),
    project_id: z.string(),
    url: z.string(), // where the personas start
    goal: z.string().nullable(), // what they try to do; null means look around the whole site
    audience: z.string(), // who the personas were made to be, e.g. "Students learning Python"
    personas: z.array(PersonaSchema).min(1), // who visits the site in this run (step 5.5)
    // queued: waiting its turn, as runs go one at a time; then running, and done or failed.
    status: z.enum(['queued', 'running', 'done', 'failed']),
    created_at: z.iso.datetime(), // when Start run was pressed
    started_at: z.iso.datetime().nullable(), // when the first persona began; null while queued
    finished_at: z.iso.datetime().nullable(), // null until it is done or has failed
    overall: z.number().min(0).max(10).nullable(), // the personas' average score, once it is done
    report_saved: z.boolean(), // whether you kept its report (step 5.6)
  })
  .transform((run) => ({
    id: run.id,
    projectId: run.project_id,
    url: run.url,
    goal: run.goal,
    audience: run.audience,
    personas: run.personas,
    status: run.status,
    createdAt: run.created_at,
    startedAt: run.started_at,
    finishedAt: run.finished_at,
    overall: run.overall,
    reportSaved: run.report_saved,
  }))

export type Run = z.output<typeof RunSchema>

// Step 5.5: what the New run wizard provides; the project gives the website and the task.
export const NewRunSchema = z.object({
  audience: z.string().trim().min(1),
  personas: z.array(PersonaSchema).min(1),
})

export type NewRun = z.infer<typeof NewRunSchema>

/** Whether a run has still to finish. Pages that show one ask again every REFRESH_MS until it has. */
export const isActive = (run: Run) => run.status === 'queued' || run.status === 'running'
export const REFRESH_MS = 5000

/** The runs of one project, or of all projects without `projectId`, newest first. */
export async function listRuns(projectId?: string): Promise<Run[]> {
  const query = projectId === undefined ? '' : `?project_id=${encodeURIComponent(projectId)}`
  return z.array(RunSchema).parse(await callOrchestrator(`/runs${query}`))
}

/** Step 5.5: start a run of the project's personas at its website. It waits as queued until its turn. */
export async function startRun(project: Project, input: NewRun): Promise<Run> {
  const { audience, personas } = NewRunSchema.parse(input)
  const body = { project_id: project.id, url: project.url, goal: project.task, audience, personas }
  return RunSchema.parse(await callOrchestrator('/runs', 'POST', body))
}

/** Step 5.6: one run of a project. */
export async function getRun(projectId: string, runId: string): Promise<Run> {
  const run = RunSchema.parse(await callOrchestrator(`/runs/${encodeURIComponent(runId)}`))
  if (run.projectId !== projectId) throw new Error(`This project has no run with the id "${runId}".`)
  return run
}

/** Step 5.6: keep a run's report (`saved` true), or stop keeping it. */
export async function setReportSaved(runId: string, saved: boolean): Promise<void> {
  await callOrchestrator(`/runs/${encodeURIComponent(runId)}`, 'PATCH', { report_saved: saved })
}

/** Step 5.6: delete a run, and its report with it. */
export async function deleteRun(runId: string): Promise<void> {
  await callOrchestrator(`/runs/${encodeURIComponent(runId)}`, 'DELETE')
}
