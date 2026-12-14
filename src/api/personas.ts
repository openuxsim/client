// Step 5.5: personas. Each is a person the agent plays while it uses the website, and a project can
// keep ("save") the ones it likes, to use again in later runs.

import { z } from 'zod'
import { readStore, SAMPLE_PERSONAS, writeStore } from './fakeStore.ts'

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

const pause = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

/** Personas for a run. FAKE for now: `count` of the sample personas in a random order, whatever the
 * audience. The persona generator in the agent worker will write real ones for `_audience`. */
export async function generatePersonas(_audience: string, count: number): Promise<Persona[]> {
  await pause(800) // the real generator will take a while; this shows the waiting state meanwhile
  return SAMPLE_PERSONAS.toSorted(() => Math.random() - 0.5).slice(0, count)
}

function readSaved(): SavedPersona[] {
  return z.array(SavedPersonaSchema).parse(readStore('openuxsim.personas'))
}

/** The personas saved for a project, most recently saved first. */
export async function listSavedPersonas(projectId: string): Promise<SavedPersona[]> {
  return readSaved()
    .filter((saved) => saved.projectId === projectId)
    .toSorted((a, b) => b.savedAt.localeCompare(a.savedAt))
}

/** Save a persona for a project, or replace the saved copy with this `id`. Returns what was saved. */
export async function savePersona(projectId: string, persona: Persona, id?: string): Promise<SavedPersona> {
  const saved = SavedPersonaSchema.parse({ id: id ?? crypto.randomUUID(), projectId, savedAt: new Date().toISOString(), persona })
  writeStore('openuxsim.personas', [saved, ...readSaved().filter((other) => other.id !== saved.id)])
  return saved
}

export async function removeSavedPersona(id: string): Promise<void> {
  writeStore('openuxsim.personas', readSaved().filter((saved) => saved.id !== id))
}
