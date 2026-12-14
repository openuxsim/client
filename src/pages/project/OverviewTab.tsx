// Step 5.4: a project at a glance: a run going on now, the website, and how the latest finished run went.

import { Alert, Box, Button, Card, CircularProgress, Container, Link, Stack, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import type { ReactNode } from 'react'
import { Link as RouterLink, useOutletContext } from 'react-router'
import { listRuns } from '../../api/runs.ts'
import { timeAgo } from '../../format.ts'
import type { ProjectContext } from './ProjectPage.tsx'

export default function OverviewTab() {
  const { project } = useOutletContext<ProjectContext>()
  const runs = useQuery({ queryKey: ['runs', project.id], queryFn: () => listRuns(project.id) })
  const running = runs.data?.find((run) => run.status === 'running')
  const latest = runs.data?.find((run) => run.status === 'done') // runs come newest first
  const runPage = (runId: string) => `/projects/${project.id}/runs/${runId}`

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      {runs.isError && <Alert severity="error" sx={{ mb: 3 }}>Could not load the runs: {runs.error.message}</Alert>}
      {running && (
        <Alert
          severity="info"
          icon={<CircularProgress size={20} />}
          action={<Button color="inherit" component={RouterLink} to={runPage(running.id)}>Watch</Button>}
          sx={{ mb: 3, alignItems: 'center' }}
        >
          A run is going on now: {running.personaCount} personas ({running.audience}), started {timeAgo(running.startedAt)}.
        </Alert>
      )}

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' } }}>
        <Card sx={{ p: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>Website</Typography>
          <Stack spacing={2}>
            <Detail label="Link"><Link href={project.url} target="_blank" rel="noreferrer">{project.url}</Link></Detail>
            <Detail label="What the personas do">{project.task ?? 'Explore everything'}</Detail>
            <Detail label="Added">{timeAgo(project.createdAt)}</Detail>
          </Stack>
        </Card>

        <Card sx={{ p: 3 }}>
          <Typography variant="subtitle2" color="text.secondary" sx={{ mb: 2 }}>Latest result</Typography>
          {latest ? (
            <>
              <Typography component="p" sx={{ fontSize: 44, fontWeight: 400, lineHeight: 1.1 }}>
                {latest.overall}
                <Typography component="span" color="text.secondary" sx={{ fontSize: 20 }}>/10 overall</Typography>
              </Typography>
              <Typography color="text.secondary" sx={{ mt: 1, mb: 2 }}>
                {latest.personaCount} personas · {latest.audience} · {timeAgo(latest.startedAt)}
              </Typography>
              <Button variant="outlined" component={RouterLink} to={runPage(latest.id)}>View report</Button>
            </>
          ) : (
            <Typography color="text.secondary">
              {runs.isPending ? 'Loading…' : 'No finished runs yet. Start a run to get the first report.'}
            </Typography>
          )}
        </Card>
      </Box>
    </Container>
  )
}

/** A small grey label with its value under it, as Google's settings pages show details. */
function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography component="div" sx={{ overflowWrap: 'anywhere' }}>{children}</Typography>
    </div>
  )
}
