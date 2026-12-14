// Step 5.5: one persona at a glance: who they are, the traits the agent acts on, and how they browse.
// The buttons under it (`actions`) depend on where the card is shown.

import { Avatar, Card, Chip, Stack, Typography } from '@mui/material'
import type { ReactNode } from 'react'
import type { Persona } from '../api/personas.ts'
import { capitalize } from '../format.ts'

const THEME_WORDS = { light: 'Light mode', dark: 'Dark mode', any: 'Any theme' }

export default function PersonaCard({ persona, actions }: { persona: Persona; actions?: ReactNode }) {
  const traits = [
    `${capitalize(persona.tech_comfort)} tech comfort`,
    `${capitalize(persona.patience)} patience`,
    `${capitalize(persona.device)} computer`,
    `${capitalize(persona.connection)} internet`,
    THEME_WORDS[persona.theme],
    `${capitalize(persona.motion)} motion`,
  ]
  return (
    <Card sx={{ p: 2.5, display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" spacing={1.5} sx={{ alignItems: 'center' }}>
        <Avatar sx={{ bgcolor: 'divider', color: 'text.primary' }}>{persona.name.charAt(0)}</Avatar>
        <Typography sx={{ fontWeight: 500 }}>{persona.name}, {persona.age}</Typography>
      </Stack>
      <Typography variant="body2" sx={{ mt: 1.5 }}>{persona.background}</Typography>
      <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.75, mt: 1.5 }}>
        {traits.map((trait) => <Chip key={trait} label={trait} size="small" />)}
      </Stack>
      <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{persona.habits}</Typography>
      {actions && (
        // mt: auto pushes the buttons to the bottom, so they line up across cards of different heights.
        <Stack direction="row" sx={{ flexWrap: 'wrap', gap: 0.5, mt: 'auto', pt: 2 }}>{actions}</Stack>
      )}
    </Card>
  )
}
