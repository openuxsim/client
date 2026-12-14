// Steps 5.4–5.6: runs. A run is one go of a project's personas at its website, and the report that came out of it.

import { z } from 'zod'
import { readStore, writeStore } from './fakeStore.ts'
import { PersonaSchema } from './personas.ts'

export const RunSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  status: z.enum(['running', 'done', 'failed']),
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(), // null while it is running
  audience: z.string(), // who the personas were made to be, e.g. "Students learning Python"
  personas: z.array(PersonaSchema).min(1), // who visits the site in this run (step 5.5)
  overall: z.number().min(0).max(10).nullable(), // the combined score, once it is done
  reportSaved: z.boolean(), // whether you kept its report (step 5.6)
})

export type Run = z.infer<typeof RunSchema>

// Step 5.5: what the New run wizard provides; the rest is filled in on starting.
export const NewRunSchema = z.object({
  audience: z.string().trim().min(1),
  personas: z.array(PersonaSchema).min(1),
})

export type NewRun = z.infer<typeof NewRunSchema>

function readRuns(): Run[] {
  return z.array(RunSchema).parse(readStore('openuxsim.runs'))
}

/** The runs of one project, or of all projects without `projectId`, newest first. */
export async function listRuns(projectId?: string): Promise<Run[]> {
  return readRuns()
    .filter((run) => projectId === undefined || run.projectId === projectId)
    .toSorted((a, b) => b.startedAt.localeCompare(a.startedAt))
}

/** Step 5.5: start a run. FAKE for now: it is only recorded, as running, and nothing visits the site.
 * The run service will send it to the agent worker instead. */
export async function startRun(projectId: string, input: NewRun): Promise<Run> {
  const run = RunSchema.parse({
    ...NewRunSchema.parse(input),
    id: crypto.randomUUID(),
    projectId,
    status: 'running',
    startedAt: new Date().toISOString(),
    finishedAt: null,
    overall: null,
    reportSaved: false,
  })
  writeStore('openuxsim.runs', [run, ...readRuns()])
  return run
}

/** Step 5.6: one run of a project. */
export async function getRun(projectId: string, runId: string): Promise<Run> {
  const run = readRuns().find((r) => r.id === runId && r.projectId === projectId)
  if (!run) throw new Error(`This project has no run with the id "${runId}".`)
  return run
}

/** Step 5.6: keep a run's report (`saved` true), or stop keeping it. */
export async function setReportSaved(runId: string, saved: boolean): Promise<void> {
  writeStore('openuxsim.runs', readRuns().map((run) => (run.id === runId ? { ...run, reportSaved: saved } : run)))
}

/** Step 5.6: delete a run, and its report with it. */
export async function deleteRun(runId: string): Promise<void> {
  writeStore('openuxsim.runs', readRuns().filter((run) => run.id !== runId))
}
