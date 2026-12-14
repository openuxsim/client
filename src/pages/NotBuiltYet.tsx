// Step 5.2: shown for any address without a page yet, such as a project's dashboard (step 5.4),
// so the links on finished pages already work while the rest is being built.

import { Button, Container, Typography } from '@mui/material'
import { Link as RouterLink } from 'react-router'

export default function NotBuiltYet() {
  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Typography variant="h5" component="h1" sx={{ fontWeight: 400, mb: 1 }}>
        Not built yet
      </Typography>
      <Typography color="text.secondary" sx={{ mb: 3 }}>
        This page comes in a later step.
      </Typography>
      <Button variant="outlined" component={RouterLink} to="/">
        Back to projects
      </Button>
    </Container>
  )
}
