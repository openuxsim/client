// Step 5.4 (shared from 5.5): a small grey label with its value under it, as Google's settings pages show details.

import { Typography } from '@mui/material'
import type { ReactNode } from 'react'

export default function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="div" sx={{ overflowWrap: 'anywhere' }}>{children}</Typography>
    </div>
  )
}
