// Steps 5.1 and 5.6: reports. A visit is one persona's go at the website: the report.json the agent
// worker writes. A run's report is every visit in the run, with one paragraph that sums them up.
// Step 6.5: the run orchestrator sends the visits, as the worker wrote them.
//
// The worker is written in Python, so TypeScript cannot know what its file looks like. The Zod schema
// below says it once: the file is checked against it, which names exactly what is wrong if the worker's
// format changes, and the `Visit` type is worked out from the same schema, so the type and the check
// can never disagree. Only the parts the pages show are listed; Zod leaves out the rest.

import { z } from 'zod'
import { callOrchestrator } from './orchestrator.ts'
import { PersonaSchema } from './personas.ts'

// Where the worker's real report is fetched from. The dev server forwards it to the worker's output folder (vite.config.ts).
export const REPORT_FOLDER = '/worker-output'

const StepSchema = z.object({
  step: z.number(),
  action: z.string(), // what was done, e.g. 'clicked [2] a "modules"'
  outcome: z.string(), // what happened after it; empty on the last step
  frustration: z.number(), // 0 calm, 10 about to leave
})

export const VisitSchema = z.object({
  url: z.string(),
  goal: z.string(),
  persona: PersonaSchema.nullable(), // null when the agent ran without a persona
  model: z.string(),
  finished_at: z.string(),
  run_seconds: z.number(),
  result: z.object({
    status: z.enum(['done', 'give_up', 'frustrated', 'stuck', 'step_limit']),
    final_url: z.string(),
  }),
  measured: z.object({
    steps: z.number(),
    changed_nothing: z.number(), // actions after which the screen stayed the same
    went_back: z.number(),
    waiting_seconds: z.number(), // all the time spent waiting for pages
  }),
  // How the first page looked to the persona, before doing anything. Null without a persona.
  first_impression: z.object({ reaction: z.string(), overall: z.number() }).nullable(),
  steps: z.array(StepSchema),
  // The persona looking back on the visit, every score out of 10. Null without a persona.
  review: z
    .object({
      summary: z.string(),
      biggest_problem: z.string(),
      ease: z.number(),
      speed: z.number(),
      simplicity: z.number(),
      overall: z.number(),
      would_return: z.boolean(),
    })
    .nullable(),
})

export type Visit = z.infer<typeof VisitSchema>

export const RunReportSchema = z.object({
  runId: z.string(),
  summary: z.string().nullable(), // one paragraph about the whole run, written by the agent worker; null if it was not written
  visits: z.array(VisitSchema).min(1), // one for each persona, in the order they went
})

export type RunReport = z.infer<typeof RunReportSchema>

// The part of a run with its visits and summary (GET /api/v1/runs/{id}) that a report needs. A visit
// is null while that persona has not finished, or if their visit failed.
const RunVisitsSchema = z.object({
  project_id: z.string(),
  visits: z.array(VisitSchema.nullable()),
  summary: z.string().nullable(), // step 6.7
})

/** The report of a run: the summary paragraph and the visits that finished. */
export async function getRunReport(projectId: string, runId: string): Promise<RunReport> {
  const run = RunVisitsSchema.parse(await callOrchestrator(`/runs/${encodeURIComponent(runId)}`))
  if (run.project_id !== projectId) throw new Error(`This project has no run with the id "${runId}".`)
  const visits = run.visits.filter((visit) => visit !== null)
  if (visits.length === 0) throw new Error('No persona finished their visit, so this run has no report.')
  return { runId, summary: run.summary, visits }
}

/** Step 5.1: fetch the agent worker's latest real visit and check that it has the expected shape. */
export async function loadLatestVisit(): Promise<Visit> {
  // no-store: always ask again, so reloading the page shows a run that finished since.
  const response = await fetch(`${REPORT_FOLDER}/report.json`, { cache: 'no-store' })
  if (!response.ok) {
    throw new Error(
      `Could not load the report (${response.status} ${response.statusText}). ` +
        "Is the worker's file server running, and has the agent finished a run? See README.md.",
    )
  }
  const checked = VisitSchema.safeParse(await response.json())
  if (!checked.success) {
    throw new Error(`The report is not in the expected shape:\n${z.prettifyError(checked.error)}`)
  }
  return checked.data
}

/** The scores of a run, put together from its visits. Every score is out of 10. */
export type Combined = {
  overall: number | null // null when no visit has that score (the agent ran without personas)
  ease: number | null
  speed: number | null
  simplicity: number | null
  looks: number | null // the first impression
  frustration: number | null // how frustrated each persona got at the worst moment; lower is better
  reachedGoal: number // how many visits reached the goal
  wouldReturn: number // how many of the reviewed visits would come back
  reviewed: number // how many visits have a review
}

/** The average, to one decimal place, or null for no numbers. */
function average(numbers: number[]): number | null {
  if (numbers.length === 0) return null
  const sum = numbers.reduce((total, number) => total + number, 0)
  return Math.round((sum / numbers.length) * 10) / 10
}

/** Put the visits' scores together: each score is the average over the personas. */
export function combineVisits(visits: Visit[]): Combined {
  const reviews = visits.flatMap((visit) => visit.review ?? [])
  return {
    overall: average(reviews.map((review) => review.overall)),
    ease: average(reviews.map((review) => review.ease)),
    speed: average(reviews.map((review) => review.speed)),
    simplicity: average(reviews.map((review) => review.simplicity)),
    looks: average(visits.flatMap((visit) => visit.first_impression?.overall ?? [])),
    frustration: average(
      visits.flatMap((visit) => (visit.steps.length ? Math.max(...visit.steps.map((step) => step.frustration)) : [])),
    ),
    reachedGoal: visits.filter((visit) => visit.result.status === 'done').length,
    wouldReturn: reviews.filter((review) => review.would_return).length,
    reviewed: reviews.length,
  }
}
