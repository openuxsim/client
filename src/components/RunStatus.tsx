// Step 5.4: how a run's state is shown everywhere: a coloured dot and a word, like Vercel's deployments.

import { Box, Stack, Typography } from '@mui/material'
import type { Run } from '../api/runs.ts'

const RUN_STATUS = {
  running: { label: 'Running', color: 'primary.main' },
  done: { label: 'Done', color: 'success.main' },
  failed: { label: 'Failed', color: 'error.main' },
} as const

/** The dot and word for a run's state; `null` (a project without runs) shows a grey "No runs yet". */
export default function RunStatus({ status }: { status: Run['status'] | null }) {
  const { label, color } = status ? RUN_STATUS[status] : { label: 'No runs yet', color: 'text.disabled' }
  return (
    <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color, flexShrink: 0 }} />
      <Typography variant="body2">{label}</Typography>
    </Stack>
  )
}
