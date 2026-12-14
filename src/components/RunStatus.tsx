// Step 5.4: how a run's state is shown everywhere: a coloured dot and a word, like Vercel's deployments.
// Step 5.6 shows how each persona's visit ended the same way.

import { Box, Stack, Typography } from '@mui/material'
import type { Run } from '../api/runs.ts'

const RUN_STATUS = {
  queued: { label: 'Queued', color: 'text.secondary' }, // step 6.5: waiting its turn
  running: { label: 'Running', color: 'primary.main' },
  done: { label: 'Done', color: 'success.main' },
  failed: { label: 'Failed', color: 'error.main' },
} as const

/** A coloured dot and a word. The word says it all, so colour is never the only sign. */
export function StatusLabel({ label, color }: { label: string; color: string }) {
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  )
}

/** The dot and word for a run's state; `null` (a project without runs) shows a grey "No runs yet". */
export default function RunStatus({ status }: { status: Run['status'] | null }) {
  return <StatusLabel {...(status ? RUN_STATUS[status] : { label: 'No runs yet', color: 'text.disabled' })} />
}
