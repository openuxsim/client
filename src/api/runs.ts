// Step 5.4: runs. A run is one go of a project's personas at its website, and the report that came out of it.

import { z } from 'zod'
import { readStore } from './fakeStore.ts'

export const RunSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  status: z.enum(['running', 'done', 'failed']),
  startedAt: z.iso.datetime(),
  finishedAt: z.iso.datetime().nullable(), // null while it is running
  audience: z.string(), // who the personas were made to be, e.g. "Students learning Python"
  personaCount: z.number().int().min(1),
  overall: z.number().min(0).max(10).nullable(), // the combined score, once it is done
  reportSaved: z.boolean(), // whether you kept its report (step 5.6)
})

export type Run = z.infer<typeof RunSchema>

/** The runs of one project, or of all projects without `projectId`, newest first. */
export async function listRuns(projectId?: string): Promise<Run[]> {
  const runs = z.array(RunSchema).parse(readStore('openuxsim.runs'))
  return runs
    .filter((run) => projectId === undefined || run.projectId === projectId)
    .toSorted((a, b) => b.startedAt.localeCompare(a.startedAt))
}
