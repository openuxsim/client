// Step 5.1: show the latest run: what the agent tried, as whom, how it ended, and every step it took.

import { useEffect, useState } from 'react'
import { loadReport, type Report } from './report.ts'

// How a run ended, in words. The keys are the worker's `result.status` values.
const ENDINGS: Record<Report['result']['status'], string> = {
  done: 'Reached the goal',
  give_up: 'Gave up',
  frustrated: 'Left the site, too frustrated',
  stuck: 'Got stuck repeating an action that changed nothing',
  step_limit: 'Ran out of steps',
}

export default function App() {
  const [report, setReport] = useState<Report | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Load the report once, when the page opens. Reload the page to see a newer run.
  useEffect(() => {
    loadReport().then(setReport, (e: unknown) => setError(e instanceof Error ? e.message : String(e)))
  }, [])

  if (error) {
    return (
      <main>
        <h1>Run report</h1>
        <pre role="alert">{error}</pre>
      </main>
    )
  }
  if (!report) {
    return (
      <main>
        <p>Loading the report…</p>
      </main>
    )
  }

  const { persona, result } = report
  return (
    <main>
      <h1>{report.goal}</h1>
      <p>
        on <a href={report.url}>{report.url}</a>
      </p>

      <dl>
        <dt>Persona</dt>
        <dd>{persona ? `${persona.name}, ${persona.age}: ${persona.background}` : 'None (the plain agent)'}</dd>
        <dt>Result</dt>
        <dd>
          {ENDINGS[result.status]} after {report.steps.length} steps, on{' '}
          <a href={result.final_url}>{result.final_url}</a>
        </dd>
        <dt>Run</dt>
        <dd>
          {report.model}, {report.run_seconds} s, finished {new Date(report.finished_at).toLocaleString()}
        </dd>
      </dl>

      <h2>Steps</h2>
      <ol>
        {report.steps.map((step) => (
          <li key={step.step}>
            {step.action}
            {step.outcome && ` → ${step.outcome}`} <small>(frustration {step.frustration}/10)</small>
          </li>
        ))}
      </ol>
    </main>
  )
}
