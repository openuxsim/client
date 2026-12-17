// Step 5.5: personas. Each is a person the agent plays while it uses the website, and a project can
// keep ("save") the ones it likes, to use again in later runs.
// Step 6.8: saved personas are real. The run orchestrator keeps them in Postgres.

import { z } from 'zod'
import { callOrchestrator } from './orchestrator.ts'

export const LEVELS = ['low', 'medium', 'high'] as const
export const SPEEDS = ['fast', 'average', 'slow'] as const
export const THEMES = ['light', 'dark', 'any'] as const
export const MOTIONS = ['minimal', 'moderate', 'rich'] as const

// The same fields, names and choices as the agent worker's personas (personas.json, personas.py), so a
// persona can be handed to the worker as it is. The messages are shown in the edit dialog.
export const PersonaSchema = z.object({
  name: z.string().trim().min(1, 'Give them a name'),
  age: z.number({ error: 'Give their age as a number' }).int().min(13, 'At least 13').max(100, 'At most 100'),
  background: z.string().trim().min(1, 'Say who they are'),
  tech_comfort: z.enum(LEVELS),
  patience: z.enum(LEVELS),
  habits: z.string().trim().min(1, 'Say how they use websites'),
  device: z.enum(SPEEDS), // how fast their computer is
  connection: z.enum(SPEEDS), // how fast their internet is
  theme: z.enum(THEMES),
  motion: z.enum(MOTIONS),
  visual_taste: z.string().trim().min(1, 'Say what they like to look at'),
})

export type Persona = z.infer<typeof PersonaSchema>

export const SavedPersonaSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  savedAt: z.iso.datetime(),
  persona: PersonaSchema,
})

export type SavedPersona = z.infer<typeof SavedPersonaSchema>

const SavedPersonaWireSchema = z
  .object({
    id: z.string(),
    project_id: z.string(),
    saved_at: z.iso.datetime(),
    persona: PersonaSchema,
  })
  .transform((saved) => ({
    id: saved.id,
    projectId: saved.project_id,
    savedAt: saved.saved_at,
    persona: saved.persona,
  }))

/** Step 6.6: personas for a run, written by the agent worker for this `audience` (who the website is for). */
export async function generatePersonas(audience: string, count: number): Promise<Persona[]> {
  return z.array(PersonaSchema).parse(await callOrchestrator('/personas/generate', 'POST', { audience, count }))
}

/** The personas saved for a project, most recently saved first. */
export async function listSavedPersonas(projectId: string): Promise<SavedPersona[]> {
  const saved = z.array(SavedPersonaWireSchema).parse(
    await callOrchestrator(`/personas?project_id=${encodeURIComponent(projectId)}`),
  )
  return saved.toSorted((a, b) => b.savedAt.localeCompare(a.savedAt))
}

/** Save a persona for a project, or replace the saved copy with this `id`. Returns what was saved. */
export async function savePersona(projectId: string, persona: Persona, id?: string): Promise<SavedPersona> {
  const body = { id: id ?? null, project_id: projectId, persona: PersonaSchema.parse(persona) }
  return SavedPersonaWireSchema.parse(await callOrchestrator('/personas', 'POST', body))
}

export async function removeSavedPersona(id: string): Promise<void> {
  await callOrchestrator(`/personas/${encodeURIComponent(id)}`, 'DELETE')
}
