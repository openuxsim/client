// Step 5.5: change a persona by hand. Used while setting up a run and on the Personas tab.
// It works on a copy: nothing changes until Save, and Cancel throws the copy away.

import {
  Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, MenuItem, Stack, TextField,
} from '@mui/material'
import { useState } from 'react'
import { z } from 'zod'
import { LEVELS, MOTIONS, PersonaSchema, SPEEDS, THEMES, type Persona } from '../api/personas.ts'
import { capitalize } from '../format.ts'

const TEXT_FIELDS = [
  { key: 'background', label: 'Who they are' },
  { key: 'habits', label: 'How they use websites' },
  { key: 'visual_taste', label: 'What they like to look at' },
] as const

const CHOICE_FIELDS = [
  { key: 'tech_comfort', label: 'Comfort with technology', options: LEVELS },
  { key: 'patience', label: 'Patience', options: LEVELS },
  { key: 'device', label: 'Computer speed', options: SPEEDS },
  { key: 'connection', label: 'Internet speed', options: SPEEDS },
  { key: 'theme', label: 'Light or dark mode', options: THEMES },
  { key: 'motion', label: 'Animation they like', options: MOTIONS },
] as const

type Props = { persona: Persona; onCancel: () => void; onSave: (persona: Persona) => void }

export default function PersonaDialog({ persona, onCancel, onSave }: Props) {
  const [draft, setDraft] = useState(persona)
  const [errors, setErrors] = useState<Partial<Record<keyof Persona, string[]>>>({})
  // Changing a field also clears its error message, so a fixed field stops showing as wrong.
  function change(key: keyof Persona, value: string | number) {
    setDraft((old) => ({ ...old, [key]: value }))
    setErrors((old) => ({ ...old, [key]: undefined }))
  }

  // Check the copy with the persona rules, and show what is wrong under each field.
  function save() {
    const checked = PersonaSchema.safeParse(draft)
    if (checked.success) onSave(checked.data)
    else setErrors(z.flattenError(checked.error).fieldErrors)
  }

  return (
    <Dialog open onClose={onCancel} maxWidth="sm" fullWidth>
      <DialogTitle>Edit persona</DialogTitle>
      <DialogContent>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <Stack direction="row" spacing={2}>
            <TextField
              label="Name" value={draft.name} onChange={(e) => change('name', e.target.value)}
              error={Boolean(errors.name)} helperText={errors.name?.[0]} sx={{ flexGrow: 1 }}
            />
            <TextField
              label="Age" type="number" value={Number.isNaN(draft.age) ? '' : draft.age}
              onChange={(e) => change('age', e.target.value === '' ? Number.NaN : Number(e.target.value))}
              error={Boolean(errors.age)} helperText={errors.age?.[0]} sx={{ width: 120 }}
            />
          </Stack>
          {TEXT_FIELDS.map(({ key, label }) => (
            <TextField
              key={key} label={label} value={draft[key]} onChange={(e) => change(key, e.target.value)}
              error={Boolean(errors[key])} helperText={errors[key]?.[0]} multiline
            />
          ))}
          <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: '1fr 1fr' }}>
            {CHOICE_FIELDS.map(({ key, label, options }) => (
              <TextField key={key} select label={label} value={draft[key]} onChange={(e) => change(key, e.target.value)}>
                {options.map((option) => <MenuItem key={option} value={option}>{capitalize(option)}</MenuItem>)}
              </TextField>
            ))}
          </Box>
        </Stack>
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button variant="contained" onClick={save}>Save changes</Button>
      </DialogActions>
    </Dialog>
  )
}
