// Step 5.4: a project at a glance: a run going on now, the website, and how the latest finished run went.

import { Alert, Box, Button, Card, CircularProgress, Container, Link, Stack, Typography } from '@mui/material'
import { useQuery } from '@tanstack/react-query'
import { Link as RouterLink, useOutletContext } from 'react-router'
import { isActive, listRuns, REFRESH_MS } from '../../api/runs.ts'
import Detail from '../../components/Detail.tsx'
import { plural, timeAgo } from '../../format.ts'
import type { ProjectContext } from './ProjectPage.tsx'

export default function OverviewTab() {
  const { project } = useOutletContext<ProjectContext>()
  const runs = useQuery({
    queryKey: ['runs', project.id],
    queryFn: () => listRuns(project.id),
    refetchInterval: (query) => (query.state.data?.some(isActive) ? REFRESH_MS : false), // until every run has finished
  })
  const running = runs.data?.find(isActive) // queued or running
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
          {running.status === 'queued' ? 'A run is waiting for its turn' : 'A run is going on now'}:{' '}
          {plural(running.personas.length, 'persona')} ({running.audience}), started {timeAgo(running.createdAt)}.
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
                {plural(latest.personas.length, 'persona')} · {latest.audience} · {timeAgo(latest.createdAt)}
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
