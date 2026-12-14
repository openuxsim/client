// Step 5.1: the run report the agent worker writes (its output/report.json), and loading it.
//
// The worker is written in Python, so TypeScript cannot know what the file looks like. The Zod schema
// below says it once: loadReport() checks the file against it and names exactly what is wrong if the
// worker's format changes, and the `Report` type is worked out from the same schema, so the type and
// the check can never disagree. Only the parts this page shows are listed; Zod leaves out the rest.

import { z } from 'zod'

// Where reports are fetched from. The dev server forwards it to the worker's output folder (vite.config.ts).
export const REPORT_FOLDER = '/worker-output'

const PersonaSchema = z.object({
  name: z.string(),
  age: z.number(),
  background: z.string(),
})

const StepSchema = z.object({
  step: z.number(),
  action: z.string(), // what was done, e.g. 'clicked [2] a "modules"'
  outcome: z.string(), // what happened after it; empty on the last step
  frustration: z.number(), // 0 calm, 10 about to leave
})

const ReportSchema = z.object({
  url: z.string(),
  goal: z.string(),
  persona: PersonaSchema.nullable(), // null when the run had no persona
  model: z.string(),
  finished_at: z.string(),
  run_seconds: z.number(),
  result: z.object({
    status: z.enum(['done', 'give_up', 'frustrated', 'stuck', 'step_limit']),
    final_url: z.string(),
  }),
  steps: z.array(StepSchema),
})

export type Report = z.infer<typeof ReportSchema>

/** Fetch the latest run's report and check that it has the shape this page expects. */
export async function loadReport(): Promise<Report> {
  // no-store: always ask again, so reloading the page shows a run that finished since.
  const response = await fetch(`${REPORT_FOLDER}/report.json`, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(
      `Could not load the report (${response.status} ${response.statusText}). ` +
        "Is the worker's file server running, and has the agent finished a run? See README.md.",
    )
  }
  const checked = ReportSchema.safeParse(await response.json())
  if (!checked.success) {
    throw new Error(`The report is not in the expected shape:\n${z.prettifyError(checked.error)}`)
  }
  return checked.data
}
