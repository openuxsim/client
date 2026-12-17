// Step 6.5: the run orchestrator (the run-orchestrator-service repo) keeps the runs and sends each
// persona to the agent worker. Locally the dev server forwards /api to it (vite.config.ts), so the
// page calls its own address. Deployed, VITE_API_URL points at the orchestrator's HTTPS address.

import { z } from 'zod'

const API = import.meta.env.VITE_API_URL ?? '/api/v1'

// How FastAPI says what went wrong: a sentence, or for a request that failed its checks (422), a list
// of the fields that are wrong.
const ErrorSchema = z.object({
  detail: z.union([
    z.string(),
    z.array(z.object({ loc: z.array(z.union([z.string(), z.number()])), msg: z.string() })),
  ]),
})

/** Ask the run orchestrator something: `body`, if given, is sent as JSON. Returns its answer, or
 * undefined when it sends nothing back (204). An error answer becomes an Error with the orchestrator's
 * own message, so the page can show it. */
export async function callOrchestrator(path: string, method = 'GET', body?: unknown): Promise<unknown> {
  const response = await fetch(`${API}${path}`, {
    method,
    headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (response.status === 204) return undefined
  const answer: unknown = await response.json().catch(() => undefined) // undefined if it is not JSON
  if (response.ok) return answer

  const error = ErrorSchema.safeParse(answer)
  if (!error.success) {
    // No message of its own: most likely the orchestrator is not running, and the dev server answered.
    throw new Error(
      `The run orchestrator answered ${response.status} ${response.statusText}. Is it running? See README.md.`,
    )
  }
  const { detail } = error.data
  throw new Error(typeof detail === 'string' ? detail : detail.map((d) => `${d.loc.join(' → ')}: ${d.msg}`).join('\n'))
}
